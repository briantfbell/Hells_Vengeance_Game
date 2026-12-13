#ifndef HV_AUDIO_H
#define HV_AUDIO_H
#include <stddef.h>
#include <stdint.h>
typedef struct {
    int ready, music_muted, music_percent, effects_percent;
    uint32_t callbacks, effect_plays;
    size_t bytes;
    char driver[64], cue[40], error[256];
} HVAudioStatus;
int hv_audio_open(void);
void hv_audio_begin(void);
void hv_audio_hidden(int hide);
void hv_audio_release(void);
void hv_audio_close(void);
int hv_audio_music(const char *cue);
int hv_audio_effect(const char *kind);
void hv_audio_mute_music(int muted);
int hv_audio_volume(int percent);
int hv_audio_effect_volume(int percent);
void hv_audio_status(HVAudioStatus *status);
size_t hv_audio_bytes(void);
/* Main thread only. Free the inactive field WAV and keep its cursor. */
void hv_audio_trim_field(void);
int hv_audio_self_test(void);
int hv_audio_test_chime(void);
#endif
