/* Compile instead of audio.c and run beside the staged assets with SDL's
 * dummy audio driver. The paused callback reads only the real score WAVs. */
#include "../audio.c"
#undef main
#define CHECK(test) do { if (!(test)) { fprintf(stderr, "Failed %s at %d\n", #test, __LINE__); return 1; } } while (0)

int main(void) {
    CHECK(!SDL_Init(SDL_INIT_AUDIO));
    CHECK(hv_audio_open());
    hv_audio_begin();
    SDL_PauseAudio(1);
    CHECK(hv_audio_volume(100));
    CHECK(hv_audio_music("ambient") && !score_position);
    size_t bytes = hv_audio_bytes();
    CHECK(score_length > 65536);
    score_position = score_length - 2048;
    Sint16 out[1024];
    const char *battles[] = { "combat-2", "combat-3", "combat-1" };
    for (int i = 0; i < 3; i++) {
        Uint32 resume = (score_position + sizeof(tail)) % score_length;
        CHECK(hv_audio_music(battles[i]) && !score_position);
        /* Interrupt a live transition, then try two longer battles. */
        for (int j = 0; j < 1 + i * 6; j++) callback(NULL, (Uint8 *)out, sizeof(out));
        CHECK(hv_audio_music("ambient") && score_position == resume);
        CHECK(hv_audio_bytes() == bytes);
        CHECK(hv_audio_music("ambient") && score_position == resume);
        for (unsigned j = 0; j < FADE_SAMPLES; j += 1024) callback(NULL, (Uint8 *)out, sizeof(out));
        CHECK(fade_position == FADE_SAMPLES);
        Uint32 start = score_position;
        CHECK(start + sizeof(out) <= score_length);
        callback(NULL, (Uint8 *)out, sizeof(out));
        CHECK(!memcmp(out, score + start, sizeof(out)));
    }
    CHECK(hv_audio_music("combat-2"));
    CHECK(hv_audio_music("cavern") && !score_position);
    CHECK(hv_audio_music("ambient") && !score_position);
    CHECK(hv_audio_music("temple") && !score_position);
    CHECK(hv_audio_music("silver-star-battle") && !score_position);
    CHECK(hv_audio_music("temple") && !score_position);
    CHECK(hv_audio_music("guapo_party_boat") && !score_position);
    CHECK(hv_audio_music("ambient") && !score_position);
    CHECK(hv_audio_music("combat-1"));
    /* Simulate a missing destination without modifying the staged WAVs. */
    int missing = music_index("city");
    CHECK(missing >= 0);
    const char *name = music_names[missing];
    music_names[missing] = "absent-test-cue";
    for (int i = 0; i < 300; i++) CHECK(!hv_audio_music("absent-test-cue"));
    music_names[missing] = name;
    CHECK(hv_audio_music("ambient") && !score_position);
    CHECK(hv_audio_music("combat-1"));
    hv_audio_close();
    CHECK(hv_audio_open());
    CHECK(hv_audio_music("ambient") && !score_position);
    hv_audio_close();
    SDL_Quit();
    puts("PASS SDL battle return, loop wrap, cache size, destination change and restart");
    return 0;
}
