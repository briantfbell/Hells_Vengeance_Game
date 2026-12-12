#define _POSIX_C_SOURCE 200809L
#include <SDL/SDL.h>
#include <errno.h>
#include <fcntl.h>
#include <linux/fb.h>
#include <sys/ioctl.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/stat.h>
#include <unistd.h>

enum { WIDTH = 640, HEIGHT = 480, COLUMNS = 12, ROWS = 5 };
enum { UP, DOWN, LEFT, RIGHT, A, B, X, Y, START, SELECT, MENU, BUTTON_COUNT };
static const char *button_names[] = {
    "UP", "DOWN", "LEFT", "RIGHT", "A", "B", "X", "Y", "START", "SELECT", "MENU"
};
static const SDLKey button_keys[] = {
    SDLK_UP, SDLK_DOWN, SDLK_LEFT, SDLK_RIGHT, SDLK_SPACE, SDLK_LCTRL,
    SDLK_LSHIFT, SDLK_LALT, SDLK_RETURN, SDLK_RCTRL, SDLK_ESCAPE
};
typedef struct { int x, y, confirms, muted; } TestSave;
static TestSave state = {5, 2, 0, 0};
static SDL_Surface *video, *screen, *rotated, *title, *font;
static Uint8 *music;
static Uint32 music_length, music_position;
static int audio_open, running = 1, on_title = 1, paused, quit_selected;
static unsigned held, seen;
static Uint32 move_at;
static char notice[90] = "Move the diamond. X saves. Y loads.";
static char save_path[1024], backup_path[1040], temporary_path[1040];
static const char *last_button = "NONE";

static void box(int x, int y, int w, int h, int r, int g, int b) {
    SDL_Rect rect = {x, y, w, h};
    SDL_FillRect(screen, &rect, SDL_MapRGB(screen->format, r, g, b));
}

static void text(int x, int y, const char *line) {
    while (*line) {
        unsigned ch = (unsigned char)*line++;
        if (ch < 32 || ch > 126) ch = '?';
        SDL_Rect from = {(ch - 32) % 16 * 16, (ch - 32) / 16 * 20, 16, 20};
        SDL_Rect to = {x, y, 16, 20};
        SDL_BlitSurface(font, &from, screen, &to);
        x += 11;
    }
}

static int valid_save(const TestSave *value) {
    return value->x >= 0 && value->x < COLUMNS && value->y >= 0 && value->y < ROWS
        && value->confirms >= 0 && value->confirms <= 1000000
        && (value->muted == 0 || value->muted == 1);
}

static int read_save(const char *path, TestSave *result) {
    FILE *file = fopen(path, "rb");
    char data[256], extra;
    if (!file) return 0;
    size_t count = fread(data, 1, sizeof(data) - 1, file);
    int okay = !ferror(file) && feof(file);
    fclose(file);
    data[count] = 0;
    TestSave candidate;
    if (!okay || sscanf(data,
        "HV-MIYOO-TEST 1\nx=%d\ny=%d\nconfirms=%d\nmuted=%d %c",
        &candidate.x, &candidate.y, &candidate.confirms, &candidate.muted, &extra) != 4
        || !valid_save(&candidate)) return 0;
    *result = candidate;
    return 1;
}

static int write_save(void) {
    if (!save_path[0]) return 0;
    TestSave existing;
    FILE *file = fopen(temporary_path, "wb");
    if (!file) return 0;
    int okay = fprintf(file, "HV-MIYOO-TEST 1\nx=%d\ny=%d\nconfirms=%d\nmuted=%d\n",
        state.x, state.y, state.confirms, state.muted) > 0;
    if (fflush(file) != 0 || fsync(fileno(file)) != 0) okay = 0;
    if (fclose(file) != 0) okay = 0;
    if (!okay) { unlink(temporary_path); return 0; }
    /* Preserve a valid old checkpoint before replacing the active file. */
    if (read_save(save_path, &existing) && rename(save_path, backup_path) != 0) {
        unlink(temporary_path);
        return 0;
    }
    if (rename(temporary_path, save_path) != 0) return 0;
    return 1;
}

