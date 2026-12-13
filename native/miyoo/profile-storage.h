/* Shared storage helpers. Include after validate() and before native_read()
 * and native_write() so active checkpoints use the same byte limits and I/O.
 * Manual slots and preferences never reuse the active checkpoint's paths. */
#ifndef HV_PROFILE_STORAGE_H
#define HV_PROFILE_STORAGE_H

typedef int (*HVProfileValidator)(const char *);
enum { HV_PREFERENCES_LIMIT = 4096, HV_QUICK_DICE_LIMIT = 5 };

static int profile_preferences_valid(const char *raw) {
    if (!raw || strlen(raw) > HV_PREFERENCES_LIMIT) return 0;
    JSValue global = JS_GetGlobalObject(ctx);
    JSValue fn = JS_GetPropertyStr(ctx, global, "validatePreferences");
    if (!JS_IsFunction(ctx, fn)) {
        JS_FreeValue(ctx, fn); JS_FreeValue(ctx, global); return 0;
    }
    JSValue arg = JS_NewString(ctx, raw);
    JSValue result = JS_Call(ctx, fn, global, 1, &arg);
    int valid = !JS_IsException(result) && JS_ToBool(ctx, result) > 0;
    if (JS_IsException(result)) { JSValue error = JS_GetException(ctx); JS_FreeValue(ctx, error); }
    JS_FreeValue(ctx, result); JS_FreeValue(ctx, arg);
    JS_FreeValue(ctx, fn); JS_FreeValue(ctx, global);
    return valid;
}

// A missing or provably malformed file can be replaced. A failed read gives
// no such assurance, even if the directory still permits rename().
static char *profile_read_file(const char *path, size_t maximum, int *failed) {
    *failed = 1;
    FILE *file = fopen(path, "rb");
    if (!file) { *failed = errno != ENOENT; return NULL; }
    if (fseek(file, 0, SEEK_END) != 0) { fclose(file); return NULL; }
    long length = ftell(file);
    if (length >= 0 && (size_t)length > maximum) { *failed = fclose(file) != 0; return NULL; }
    if (length < 0 || fseek(file, 0, SEEK_SET) != 0) { fclose(file); return NULL; }
    char *raw = malloc((size_t)length + 1);
    if (!raw) { fclose(file); return NULL; }
    int ok = fread(raw, 1, (size_t)length, file) == (size_t)length && !ferror(file);
    if (fclose(file) != 0) ok = 0;
    *failed = !ok;
    if (!ok || memchr(raw, 0, (size_t)length)) { free(raw); return NULL; }
    raw[length] = 0;
    return raw;
}

static int profile_paths(const char *name, char *primary, size_t primary_size,
                         char *backup, size_t backup_size, char *temporary, size_t temporary_size) {
    if (!save_dir[0]) return 0;
    int a = snprintf(primary, primary_size, "%s/%s", save_dir, name);
    int b = snprintf(backup, backup_size, "%s/%s.bak", save_dir, name);
    int t = snprintf(temporary, temporary_size, "%s/%s.tmp", save_dir, name);
    return a >= 0 && (size_t)a < primary_size && b >= 0 && (size_t)b < backup_size && t >= 0 && (size_t)t < temporary_size;
}

static char *profile_read_valid(const char *primary, const char *backup, size_t maximum, HVProfileValidator valid, int *failed) {
    int ignored;
    char *raw = profile_read_file(primary, maximum, failed ? failed : &ignored);
    if ((failed && *failed) || (raw && valid(raw))) return raw;
    free(raw);
    raw = profile_read_file(backup, maximum, failed ? failed : &ignored);
    if (raw && valid(raw)) return raw;
    free(raw);
    return NULL;
}

