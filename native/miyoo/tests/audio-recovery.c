/* Run with SDL_AUDIODRIVER=dummy in an empty temporary directory.
 * Compile with audio.c and SDL 1.2 after generating build/music-manifest.h. */
#include "../audio.h"
#include <SDL/SDL.h>
#include <stdio.h>
#include <string.h>
#ifdef _WIN32
#include <direct.h>
#define create_assets() _mkdir("assets")
#else
#include <sys/stat.h>
#include <unistd.h>
#define create_assets() mkdir("assets", 0700)
#endif
#undef main

#define CHECK(expr) do { if (!(expr)) { fprintf(stderr, "Failed: %s (line %d)\n", #expr, __LINE__); return 1; } } while (0)

/* 1024 mono frames. A valid WAV at the wrong rate exercises format rejection. */
static int fixture(const char *path, int valid) {
    unsigned char wav[44 + 2048] = {
        'R','I','F','F',36,8,0,0,'W','A','V','E','f','m','t',' ',16,0,0,0,1,0,1,0,
        34,86,0,0,68,172,0,0,2,0,16,0,'d','a','t','a',0,8,0,0
    };
    if (!valid) { wav[24] = 17; wav[25] = 43; wav[28] = 34; wav[29] = 86; }
    FILE *file = fopen(path, "wb");
    if (!file) return 0;
    size_t bytes = fwrite(wav, 1, sizeof(wav), file);
    return !fclose(file) && bytes == sizeof(wav);
}

int main(void) {
    /* Refuse to write into an existing game or staged assets directory. */
    CHECK(!create_assets());
    CHECK(fixture("assets/title.wav", 1));
    CHECK(!SDL_Init(SDL_INIT_AUDIO));
    CHECK(hv_audio_open());
    hv_audio_begin();
    CHECK(hv_audio_music("ambient") == 0);
    CHECK(fixture("assets/ambient.wav", 1));
    /* The restored file must not be reopened on every render. */
    for (int i = 0; i < 300; ++i) CHECK(hv_audio_music("ambient") == 0);
    HVAudioStatus status;
    hv_audio_status(&status);
    CHECK(status.ready && !strcmp(status.cue, "title"));
    CHECK(hv_audio_music("title") == 1);
    CHECK(hv_audio_music("ambient") == 1);
    CHECK(fixture("assets/city.wav", 0));
    CHECK(hv_audio_music("city") == 0);
    CHECK(fixture("assets/city.wav", 1));
    CHECK(hv_audio_music("city") == 0);
    hv_audio_close();
    CHECK(hv_audio_open());
    CHECK(SDL_GetAudioStatus() == SDL_AUDIO_PAUSED);
    hv_audio_begin();
    CHECK(hv_audio_music("city") == 1);
    hv_audio_status(&status);
    CHECK(status.ready && !strcmp(status.cue, "city"));
    CHECK(SDL_GetAudioStatus() == SDL_AUDIO_PLAYING);
    hv_audio_close();
    SDL_Quit();
    CHECK(!remove("assets/title.wav") && !remove("assets/ambient.wav") && !remove("assets/city.wav"));
#ifdef _WIN32
    CHECK(!_rmdir("assets"));
#else
    CHECK(!rmdir("assets"));
#endif
    puts("PASS SDL cue recovery, retry suppression and restart");
    return 0;
}