static int load_save(void) {
    TestSave loaded;
    if (read_save(save_path, &loaded)) {
        if (audio_open) SDL_LockAudio();
        state = loaded;
        if (audio_open) SDL_UnlockAudio();
        return 1;
    }
    if (read_save(backup_path, &loaded)) {
        if (audio_open) SDL_LockAudio();
        state = loaded;
        if (audio_open) SDL_UnlockAudio();
        return 2;
    }
    return 0;
}

static void audio_callback(void *unused, Uint8 *stream, int length) {
    (void)unused;
    memset(stream, 0, length);
    if (!music_length || state.muted) return;
    while (length > 0) {
        Uint32 count = music_length - music_position;
        if (count > (Uint32)length) count = (Uint32)length;
        SDL_MixAudio(stream, music + music_position, count, SDL_MIX_MAXVOLUME / 4);
        stream += count;
        length -= (int)count;
        music_position = (music_position + count) % music_length;
    }
}

static void open_audio(void) {
    SDL_AudioSpec spec;
    if (!SDL_LoadWAV("assets/title.wav", &spec, &music, &music_length)) {
        fprintf(stderr, "Music load failed: %s\n", SDL_GetError());
        return;
    }
    spec.callback = audio_callback;
    spec.userdata = NULL;
    spec.samples = 1024;
    if (SDL_OpenAudio(&spec, NULL) != 0) {
        fprintf(stderr, "Audio open failed: %s\n", SDL_GetError());
        SDL_FreeWAV(music); music = NULL; music_length = 0;
        return;
    }
    audio_open = 1;
    SDL_PauseAudio(0);
}

/* The stock Miyoo panel scans out upside down. Rotate only the final
   image; input and logical game coordinates remain upright. Respect both
   row pitches rather than assuming tightly packed surfaces. */
static void rotate_frame(SDL_Surface *source, SDL_Surface *destination) {
    for (int y = 0; y < source->h; y++) {
        const Uint32 *from = (const Uint32 *)((const Uint8 *)source->pixels + y * source->pitch);
        Uint32 *to = (Uint32 *)((Uint8 *)destination->pixels + (source->h - 1 - y) * destination->pitch);
        for (int x = 0; x < source->w; x++) to[source->w - 1 - x] = from[x];
    }
}

static void present(void) {
    rotate_frame(screen, rotated);
    if (SDL_BlitSurface(rotated, NULL, video, NULL) != 0 || SDL_Flip(video) != 0) {
        fprintf(stderr, "Display update failed: %s\n", SDL_GetError());
        running = 0;
    }
}

static void log_video(void) {
    char driver[64];
    const SDL_version *linked = SDL_Linked_Version();
    fprintf(stderr, "HV Miyoo test build 3 - 32-bit display, panel rotation 180 degrees\n");
    fprintf(stderr, "SDL %u.%u.%u driver=%s\n", linked->major, linked->minor,
        linked->patch, SDL_VideoDriverName(driver, sizeof(driver)) ? driver : "unknown");
    fprintf(stderr, "Video %dx%d depth=%u pitch=%u flags=%08lx masks=%08lx/%08lx/%08lx/%08lx\n",
        video->w, video->h, video->format->BitsPerPixel, video->pitch,
        (unsigned long)video->flags, (unsigned long)video->format->Rmask,
        (unsigned long)video->format->Gmask, (unsigned long)video->format->Bmask,
        (unsigned long)video->format->Amask);
    int fd = open("/dev/fb0", O_RDONLY);
    if (fd >= 0) {
        struct fb_var_screeninfo variable;
        struct fb_fix_screeninfo fixed;
        if (ioctl(fd, FBIOGET_VSCREENINFO, &variable) == 0 &&
            ioctl(fd, FBIOGET_FSCREENINFO, &fixed) == 0)
            fprintf(stderr, "Framebuffer %lux%lu virtual=%lux%lu depth=%lu stride=%lu offset=%lu,%lu\n",
                (unsigned long)variable.xres, (unsigned long)variable.yres,
                (unsigned long)variable.xres_virtual, (unsigned long)variable.yres_virtual,
                (unsigned long)variable.bits_per_pixel, (unsigned long)fixed.line_length,
                (unsigned long)variable.xoffset, (unsigned long)variable.yoffset);
        close(fd);
    }
}

