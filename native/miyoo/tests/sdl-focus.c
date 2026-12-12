/* Test-only entry point. Compile in place of main.c and stage sdl-focus.js
 * as checks.js with SDL's dummy drivers. All events go through the game's
 * normal event loop. Neither this shim nor a test binding ships. */
#define _POSIX_C_SOURCE 200809L
#include <SDL/SDL.h>
static int test_poll(SDL_Event *event);
#define SDL_PollEvent test_poll
#include "../main.c"
#undef SDL_PollEvent

static int test_poll(SDL_Event *event) {
    JSValue global = JS_GetGlobalObject(ctx);
    JSValue queue = JS_GetPropertyStr(ctx, global, "testEvents");
    if (JS_IsString(queue)) {
        const char *seq = JS_ToCString(ctx, queue);
        JS_SetPropertyStr(ctx, global, "testEvents", JS_UNDEFINED);
        for (const char *s = seq; s && *s; s++) {
            SDL_Event e = {0};
            if (*s == 'q') e.type = SDL_QUIT;
            else if (strchr("fFaAmM", *s)) {
                e.type = SDL_ACTIVEEVENT;
                e.active.gain = *s >= 'A' && *s <= 'Z';
                e.active.state = (*s == 'a' || *s == 'A') ? SDL_APPACTIVE :
                                 (*s == 'm' || *s == 'M') ? SDL_APPMOUSEFOCUS : SDL_APPINPUTFOCUS;
            } else {
                int id = *s == 'r' || *s == 'R' ? 3 : *s == 'x' ? 10 : *s - '0';
                if (id < 0 || id > 10) { failed = 1; break; }
                e.type = *s == 'R' ? SDL_KEYUP : SDL_KEYDOWN;
                e.key.state = e.type == SDL_KEYUP ? SDL_RELEASED : SDL_PRESSED;
                e.key.keysym.sym = button_keys[id];
                if (*s != 'r' && *s != 'R') {
                    if (SDL_PushEvent(&e) < 0) failed = 1;
                    e.type = SDL_KEYUP;
                    e.key.state = SDL_RELEASED;
                }
            }
            if (SDL_PushEvent(&e) < 0) failed = 1;
        }
        JS_FreeCString(ctx, seq);
    }
    JS_FreeValue(ctx, queue);
    JS_FreeValue(ctx, global);
    return SDL_PollEvent(event);
}