static int profile_atomic_write(const char *primary, const char *backup, const char *temporary,
                                const char *raw, size_t maximum, HVProfileValidator valid) {
    if (!raw || strlen(raw) > maximum || !valid(raw)) return 0;
    FILE *file = fopen(temporary, "wb");
    if (!file) return 0;
    size_t length = strlen(raw);
    int ok = fwrite(raw, 1, length, file) == length;
    if (fflush(file) != 0 || fsync(fileno(file)) != 0) ok = 0;
    if (fclose(file) != 0) ok = 0;
    if (!ok) { unlink(temporary); return 0; }
    int failed;
    char *previous = profile_read_file(primary, maximum, &failed);
    if (failed) { unlink(temporary); return 0; }
    int rotate = previous && valid(previous);
    if (rotate && !strcmp(previous, raw)) {
        // A retry after a directory sync error can find the new bytes already
        // installed. Keep the prior generation if it is still recoverable.
        char *prior = profile_read_file(backup, maximum, &failed);
        if (prior && valid(prior)) rotate = 0;
        free(prior);
    }
    free(previous);
    if (failed) { unlink(temporary); return 0; }
    // A corrupt primary must never replace its still-valid recovery backup.
    if (rotate && rename(primary, backup) != 0) { unlink(temporary); return 0; }
    if (rename(temporary, primary) != 0) { unlink(temporary); return 0; }
    int directory = open(save_dir, O_RDONLY | O_DIRECTORY);
    if (directory < 0) return 0;
    ok = fsync(directory) == 0;
    if (close(directory) != 0) ok = 0;
    return ok;
}

static int profile_slot_ordinal(JSContext *c, JSValueConst value) {
    double n = 0;
    if (!JS_IsNumber(value) || JS_ToFloat64(c, &n, value) < 0 || !isfinite(n) || n != floor(n) || n < 1 || n > 4) return 0;
    return (int)n;
}

static JSValue native_read_slot(JSContext *c, JSValueConst self, int argc, JSValueConst *argv) {
    (void)self;
    int ordinal = argc == 1 ? profile_slot_ordinal(c, argv[0]) : 0;
    if (!ordinal) return JS_ThrowRangeError(c, "Save slot must be the number 1,2,3 or4");
    char name[24], primary[1100], backup[1108], temporary[1108];
    snprintf(name, sizeof(name), "slot-%d.json", ordinal);
    char *raw = NULL;
    int failed = 1;
    if (profile_paths(name, primary, sizeof(primary), backup, sizeof(backup), temporary, sizeof(temporary)))
        raw = profile_read_valid(primary, backup, SAVE_LIMIT, validate, &failed);
    if (failed) return JS_NULL;
    JSValue result = JS_NewString(c, raw ? raw : "");
    free(raw);
    return result;
}

static JSValue native_write_slot(JSContext *c, JSValueConst self, int argc, JSValueConst *argv) {
    (void)self;
    int ordinal = argc == 2 ? profile_slot_ordinal(c, argv[0]) : 0;
    if (!ordinal) return JS_ThrowRangeError(c, "Save slot must be the number 1,2,3 or4");
    if (!JS_IsString(argv[1])) return JS_FALSE;
    size_t length = 0;
    const char *raw = JS_ToCStringLen(c, &length, argv[1]);
    if (!raw) return JS_EXCEPTION;
    char name[24], primary[1100], backup[1108], temporary[1108];
    snprintf(name, sizeof(name), "slot-%d.json", ordinal);
    int ok = length <= SAVE_LIMIT && strlen(raw) == length &&
        profile_paths(name, primary, sizeof(primary), backup, sizeof(backup), temporary, sizeof(temporary)) &&
        profile_atomic_write(primary, backup, temporary, raw, SAVE_LIMIT, validate);
    JS_FreeCString(c, raw);
    return JS_NewBool(c, ok);
}

static JSValue native_read_preferences(JSContext *c, JSValueConst self, int argc, JSValueConst *argv) {
    (void)self; (void)argv;
    if (argc != 0) return JS_ThrowTypeError(c, "Preferences read takes no arguments");
    char primary[1100], backup[1108], temporary[1108], *raw = NULL;
    if (profile_paths("preferences.json", primary, sizeof(primary), backup, sizeof(backup), temporary, sizeof(temporary)))
        raw = profile_read_valid(primary, backup, HV_PREFERENCES_LIMIT, profile_preferences_valid, NULL);
    JSValue result = JS_NewString(c, raw ? raw : "");
    free(raw);
    return result;
}