static void render(void) {
    char line[100];
    if (on_title) {
        SDL_BlitSurface(title, NULL, screen, NULL);
        box(65, 401, 510, 63, 22, 14, 22);
        text(140, 411, "MIYOO HARDWARE TEST - A TO START");
        text(145, 435, "Title music loops at 25 percent");
        present();
        return;
    }
    box(0, 0, WIDTH, HEIGHT, 18, 15, 22);
    text(20, 12, "HELL'S VENGEANCE - MIYOO TEST V3");
    box(20, 41, 600, 1, 159, 119, 66);
    snprintf(line, sizeof(line), "Last: %-6s  A confirms: %d", last_button, state.confirms);
    text(20, 51, line);
    snprintf(line, sizeof(line), "Music: %s   Save position: %d,%d",
        !audio_open ? "UNAVAILABLE" : state.muted ? "MUTED" : "PLAYING 25%", state.x, state.y);
    text(20, 75, line);
    for (int i = 0; i < BUTTON_COUNT; i++) {
        int x = 20 + i % 6 * 100, y = 108 + i / 6 * 29;
        box(x, y, 94, 24, held & (1u << i) ? 122 : 42,
            held & (1u << i) ? 62 : 32, 43);
        snprintf(line, sizeof(line), "%s%s", seen & (1u << i) ? "+" : "-", button_names[i]);
        text(x + 4, y + 2, line);
    }
    for (int y = 0; y < ROWS; y++) for (int x = 0; x < COLUMNS; x++) {
        box(20 + x * 50, 177 + y * 34, 47, 31, 39, 31, 40);
    }
    int cx = 43 + state.x * 50, cy = 192 + state.y * 34;
    for (int y = -9; y <= 9; y++) {
        int half = 9 - abs(y);
        box(cx - half, cy + y, half * 2 + 1, 1, 238, 195, 112);
    }
    text(20, 357, "D-PAD Move   A Count   B Music on/off");
    text(20, 381, "X Save   Y Load   START/hold-B Exit menu");
    text(20, 405, notice);
    text(20, 437, "Test save is separate from campaign saves.");
    if (paused) {
        box(85, 170, 470, 130, 73, 32, 44);
        text(115, 183, "EXIT MENU - LEFT/RIGHT SELECT");
        text(115, 219, quit_selected ? "  Resume     > Exit test" : "> Resume       Exit test");
        text(115, 260, "A Confirm    B Return");
    }
    present();
}

static int button_for(SDLKey key) {
    for (int i = 0; i < BUTTON_COUNT; i++) if (button_keys[i] == key) return i;
    return -1;
}

static void press(int button) {
    seen |= 1u << button;
    held |= 1u << button;
    last_button = button_names[button];
    fprintf(stderr, "Button %s\n", last_button);
    if (on_title) {
        if (button == A) on_title = 0;
        return;
    }
    if (paused) {
        if (button <= RIGHT) quit_selected = !quit_selected;
        if (button == B || button == START || button == MENU) paused = 0;
        if (button == A) { if (quit_selected) running = 0; else paused = 0; }
        return;
    }
    if (button == START || button == MENU) { paused = 1; quit_selected = 0; }
    if (button == A && state.confirms < 1000000) state.confirms++;
    if (button == B) {
        if (audio_open) SDL_LockAudio();
        state.muted = !state.muted;
        if (audio_open) SDL_UnlockAudio();
    }
    if (button == X) snprintf(notice, sizeof(notice), "%s",
        write_save() ? "Saved. Move, then press Y to restore." : "SAVE FAILED - check SD card/log.");
    if (button == Y) {
        int result = load_save();
        snprintf(notice, sizeof(notice), "%s", result == 1 ? "Loaded saved position and count."
            : result == 2 ? "Recovered the backup checkpoint." : "No valid test save found.");
    }
    if (button <= RIGHT) move_at = 0;
}

static void move_cursor(Uint32 now) {
    if (on_title || paused || now < move_at) return;
    int dx = !!(held & (1u << RIGHT)) - !!(held & (1u << LEFT));
    int dy = !!(held & (1u << DOWN)) - !!(held & (1u << UP));
    if (!dx && !dy) return;
    state.x = (state.x + dx + COLUMNS) % COLUMNS;
    state.y = (state.y + dy + ROWS) % ROWS;
    move_at = now + 170;
}

