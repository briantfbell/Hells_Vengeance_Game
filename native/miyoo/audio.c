/* SDL 1.2 audio: looping score at selectable gain, four effects at source gain. */
#include "audio.h"
#include "build/music-manifest.h"
#include <SDL/SDL.h>
#include <stdio.h>
#include <errno.h>
#include <string.h>

static const char *effect_names[]={"dice","dice-pool","dice-short","dice-result","confirm","page","hit","sweep-hit","point-hit","hammer-hit","miss","heal","fire","spell","shock","swing","bow","bow-short","miss-tail","splash","gate-draw","gate-seal","fold","recall","back","saved","bolt","cloud","chain","crossbow","splinter","glass","ripple","basin","leaves","alarm","pin","heave","breath","timbers","growl","spines","embers","coffin","potion","grace","hallow","banish","glitter","bind","dominate","confuse","brace","maul-hit","smoke","flourish","rush","kindle","flare-hit","inferno-hit","chill","frost-hit","spark-hit","default"};
enum { EFFECT_COUNT=sizeof(effect_names)/sizeof(effect_names[0]), VOICES=4, FADE_SAMPLES=4096 };
typedef struct { Uint8 *data; Uint32 length; int failed; } Effect;
typedef struct { const Effect *effect; Uint32 position; } Voice;
static Effect effects[EFFECT_COUNT];
static Effect camp_embers; /* Borrows a suffix of the jail fire WAV. */
static Voice voices[VOICES];
static Uint8 *score;
static Uint32 score_length,score_position,callbacks,effect_plays;
static int audio_started,ready,music_muted,next_voice,music_percent=50,effects_percent=100;
static char score_cue[40]="title",last_error[256];
/* The renderer asks every frame. Retry a missing file on the next visit. */
static int failed_music=-1;
static int field_cue=-1;
static Uint32 field_position;
/* Only the main thread owns the field buffer while a battle plays. */
static Uint8 *field_score;
static Uint32 field_length;
/* About 186 ms at 22,050 Hz. The fade itself uses just 8 KiB. */
static Sint16 tail[FADE_SAMPLES];
static int fade_position=FADE_SAMPLES;
static int score_rest;
static int previous_gain=-1;
static int hidden,quiet;
static enum { EXIT_NONE, EXIT_FADE, EXIT_SILENT } exit_state;

static int valid_pcm(const SDL_AudioSpec *spec,Uint32 length) {
    return length>0 && length%2==0 && spec->freq==22050 && spec->channels==1 && spec->format==AUDIO_S16LSB;
}
static Sint16 score_sample(void) {
    int sample=0;
    if(!score_rest) {
        sample=((const Sint16 *)score)[score_position/2];
        score_position+=2;
        if(score_position==score_length)score_position=0;
    }
    if(fade_position<FADE_SAMPLES) {
        int i=fade_position++;
        sample=(tail[i]*(FADE_SAMPLES-i)+sample*i)/FADE_SAMPLES;
    }
    return (Sint16)sample;
}
static void capture_tail(void) {
    /* If another transition is in flight, keep its mixed sound. The read index
       into tail is always ahead of (or equal to) the write index. */
    for(int i=0;i<FADE_SAMPLES;i++)tail[i]=score_sample();
    fade_position=0;
}

