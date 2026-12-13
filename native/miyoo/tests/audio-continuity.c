/* Compile instead of audio.c and run beside the staged assets with SDL's
 * dummy audio driver. The paused callback reads the staged music and effect WAVs. */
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
    const Uint8 *ambient=score;
    const char *battles[] = { "combat-2", "combat-3", "combat-1" };
    for (int i = 0; i < 3; i++) {
        Uint32 resume = (score_position + sizeof(tail)) % score_length;
        CHECK(hv_audio_music(battles[i]) && !score_position);
        CHECK(field_score==ambient && hv_audio_bytes()==bytes+score_length);
        /* Interrupt a live transition, then try two longer battles. */
        for (int j = 0; j < 1 + i * 6; j++) callback(NULL, (Uint8 *)out, sizeof(out));
        CHECK(hv_audio_music("ambient") && score_position == resume);
        CHECK(score==ambient && !field_score && hv_audio_bytes()==bytes);
        CHECK(hv_audio_music("ambient") && score_position == resume);
        for (unsigned j = 0; j < FADE_SAMPLES; j += 1024) callback(NULL, (Uint8 *)out, sizeof(out));
        CHECK(fade_position == FADE_SAMPLES);
        Uint32 start = score_position;
        CHECK(start + sizeof(out) <= score_length);
        callback(NULL, (Uint8 *)out, sizeof(out));
        CHECK(!memcmp(out, score + start, sizeof(out)));
    }
    /* A large incoming atlas or a second battle theme frees the PCM.
       The saved position still applies if play returns to the same field. */
    for(int change=0;change<2;change++){
        Uint32 resume=(score_position+sizeof(tail))%score_length;
        CHECK(hv_audio_music("combat-1") && field_score);
        if(change)CHECK(hv_audio_music("combat-2") && !score_position);
        else hv_audio_trim_field();
        CHECK(!field_score && !field_length && hv_audio_bytes()==sizeof(tail)+score_length);
        CHECK(hv_audio_music("ambient") && score_position==resume && hv_audio_bytes()==bytes);
    }
    for(unsigned i=0;i<FADE_SAMPLES;i+=1024)callback(NULL,(Uint8 *)out,sizeof(out));
    puts("PASS SDL direct field reuse, eviction and resume after a second battle cue");
    /* Wrap Off in both directions while a field track is already playing.
       Rapid changes in one buffer should only ease to the last selection. */
    score_position=score_length-128;
    int previous=100;
    const int levels[]={0,100,25,50,75,75,100};
    for(unsigned k=0;k<sizeof(levels)/sizeof(levels[0]);k++) {
        Uint32 start=score_position;
        int gain=levels[k];
        CHECK(hv_audio_volume(50) && hv_audio_volume(gain));
        HVAudioStatus status;
        hv_audio_status(&status);
        CHECK(status.music_percent==gain && status.music_muted==(gain==0));
        CHECK(score_position==start);
        callback(NULL,(Uint8 *)out,sizeof(out));
        CHECK(score_position==(start+sizeof(out))%score_length);
        for(int i=0;i<1024;i++) {
            int sample=((const Sint16 *)score)[(start/2+i)%(score_length/2)];
            int level=i<128 ? previous*(128-i)+gain*i : gain*128;
            CHECK(out[i]==sample*level/12800);
        }
        previous=gain;
    }
    puts("PASS SDL music gain ramp, loop wrap and exact return to selected level");
    /* Senara's Chronicle fades the battle to rest and retains the field cursor. */
    Uint32 resume=(score_position+sizeof(tail))%score_length;
    CHECK(hv_audio_music("combat-3"));
    callback(NULL,(Uint8 *)out,sizeof(out));
    size_t held_bytes=hv_audio_bytes();
    CHECK(hv_audio_music("senara-hush"));
    Uint32 held_position=score_position;
    for(int i=0;i<9;i++){
        CHECK(hv_audio_music("senara-hush"));
        callback(NULL,(Uint8 *)out,sizeof(out));
        if(i==0)CHECK(out[0]==tail[0]);
        if(i>=4)for(int j=0;j<1024;j++)CHECK(out[j]==0);
    }
    CHECK(score_position==held_position && hv_audio_bytes()==held_bytes);
    CHECK(hv_audio_volume(0));
    CHECK(hv_audio_music("ambient") && score_position==resume);
    CHECK(hv_audio_bytes()==bytes);
    callback(NULL,(Uint8 *)out,sizeof(out));
    for(int j=0;j<1024;j++)CHECK(out[j]==0);
    CHECK(hv_audio_volume(100));
    CHECK(hv_audio_music("senara-hush"));
    CHECK(hv_audio_music("ambient"));
    for(int i=0;i<5;i++)callback(NULL,(Uint8 *)out,sizeof(out));
    CHECK(!memcmp(out,score+score_position-sizeof(out),sizeof(out)));
    CHECK(hv_audio_music("senara-hush"));
    CHECK(hv_audio_music("city") && !score_position);
    CHECK(hv_audio_music("combat-2"));
    CHECK(hv_audio_music("cavern") && !score_position && !field_score);
    CHECK(hv_audio_music("ambient") && !score_position);
    CHECK(hv_audio_music("temple") && !score_position);
    CHECK(hv_audio_music("silver-star-battle") && !score_position);
    CHECK(hv_audio_music("temple") && !score_position);
    CHECK(hv_audio_music("combat-1") && !field_score);
    CHECK(hv_audio_music("guapo_party_boat") && !score_position);
    CHECK(hv_audio_music("ambient") && !score_position);
    CHECK(hv_audio_music("combat-1"));
    /* Simulate a missing destination without modifying the staged WAVs. */
    int missing = music_index("city");
    CHECK(missing >= 0);
    const char *name = music_names[missing];
    music_names[missing] = "absent-test-cue";
    for (int i = 0; i < 300; i++) CHECK(!hv_audio_music("absent-test-cue"));
    CHECK(!field_score && !field_length);
    music_names[missing] = name;
    CHECK(hv_audio_music("ambient") && !score_position);
    /* Exit during a chime. Continue both signals into one fading buffer,
       leave a queued Back sound unheard and stay silent until restart. */
    for(int i=0;i<5;i++)callback(NULL,(Uint8 *)out,sizeof(out));
    CHECK(hv_audio_effect("confirm"));
    callback(NULL,(Uint8 *)out,sizeof(out));
    Sint16 mixed[1024];
    const Effect *chime=&effects[effect_index("confirm")];
    CHECK(score_position+sizeof(out)<=score_length && chime->length>=2*sizeof(out));
    memcpy(mixed,score+score_position,sizeof(out));
    SDL_MixAudio((Uint8 *)mixed,chime->data+sizeof(out),sizeof(out),SDL_MIX_MAXVOLUME);
    CHECK(hv_audio_effect("back"));
    CHECK(request_release());
    callback(NULL,(Uint8 *)out,sizeof(out));
    for(int i=0;i<1024;i++)CHECK(out[i]==mixed[i]*(1023-i)/1024);
    CHECK(nonzero((Uint8 *)out,sizeof(out)));
    callback(NULL,(Uint8 *)out,sizeof(out));
    CHECK(!nonzero((Uint8 *)out,sizeof(out)));
    CHECK(hv_audio_music("combat-1"));
    CHECK(hv_audio_music("senara-hush"));
    CHECK(hv_audio_volume(0));
    hv_audio_close();
    CHECK(hv_audio_open());
    CHECK(!score_rest);
    CHECK(hv_audio_music("ambient") && !score_position);
    hv_audio_begin();
    SDL_PauseAudio(1);
    callback(NULL,(Uint8 *)out,sizeof(out));
    for(int i=0;i<1024;i++)CHECK(out[i]==0);
    /* The camp starts at 180 ms in the jail WAV. Compare every sample,
       including the final partial block. Loading the full cue uses no more PCM. */
    const size_t base=hv_audio_bytes();
    for(int camp=1;camp>=0;camp--){
        CHECK(hv_audio_effect(camp?"camp-embers":"embers"));
        const Effect *fire=&effects[effect_index("embers")];
        Uint32 first=camp?180*22050/1000*2:0;
        CHECK(fire->data && fire->length>first && hv_audio_bytes()==base+fire->length);
        for(Uint32 at=first;at<fire->length;at+=sizeof(out)){
            Uint32 bytes=fire->length-at;
            if(bytes>sizeof(out))bytes=sizeof(out);
            callback(NULL,(Uint8 *)out,sizeof(out));
            CHECK(!memcmp(out,fire->data+at,bytes));
            CHECK(!nonzero((Uint8 *)out+bytes,sizeof(out)-bytes));
        }
    }
    CHECK(hv_audio_effect("camp-embers"));
    CHECK(!request_release());
    puts("PASS SDL camp and jail share one WAV, start at exact offsets and cancel pending sound on exit");
    hv_audio_close();
    CHECK(hv_audio_open() && hv_audio_volume(100));
    hv_audio_begin();
    SDL_PauseAudio(1);
    callback(NULL,(Uint8 *)out,sizeof(out));
    CHECK(nonzero((Uint8 *)out,sizeof(out)));
    CHECK(hv_audio_music("ambient") && hv_audio_music("combat-2") && field_score);
    /* Lose visibility during a crossfade and a confirmation. Compare each
       edge with the same score and effect samples at the saved gains. */
    CHECK(hv_audio_effect("confirm"));
    chime=&effects[effect_index("confirm")];
    CHECK(chime->length>=2*sizeof(out));
    const size_t active_bytes=hv_audio_bytes();
    for(int rise=0;rise<=1;rise++){
        hv_audio_hidden(!rise);
        for(int i=0;i<1024;i++){
            int j=rise*1024+i;
            mixed[i]=(Sint16)((tail[j]*(FADE_SAMPLES-j)+((Sint16 *)score)[j]*j)/FADE_SAMPLES);
        }
        SDL_MixAudio((Uint8 *)mixed,chime->data+rise*sizeof(out),sizeof(out),SDL_MIX_MAXVOLUME);
        callback(NULL,(Uint8 *)out,sizeof(out));
        CHECK(nonzero((Uint8 *)out,sizeof(out)));
        for(int i=0;i<1024;i++)CHECK(out[i]==mixed[i]*(rise?i:1023-i)/1024);
        if(!rise){
            for(int k=0;k<10;k++){
                hv_audio_hidden(1);
                callback(NULL,(Uint8 *)out,sizeof(out));
                CHECK(!nonzero((Uint8 *)out,sizeof(out)));
            }
            CHECK(score_position==sizeof(out) && fade_position==1024);
        }
    }
    CHECK(field_score && hv_audio_bytes()==active_bytes);
    hv_audio_hidden(1);
    callback(NULL,(Uint8 *)out,sizeof(out));
    CHECK(!request_release()); /* Exit from silence cannot replay the last sound. */
    hv_audio_close();
    CHECK(hv_audio_open());
    hv_audio_begin();
    SDL_PauseAudio(1);
    callback(NULL,(Uint8 *)out,sizeof(out));
    CHECK(nonzero((Uint8 *)out,sizeof(out)));
    puts("PASS SDL background fade, frozen crossfade and effect, resume and silent exit");
    hv_audio_close();
    CHECK(!field_score && !field_length && hv_audio_bytes()==sizeof(tail));
    SDL_Quit();
    puts("PASS SDL player exit fades one mixed buffer and resets on reopen");
    puts("PASS SDL battle return, loop wrap, cache size, destination change and restart");
    return 0;
}