static int prepare_paths(const char *directory) {
    struct stat info;
    if (mkdir(directory, 0755) != 0 && errno != EEXIST) return 0;
    if (stat(directory, &info) != 0 || !S_ISDIR(info.st_mode)) return 0;
    if (snprintf(save_path, sizeof(save_path), "%s/checkpoint.txt", directory) >= (int)sizeof(save_path)) return 0;
    snprintf(backup_path, sizeof(backup_path), "%s.bak", save_path);
    snprintf(temporary_path, sizeof(temporary_path), "%s.tmp", save_path);
    return 1;
}

static int self_test(const char *directory) {
    if (!prepare_paths(directory)) return 2;
    if (screen->w != WIDTH || screen->h != HEIGHT || screen->format->BitsPerPixel != 32
        || video->w != WIDTH || video->h != HEIGHT || video->format->BitsPerPixel != 32) return 13;
    /* Asymmetric rows and padded strides catch mirrors, transposes, and
       writes into padding that a uniform frame would hide. */
    Uint32 source_pixels[10] = {1, 2, 3, 99, 99, 4, 5, 6, 99, 99};
    Uint32 output_pixels[12] = {0};
    SDL_Surface *source = SDL_CreateRGBSurfaceFrom(source_pixels, 3, 2, 32, 20,
        screen->format->Rmask, screen->format->Gmask, screen->format->Bmask, 0);
    SDL_Surface *output = SDL_CreateRGBSurfaceFrom(output_pixels, 3, 2, 32, 24,
        screen->format->Rmask, screen->format->Gmask, screen->format->Bmask, 0);
    if (!source || !output) return 15;
    rotate_frame(source, output);
    Uint32 expected_pixels[12] = {6, 5, 4, 0, 0, 0, 3, 2, 1, 0, 0, 0};
    int rotation_okay = memcmp(output_pixels, expected_pixels, sizeof(output_pixels)) == 0;
    SDL_FreeSurface(source); SDL_FreeSurface(output);
    if (!rotation_okay) return 16;
    /* Check the presented top/bottom corners after the panel rotation. */
    box(0, 0, WIDTH, HEIGHT, 18, 15, 22);
    box(0, HEIGHT - 1, WIDTH, 1, 238, 195, 112);
    present();
    Uint32 first, last;
    memcpy(&first, video->pixels, sizeof(first));
    memcpy(&last, (Uint8 *)video->pixels + (HEIGHT - 1) * video->pitch + (WIDTH - 1) * 4, sizeof(last));
    if (first != SDL_MapRGB(video->format, 238, 195, 112)
        || last != SDL_MapRGB(video->format, 18, 15, 22)) return 14;
    open_audio();
    if (!audio_open) return 3;
    SDL_LockAudio();
    music_position = music_length > 2048 ? music_length - 2048 : 0;
    SDL_UnlockAudio();
    SDL_Delay(160);
    SDL_LockAudio();
    Uint32 played = music_position;
    state.muted = 1;
    SDL_UnlockAudio();
    SDL_Delay(160);
    SDL_LockAudio();
    int muted_correctly = played > 0 && played < music_length / 2 && music_position == played;
    state.muted = 0;
    SDL_UnlockAudio();
    if (!muted_correctly) return 12;
    for (int i = 0; i < BUTTON_COUNT; i++) if (button_for(button_keys[i]) != i) return 4;
    on_title = 0;
    press(RIGHT); move_cursor(1000); held = 0;
    press(A); held = 0;
    TestSave expected = state;
    if (!write_save()) return 5;
    state.x = 1; state.y = 4; state.confirms = 77;
    if (load_save() != 1 || memcmp(&state, &expected, sizeof(state))) return 6;
    if (!write_save()) return 7;
    FILE *bad = fopen(save_path, "wb");
    if (!bad) return 8;
    fputs("corrupted checkpoint", bad); fclose(bad);
    if (load_save() != 2) return 9;
    unlink(backup_path);
    TestSave before = state;
    if (load_save() || memcmp(&state, &before, sizeof(state))) return 10;
    char screenshot[1200];
    render();
    snprintf(screenshot, sizeof(screenshot), "%s/test-screen.bmp", directory);
    if (SDL_SaveBMP(screen, screenshot) != 0) return 11;
    on_title = 1;
    render();
    snprintf(screenshot, sizeof(screenshot), "%s/title-screen.bmp", directory);
    if (SDL_SaveBMP(screen, screenshot) != 0) return 11;
    SDL_CloseAudio(); audio_open = 0;
    SDL_FreeWAV(music); music = NULL; music_length = 0;
    printf("PASS ARM input, looping audio callback, mute, atomic save, reload, backup recovery, corrupt-file rejection and 640x480 32-bit presentation, 180-degree rotation and padded row strides\n");
    return 0;
}