static void callback(void *unused,Uint8 *stream,int length) {
    (void)unused;
    memset(stream,0,length);
    callbacks++;
    if(exit_state==EXIT_SILENT||(hidden&&quiet))return;
    if(score_length) {
        Sint16 *out=(Sint16 *)stream;
        int gain=music_muted?0:music_percent;
        int i=0;
        /* A level change can land at a waveform peak. Ease just the score
           over the first 128 samples (5.8 ms), leaving the voices alone. */
        if(previous_gain>=0&&previous_gain!=gain) {
            int n=length/2<128?length/2:128;
            for(;i<n;i++) {
                int level=previous_gain*(n-i)+gain*i;
                out[i]=(Sint16)(score_sample()*level/(100*n));
            }
        }
        for(;i<length/2;i++)out[i]=(Sint16)(score_sample()*gain/100);
        /* No audible previous level at startup or after a full score rest. */
        previous_gain=audio_started&&(!score_rest||fade_position<FADE_SAMPLES)?gain:-1;
    }
    for(int i=0;i<VOICES;i++)if(voices[i].effect) {
        Voice *voice=&voices[i];
        Uint32 count=voice->effect->length-voice->position;
        if(count>(Uint32)length)count=(Uint32)length;
        SDL_MixAudio(stream,voice->effect->data+voice->position,count,SDL_MIX_MAXVOLUME*effects_percent/100);
        voice->position+=count;
        if(voice->position>=voice->effect->length)voice->effect=NULL;
    }
    if(exit_state==EXIT_FADE||hidden!=quiet) {
        /* Fade the complete mix over one callback. While hidden, keep the
           device open but leave music, effects and any crossfade in place. */
        Sint16 *out=(Sint16 *)stream;
        int count=length/2,rising=!hidden&&exit_state!=EXIT_FADE;
        for(int i=0;i<count;i++)out[i]=(Sint16)(out[i]*(rising?i:count-1-i)/count);
        quiet=hidden;
        if(exit_state==EXIT_FADE)exit_state=EXIT_SILENT;
    }
}
static int error(const char *operation) {
    int saved_errno=errno;const char *detail=SDL_GetError();
    if(detail&&*detail)snprintf(last_error,sizeof(last_error),"%s: %s",operation,detail);
    else snprintf(last_error,sizeof(last_error),"%s: %s (errno %d)",operation,saved_errno?strerror(saved_errno):"driver returned no detail",saved_errno);
    fprintf(stderr,"Audio unavailable: %s\n",last_error);
    return 0;
}
int hv_audio_open(void) {
    if(ready)return 1;
    SDL_AudioSpec spec;
    if(!SDL_LoadWAV("assets/title.wav",&spec,&score,&score_length))return error("title.wav");
    if(!valid_pcm(&spec,score_length)){SDL_FreeWAV(score);score=NULL;score_length=0;SDL_SetError("Expected nonempty 22050 Hz mono S16 PCM");return error("title.wav");}
    spec.callback=callback;spec.samples=1024;spec.userdata=NULL;
    if(SDL_OpenAudio(&spec,NULL)!=0) {
        error("SDL_OpenAudio");SDL_FreeWAV(score);score=NULL;score_length=0;return 0;
    }
    previous_gain=-1;exit_state=EXIT_NONE;hidden=quiet=0;
    ready=1;score_rest=0;score_position=0;failed_music=-1;field_cue=-1;last_error[0]=0;
    memset(tail,0,sizeof(tail));fade_position=audio_started?0:FADE_SAMPLES;
    snprintf(score_cue,sizeof(score_cue),"title");
    char driver[64]={0};SDL_AudioDriverName(driver,sizeof(driver));
    fprintf(stderr,"Audio ready: driver=%s freq=%d format=%04x channels=%d samples=%d; music=%d%% effects=100%%\n",driver,spec.freq,spec.format,spec.channels,spec.samples,music_muted?0:music_percent);
    SDL_PauseAudio(audio_started?0:1);
    return 1;
}
void hv_audio_begin(void) {
    if(audio_started)return;
    audio_started=1;
    if(ready){fade_position=0;SDL_PauseAudio(0);}
}
void hv_audio_hidden(int hide) {
    if(!ready)return;
    SDL_LockAudio();
    hidden=!!hide;
    SDL_UnlockAudio();
}
/* Called with audio locked or paused. Do not start a fresh confirmation
   just to cut it off, but let any playing effects fade with the score. */
