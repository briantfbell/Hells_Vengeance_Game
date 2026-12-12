#ifndef HV_BATTERY_PROVIDER_H
#define HV_BATTERY_PROVIDER_H
/* Read Onion's already-produced RAM caches; never touch device nodes or spawn
 * axp_test. Verified on the installed Onion4.3.1-1 source contracts:
 * https://github.com/OnionUI/Onion/blob/v4.3.1-1/src/common/system/battery.h
 * https://github.com/OnionUI/Onion/blob/v4.3.1-1/src/batmon/batmon.c
 * Mini Plus keeps0..100 in percBat while charging; its charging flag is in the
 * existing .axp_result JSON. Legacy500 means charging with unknown percentage. */
#include <ctype.h>
#include <errno.h>
#include <fcntl.h>
#include <limits.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/stat.h>
#include <unistd.h>

typedef struct { int available,percent,charging; } HVBatteryStatus;
static HVBatteryStatus hv_battery_cached={0,-1,-1};
static char hv_battery_directory[900]="/tmp";
static uint32_t hv_battery_polled_at,hv_battery_polls;
static int hv_battery_has_sample;
static void hv_battery_configure(int testing,const char *sample_directory){
    const char *directory=testing&&sample_directory?sample_directory:"/tmp";
    hv_battery_directory[0]=0;
    if(directory[0]=='/'&&strlen(directory)<sizeof(hv_battery_directory))snprintf(hv_battery_directory,sizeof(hv_battery_directory),"%s",directory);
    hv_battery_cached=(HVBatteryStatus){0,-1,-1};hv_battery_has_sample=0;hv_battery_polled_at=0;hv_battery_polls=0;
}
static int hv_battery_read_cache(const char *name,char *buffer,size_t capacity){
    if(!hv_battery_directory[0])return 0;
    char filename[1024];int size=snprintf(filename,sizeof(filename),"%s/%s",hv_battery_directory,name);if(size<0||(size_t)size>=sizeof(filename))return 0;
    int fd=open(filename,O_RDONLY|O_NONBLOCK|O_CLOEXEC);if(fd<0)return 0;
    struct stat status;if(fstat(fd,&status)||!S_ISREG(status.st_mode)||status.st_size<0||(uint64_t)status.st_size>=capacity){close(fd);return 0;}
    ssize_t count;do{count=read(fd,buffer,capacity-1);}while(count<0&&errno==EINTR);
    char extra;ssize_t trailing=read(fd,&extra,1);close(fd);
    if(count<=0||trailing!=0||memchr(buffer,0,(size_t)count))return 0;
    buffer[count]=0;return 1;
}
static void hv_battery_space(const char **cursor){while(isspace((unsigned char)**cursor))(*cursor)++;}
static int hv_battery_integer(const char **cursor,int *value){
    hv_battery_space(cursor);char *end;errno=0;long number=strtol(*cursor,&end,10);
    if(end==*cursor||errno==ERANGE||number<INT_MIN||number>INT_MAX)return 0;
    *cursor=end;*value=(int)number;return 1;
}
static int hv_battery_token(const char **cursor,char token){hv_battery_space(cursor);if(**cursor!=token)return 0;(*cursor)++;return 1;}
static int hv_battery_field(const char **cursor,char *key,size_t capacity){
    if(!hv_battery_token(cursor,'"'))return 0;size_t length=0;
    while(**cursor&&**cursor!='"'){if(!isalpha((unsigned char)**cursor)||length+1>=capacity)return 0;key[length++]=*(*cursor)++;}
    key[length]=0;return hv_battery_token(cursor,'"')&&hv_battery_token(cursor,':');
}
static int hv_battery_percentage(const char *text,int *percent){
    const char *cursor=text;int value;if(!hv_battery_integer(&cursor,&value))return 0;hv_battery_space(&cursor);
    if(*cursor||!((value>=0&&value<=100)||value==500))return 0;*percent=value;return 1;
}
static int hv_battery_axp(const char *text,int *percent,int *charging){
    const char *cursor=text;int battery=-1,charge=-1,seen=0;if(!hv_battery_token(&cursor,'{'))return 0;
    for(int i=0;i<3;i++){
        char key[16];int value,bit=0;if(!hv_battery_field(&cursor,key,sizeof(key))||!hv_battery_integer(&cursor,&value))return 0;
        if(!strcmp(key,"battery")){bit=1;battery=value;}else if(!strcmp(key,"voltage")){bit=2;if(value<0)return 0;}else if(!strcmp(key,"charging")){bit=4;charge=value;}else return 0;
        if(seen&bit)return 0;seen|=bit;hv_battery_space(&cursor);if(*cursor=='}'){cursor++;break;}if(!hv_battery_token(&cursor,','))return 0;
        if(i==2)return 0;
    }
    hv_battery_space(&cursor);if(*cursor||!(seen&4)||charge<0||charge>3)return 0;
    *percent=battery>=0&&battery<=100?battery:-1;*charging=charge==3;return 1;
}
static HVBatteryStatus hv_battery_status(uint32_t now){
    if(hv_battery_has_sample&&(uint32_t)(now-hv_battery_polled_at)<1000)return hv_battery_cached;
    hv_battery_has_sample=1;hv_battery_polled_at=now;hv_battery_polls++;HVBatteryStatus state={0,-1,-1};
    char text[256];int reported=-1,axp_percent=-1,charging=-1;
    if(hv_battery_read_cache("percBat",text,sizeof(text)))hv_battery_percentage(text,&reported);
    if(hv_battery_read_cache(".axp_result",text,sizeof(text)))hv_battery_axp(text,&axp_percent,&charging);
    state.percent=reported>=0&&reported<=100?reported:axp_percent;state.charging=reported==500?1:charging;
    state.available=state.percent>=0||state.charging>=0;hv_battery_cached=state;return state;
}