int main(int argc, char **argv) {
    int testing = argc == 3 && strcmp(argv[1], "--self-test") == 0;
    if (SDL_Init(SDL_INIT_VIDEO | SDL_INIT_TIMER | SDL_INIT_AUDIO) != 0) {
        fprintf(stderr, "SDL init failed: %s\n", SDL_GetError()); return 1;
    }
    video = SDL_SetVideoMode(WIDTH, HEIGHT, 32, SDL_HWSURFACE);
    if (!video) { fprintf(stderr, "Video failed: %s\n", SDL_GetError()); SDL_Quit(); return 1; }
    log_video();
    screen = SDL_CreateRGBSurface(SDL_SWSURFACE, WIDTH, HEIGHT, 32,
        video->format->Rmask, video->format->Gmask, video->format->Bmask, 0);
    if (!screen) { fprintf(stderr, "Frame buffer failed: %s\n", SDL_GetError()); SDL_Quit(); return 1; }
    rotated = SDL_CreateRGBSurface(SDL_SWSURFACE, WIDTH, HEIGHT, 32,
        video->format->Rmask, video->format->Gmask, video->format->Bmask, 0);
    if (!rotated) { fprintf(stderr, "Rotation buffer failed: %s\n", SDL_GetError()); SDL_FreeSurface(screen); SDL_Quit(); return 1; }
    SDL_ShowCursor(SDL_DISABLE);
    title = SDL_LoadBMP("assets/title.bmp");
    font = SDL_LoadBMP("assets/font.bmp");
    if (!title || !font) {
        fprintf(stderr, "Art load failed: %s\n", SDL_GetError()); SDL_Quit(); return 1;
    }
    SDL_SetColorKey(font, SDL_SRCCOLORKEY, SDL_MapRGB(font->format, 0, 0, 0));
    if (testing) { int result = self_test(argv[2]); SDL_FreeSurface(rotated); SDL_FreeSurface(screen); SDL_Quit(); return result; }
    const char *directory = getenv("HV_TEST_SAVE_DIR");
    if (!prepare_paths(directory ? directory : "saves")) {
        fprintf(stderr, "Save directory unavailable: %s\n", strerror(errno));
        snprintf(notice, sizeof(notice), "Save directory unavailable. Check SD card.");
    } else if (load_save()) snprintf(notice, sizeof(notice), "Previous test checkpoint restored.");
    open_audio();
    SDL_EnableKeyRepeat(0, 0);
    Uint32 b_since = 0;
    while (running) {
        Uint32 frame = SDL_GetTicks();
        SDL_Event event;
        while (SDL_PollEvent(&event)) {
            if (event.type == SDL_QUIT) running = 0;
            if (event.type == SDL_ACTIVEEVENT && !event.active.gain) held = 0;
            if (event.type != SDL_KEYDOWN && event.type != SDL_KEYUP) continue;
            int button = button_for(event.key.keysym.sym);
            if (button < 0) continue;
            if (event.type == SDL_KEYDOWN && !(held & (1u << button))) {
                press(button);
                if (button == B) b_since = frame;
            }
            if (event.type == SDL_KEYUP) held &= ~(1u << button);
        }
        if (!on_title && !paused && (held & (1u << B)) && frame - b_since > 1000) {
            paused = 1; quit_selected = 0; held = 0;
        }
        move_cursor(frame);
        render();
        Uint32 elapsed = SDL_GetTicks() - frame;
        if (elapsed < 33) SDL_Delay(33 - elapsed);
    }
    if (audio_open) SDL_CloseAudio();
    if (music) SDL_FreeWAV(music);
    SDL_FreeSurface(title); SDL_FreeSurface(font); SDL_FreeSurface(rotated); SDL_FreeSurface(screen); SDL_Quit();
    return 0;
}