static int request_release(void) {
    if(quiet){exit_state=EXIT_SILENT;return 0;}
    int audible=previous_gain>0;
    for(int i=0;i<VOICES;i++)if(voices[i].effect) {
        if(!voices[i].position)voices[i].effect=NULL;
        else if(effects_percent)audible=1;
    }
    exit_state=audible?EXIT_FADE:EXIT_SILENT;
    return audible;
}
void hv_audio_release(void) {
    if(!ready||!audio_started||SDL_GetAudioStatus()!=SDL_AUDIO_PLAYING)return;
    SDL_LockAudio();
    int waiting=request_release();
    SDL_UnlockAudio();
    /* One 1024-frame period at 22050 Hz, with a little scheduling margin.
       A stopped or suspended backend may never call the mixer again. */
    Uint32 start=SDL_GetTicks();
    while(waiting&&SDL_GetTicks()-start<50) {
        SDL_Delay(2);
        SDL_LockAudio();
        waiting=exit_state==EXIT_FADE;
        SDL_UnlockAudio();
    }
}
void hv_audio_trim_field(void) {
    if(field_score)SDL_FreeWAV(field_score);
    field_score=NULL;field_length=0;
}
void hv_audio_close(void) {
    if(ready)SDL_CloseAudio();
    ready=0;
    audio_started=0;
    if(score)SDL_FreeWAV(score);
    hv_audio_trim_field();
    score=NULL;
    score_length=0;
    camp_embers=(Effect){0};
    for(int i=0;i<EFFECT_COUNT;i++){if(effects[i].data)SDL_FreeWAV(effects[i].data);effects[i]=(Effect){0};}
    memset(voices,0,sizeof(voices));
}
static int music_index(const char *cue) {
    for(int i=0;i<MUSIC_COUNT;i++)if(!strcmp(cue,music_names[i]))return i;
    return -1;
}
/* Let the outgoing score die away under the Senara Chronicle. Preserve
   the field return and leave both user gains and effect voices alone. */