/* Test-only RAM fixture writer. Called only by the host's --self-test foundation;
 * normal battery reads never write files. No SD-card paths are used here. */
static int hv_battery_test_file(const char *directory,const char *name,const char *contents){
    char filename[1024];int size=snprintf(filename,sizeof(filename),"%s/%s",directory,name);if(size<0||(size_t)size>=sizeof(filename))return 0;
    FILE *file=fopen(filename,"wb");if(!file)return 0;size_t length=strlen(contents);int okay=fwrite(contents,1,length,file)==length;if(fclose(file))okay=0;return okay;
}
static int hv_battery_self_test(void){
    char directory[]="/tmp/hv-battery-test-XXXXXX";if(!mkdtemp(directory))return 0;int okay=1;HVBatteryStatus state;
    hv_battery_configure(0,directory);okay=okay&&!strcmp(hv_battery_directory,"/tmp");hv_battery_configure(1,directory);
    okay=hv_battery_test_file(directory,"percBat","73\n")&&hv_battery_test_file(directory,".axp_result","{\"battery\":73, \"voltage\":4050, \"charging\":0}\n")&&okay;
    state=hv_battery_status(1000);okay=okay&&state.available&&state.percent==73&&state.charging==0&&hv_battery_polls==1;
    okay=hv_battery_test_file(directory,"percBat","12")&&hv_battery_test_file(directory,".axp_result","{\"battery\":12, \"voltage\":3700, \"charging\":3}")&&okay;
    state=hv_battery_status(1999);okay=okay&&state.percent==73&&state.charging==0&&hv_battery_polls==1;
    state=hv_battery_status(2000);okay=okay&&state.percent==12&&state.charging==1&&hv_battery_polls==2;
    okay=hv_battery_test_file(directory,"percBat","0")&&hv_battery_test_file(directory,".axp_result","malformed")&&okay;
    state=hv_battery_status(3000);okay=okay&&state.available&&state.percent==0&&state.charging==-1;
    okay=hv_battery_test_file(directory,"percBat","500")&&okay;state=hv_battery_status(4000);okay=okay&&state.available&&state.percent==-1&&state.charging==1;
    const char *invalid[]={"-1","101","1735289191","42junk","","999999999999999999999999999999999999"};
    for(unsigned i=0;i<sizeof(invalid)/sizeof(invalid[0]);i++){okay=hv_battery_test_file(directory,"percBat",invalid[i])&&okay;state=hv_battery_status(5000+i*1000);okay=okay&&!state.available&&state.percent==-1&&state.charging==-1;}
    okay=hv_battery_test_file(directory,"percBat","100")&&okay;state=hv_battery_status(12000);okay=okay&&state.available&&state.percent==100&&state.charging==-1;
    char filename[1024];snprintf(filename,sizeof(filename),"%s/percBat",directory);unlink(filename);snprintf(filename,sizeof(filename),"%s/.axp_result",directory);unlink(filename);
    state=hv_battery_status(13000);okay=okay&&!state.available&&state.percent==-1&&state.charging==-1;
    okay=hv_battery_test_file(directory,".axp_result","{\"battery\":62,\"voltage\":3900,\"charging\":3}")&&okay;state=hv_battery_status(14000);okay=okay&&state.available&&state.percent==62&&state.charging==1;
    okay=hv_battery_test_file(directory,"percBat","84")&&hv_battery_test_file(directory,".axp_result","{\"charging\":3}")&&okay;state=hv_battery_status(15000);okay=okay&&state.available&&state.percent==84&&state.charging==1;
    hv_battery_configure(1,directory);state=hv_battery_status(UINT32_MAX-255);unsigned polls=hv_battery_polls;state=hv_battery_status(256);okay=okay&&hv_battery_polls==polls&&state.percent==84;state=hv_battery_status(1024);okay=okay&&hv_battery_polls==polls+1;
    snprintf(filename,sizeof(filename),"%s/.axp_result",directory);unlink(filename);snprintf(filename,sizeof(filename),"%s/percBat",directory);unlink(filename);rmdir(directory);hv_battery_configure(0,NULL);
    fprintf(stderr,"%s ARM battery provider injected RAM-cache fixtures: percentage/charging/unknown, malformed ranges, production override rejection, one-second polling and tick wrap; no device reads or SD writes\n",okay?"PASS":"FAIL");return okay;
}
#endif