static JSValue native_write_preferences(JSContext *c, JSValueConst self, int argc, JSValueConst *argv) {
    (void)self;
    if (argc != 1 || !JS_IsString(argv[0])) return JS_FALSE;
    size_t length = 0;
    const char *raw = JS_ToCStringLen(c, &length, argv[0]);
    if (!raw) return JS_EXCEPTION;
    char primary[1100], backup[1108], temporary[1108];
    int ok = length <= HV_PREFERENCES_LIMIT && strlen(raw) == length &&
        profile_paths("preferences.json", primary, sizeof(primary), backup, sizeof(backup), temporary, sizeof(temporary)) &&
        profile_atomic_write(primary, backup, temporary, raw, HV_PREFERENCES_LIMIT, profile_preferences_valid);
    JS_FreeCString(c, raw);
    return JS_NewBool(c, ok);
}
/* Keep older releases' strictly validated v1 preferences readable on rollback. */
static int profile_quick_dice_valid(const char *raw) {
    return raw && (!strcmp(raw, "true") || !strcmp(raw, "false"));
}

static JSValue native_read_quick_dice(JSContext *c, JSValueConst self, int argc, JSValueConst *argv) {
    (void)self; (void)argv;
    if (argc != 0) return JS_ThrowTypeError(c, "Quick dice read takes no arguments");
    char primary[1100], backup[1108], temporary[1108], *raw = NULL;
    if (profile_paths("quick-dice.json", primary, sizeof(primary), backup, sizeof(backup), temporary, sizeof(temporary)))
        raw = profile_read_valid(primary, backup, HV_QUICK_DICE_LIMIT, profile_quick_dice_valid, NULL);
    JSValue result = JS_NewBool(c, raw && !strcmp(raw, "true"));
    free(raw);
    return result;
}

static JSValue native_write_quick_dice(JSContext *c, JSValueConst self, int argc, JSValueConst *argv) {
    (void)self;
    if (argc != 1 || !JS_IsBool(argv[0])) return JS_FALSE;
    char primary[1100], backup[1108], temporary[1108];
    const char *raw = JS_ToBool(c, argv[0]) ? "true" : "false";
    int ok = profile_paths("quick-dice.json", primary, sizeof(primary), backup, sizeof(backup), temporary, sizeof(temporary)) &&
        profile_atomic_write(primary, backup, temporary, raw, HV_QUICK_DICE_LIMIT, profile_quick_dice_valid);
    return JS_NewBool(c, ok);
}

/* The prior campaign is independent of the active checkpoint and four slots. */
static JSValue native_read_previous(JSContext *c, JSValueConst self, int argc, JSValueConst *argv) {
    (void)self; (void)argv;
    if (argc != 0) return JS_ThrowTypeError(c, "Previous campaign read takes no arguments");
    char primary[1100], backup[1108], temporary[1108], *raw = NULL;
    int failed = 1;
    if (profile_paths("previous-campaign.json", primary, sizeof(primary), backup, sizeof(backup), temporary, sizeof(temporary)))
        raw = profile_read_valid(primary, backup, SAVE_LIMIT, validate, &failed);
    if (failed) return JS_NULL;
    JSValue result = JS_NewString(c, raw ? raw : "");
    free(raw);
    return result;
}

static JSValue native_write_previous(JSContext *c, JSValueConst self, int argc, JSValueConst *argv) {
    (void)self;
    if (argc != 1 || !JS_IsString(argv[0])) return JS_FALSE;
    size_t length = 0;
    const char *raw = JS_ToCStringLen(c, &length, argv[0]);
    if (!raw) return JS_EXCEPTION;
    char primary[1100], backup[1108], temporary[1108];
    int ok = length <= SAVE_LIMIT && strlen(raw) == length &&
        profile_paths("previous-campaign.json", primary, sizeof(primary), backup, sizeof(backup), temporary, sizeof(temporary)) &&
        profile_atomic_write(primary, backup, temporary, raw, SAVE_LIMIT, validate);
    JS_FreeCString(c, raw);
    return JS_NewBool(c, ok);
}
#endif