static void rest_score(int rest) {
    if(score_rest==rest)return;
    SDL_LockAudio();
    if(audio_started)capture_tail();
    score_rest=rest;
    SDL_UnlockAudio();
}
int hv_audio_music(const char *cue) {
    if(!strcmp(cue,"senara-hush")) {
        if(!ready)return 0;
        rest_score(1);
        return 1;
    }
    int id=music_index(cue);
    if(id<0)return -1;
    if(!ready||failed_music==id)return 0;
    failed_music=-1;
    if(!strcmp(cue,score_cue)){rest_score(0);return 1;}
    int combat=!strncmp(cue,"combat-",7);
    /* Release the field buffer before reading any third track.
       A different destination cancels the cursor even if loading fails.
       A second battle theme preserves the cursor. */
    if(id!=field_cue) {
        hv_audio_trim_field();
        if(!combat)field_cue=-1;
    }
    Uint8 *next=field_score;Uint32 length=field_length;
    if(!next) {
        char path[100];snprintf(path,sizeof(path),"assets/%s.wav",cue);
        SDL_AudioSpec spec;
        if(!SDL_LoadWAV(path,&spec,&next,&length)){failed_music=id;return error(path);}
        if(!valid_pcm(&spec,length)){SDL_FreeWAV(next);failed_music=id;SDL_SetError("Expected nonempty 22050 Hz mono S16 PCM");return error(path);}
    }
    SDL_LockAudio();
    Uint8 *old=score;
    if(audio_started)capture_tail();
    /* Save the field cursor after the fade. Hold the already decoded
       generated track for a direct return, within the 2 MiB pair budget. */
    Uint32 position=0;
    if(combat) {
        if(strncmp(score_cue,"combat-",7)) {
            field_cue=music_index(score_cue);
            field_position=score_position;
            if(field_cue>=RECORDED_MUSIC_COUNT&&score_length<1100*1024&&length<2*1024*1024-score_length) {
                field_score=old;field_length=score_length;old=NULL;
            }
        }
    } else {
        if(id==field_cue&&id>=RECORDED_MUSIC_COUNT&&field_position<length)position=field_position;
        field_cue=-1;field_score=NULL;field_length=0;
    }
    score_rest=0;score=next;score_length=length;score_position=position;
    SDL_UnlockAudio();
    if(old)SDL_FreeWAV(old);
    snprintf(score_cue,sizeof(score_cue),"%s",cue);
    fprintf(stderr,"Music %s at %d percent (%lu bytes)\n",cue,music_muted?0:music_percent,(unsigned long)length);
    return 1;
}
static int effect_index(const char *kind) {
    for(int i=0;i<EFFECT_COUNT;i++)if(!strcmp(kind,effect_names[i]))return i;
    return EFFECT_COUNT-1;
}
static int is_advance_sound(const Effect *effect) {
    return effect==&effects[effect_index("confirm")]||effect==&effects[effect_index("page")];
}
int hv_audio_effect(const char *kind) {
    if(!ready)return 0;
    int camp=!strcmp(kind,"camp-embers");
    int index=effect_index(camp?"embers":kind);
    Effect *effect=&effects[index];
    if(effect->failed)return 0;
    if(!effect->data) {
        char path[100];snprintf(path,sizeof(path),"assets/sfx/%s.wav",effect_names[index]);SDL_AudioSpec spec;
        if(!SDL_LoadWAV(path,&spec,&effect->data,&effect->length)){effect->failed=1;return error(path);}
        if(!valid_pcm(&spec,effect->length)){SDL_FreeWAV(effect->data);effect->data=NULL;effect->length=0;effect->failed=1;SDL_SetError("Expected nonempty 22050 Hz mono S16 PCM");return error(path);}
    }
    /* Advancing dialogue can immediately roll dice or play a story effect.
       Replace only the last page or confirmation sound if it hasn't reached an SDL buffer yet. */
    int story=!strcmp(kind,"dice")||!strcmp(kind,"dice-pool")||!strcmp(kind,"dice-short")||
        !strcmp(kind,"hit")||!strcmp(kind,"spell")||!strcmp(kind,"shock")||!strcmp(kind,"fire")||!strcmp(kind,"splash")||
        !strcmp(kind,"splinter")||!strcmp(kind,"glass")||!strcmp(kind,"ripple")||!strcmp(kind,"growl")||!strcmp(kind,"coffin")||!strcmp(kind,"leaves")||!strcmp(kind,"basin")||
        !strcmp(kind,"bolt")||!strcmp(kind,"cloud")||!strcmp(kind,"chain")||!strcmp(kind,"gate-draw")||!strcmp(kind,"gate-seal")||!strcmp(kind,"fold")||!strcmp(kind,"recall");
    SDL_LockAudio();
    int last=(next_voice+VOICES-1)%VOICES;
    if(story&&!voices[last].position&&is_advance_sound(voices[last].effect))next_voice=last;
    else if(voices[next_voice].effect){
        /* A longer sound can outlive several text advances. Use an empty
           voice first. If all four are busy, retire an older chime for a
           new chime before cutting off the story sound. */
        int chosen=next_voice;
        for(int i=1;i<VOICES;i++){
            int slot=(next_voice+i)%VOICES;
            if(!voices[slot].effect){chosen=slot;break;}
            if(is_advance_sound(effect)&&is_advance_sound(voices[slot].effect)&&
               (!is_advance_sound(voices[chosen].effect)||voices[slot].position>voices[chosen].position))chosen=slot;
        }
        next_voice=chosen;
    }
    /* Start 180 ms into the wood crackle. Keep the playback cursor at zero
       until the first callback so a pending cue stays silent on exit. */
    const Uint32 start=180*22050/1000*2;
    if(camp&&effect->length>start){
        camp_embers=(Effect){effect->data+start,effect->length-start,0};
        effect=&camp_embers;
    }
    voices[next_voice]=(Voice){effect,0};next_voice=(next_voice+1)%VOICES;effect_plays++;
    SDL_UnlockAudio();
    return 1;
}
void hv_audio_mute_music(int muted) {
    if(ready)SDL_LockAudio();
    music_muted=!!muted;
    if(ready)SDL_UnlockAudio();
}
int hv_audio_volume(int percent) {
    if(percent<0||percent>100||percent%25)return 0;
    if(ready)SDL_LockAudio();
    /* Zero is a bus mute; retain its last nonzero setting for Native.mute(false). */
    if(percent)music_percent=percent;
    music_muted=percent==0;
    if(ready)SDL_UnlockAudio();
    return 1;
}
int hv_audio_effect_volume(int percent) {
    if(percent<0||percent>100||percent%25)return 0;
    if(ready)SDL_LockAudio();
    effects_percent=percent;
    if(ready)SDL_UnlockAudio();
    return 1;
}
size_t hv_audio_bytes(void) {
    size_t bytes=score_length+field_length+sizeof(tail);for(int i=0;i<EFFECT_COUNT;i++)bytes+=effects[i].length;return bytes;
}
void hv_audio_status(HVAudioStatus *status) {
    memset(status,0,sizeof(*status));if(ready)SDL_LockAudio();
    status->ready=ready;status->music_muted=music_muted;status->music_percent=music_muted?0:music_percent;status->effects_percent=effects_percent;status->callbacks=callbacks;status->effect_plays=effect_plays;status->bytes=hv_audio_bytes();
    SDL_AudioDriverName(status->driver,sizeof(status->driver));
    snprintf(status->cue,sizeof(status->cue),"%s",score_cue);snprintf(status->error,sizeof(status->error),"%s",last_error);
    if(ready)SDL_UnlockAudio();
}
int hv_audio_test_chime(void) {
    if(!ready&&!hv_audio_open())return 0;
    return hv_audio_effect("confirm");
}
static int nonzero(const Uint8 *data,size_t length) {
    for(size_t i=0;i<length;i++)if(data[i])return 1;
    return 0;
}
int hv_audio_self_test(void) {
    if(!ready||!score_length)return 0;
    Uint8 stream[4096];const int was_paused=SDL_GetAudioStatus()==SDL_AUDIO_PAUSED;SDL_PauseAudio(1);SDL_LockAudio();
    /* Check settled levels on synthetic loops without inheriting, or
       disturbing, a live score's gain, rest or transition. */
    int old_started=audio_started,old_gain=previous_gain,old_rest=score_rest;
    audio_started=0;previous_gain=-1;score_rest=0;
    Sint16 old_tail[FADE_SAMPLES];int old_fade=fade_position;
    memcpy(old_tail,tail,sizeof(tail));fade_position=FADE_SAMPLES;
    Uint8 *old_score=score;Uint32 old_length=score_length,old_position=score_position;int old_mute=music_muted,old_percent=music_percent,old_effect_percent=effects_percent,old_next=next_voice;effects_percent=100;
    Voice old_voices[VOICES];memcpy(old_voices,voices,sizeof(voices));char old_cue[sizeof(score_cue)];memcpy(old_cue,score_cue,sizeof(old_cue));
    Sint16 music_pcm[]={8000,-8000,16000,-16000,12000,-12000,4000,-4000},effect_pcm[]={6000,-6000,6000,-6000},clip_music[]={30000,-30000,30000,-30000},clip_effect[]={10000,-10000,10000,-10000};
    Effect synthetic_effect={(Uint8 *)effect_pcm,sizeof(effect_pcm),0},synthetic_clip={(Uint8 *)clip_effect,sizeof(clip_effect),0};
    int okay=nonzero(old_score,old_length);score=(Uint8 *)music_pcm;score_length=sizeof(music_pcm);score_position=4;memset(voices,0,sizeof(voices));SDL_UnlockAudio();
    const int levels[]={0,25,50,75,100};
    for(unsigned level=0;level<sizeof(levels)/sizeof(levels[0]);level++){
        Uint32 before=score_position;okay=hv_audio_volume(levels[level])&&okay;
        HVAudioStatus state;hv_audio_status(&state);okay=okay&&state.music_percent==levels[level]&&state.music_muted==(levels[level]==0)&&score_position==before&&score==(Uint8 *)music_pcm&&!memcmp(score_cue,old_cue,sizeof(old_cue));
        SDL_LockAudio();callback(NULL,stream,8);
        for(unsigned i=0;i<4;i++)okay=okay&&((Sint16 *)stream)[i]==music_pcm[(before/2+i)%8]*levels[level]/100;
        okay=okay&&score_position==(before+8)%score_length;SDL_UnlockAudio();
        /* The same full-strength effect contribution at every score level. */
        SDL_LockAudio();score_position=0;voices[0]=(Voice){&synthetic_effect,0};callback(NULL,stream,8);
        for(unsigned i=0;i<4;i++)okay=okay&&((Sint16 *)stream)[i]==music_pcm[i]*levels[level]/100+effect_pcm[i];
        okay=okay&&!voices[0].effect;SDL_UnlockAudio();
    }
    okay=hv_audio_volume(75)&&okay;Uint32 before_mute=score_position;hv_audio_mute_music(1);SDL_LockAudio();callback(NULL,stream,6);okay=okay&&!nonzero(stream,6)&&score_position==(before_mute+6)%score_length;SDL_UnlockAudio();
    Uint32 before_unmute=score_position;hv_audio_mute_music(0);HVAudioStatus restored;hv_audio_status(&restored);okay=okay&&restored.music_percent==75&&score_position==before_unmute;
    okay=hv_audio_volume(50)&&okay;SDL_LockAudio();score_position=score_length-2;callback(NULL,stream,8);okay=okay&&score_position==6&&((Sint16 *)stream)[0]==music_pcm[7]/2&&((Sint16 *)stream)[1]==music_pcm[0]/2;SDL_UnlockAudio();
    okay=hv_audio_volume(100)&&okay;SDL_LockAudio();score=(Uint8 *)clip_music;score_length=sizeof(clip_music);score_position=0;voices[0]=(Voice){&synthetic_clip,0};callback(NULL,stream,8);for(unsigned i=0;i<4;i++)okay=okay&&((Sint16 *)stream)[i]==(i%2?-32768:32767);memset(voices,0,sizeof(voices));SDL_UnlockAudio();
    SDL_LockAudio();
    capture_tail();
    score=(Uint8 *)music_pcm;score_length=sizeof(music_pcm);score_position=0;
    callback(NULL,stream,8);
    for(int i=0;i<4;i++)
        okay=okay&&((Sint16 *)stream)[i]==(clip_music[i]*(FADE_SAMPLES-i)+music_pcm[i]*i)/FADE_SAMPLES;
    int expected=(clip_music[0]*(FADE_SAMPLES-4)+music_pcm[4]*4)/FADE_SAMPLES;
    capture_tail();
    score_position=0;
    callback(NULL,stream,sizeof(stream));
    okay=okay&&((Sint16 *)stream)[0]==expected;
    callback(NULL,stream,sizeof(stream));
    callback(NULL,stream,8);
    okay=okay&&fade_position==FADE_SAMPLES&&!memcmp(stream,music_pcm,8);
    SDL_UnlockAudio();
    fprintf(stderr,"%s ARM 4096-sample crossfade, overlapping scene changes and exact return to full level\n",okay?"PASS":"FAIL");
    okay=!hv_audio_volume(-25)&&!hv_audio_volume(26)&&!hv_audio_volume(125)&&okay;
    okay=hv_audio_volume(0)&&okay;
    /* Real generated effect WAVs must also remain audible with the score off. */
    for(int i=0;i<EFFECT_COUNT;i++) {
        if(!hv_audio_effect(effect_names[i])){okay=0;break;}
        SDL_LockAudio();memset(voices,0,sizeof(voices));voices[0]=(Voice){&effects[i],0};callback(NULL,stream,sizeof(stream));okay=okay&&nonzero(stream,sizeof(stream));memset(voices,0,sizeof(voices));SDL_UnlockAudio();
    }
    /* Compare one-buffer and boundary cases at the real 1024-frame size.
       The device is paused and the score muted during these callback probes. */
    const Uint32 block=sizeof(stream)/2;
    const struct { const char *advance, *next; } pairs[]={
        {"confirm","dice"},{"confirm","dice-pool"},{"confirm","dice-short"},
        {"page","dice"},{"page","splash"},{"page","coffin"}
    };
    for(unsigned i=0;i<sizeof(pairs)/sizeof(pairs[0])&&okay;i++){
        const Effect *chime=&effects[effect_index(pairs[i].advance)];
        const Effect *next=&effects[effect_index(pairs[i].next)];
        if(chime->length<2*block||next->length<block){okay=0;break;}
        okay=hv_audio_effect(pairs[i].advance)&&hv_audio_effect(pairs[i].next);
        callback(NULL,stream,block);
        okay=okay&&!memcmp(stream,next->data,block);
        memset(voices,0,sizeof(voices));
        okay=okay&&hv_audio_effect(pairs[i].advance);
        callback(NULL,stream,block);
        okay=okay&&!memcmp(stream,chime->data,block);
        okay=okay&&hv_audio_effect(pairs[i].next);
        callback(NULL,stream,block);
        memcpy(stream+block,chime->data+block,block);
        SDL_MixAudio(stream+block,next->data,block,SDL_MIX_MAXVOLUME);
        okay=okay&&!memcmp(stream,stream+block,block);
        memset(voices,0,sizeof(voices));
    }
    fprintf(stderr,"%s SDL pending confirmation, single chime and next-buffer dice mix\n",okay?"PASS":"FAIL");
    /* Four quick confirmations must leave the second splash drop intact.
       Space the chimes two callbacks apart, then saturate all four voices. */
    const Effect *chime=&effects[effect_index("confirm")];
    const Effect *splash=&effects[effect_index("splash")];
    if(splash->length<11*block||chime->length<3*block||chime->length>4*block)okay=0;
    for(int burst=0;burst<=1&&okay;burst++){
        okay=hv_audio_effect("splash");
        for(int step=0;step<=10;step++){
            for(int tap=1;tap<=4;tap++)if(step==(burst?2:tap*2))okay=okay&&hv_audio_effect("confirm");
            callback(NULL,stream,block);
        }
        memcpy(stream+block,splash->data+10*block,block);
        /* At step ten the final spaced chime still has two blocks to play. */
        if(!burst)SDL_MixAudio(stream+block,chime->data+2*block,block,SDL_MIX_MAXVOLUME);
        okay=okay&&nonzero(splash->data+10*block,block)&&!memcmp(stream,stream+block,block);
        memset(voices,0,sizeof(voices));
    }
    fprintf(stderr,"%s SDL splash survives spaced and simultaneous confirmations\n",okay?"PASS":"FAIL");
    okay=hv_audio_volume(0)&&okay;
    for(unsigned level=0;level<sizeof(levels)/sizeof(levels[0]);level++){
        okay=hv_audio_effect_volume(levels[level])&&okay;
        HVAudioStatus state;hv_audio_status(&state);okay=okay&&state.effects_percent==levels[level];
        SDL_LockAudio();memset(voices,0,sizeof(voices));voices[0]=(Voice){&synthetic_effect,0};callback(NULL,stream,8);
        for(unsigned i=0;i<4;i++)okay=okay&&((Sint16 *)stream)[i]==effect_pcm[i]*levels[level]/100;
        okay=okay&&!voices[0].effect;SDL_UnlockAudio();
    }
    okay=!hv_audio_effect_volume(-1)&&!hv_audio_effect_volume(26)&&!hv_audio_effect_volume(125)&&okay;
    SDL_LockAudio();
    audio_started=old_started;previous_gain=old_gain;score_rest=old_rest;
    score=old_score;score_length=old_length;score_position=old_position;music_muted=old_mute;music_percent=old_percent;effects_percent=old_effect_percent;next_voice=old_next;memcpy(voices,old_voices,sizeof(voices));memcpy(tail,old_tail,sizeof(tail));fade_position=old_fade;SDL_UnlockAudio();SDL_PauseAudio(was_paused?1:0);
    fprintf(stderr,"%s ARM music levels 0/25/50/75/100, exact PCM gain, continuous phase, saturated clipping and full-strength independent effects\n",okay?"PASS":"FAIL");
    fprintf(stderr,"%s ARM looping music, music mute, and %d non-silent sound effects mixed independently\n",okay?"PASS":"FAIL",EFFECT_COUNT);
    fprintf(stderr,"%s ARM independent effects levels 0/25/50/75/100, exact PCM gain and continuous effect cursor\n",okay?"PASS":"FAIL");
    return okay;
}
