#define _POSIX_C_SOURCE 200809L
#include <SDL/SDL.h>
#include "quickjs.h"
#include "audio.h"
#include <errno.h>
#include <fcntl.h>
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#include <math.h>
#include <string.h>
#include <sys/stat.h>
#include <unistd.h>
#include "battery-provider.h"

enum { WIDTH=640, HEIGHT=480, JS_LIMIT=16*1024*1024, SAVE_LIMIT=64*1024 };
#include "build/asset-manifest.h"
static SDL_Surface *video,*screen,*rotated,*font,*background,*overlay_image,*atlases[ATLAS_COUNT];
static char overlay_name[128],background_name[128],save_path[1024],backup_path[1040],temp_path[1040],save_dir[1000],test_dir[1000];
static JSRuntime *rt; static JSContext *ctx;
static Uint32 deadline;
static int running=1,testing=0,failed=0,quit_requests=0;
static size_t peak_assets;
static unsigned atlas_loads[ATLAS_COUNT];
static size_t native_water_bytes(void);
static void native_water_reset(void);
static const SDLKey button_keys[]={SDLK_UP,SDLK_DOWN,SDLK_LEFT,SDLK_RIGHT,SDLK_SPACE,SDLK_LCTRL,SDLK_LSHIFT,SDLK_LALT,SDLK_RETURN,SDLK_RCTRL,SDLK_ESCAPE};
static size_t surface_bytes(SDL_Surface *s){return s?(size_t)s->pitch*s->h:0;}
static size_t asset_bytes(void){size_t n=surface_bytes(font)+surface_bytes(background)+surface_bytes(overlay_image)+hv_audio_bytes()+native_water_bytes();for(int i=0;i<ATLAS_COUNT;i++)n+=surface_bytes(atlases[i]);if(n>peak_assets)peak_assets=n;return n;}
static void exception(void){JSValue e=JS_GetException(ctx),stack=JS_GetPropertyStr(ctx,e,"stack");const char *s=JS_ToCString(ctx,e),*trace=JS_ToCString(ctx,stack);fprintf(stderr,"JavaScript: %s\n%s\n",s?s:"exception",trace?trace:"");JS_FreeCString(ctx,s);JS_FreeCString(ctx,trace);JS_FreeValue(ctx,stack);JS_FreeValue(ctx,e);failed=1;running=0;}
static int evaluate(const char *s,const char *name){deadline=SDL_GetTicks()+3000;JSValue v=JS_Eval(ctx,s,strlen(s),name,JS_EVAL_TYPE_GLOBAL);if(JS_IsException(v)){exception();return 0;}JS_FreeValue(ctx,v);return 1;}
static char *read_file(const char *path,size_t maximum){FILE *f=fopen(path,"rb");if(!f)return NULL;if(fseek(f,0,SEEK_END)!=0){fclose(f);return NULL;}long n=ftell(f);if(n<0||(size_t)n>maximum||fseek(f,0,SEEK_SET)!=0){fclose(f);return NULL;}char *s=malloc((size_t)n+1);if(!s){fclose(f);return NULL;}if(fread(s,1,(size_t)n,f)!=(size_t)n){free(s);fclose(f);return NULL;}s[n]=0;fclose(f);return s;}
static int script(const char *path){char *s=read_file(path,2*1024*1024);if(!s){fprintf(stderr,"Cannot read %s\n",path);return 0;}int ok=evaluate(s,path);free(s);return ok;}
static int pump(void){JSContext *job;int result;deadline=SDL_GetTicks()+3000;while((result=JS_ExecutePendingJob(rt,&job))>0){}if(result<0){exception();return 0;}return 1;}
static int interrupt(JSRuntime *runtime,void *opaque){(void)runtime;(void)opaque;return (Sint32)(SDL_GetTicks()-deadline)>0;}
static int number(JSContext *c,JSValueConst v){int32_t n=0;JS_ToInt32(c,&n,v);return n;}
#include "native-water.h"
static JSValue native_ocean_tracked(JSContext *c,JSValueConst self,int argc,JSValueConst *argv){JSValue value=native_ocean(c,self,argc,argv);asset_bytes();return value;}
static void rotate_frame(void){for(int y=0;y<HEIGHT;y++){const Uint32 *from=(const Uint32 *)((const Uint8 *)screen->pixels+y*screen->pitch);Uint32 *to=(Uint32 *)((Uint8 *)rotated->pixels+(HEIGHT-1-y)*rotated->pitch);for(int x=0;x<WIDTH;x++)to[WIDTH-1-x]=from[x];}}
static void present(void){rotate_frame();if(SDL_BlitSurface(rotated,NULL,video,NULL)!=0||SDL_Flip(video)!=0){fprintf(stderr,"Presentation failed: %s\n",SDL_GetError());failed=1;running=0;}}
static int validate(const char *raw){if(!raw)return 0;JSValue global=JS_GetGlobalObject(ctx),fn=JS_GetPropertyStr(ctx,global,"validateSave"),arg=JS_NewString(ctx,raw),value=JS_Call(ctx,fn,global,1,&arg);int ok=!JS_IsException(value)&&JS_ToBool(ctx,value)>0;if(JS_IsException(value)){JSValue ex=JS_GetException(ctx);JS_FreeValue(ctx,ex);}JS_FreeValue(ctx,value);JS_FreeValue(ctx,arg);JS_FreeValue(ctx,fn);JS_FreeValue(ctx,global);return ok;}
static Uint32 additive_pixel(Uint32 old,Uint32 pixel,int alpha){
 if(alpha<=0)return old;if(alpha>255)alpha=255;Uint32 result=0;for(int shift=0;shift<=16;shift+=8){int value=((old>>shift)&255)+((((pixel>>shift)&255)*alpha+127)/255);result|=(Uint32)(value>255?255:value)<<shift;}return result;
}
static JSValue native_box(JSContext *c,JSValueConst self,int argc,JSValueConst *argv){
 (void)self;if(argc<5)return JS_UNDEFINED;int x=number(c,argv[0]),y=number(c,argv[1]),w=number(c,argv[2]),h=number(c,argv[3]);const char *s=JS_ToCString(c,argv[4]);unsigned rgb=0;if(s&&s[0]=='#')sscanf(s+1,"%x",&rgb);JS_FreeCString(c,s);Uint32 pixel=SDL_MapRGB(screen->format,(rgb>>16)&255,(rgb>>8)&255,rgb&255);int alpha=argc>5?number(c,argv[5]):255;if(alpha<=0||w<=0||h<=0)return JS_UNDEFINED;
 if(argc>6&&number(c,argv[6])){int left=x<0?0:x,top=y<0?0:y,right=x+w>WIDTH?WIDTH:x+w,bottom=y+h>HEIGHT?HEIGHT:y+h;for(int yy=top;yy<bottom;yy++){Uint32 *row=(Uint32 *)((Uint8 *)screen->pixels+yy*screen->pitch);for(int xx=left;xx<right;xx++)row[xx]=additive_pixel(row[xx],pixel,alpha);}return JS_UNDEFINED;}
 if(alpha>=255){SDL_Rect r={x,y,w,h};SDL_FillRect(screen,&r,pixel);return JS_UNDEFINED;}
 int left=x<0?0:x,top=y<0?0:y,right=x+w>WIDTH?WIDTH:x+w,bottom=y+h>HEIGHT?HEIGHT:y+h,a=alpha*256/255;
 for(int yy=top;yy<bottom;yy++){Uint32 *row=(Uint32 *)((Uint8 *)screen->pixels+yy*screen->pitch);for(int xx=left;xx<right;xx++){Uint32 old=row[xx],rb=(((pixel&0x00ff00ff)*a+(old&0x00ff00ff)*(256-a))>>8)&0x00ff00ff,g=(((pixel&0x0000ff00)*a+(old&0x0000ff00)*(256-a))>>8)&0x0000ff00;row[xx]=rb|g;}}
 return JS_UNDEFINED;
}
static Uint32 blend_pixel(Uint32 old,Uint32 pixel,int alpha){
 if(alpha>=255)return pixel;if(alpha<=0)return old;int a=alpha*256/255;return ((((pixel&0x00ff00ff)*a+(old&0x00ff00ff)*(256-a))>>8)&0x00ff00ff)|((((pixel&0x0000ff00)*a+(old&0x0000ff00)*(256-a))>>8)&0x0000ff00);
}
static JSValue native_radial(JSContext *c,JSValueConst self,int argc,JSValueConst *argv){
 (void)self;if(argc<12)return JS_UNDEFINED;
 int cx=number(c,argv[0]),cy=number(c,argv[1]),inner=number(c,argv[2]),radius=number(c,argv[3]),alpha0=number(c,argv[5]),alpha1=number(c,argv[7]);
 if(radius<1||radius>1024)return JS_ThrowRangeError(c,"Gradient radius");if(inner<0)inner=0;if(inner>=radius)inner=radius-1;
 Uint32 colors[2],middleColor=0;int midpoint=-1,middleAlpha=0;if(argc>15){int position=number(c,argv[13]);if(position<=0||position>=1000)return JS_ThrowRangeError(c,"Gradient midpoint");midpoint=(position*256+500)/1000;if(midpoint<1)midpoint=1;if(midpoint>255)midpoint=255;middleAlpha=number(c,argv[15]);const char *color=JS_ToCString(c,argv[14]);unsigned rgb=0;if(color&&color[0]=='#')sscanf(color+1,"%x",&rgb);JS_FreeCString(c,color);middleColor=SDL_MapRGB(screen->format,(rgb>>16)&255,(rgb>>8)&255,rgb&255);}
 for(int i=0;i<2;i++){const char *color=JS_ToCString(c,argv[i?6:4]);unsigned rgb=0;if(color&&color[0]=='#')sscanf(color+1,"%x",&rgb);JS_FreeCString(c,color);colors[i]=SDL_MapRGB(screen->format,(rgb>>16)&255,(rgb>>8)&255,rgb&255);}
 int additive=argc>12?number(c,argv[12]):0;
 int scale_x=argc>17?number(c,argv[16]):1000,scale_y=argc>17?number(c,argv[17]):1000;if(scale_x<1||scale_x>4000||scale_y<1||scale_y>4000)return JS_ThrowRangeError(c,"Gradient axes");
 int clipx=number(c,argv[8]),clipy=number(c,argv[9]),clipw=number(c,argv[10]),cliph=number(c,argv[11]);if(clipw<=0||cliph<=0)return JS_UNDEFINED;
 int radius_x=(radius*scale_x+999)/1000,radius_y=(radius*scale_y+999)/1000;int left=cx-radius_x,top=cy-radius_y,right=cx+radius_x+1,bottom=cy+radius_y+1;if(left<clipx)left=clipx;if(top<clipy)top=clipy;if(right>clipx+clipw)right=clipx+clipw;if(bottom>clipy+cliph)bottom=clipy+cliph;if(left<0)left=0;if(top<0)top=0;if(right>WIDTH)right=WIDTH;if(bottom>HEIGHT)bottom=HEIGHT;
 static int distance[256],initialized=0;if(!initialized){for(int i=0;i<256;i++)distance[i]=(int)(sqrt((double)i/255)*255+.5);initialized=1;}
 int square=radius*radius;for(int y=top;y<bottom;y++){Uint32 *row=(Uint32 *)((Uint8 *)screen->pixels+y*screen->pitch);int dy=y-cy;for(int x=left;x<right;x++){int dx=x-cx;long long sx=(long long)dx*1000/scale_x,sy=(long long)dy*1000/scale_y,d2=sx*sx+sy*sy;if(d2>square)continue;int t=(distance[d2*255/square]*radius-inner*255)*256/(255*(radius-inner));if(t<0)t=0;if(t>256)t=256;int mix=t,lowAlpha=alpha0,highAlpha=alpha1;Uint32 lowColor=colors[0],highColor=colors[1];if(midpoint>0){if(t<=midpoint){mix=t*256/midpoint;highColor=middleColor;highAlpha=middleAlpha;}else{mix=(t-midpoint)*256/(256-midpoint);lowColor=middleColor;lowAlpha=middleAlpha;}}int alpha=(lowAlpha*(256-mix)+highAlpha*mix)>>8;if(alpha<=0)continue;Uint32 pixel=lowColor;if(lowColor!=highColor)pixel=((((lowColor&0x00ff00ff)*(256-mix)+(highColor&0x00ff00ff)*mix)>>8)&0x00ff00ff)|((((lowColor&0x0000ff00)*(256-mix)+(highColor&0x0000ff00)*mix)>>8)&0x0000ff00);row[x]=additive?additive_pixel(row[x],pixel,alpha):blend_pixel(row[x],pixel,alpha);}}
 return JS_UNDEFINED;
}

static JSValue native_line(JSContext *c,JSValueConst self,int argc,JSValueConst *argv) {
 (void)self;if(argc<5)return JS_UNDEFINED;
 int x=number(c,argv[0]),y=number(c,argv[1]),tx=number(c,argv[2]),ty=number(c,argv[3]);
 const char *color=JS_ToCString(c,argv[4]);unsigned rgb=0;if(color&&color[0]=='#')sscanf(color+1,"%x",&rgb);JS_FreeCString(c,color);
 Uint32 pixel=SDL_MapRGB(screen->format,(rgb>>16)&255,(rgb>>8)&255,rgb&255);
 int radius=argc>5?number(c,argv[5])/2:0;if(radius>4)radius=4;if(radius<0)radius=0;
 int alpha=argc>6?number(c,argv[6]):255,additive=argc>7?number(c,argv[7]):0;
 int dx=abs(tx-x),sx=x<tx?1:-1,dy=-abs(ty-y),sy=y<ty?1:-1,error=dx+dy;
 for(int count=0;count<2048;count++){
  for(int yy=y-radius;yy<=y+radius;yy++)if(yy>=0&&yy<HEIGHT){Uint32 *row=(Uint32 *)((Uint8 *)screen->pixels+yy*screen->pitch);for(int xx=x-radius;xx<=x+radius;xx++)if(xx>=0&&xx<WIDTH)row[xx]=additive?additive_pixel(row[xx],pixel,alpha):blend_pixel(row[xx],pixel,alpha);}
  if(x==tx&&y==ty)break;int e=2*error;if(e>=dy){error+=dy;x+=sx;}if(e<=dx){error+=dx;y+=sy;}
 }
 return JS_UNDEFINED;
}
static Uint16 font_masks[95][20];
static int font_masks_ready;
static void prepare_font_masks(void){
 if(font_masks_ready)return;
 for(int ch=0;ch<95;ch++)for(int y=0;y<20;y++)for(int x=0;x<16;x++){
  const Uint8 *source=(const Uint8 *)font->pixels+((ch/16)*20+y)*font->pitch+((ch%16)*16+x)*font->format->BytesPerPixel;
  Uint32 pixel=0;memcpy(&pixel,source,font->format->BytesPerPixel);Uint8 r,g,b;SDL_GetRGB(pixel,font->format,&r,&g,&b);
  if(r||g||b)font_masks[ch][y]|=(Uint16)(1u<<x);
 }
 font_masks_ready=1;
}
static void paint_mask(const Uint16 *glyph,int x,int y,Uint32 color){
 for(int yy=0;yy<20;yy++)if(y+yy>=0&&y+yy<HEIGHT){Uint32 *row=(Uint32 *)((Uint8 *)screen->pixels+(y+yy)*screen->pitch);unsigned mask=glyph[yy];for(int xx=0;xx<16;xx++)if((mask&(1u<<xx))&&x+xx>=0&&x+xx<WIDTH)row[x+xx]=color;}
}
static void paint_glyph(unsigned ch,int x,int y,Uint32 color){
 if(ch<32||ch>126)ch='?';
 paint_mask(font_masks[ch-32],x,y,color);
}
// Full-height, seven-pixel figures for the five-opponent line. As in
// font_masks, bit zero is the left edge. The last glyph is the fraction slash.
static const Uint16 compact_figures[11][20]={
 {62,127,99,99,99,99,99,99,99,99,127,62}, // 0
 {12,14,15,13,12,12,12,12,12,12,63,63}, // 1
 {62,127,99,96,112,56,28,14,7,3,127,127}, // 2
 {63,127,96,96,96,60,60,96,96,96,127,63}, // 3
 {48,56,56,60,54,54,51,127,127,48,48,48}, // 4
 {127,127,3,3,3,63,127,96,96,96,127,63}, // 5
 {62,63,3,3,3,63,127,99,99,99,127,62}, // 6
 {127,127,96,96,48,48,24,24,12,12,6,6}, // 7
 {62,127,99,99,99,62,62,99,99,99,127,62}, // 8
 {62,127,99,99,99,127,126,96,96,96,126,62}, // 9
 {96,96,48,48,24,24,12,12,6,6,3,3}, // slash
};
// Keep these advances in step with combatHeaderWidth in render.js. A second
// space pads single-digit HP, keeping the fraction and gauge stationary.
static void paint_combat_header(const char *s,int x,int y,Uint32 ink,Uint32 outline,int digits){
 for(int pass=0;pass<2;pass++){
  int left=x;
  for(const char *p=s;*p;p++){
   unsigned ch=(unsigned char)*p;
   if(ch==' '){left+=p>s&&p[-1]==' '?digits:5;continue;}
   if(ch<32||ch>126)ch='?';
   int n=ch=='/'?10:ch>='0'&&ch<='9'?(int)ch-'0':-1;
   const Uint16 *glyph=n>=0&&digits==8?compact_figures[n]:font_masks[ch-32];
   if(pass)paint_mask(glyph,left,y,ink);
   else for(int dy=-1;dy<=1;dy++)for(int dx=-1;dx<=1;dx++)if(dx||dy)paint_mask(glyph,left+dx,y+dy,outline);
   left+=n>=0?digits:10;
  }
 }
}
// Show the harbor while QuickJS parses the campaign. This is the same first
// frame as the browser. No timer, asset decode or second event loop.
static int present_harbor(void){
 const int left=(WIDTH-HARBOR_WIDTH*2)/2,top=(HEIGHT-HARBOR_HEIGHT*2)/2-24;
 Uint32 palette[HARBOR_COLORS];
 for(int i=0;i<HARBOR_COLORS;i++){
  unsigned int rgb=harbor_colors[i];
  palette[i]=SDL_MapRGB(screen->format,(rgb>>16)&255,(rgb>>8)&255,rgb&255);
 }
 if(SDL_FillRect(screen,NULL,SDL_MapRGB(screen->format,24,18,25))!=0)return 0;
 if(SDL_MUSTLOCK(screen)&&SDL_LockSurface(screen)<0)return 0;
 for(int y=0;y<HARBOR_HEIGHT;y++){
  Uint8 *row=(Uint8 *)screen->pixels+(top+y*2)*screen->pitch;
  Uint32 *a=(Uint32 *)row+left,*b=(Uint32 *)(row+screen->pitch)+left;
  for(int x=0;x<HARBOR_WIDTH;x++){
   Uint32 color=palette[harbor_pixels[y*HARBOR_WIDTH+x]];
   a[x*2]=a[x*2+1]=b[x*2]=b[x*2+1]=color;
  }
 }
 prepare_font_masks();
 const char message[]="Gathering the party...";
 int x=(WIDTH-11*(int)(sizeof(message)-1))/2;
 for(const char *p=message;*p;p++,x+=11)paint_glyph(*p,x,top+HARBOR_HEIGHT*2+26,palette[9]);
 if(SDL_MUSTLOCK(screen))SDL_UnlockSurface(screen);
 present();
 return running;
}
static void paint_scaled_glyph(unsigned ch,int left,int top,int source_x,double scale,Uint32 color){
 if(scale==1){paint_glyph(ch,left+source_x,top,color);return;}
 if(ch<32||ch>126)ch='?';
 int first=(int)floor(source_x*scale),last=(int)ceil((source_x+16)*scale),height=(int)floor(20*scale+.5);
 for(int yy=0;yy<height;yy++)if(top+yy>=0&&top+yy<HEIGHT){
  int sy=(int)floor((yy+.5)/scale);if(sy>=20)sy=19;
  Uint32 *row=(Uint32 *)((Uint8 *)screen->pixels+(top+yy)*screen->pitch);unsigned mask=font_masks[ch-32][sy];
  for(int xx=first;xx<last;xx++)if(left+xx>=0&&left+xx<WIDTH){int sx=(int)floor((xx+.5)/scale)-source_x;if(sx>=0&&sx<16&&(mask&(1u<<sx)))row[left+xx]=color;}
 }
}
static int text_color(JSContext *c,JSValueConst value,Uint32 *result){
 const char *s=JS_ToCString(c,value);unsigned rgb=0;int valid=s&&strlen(s)==7&&s[0]=='#'&&strspn(s+1,"0123456789abcdefABCDEF")==6;
 if(valid)sscanf(s+1,"%x",&rgb);JS_FreeCString(c,s);if(!valid)return 0;
 *result=SDL_MapRGB(screen->format,(rgb>>16)&255,(rgb>>8)&255,rgb&255);return 1;
}
static JSValue native_text(JSContext *c,JSValueConst self,int argc,JSValueConst *argv){
 (void)self;if(argc<3)return JS_UNDEFINED;int x=number(c,argv[0]),y=number(c,argv[1]);Uint32 color=SDL_MapRGB(screen->format,242,219,169),outline=0;int stroke=argc>4&&!JS_IsNull(argv[4])&&!JS_IsUndefined(argv[4]);
 if((argc>3&&!text_color(c,argv[3],&color))||(stroke&&!text_color(c,argv[4],&outline)))return JS_ThrowTypeError(c,"Text colors require #RRGGBB");
 double scale=1,stroke_width=1;
 if(argc>5&&!JS_IsNull(argv[5])&&!JS_IsUndefined(argv[5])&&JS_ToFloat64(c,&scale,argv[5])<0)return JS_EXCEPTION;
 if(argc>6&&!JS_IsNull(argv[6])&&!JS_IsUndefined(argv[6])&&JS_ToFloat64(c,&stroke_width,argv[6])<0)return JS_EXCEPTION;
 if(!isfinite(scale)||scale<.5||scale>2||!isfinite(stroke_width)||stroke_width<0||stroke_width>2)return JS_ThrowRangeError(c,"Text scale .5..2 and stroke width 0..2 required");
 const char *s=JS_ToCString(c,argv[2]);if(!s)return JS_EXCEPTION;prepare_font_masks();
 if(argc>7&&stroke){
  int digits=number(c,argv[7]);
  if(digits==8||digits==10){
   paint_combat_header(s,x,y,color,outline,digits);
   JS_FreeCString(c,s);return JS_UNDEFINED;
  }
 }
 // Scale about the original text-cell center, preserving every legacy anchor.
 int left=(int)floor(x+(1-scale)*strlen(s)*11*.5+.5),top=(int)floor(y+(1-scale)*20*.5+.5);
 if(stroke&&stroke_width>0){int source_x=0,radius=stroke_width>1.5?2:1;for(const unsigned char *p=(const unsigned char *)s;*p;p++,source_x+=11){
  for(int dy=-radius;dy<=radius;dy++)for(int dx=-radius;dx<=radius;dx++)if(dx||dy)paint_scaled_glyph(*p,left+dx,top+dy,source_x,scale,outline);
  // The slight1.2px weight adds cardinal accents, not a full two-pixel halo.
  if(stroke_width>1&&stroke_width<=1.5){paint_scaled_glyph(*p,left-2,top,source_x,scale,outline);paint_scaled_glyph(*p,left+2,top,source_x,scale,outline);paint_scaled_glyph(*p,left,top-2,source_x,scale,outline);paint_scaled_glyph(*p,left,top+2,source_x,scale,outline);}
 }}
 int source_x=0;for(const unsigned char *p=(const unsigned char *)s;*p;p++,source_x+=11)paint_scaled_glyph(*p,left,top,source_x,scale,color);
 JS_FreeCString(c,s);return JS_UNDEFINED;
}
static SDL_Surface *load_bmp(const char *name,int transparent){
 /* Reserve 3 MiB for an incoming atlas within the 16 MiB asset and
    framebuffer budget. Only atlases use this transparent load path. */
 if(transparent&&asset_bytes()+surface_bytes(screen)+surface_bytes(video)+surface_bytes(rotated)>13*1024*1024)
  hv_audio_trim_field();
 char path[160];snprintf(path,sizeof(path),"assets/%s.bmp",name);SDL_Surface *s=SDL_LoadBMP(path);if(!s){fprintf(stderr,"Missing %s: %s\n",path,SDL_GetError());failed=1;running=0;return NULL;}if(transparent)SDL_SetColorKey(s,SDL_SRCCOLORKEY,SDL_MapRGB(s->format,255,0,255));fprintf(stderr,"Loaded %s (%dx%d)\n",path,s->w,s->h);return s;}
static JSValue native_scope(JSContext *c,JSValueConst self,int argc,JSValueConst *argv){
 (void)self;if(!argc)return JS_UNDEFINED;const char *scope=JS_ToCString(c,argv[0]);if(!scope)return JS_EXCEPTION;const char *portrait=argc>1&&!JS_IsNull(argv[1])&&!JS_IsUndefined(argv[1])?JS_ToCString(c,argv[1]):NULL;
 const int active=!strcmp(scope,"world")?ATLAS_WORLD:
                  !strcmp(scope,"combat")?ATLAS_COMBAT:
                  !strcmp(scope,"selection")?ATLAS_SELECTION:
                  !strcmp(scope,"card")?ATLAS_CARD:
                  !strcmp(scope,"briefing")?ATLAS_BRIEFING:0;
 for(int i=0;i<ATLAS_COUNT;i++)if(atlases[i]){
  if(atlas_scopes[i]&active)continue;
  if((atlas_scopes[i]&ATLAS_DIALOGUE)&&portrait&&!strcmp(portrait,atlas_names[i]))continue;
  SDL_FreeSurface(atlases[i]);atlases[i]=NULL;
 }
 if(!strcmp(scope,"selection")&&background){SDL_FreeSurface(background);background=NULL;background_name[0]=0;}
 JS_FreeCString(c,portrait);JS_FreeCString(c,scope);return JS_UNDEFINED;
}

/* Tint once while the loaded RGB24 source is resident. Both the handheld
 * and the SDL preview are little endian. Other layouts retain the original. */
static void tint_combat(SDL_Surface *s, Uint32 tint) {
    if (!s || !tint || s->format->BytesPerPixel != 3 || SDL_BYTEORDER != SDL_LIL_ENDIAN) return;
    const int r=s->format->Rshift/8, g=s->format->Gshift/8, b=s->format->Bshift/8;
    if (r>2 || g>2 || b>2 || r==g || r==b || g==b) return;
    const int tr=(tint>>16)&255, tg=(tint>>8)&255, tb=tint&255;
    if (SDL_MUSTLOCK(s) && SDL_LockSurface(s)<0) return;
    for (int y=0; y<s->h; y++) {
        Uint8 *p=(Uint8 *)s->pixels+y*s->pitch;
        for (int x=0; x<s->w; x++, p+=3) {
            int warm=p[g]-p[b];
            int red=p[r]-p[g]-(warm>0?warm:0);
            if (red<=0) continue;
            p[r]=p[r]-red+((red*tr)>>8);
            p[g]+=((red*tg)>>8);
            int blue=p[b]+((red*tb)>>8);
            p[b]=blue>255?255:blue;
        }
    }
    if (SDL_MUSTLOCK(s)) SDL_UnlockSurface(s);
}
static Uint32 combat_tint;

/* Scene BMPs are opaque RGB24. Convert once after dropping the old scene's
 * atlases, instead of asking SDL to expand every pixel on every frame. */
static void load_background(const char *name, Uint32 tint) {
    native_water_reset();
    if (overlay_image) {
        SDL_FreeSurface(overlay_image);
        overlay_image = NULL;
        overlay_name[0] = 0;
    }
    for (int i = 0; i < ATLAS_COUNT; i++) if (atlases[i]) {
        /* native_scope has already released sheets outside this mode. */
        if (atlas_scopes[i] & ATLAS_SHARED) continue;
        SDL_FreeSurface(atlases[i]);
        atlases[i] = NULL;
    }
    if (background) SDL_FreeSurface(background);
    background = load_bmp(name, 0);
    combat_tint=tint;
    tint_combat(background,tint);
    snprintf(background_name, sizeof(background_name), "%s", name);
    if (background && background->format->BitsPerPixel == 24 && screen->format->BitsPerPixel == 32) {
        SDL_Surface *converted = SDL_ConvertSurface(background, screen->format, SDL_SWSURFACE);
        if (converted) {
            size_t transient = asset_bytes() + surface_bytes(converted);
            if (transient > peak_assets) peak_assets = transient;
            SDL_FreeSurface(background);
            background = converted;
        }
        /* The original BMP remains usable if the temporary allocation fails. */
    }
    asset_bytes();
}
/* The guide uses the 640x400 scene already converted to the screen format.
 * Average each two-by-two block so thin walls survive at handheld scale. */
static Uint32 field_map_pixel(Uint32 a, Uint32 b, Uint32 c, Uint32 d) {
    const Uint32 rb = 0xff00ff, g = 0x00ff00;
    Uint32 red_blue = (a & rb) + (b & rb) + (c & rb) + (d & rb) + 0x020002;
    Uint32 green = (a & g) + (b & g) + (c & g) + (d & g) + 0x000200;
    return ((red_blue >> 2) & rb) | ((green >> 2) & g);
}
static JSValue native_field_map(JSContext *c, JSValueConst self, int argc, JSValueConst *argv) {
    (void)self;
    if (argc < 2 || !background || background->w != 640 || background->h != 400 ||
        background->format->BytesPerPixel != 4 || screen->format->BytesPerPixel != 4)
        return JS_FALSE;
    int x = number(c,argv[0]), y = number(c,argv[1]);
    if (x < 0 || x > WIDTH - 320 || y < 0 || y > HEIGHT - 200) return JS_FALSE;
    for (int row = 0; row < 200; row++) {
        const Uint8 *src = (const Uint8 *)background->pixels + row * 2 * background->pitch;
        const Uint32 *a = (const Uint32 *)src, *b = (const Uint32 *)(src + background->pitch);
        Uint32 *dest = (Uint32 *)((Uint8 *)screen->pixels + (y + row) * screen->pitch) + x;
        for (int col = 0; col < 320; col++, a += 2, b += 2)
            dest[col] = field_map_pixel(a[0], a[1], b[0], b[1]);
    }
    return JS_TRUE;
}
static JSValue native_background(JSContext *c, JSValueConst self, int argc, JSValueConst *argv) {
    (void)self;
    if (argc < 2) return JS_UNDEFINED;
    const char *name = JS_ToCString(c, argv[0]);
    if (!name) return JS_EXCEPTION;
    const Uint32 tint=argc>2 && !strcmp(name,"combat") ? (Uint32)number(c,argv[2]) : 0;
    if (!background || strcmp(name, background_name) || tint!=combat_tint) {
        int i = 0;
        while (i < SCENE_COUNT && strcmp(name, scene_names[i])) i++;
        if (i == SCENE_COUNT) {
            JS_FreeCString(c, name);
            return JS_ThrowTypeError(c, "Unknown scene asset");
        }
        load_background(name,tint);
    }
    SDL_Rect to = {0, number(c, argv[1]), WIDTH, HEIGHT};
    if (background) SDL_BlitSurface(background, NULL, screen, &to);
    JS_FreeCString(c, name);
    return JS_UNDEFINED;
}
/* Opaque row extents let labels use atlas padding without covering artwork. */
static JSValue native_sprite_bounds(JSContext *c,JSValueConst self,int argc,JSValueConst *argv){
 (void)self;if(argc!=4||!JS_IsString(argv[0]))return JS_ThrowTypeError(c,"Sprite bounds require atlas,row,cell,frames");
 for(int i=1;i<4;i++){double value;if(!JS_IsNumber(argv[i])||JS_ToFloat64(c,&value,argv[i])<0||!isfinite(value)||floor(value)!=value||value<0||value>(i==1?2147483647:i==2?512:16))return JS_ThrowRangeError(c,"Sprite bounds require integers");}
 const char *name=JS_ToCString(c,argv[0]);int index=-1;for(int i=0;i<ATLAS_COUNT;i++)if(name&&!strcmp(name,atlas_names[i]))index=i;JS_FreeCString(c,name);
 int row=number(c,argv[1]),cell=number(c,argv[2]),frames=number(c,argv[3]);
 if(index<0)return JS_ThrowTypeError(c,"Unknown atlas");if(row<0||cell<1||cell>512||frames<1||frames>16)return JS_ThrowRangeError(c,"Sprite bounds range");
 if(!atlases[index]){atlases[index]=load_bmp(atlas_names[index],1);if(atlases[index])atlas_loads[index]++;asset_bytes();}SDL_Surface *surface=atlases[index];if(!surface)return JS_EXCEPTION;
 const unsigned char *crop=field_crops[index];
 const int cw=crop[2]?crop[2]:cell,ch=crop[3]?crop[3]:cell;
 if((crop[2]&&cell!=64)||row>=surface->h/ch||frames>surface->w/cw)
  return JS_ThrowRangeError(c,"Sprite bounds outside atlas");
 if(SDL_MUSTLOCK(surface)&&SDL_LockSurface(surface)<0)return JS_ThrowInternalError(c,"Sprite bounds lock");
 JSValue value=JS_NewObject(c),rows=JS_NewArray(c);int left=cell,top=cell,right=-1,bottom=-1,bpp=surface->format->BytesPerPixel;
 for(int y=0;y<cell;y++){
  int low=cell,high=-1,sy=y-crop[1];
  if(sy>=0&&sy<ch){
   const Uint8 *pixels=(const Uint8 *)surface->pixels+(row*ch+sy)*surface->pitch;
   for(int frame=0;frame<frames;frame++)for(int sx=0;sx<cw;sx++){
    const Uint8 *p=pixels+(frame*cw+sx)*bpp;
    Uint32 pixel=0;
    if(bpp==1)pixel=*p;
    else if(bpp==2){Uint16 v;memcpy(&v,p,2);pixel=v;}
    else if(bpp==3)pixel=p[0]|((Uint32)p[1]<<8)|((Uint32)p[2]<<16);
    else memcpy(&pixel,p,4);
    if(pixel==surface->format->colorkey)continue;
    int x=sx+crop[0];
    if(x<low)low=x;
    if(x>high)high=x;
   }
  }
  JS_SetPropertyUint32(c,rows,y*2,JS_NewInt32(c,low));JS_SetPropertyUint32(c,rows,y*2+1,JS_NewInt32(c,high));if(high>=low){if(low<left)left=low;if(high>right)right=high;if(y<top)top=y;if(y>bottom)bottom=y;}
 }
 if(SDL_MUSTLOCK(surface))SDL_UnlockSurface(surface);
 JS_SetPropertyStr(c,value,"left",JS_NewInt32(c,left));JS_SetPropertyStr(c,value,"right",JS_NewInt32(c,right+1));JS_SetPropertyStr(c,value,"top",JS_NewInt32(c,top));JS_SetPropertyStr(c,value,"bottom",JS_NewInt32(c,bottom+1));JS_SetPropertyStr(c,value,"rows",rows);return value;
}
/* The story still requests a full or clipped piece of one 64 px cell.
 * Intersect in that logical cell before moving to the packed BMP. */
static int field_rect(const unsigned char crop[4], SDL_Rect *from, SDL_Rect *to) {
    if (from->x < 0 || from->y < 0) return -1;
    int x = from->x % 64, y = from->y % 64;
    if (x + from->w > 64 || y + from->h > 64) return -1;
    int left = x > crop[0] ? x : crop[0];
    int top = y > crop[1] ? y : crop[1];
    int right = x + from->w, bottom = y + from->h;
    if (right > crop[0]+crop[2]) right = crop[0]+crop[2];
    if (bottom > crop[1]+crop[3]) bottom = crop[1]+crop[3];
    if (right <= left || bottom <= top) return 0;
    to->x += left - x;
    to->y += top - y;
    from->x = (from->x / 64) * crop[2] + left - crop[0];
    from->y = (from->y / 64) * crop[3] + top - crop[1];
    from->w = right - left;
    from->h = bottom - top;
    return 1;
}
static JSValue native_blit(JSContext *c, JSValueConst self, int argc, JSValueConst *argv) {
    (void)self;
    if (argc < 7) return JS_UNDEFINED;
    const char *name = JS_ToCString(c,argv[0]);
    int index = 0;
    while (index < ATLAS_COUNT && name && strcmp(name,atlas_names[index])) index++;
    if (!name) return JS_EXCEPTION;
    JS_FreeCString(c,name);
    if (index == ATLAS_COUNT) return JS_ThrowTypeError(c,"Unknown atlas");
    SDL_Rect from = {number(c,argv[3]),number(c,argv[4]),number(c,argv[5]),number(c,argv[6])};
    SDL_Rect to = {number(c,argv[1]),number(c,argv[2]),0,0};
    if (field_crops[index][2]) {
        int visible = field_rect(field_crops[index], &from, &to);
        if (visible < 0) return JS_ThrowRangeError(c,"Field sprite crosses cell boundary");
        if (!visible) return JS_UNDEFINED;
    }
    if (!atlases[index]) {
        atlases[index] = load_bmp(atlas_names[index],1);
        if (atlases[index]) atlas_loads[index]++;
        asset_bytes();
    }
    SDL_Surface *sheet = atlases[index];
    if (!sheet) return JS_EXCEPTION;
    int alpha = argc > 7 ? number(c,argv[7]) : 255;
    if (argc > 8 && JS_ToBool(c,argv[8]) > 0) {
        if (!native_water_underlay_blit(sheet,from,to,alpha))
            return JS_ThrowTypeError(c,"Ocean underlay cache unavailable");
        return JS_UNDEFINED;
    }
    SDL_SetAlpha(sheet,alpha<255 ? SDL_SRCALPHA : 0,alpha);
    /* Only an active combat pose can request reflection. Reverse columns
       around the same foot anchor, keeping SDL's key, alpha and clipping. */
    if (argc > 9 && JS_ToBool(c,argv[9]) > 0) {
        for (int x = 0; x < from.w; x++) {
            SDL_Rect column = {from.x + from.w - x - 1,from.y,1,from.h};
            SDL_Rect dest = {to.x + x,to.y,0,0};
            SDL_BlitSurface(sheet,&column,screen,&dest);
        }
    } else {
        SDL_BlitSurface(sheet,&from,screen,&to);
    }
    return JS_UNDEFINED;
}
static Uint32 filtered_rgb(Uint8 r,Uint8 g,Uint8 b,int saturation,int brightness){
 int luma=(213*r+715*g+72*b)/1000,red=((r*saturation+luma*(1000-saturation))/1000)*brightness/1000,green=((g*saturation+luma*(1000-saturation))/1000)*brightness/1000,blue=((b*saturation+luma*(1000-saturation))/1000)*brightness/1000;
 if(red<0)red=0;if(red>255)red=255;if(green<0)green=0;if(green>255)green=255;if(blue<0)blue=0;if(blue>255)blue=255;return SDL_MapRGB(screen->format,red,green,blue);
}
static JSValue native_crop(JSContext *c,JSValueConst self,int argc,JSValueConst *argv){
 (void)self;if(argc<7)return JS_UNDEFINED;const char *name=JS_ToCString(c,argv[0]);SDL_Surface *source=NULL;if(name&&background&&!strcmp(name,background_name))source=background;else{int known=0;for(int i=0;i<SCENE_COUNT;i++)if(name&&!strcmp(name,scene_names[i]))known=1;if(!known){JS_FreeCString(c,name);return JS_ThrowTypeError(c,"Unknown crop scene asset");}if(!overlay_image||strcmp(name,overlay_name)){if(overlay_image)SDL_FreeSurface(overlay_image);overlay_image=load_bmp(name,0);snprintf(overlay_name,sizeof(overlay_name),"%s",name);asset_bytes();}source=overlay_image;}JS_FreeCString(c,name);if(!source)return JS_ThrowTypeError(c,"Scene crop unavailable");SDL_Rect from={number(c,argv[3]),number(c,argv[4]),number(c,argv[5]),number(c,argv[6])},to={number(c,argv[1]),number(c,argv[2]),0,0};int alpha=argc>7?number(c,argv[7]):255,saturation=argc>8?number(c,argv[8]):1000,brightness=argc>9?number(c,argv[9]):1000;if(saturation<0||saturation>4000||brightness<0||brightness>4000)return JS_ThrowRangeError(c,"Image filter range");if(saturation!=1000||brightness!=1000){int bytes=source->format->BytesPerPixel;for(int yy=0;yy<from.h;yy++){int dy=to.y+yy,sy=from.y+yy;if(dy<0||dy>=HEIGHT||sy<0||sy>=source->h)continue;Uint32 *dest=(Uint32 *)((Uint8 *)screen->pixels+dy*screen->pitch);for(int xx=0;xx<from.w;xx++){int dx=to.x+xx,sx=from.x+xx;if(dx<0||dx>=WIDTH||sx<0||sx>=source->w)continue;Uint32 raw=0;memcpy(&raw,(Uint8 *)source->pixels+sy*source->pitch+sx*bytes,bytes);Uint8 r,g,b;SDL_GetRGB(raw,source->format,&r,&g,&b);dest[dx]=blend_pixel(dest[dx],filtered_rgb(r,g,b,saturation,brightness),alpha);}}return JS_UNDEFINED;}SDL_SetAlpha(source,alpha<255?SDL_SRCALPHA:0,alpha);SDL_BlitSurface(source,&from,screen,&to);SDL_SetAlpha(source,0,255);return JS_UNDEFINED;
}
#include "profile-storage.h"

/* Use the same byte checks and backup rotation as manual saves. A damaged
 * checkpoint with a valid prefix before a NUL must never displace a backup. */
static JSValue native_read(JSContext *c, JSValueConst self, int argc, JSValueConst *argv) {
    (void)self;
    const char *path = argc && number(c, argv[0]) ? backup_path : save_path;
    int failed;
    char *raw = profile_read_file(path, SAVE_LIMIT, &failed);
    if (failed) return JS_NULL;
    JSValue result = JS_NewString(c, raw ? raw : "");
    free(raw);
    return result;
}
static JSValue native_write(JSContext *c, JSValueConst self, int argc, JSValueConst *argv) {
    (void)self;
    if (!save_path[0] || argc != 1 || !JS_IsString(argv[0])) return JS_FALSE;
    size_t length = 0;
    const char *raw = JS_ToCStringLen(c, &length, argv[0]);
    if (!raw) return JS_EXCEPTION;
    int ok = length <= SAVE_LIMIT && strlen(raw) == length &&
        profile_atomic_write(save_path, backup_path, temp_path, raw, SAVE_LIMIT, validate);
    JS_FreeCString(c, raw);
    fprintf(stderr, "Checkpoint %s\n", ok ? "synced" : "write failed");
    return JS_NewBool(c, ok);
}
static JSValue native_log(JSContext *c,JSValueConst self,int argc,JSValueConst *argv){(void)self;const char *s=argc?JS_ToCString(c,argv[0]):NULL;fprintf(stderr,"%s\n",s?s:"");JS_FreeCString(c,s);return JS_UNDEFINED;}
static JSValue native_quit(JSContext *c,JSValueConst self,int argc,JSValueConst *argv){(void)c;(void)self;(void)argc;(void)argv;quit_requests++;running=0;return JS_UNDEFINED;}
static JSValue native_mute(JSContext *c,JSValueConst self,int argc,JSValueConst *argv) {
 (void)self;hv_audio_mute_music(argc&&JS_ToBool(c,argv[0]));return JS_UNDEFINED;
}
static JSValue native_volume(JSContext *c,JSValueConst self,int argc,JSValueConst *argv){
 (void)self;double percent=0;if(argc!=1)return JS_ThrowTypeError(c,"Music volume requires a percentage");if(JS_ToFloat64(c,&percent,argv[0])<0)return JS_EXCEPTION;
 if(!isfinite(percent)||percent<0||percent>100||percent!=floor(percent)||!hv_audio_volume((int)percent))return JS_ThrowRangeError(c,"Music volume must be 0,25,50,75 or100");return JS_TRUE;
}
static JSValue native_battery_status(JSContext *c,JSValueConst self,int argc,JSValueConst *argv){
 (void)self;(void)argc;(void)argv;HVBatteryStatus status=hv_battery_status(SDL_GetTicks());JSValue value=JS_NewObject(c);
 JS_SetPropertyStr(c,value,"available",JS_NewBool(c,status.available));JS_SetPropertyStr(c,value,"percent",status.percent>=0?JS_NewInt32(c,status.percent):JS_NULL);JS_SetPropertyStr(c,value,"charging",status.charging>=0?JS_NewBool(c,status.charging):JS_NULL);return value;
}
static JSValue native_effects_volume(JSContext *c,JSValueConst self,int argc,JSValueConst *argv){
 (void)self;double value=0;if(argc!=1||!JS_IsNumber(argv[0])||JS_ToFloat64(c,&value,argv[0])<0||!isfinite(value)||value<0||value>100||value!=floor(value)||!hv_audio_effect_volume((int)value))return JS_ThrowRangeError(c,"Effects level must be 0,25,50,75 or100");return JS_UNDEFINED;
}
static JSValue native_music(JSContext *c,JSValueConst self,int argc,JSValueConst *argv) {
 (void)self;if(!argc)return JS_UNDEFINED;const char *cue=JS_ToCString(c,argv[0]);if(!cue)return JS_EXCEPTION;
 int result=hv_audio_music(cue);JS_FreeCString(c,cue);asset_bytes();
 return result<0?JS_ThrowTypeError(c,"Unknown music cue"):JS_UNDEFINED;
}
static JSValue native_effect(JSContext *c,JSValueConst self,int argc,JSValueConst *argv) {
 (void)self;if(!argc)return JS_FALSE;const char *kind=JS_ToCString(c,argv[0]);if(!kind)return JS_EXCEPTION;
 int okay=hv_audio_effect(kind);JS_FreeCString(c,kind);asset_bytes();return JS_NewBool(c,okay);
}
static JSValue native_audio_status(JSContext *c,JSValueConst self,int argc,JSValueConst *argv) {
 (void)self;(void)argc;(void)argv;HVAudioStatus state;hv_audio_status(&state);JSValue value=JS_NewObject(c);
 JS_SetPropertyStr(c,value,"ready",JS_NewBool(c,state.ready));JS_SetPropertyStr(c,value,"musicMuted",JS_NewBool(c,state.music_muted));JS_SetPropertyStr(c,value,"musicPercent",JS_NewInt32(c,state.music_percent));JS_SetPropertyStr(c,value,"effectsPercent",JS_NewInt32(c,state.effects_percent));
 JS_SetPropertyStr(c,value,"driver",JS_NewString(c,state.driver));JS_SetPropertyStr(c,value,"cue",JS_NewString(c,state.cue));JS_SetPropertyStr(c,value,"error",JS_NewString(c,state.error));
 JS_SetPropertyStr(c,value,"callbacks",JS_NewUint32(c,state.callbacks));JS_SetPropertyStr(c,value,"effectPlays",JS_NewUint32(c,state.effect_plays));return value;
}
static JSValue native_audio_test(JSContext *c,JSValueConst self,int argc,JSValueConst *argv) {
 (void)self;(void)argc;(void)argv;int okay=hv_audio_test_chime();HVAudioStatus state;hv_audio_status(&state);
 fprintf(stderr,"Audio test: ready=%d driver=%s callbacks=%lu effects=%lu error=%s\n",state.ready,state.driver,(unsigned long)state.callbacks,(unsigned long)state.effect_plays,state.error);
 return JS_NewBool(c,okay);
}
static JSValue native_snapshot(JSContext *c,JSValueConst self,int argc,JSValueConst *argv){(void)self;if(!testing||!argc)return JS_UNDEFINED;const char *name=JS_ToCString(c,argv[0]);if(!name||strspn(name,"abcdefghijklmnopqrstuvwxyz-0123456789")!=strlen(name)){JS_FreeCString(c,name);return JS_ThrowTypeError(c,"Snapshot name");}char path[1100];snprintf(path,sizeof(path),"%s/%s.bmp",test_dir,name);JS_FreeCString(c,name);if(SDL_SaveBMP(screen,path)!=0)return JS_ThrowTypeError(c,"Snapshot failed");return JS_UNDEFINED;}
static JSValue native_metrics(JSContext *c,JSValueConst self,int argc,JSValueConst *argv){(void)self;(void)argc;(void)argv;JSMemoryUsage usage;JS_ComputeMemoryUsage(rt,&usage);JSValue v=JS_NewObject(c);JS_SetPropertyStr(c,v,"quitRequests",JS_NewInt32(c,quit_requests));JS_SetPropertyStr(c,v,"jsBytes",JS_NewInt64(c,usage.malloc_size));JS_SetPropertyStr(c,v,"assetBytes",JS_NewInt64(c,asset_bytes()));JS_SetPropertyStr(c,v,"waterBytes",JS_NewInt64(c,native_water_bytes()));JSValue loads=JS_NewObject(c);for(int i=0;i<ATLAS_COUNT;i++)if(atlas_loads[i])JS_SetPropertyStr(c,loads,atlas_names[i],JS_NewInt32(c,atlas_loads[i]));JS_SetPropertyStr(c,v,"atlasLoads",loads);JS_SetPropertyStr(c,v,"frameBytes",JS_NewInt64(c,surface_bytes(screen)+surface_bytes(video)+surface_bytes(rotated)));return v;}
static void bind(const char *name,JSCFunction *fn,int length,JSValue native){JS_SetPropertyStr(ctx,native,name,JS_NewCFunction(ctx,fn,name,length));}
static void install_bindings(void){JSValue global=JS_GetGlobalObject(ctx),native=JS_NewObject(ctx);bind("box",native_box,5,native);bind("line",native_line,7,native);bind("radial",native_radial,12,native);bind("text",native_text,3,native);bind("background",native_background,2,native);bind("fieldMap",native_field_map,2,native);bind("ocean",native_ocean_tracked,8,native);bind("mapLights",native_map_lights,3,native);bind("scope",native_scope,1,native);bind("blit",native_blit,7,native);bind("spriteBounds",native_sprite_bounds,4,native);bind("crop",native_crop,10,native);bind("readSave",native_read,1,native);bind("writeSave",native_write,1,native);bind("readSlot",native_read_slot,1,native);bind("writeSlot",native_write_slot,2,native);bind("readPreferences",native_read_preferences,0,native);bind("writePreferences",native_write_preferences,1,native);bind("readQuickDice",native_read_quick_dice,0,native);bind("writeQuickDice",native_write_quick_dice,1,native);bind("readPrevious",native_read_previous,0,native);bind("writePrevious",native_write_previous,1,native);bind("log",native_log,1,native);bind("quit",native_quit,0,native);bind("mute",native_mute,1,native);bind("volume",native_volume,1,native);bind("effectsVolume",native_effects_volume,1,native);bind("batteryStatus",native_battery_status,0,native);bind("music",native_music,1,native);bind("effect",native_effect,1,native);bind("audioStatus",native_audio_status,0,native);bind("audioTest",native_audio_test,0,native);bind("snapshot",native_snapshot,1,native);bind("metrics",native_metrics,0,native);JS_SetPropertyStr(ctx,global,"Native",native);JS_FreeValue(ctx,global);}
static int foundation_check(void){
 if(field_map_pixel(0xff0000,0x00ff00,0x0000ff,0xffffff)!=0x808080 ||
    field_map_pixel(0x18bcdf,0x18bcdf,0x18bcdf,0x18bcdf)!=0x18bcdf)return 0;
 if(video->format->BitsPerPixel!=32||screen->format->BitsPerPixel!=32)return 0;
 SDL_FillRect(screen,NULL,0);Uint32 *first=screen->pixels;Uint32 *last=(Uint32 *)((Uint8 *)screen->pixels+(HEIGHT-1)*screen->pitch);first[0]=0x123456;first[WIDTH-1]=0x654321;last[0]=0xabcdef;last[WIDTH-1]=0xfedcba;rotate_frame();
 Uint32 *top=rotated->pixels,*bottom=(Uint32 *)((Uint8 *)rotated->pixels+(HEIGHT-1)*rotated->pitch);
 if(top[0]!=0xfedcba||top[WIDTH-1]!=0xabcdef||bottom[0]!=0x654321||bottom[WIDTH-1]!=0x123456)return 0;
 if(!evaluate("Native.box(2,2,1,1,'#000000');Native.box(2,2,1,1,'#ffffff',128);","alpha-check"))return 0;Uint32 blended=((Uint32 *)((Uint8 *)screen->pixels+2*screen->pitch))[2];if(abs((int)(blended&255)-128)>1||abs((int)((blended>>8)&255)-128)>1||abs((int)((blended>>16)&255)-128)>1)return 0;
 if(!evaluate("Native.box(0,0,12,12,'#000000');Native.radial(5,5,0,4,'#ff0000',255,'#ff0000',0,0,0,12,12);","gradient-check"))return 0;Uint32 *gradient=(Uint32 *)((Uint8 *)screen->pixels+5*screen->pitch);if(((gradient[5]>>16)&255)<254||(gradient[5]&65535)!=0||gradient[9]!=0)return 0;
 if(!evaluate("Native.box(15,15,1,1,'#405060');Native.box(15,15,1,1,'#804020',128,1);Native.radial(15,15,0,1,'#200010',255,'#200010',255,15,15,1,1,1);Native.box(16,15,1,1,'#f0f0f0');Native.box(16,15,1,1,'#404040',255,1);","additive-check"))return 0;Uint32 *additive_row=(Uint32 *)((Uint8 *)screen->pixels+15*screen->pitch);if(additive_row[15]!=0xa07080||additive_row[16]!=0xffffff)return 0;
 if(!evaluate("Native.box(20,0,12,12,'#000000');Native.radial(25,5,0,4,'#ff0000',255,'#0000ff',255,20,0,12,12,0,500,'#00ff00',255);Native.box(19,15,1,1,'#102030');Native.line(19,15,19,15,'#405060',1,128,1);","covenant-gradient-check"))return 0;Uint32 *covenant_row=(Uint32 *)((Uint8 *)screen->pixels+5*screen->pitch);if(covenant_row[25]!=0xff0000||((covenant_row[27]>>8)&255)<252||((covenant_row[27]>>16)&255)>3||(covenant_row[27]&255)>3||covenant_row[29]!=0x0000ff||((Uint32 *)((Uint8 *)screen->pixels+15*screen->pitch))[19]!=0x304860)return 0;
 if(!evaluate("Native.box(40,0,14,14,'#000000');Native.radial(46,6,0,5,'#ff0000',255,'#ff0000',0,40,0,14,14,0,500,'#ff0000',128,400,1000);","molthune-ellipse-check"))return 0;Uint32 *portal_center=(Uint32 *)((Uint8 *)screen->pixels+6*screen->pitch),*portal_lower=(Uint32 *)((Uint8 *)screen->pixels+10*screen->pitch);if(((portal_center[46]>>16)&255)<254||portal_center[48]!=0||((portal_lower[46]>>16)&255)<1)return 0;
 if(filtered_rgb(255,0,0,0,500)!=SDL_MapRGB(screen->format,27,27,27)||filtered_rgb(255,128,0,1000,500)!=SDL_MapRGB(screen->format,127,64,0))return 0;
 if(!evaluate("Native.box(60,10,32,30,'#000000');Native.text(64,14,'A','#8fd8e3','#08090a');Native.text(-8,-8,'A','#123456','#070809');","colored-text-check"))return 0;
 int ink=0,stroke=0;Uint32 ink_color=SDL_MapRGB(screen->format,143,216,227),stroke_color=SDL_MapRGB(screen->format,8,9,10);for(int yy=10;yy<40;yy++){Uint32 *row=(Uint32 *)((Uint8 *)screen->pixels+yy*screen->pitch);for(int xx=60;xx<92;xx++){if(row[xx]==ink_color)ink++;if(row[xx]==stroke_color)stroke++;}}
 if(!ink||!stroke||last[WIDTH-1]!=0xfedcba)return 0;
 // A known sparse glyph verifies exact nearest-neighbor duplication and centered
 // spacing independently of the font's shape. Restore its original mask afterward.
 Uint16 saved_glyph[20];memcpy(saved_glyph,font_masks[94],sizeof(saved_glyph));memset(font_masks[94],0,sizeof(saved_glyph));font_masks[94][0]=1;font_masks[94][10]=1u<<7;font_masks[94][19]=1u<<15;
 int scaled_ok=evaluate("Native.box(96,48,220,34,'#000000');Native.text(104,54,'~~','#8fd8e3','#08090a');Native.text(144,54,'~~','#8fd8e3','#08090a',1,1);Native.text(184,54,'~~','#8fd8e3','#08090a',1.05,1.2);Native.text(224,54,'~~');Native.text(264,54,'~~','#f2dba9',null);Native.text(-8,-8,'~','#123456','#070809',1.05,1.2);for(const options of [[0,1],[NaN,1],[1,3]]){let rejected=false;try{Native.text(0,0,'A','#ffffff',null,...options);}catch(error){rejected=true;}if(!rejected)throw Error('Invalid text geometry accepted');}","scaled-text-check");
 memcpy(font_masks[94],saved_glyph,sizeof(saved_glyph));if(!scaled_ok)return 0;
 for(int yy=48;yy<82;yy++){Uint32 *row=(Uint32 *)((Uint8 *)screen->pixels+yy*screen->pitch);for(int xx=96;xx<136;xx++)if(row[xx]!=row[xx+40])return 0;for(int xx=216;xx<256;xx++)if(row[xx]!=row[xx+40])return 0;}
 Uint32 *glyph_top=(Uint32 *)((Uint8 *)screen->pixels+54*screen->pitch),*glyph_edge=(Uint32 *)((Uint8 *)screen->pixels+52*screen->pitch),*glyph_lower=(Uint32 *)((Uint8 *)screen->pixels+74*screen->pitch);
 if(glyph_top[183]!=ink_color||glyph_top[195]!=ink_color||glyph_lower[210]!=ink_color||glyph_top[181]!=stroke_color||glyph_top[185]!=stroke_color||glyph_edge[183]!=stroke_color||((Uint32 *)((Uint8 *)screen->pixels+56*screen->pitch))[183]!=stroke_color||glyph_edge[181]!=0||((Uint32 *)((Uint8 *)screen->pixels+64*screen->pitch))[190]!=ink_color||((Uint32 *)((Uint8 *)screen->pixels+65*screen->pitch))[190]!=ink_color||last[WIDTH-1]!=0xfedcba)return 0;
 // Header columns include one five-pixel separator and a full digit of
 // padding for single-digit HP. Probe ink and the clear gap before the slash.
 if(!evaluate("Native.box(314,48,108,33,'#000000');Native.text(320,54,'  1/29','#8fd8e3','#08090a',1,1,8);Native.text(380,54,'A 3','#8fd8e3','#08090a',1,1,10);","combat-header-check"))return 0;
 if(glyph_top[335]!=ink_color||glyph_top[337]!=stroke_color||glyph_top[340]!=0||
    glyph_top[346]!=ink_color||glyph_top[350]!=ink_color||glyph_top[362]!=ink_color||
    glyph_top[395]!=ink_color||glyph_top[394]!=stroke_color)return 0;
 fprintf(stderr,"PASS ARM combat headers preserve word spaces, digit padding and fraction positions\n");
 fprintf(stderr,"PASS ARM colored pixel font, legacy-compatible centered nearest-neighbor scale, slight glyph stroke and clipped text\n");
 HVAudioStatus startup_audio;hv_audio_status(&startup_audio);if(startup_audio.music_percent!=50||startup_audio.music_muted)return 0;
 if(!evaluate("(()=>{function traceSite(){throw Error('location-test')}let trace='';"
              "try{traceSite()}catch(e){trace=e.stack}"
              "if(traceSite.toString().includes('location-test')||!trace.includes('source-check.js:1'))"
              "throw Error('Function source or stack location mismatch')})()","source-check.js"))return 0;
 fprintf(stderr,"PASS ARM QuickJS releases function source and retains stack locations\n");
 if(!hv_audio_self_test())return 0;
 if(!hv_battery_self_test())return 0;hv_battery_configure(testing,testing?getenv("HV_TEST_BATTERY_DIR"):NULL);
 if(!evaluate("if(Native.audioStatus().musicPercent!==50)throw Error('Native music default');const cue=Native.audioStatus().cue;for(const level of [0,25,50,75,100]){Native.volume(level);const state=Native.audioStatus();if(state.musicPercent!==level||state.musicMuted!==(level===0)||state.cue!==cue)throw Error('Native music level/status');}for(const value of [-1,1,26,101,NaN,Infinity,1.5]){let rejected=false;try{Native.volume(value);}catch(error){rejected=true;}if(!rejected)throw Error('Invalid native volume accepted');}Native.volume(50);Native.mute(true);if(Native.audioStatus().musicPercent!==0)throw Error('Legacy music mute');Native.mute(false);if(Native.audioStatus().musicPercent!==50)throw Error('Legacy music restore');const battery=Native.batteryStatus();if(typeof battery.available!=='boolean'||!(battery.percent===null||Number.isInteger(battery.percent)&&battery.percent>=0&&battery.percent<=100)||!(battery.charging===null||typeof battery.charging==='boolean')||!battery.available&&(battery.percent!==null||battery.charging!==null))throw Error('Native battery unknown/value contract');","device-status-api-check"))return 0;
 fprintf(stderr,"PASS ARM native five-level volume API, legacy mute restoration and explicit battery unknown/value contract\n");
 fprintf(stderr,"PASS ARM 32-bit presentation and asymmetric final rotation\n");return 1;
}static int prepare_paths(const char *directory){if(strlen(directory)>=sizeof(save_dir))return 0;if(mkdir(directory,0755)!=0&&errno!=EEXIST)return 0;snprintf(save_dir,sizeof(save_dir),"%s",directory);snprintf(save_path,sizeof(save_path),"%s/checkpoint.json",directory);snprintf(backup_path,sizeof(backup_path),"%s.bak",save_path);snprintf(temp_path,sizeof(temp_path),"%s.tmp",save_path);return 1;}
int main(int argc,char **argv){int foundation_only=argc==3&&!strcmp(argv[1],"--foundation-test");int boot_requested=argc==2&&!strcmp(argv[1],"--boot");int save_check=argc==3&&!strcmp(argv[1],"--verify-save"),reject_check=argc==3&&!strcmp(argv[1],"--reject-save");testing=argc==3&&(!strcmp(argv[1],"--self-test")||save_check||reject_check||foundation_only);hv_battery_configure(testing,testing?getenv("HV_TEST_BATTERY_DIR"):NULL);if(SDL_Init(SDL_INIT_VIDEO|SDL_INIT_TIMER|SDL_INIT_AUDIO)!=0){fprintf(stderr,"SDL init: %s\n",SDL_GetError());return 1;}video=SDL_SetVideoMode(WIDTH,HEIGHT,32,SDL_HWSURFACE);if(!video){fprintf(stderr,"Display: %s\n",SDL_GetError());SDL_Quit();return 1;}screen=SDL_CreateRGBSurface(SDL_SWSURFACE,WIDTH,HEIGHT,32,video->format->Rmask,video->format->Gmask,video->format->Bmask,0);rotated=SDL_CreateRGBSurface(SDL_SWSURFACE,WIDTH,HEIGHT,32,video->format->Rmask,video->format->Gmask,video->format->Bmask,0);if(!screen||!rotated){SDL_Quit();return 1;}char driver[64];fprintf(stderr,"HV campaign build 108. SDL driver=%s %dx%d depth=%u pitch=%u masks=%08lx/%08lx/%08lx - final rotation 180\n",SDL_VideoDriverName(driver,sizeof(driver)),video->w,video->h,video->format->BitsPerPixel,video->pitch,(unsigned long)video->format->Rmask,(unsigned long)video->format->Gmask,(unsigned long)video->format->Bmask);SDL_ShowCursor(SDL_DISABLE);SDL_EnableKeyRepeat(0,0);font=load_bmp("font",0);if(!font)return 1;SDL_SetColorKey(font,SDL_SRCCOLORKEY,SDL_MapRGB(font->format,0,0,0));const char *directory=testing?argv[2]:getenv("HV_CAMPAIGN_SAVE_DIR");if(!prepare_paths(directory?directory:"saves")){fprintf(stderr,"Save directory unavailable\n");failed=1;goto cleanup;}if(testing)snprintf(test_dir,sizeof(test_dir),"%s",argv[2]);
 if(!present_harbor()){fprintf(stderr,"Startup display failed: %s\n",SDL_GetError());failed=1;goto cleanup;}
 if(testing&&getenv("HV_UI_AUDIT")){
  char path[1100];snprintf(path,sizeof(path),"%s/startup-harbor.bmp",test_dir);
  if(SDL_SaveBMP(screen,path)!=0){fprintf(stderr,"Startup snapshot failed\n");failed=1;goto cleanup;}
 }
 rt=JS_NewRuntime();if(!rt){failed=1;goto cleanup;}JS_SetMemoryLimit(rt,JS_LIMIT);
 // Keep bytecode and line tables without retaining a second copy of each
 // function's source. The campaign never reconstructs code from toString().
 JS_SetStripInfo(rt,JS_STRIP_SOURCE);
 JS_SetMaxStackSize(rt,1024*1024);JS_SetInterruptHandler(rt,interrupt,NULL);ctx=JS_NewContext(rt);if(!ctx){failed=1;goto cleanup;}install_bindings();hv_audio_open();if(testing){HVAudioStatus initial_audio;hv_audio_status(&initial_audio);if(initial_audio.ready&&SDL_GetAudioStatus()!=SDL_AUDIO_PAUSED){fprintf(stderr,"Audio started before preferences\n");failed=1;goto cleanup;}fprintf(stderr,"PASS ARM audio playback deferred until saved preferences apply\n");}if(testing&&!foundation_check()){fprintf(stderr,"Native foundation check failed\n");failed=1;goto cleanup;}if(foundation_only){fprintf(stderr,"PASS ARM isolated native foundations completed\n");goto cleanup;}if(!script("runtime.js")||!script("campaign.js")||!script("render.js")||!script("dice-presentation.js")||!script("quest-marker.js")||!script("ambient-presentation.js")||!script("smoke-effects.js")||!script("spell-effects.js")||!script("combat-interface.js")||!script("player-interface.js")||!script("art-parity.js")||!script("journey-presentation.js")||!script("storage-interface.js")){failed=1;goto cleanup;}if(!evaluate("NativeStorageMenu.init()","preferences-entry")){failed=1;goto cleanup;}{HVAudioStatus configured_audio;hv_audio_status(&configured_audio);fprintf(stderr,"Audio preferences: music=%d%% effects=%d%% (applied before playback)\n",configured_audio.music_percent,configured_audio.effects_percent);hv_audio_begin();}if(boot_requested&&!evaluate("Port.startBoot()","boot-entry")){failed=1;goto cleanup;}if(testing&&!save_check&&!reject_check){const char *from=getenv("HV_AUDIT_FROM");if(from){int chapter=atoi(from);char entry[100];if(chapter<1||chapter>99){failed=1;goto cleanup;}snprintf(entry,sizeof(entry),"globalThis.NativeAuditStart=%d;",chapter);if(!evaluate(entry,"chapter-audit-entry")){failed=1;goto cleanup;}}if(!evaluate("for(const cue of [...NATIVE_ART.musicCues,'title']){Native.music(cue);if(Native.audioStatus().cue!==cue)throw Error('Failed to load music cue '+cue);}Native.log('PASS all recorded and synthesized score cues loaded');","score-cues")){failed=1;goto cleanup;}}if(testing&&!save_check&&!reject_check&&getenv("HV_PROFILE_STORAGE_AUDIT")){const char *phase=getenv("HV_PROFILE_STORAGE_AUDIT");const char *entry=!strcmp(phase,"write")?"globalThis.NativeProfilePhase='write';":!strcmp(phase,"recover")?"globalThis.NativeProfilePhase='recover';":!strcmp(phase,"corrupt")?"globalThis.NativeProfilePhase='corrupt';":!strcmp(phase,"quiet")?"globalThis.NativeProfilePhase='quiet';":!strcmp(phase,"boot")?"globalThis.NativeProfilePhase='boot';":NULL;if(!entry||!evaluate(entry,"profile-entry")||!script("profile-checks.js")){failed=1;goto cleanup;}}if(testing&&!save_check&&!reject_check&&getenv("HV_PARITY_UI_AUDIT")&&(!evaluate("globalThis.NativeParityUIAudit=true;","parity-ui-entry")||!script("parity-ui-checks.js"))){failed=1;goto cleanup;}if(testing&&!save_check&&!reject_check&&getenv("HV_UI_AUDIT")&&(!evaluate("globalThis.NativeUIAudit=true;","ui-entry")||!script("ui-checks.js"))){failed=1;goto cleanup;}if(testing&&!save_check&&!reject_check&&getenv("HV_EFFECTS_UI_AUDIT")&&(!evaluate("globalThis.NativeEffectsUIAudit=true;","effects-ui-entry")||!script("effects-ui-checks.js"))){failed=1;goto cleanup;}if(testing&&!save_check&&!reject_check&&getenv("HV_STORY_UI_AUDIT")&&(!evaluate("globalThis.NativeStoryUIAudit=true;","story-ui-entry")||!script("story-ui-checks.js"))){failed=1;goto cleanup;}if(testing&&!save_check&&!reject_check&&!script("checks.js")){failed=1;goto cleanup;}if(save_check&&!evaluate("if(!readSave()?.quest.guapoBanquetComplete)throw Error('Recorded campaign checkpoint not restored');resume();Native.log('PASS fresh ARM process restored completed checkpoint');globalThis.TestDone=true;","verify-save")){failed=1;goto cleanup;}if(reject_check&&!evaluate("if(readSave()!==null)throw Error('Corrupt saves accepted');Native.log('PASS fresh ARM process rejected corrupt primary and backup');globalThis.TestDone=true;","reject-save")){failed=1;goto cleanup;}Uint32 last=SDL_GetTicks(),start=last;unsigned held=0;
 Uint8 lost_focus=0;
 while(running){Uint32 now=SDL_GetTicks();SDL_Event e;char command[100];while(running&&SDL_PollEvent(&e)){
   if(e.type==SDL_QUIT){
    running=0;
    evaluate("Port.platformQuit()","platform quit");
    break;
   }
   if(e.type==SDL_ACTIVEEVENT){
    /* Input and app visibility can return separately. A queued key must
       not dismiss Pause or approve an overwrite while either is absent. */
    Uint8 changed=e.active.state&(SDL_APPINPUTFOCUS|SDL_APPACTIVE);
    if(changed&SDL_APPACTIVE){
     hv_audio_hidden(!e.active.gain);
     last=now;
    }
    if(e.active.gain)lost_focus&=~changed;
    else if(changed){
     held=0;
     if(!lost_focus)evaluate("Port.focusLost()","focus");
     lost_focus|=changed;
    }
    continue;
   }
   if(lost_focus)continue;
   if(e.type!=SDL_KEYDOWN&&e.type!=SDL_KEYUP)continue;for(int i=0;i<11;i++)if(e.key.keysym.sym==button_keys[i]){if(e.type==SDL_KEYDOWN&&!(held&(1u<<i))){held|=1u<<i;snprintf(command,sizeof(command),"Port.press(%d)",i);evaluate(command,"input");}if(e.type==SDL_KEYUP){held&=~(1u<<i);snprintf(command,sizeof(command),"Port.release(%d)",i);evaluate(command,"input");}}}
  if(!running)break;
  /* Keep polling for quit and regain. The SDL self-test drives these events
     from JavaScript, so its synthetic frame clock still needs to tick. */
  if(!testing&&(lost_focus&SDL_APPACTIVE)){SDL_Delay(33);continue;}
  double dt=testing?1.0/30.0:(now-last)/1000.0;if(dt>.35)dt=.35;last=now;snprintf(command,sizeof(command),"Port.tick(%.4f)",dt);if(!evaluate(command,"tick")||!pump()||!evaluate("Port.render()","frame"))break;present();if(testing){JSValue global=JS_GetGlobalObject(ctx),done=JS_GetPropertyStr(ctx,global,"TestDone");int completed=JS_ToBool(ctx,done);JS_FreeValue(ctx,done);JS_FreeValue(ctx,global);if(completed){JSValue global=JS_GetGlobalObject(ctx),bad=JS_GetPropertyStr(ctx,global,"TestFailed");if(JS_ToBool(ctx,bad)>0)failed=1;JS_FreeValue(ctx,bad);JS_FreeValue(ctx,global);break;}if(SDL_GetTicks()-start>1800000){fprintf(stderr,"Self-test timed out\n");failed=1;break;}}else{Uint32 elapsed=SDL_GetTicks()-now;if(elapsed<33)SDL_Delay(33-elapsed);}}
 if(!testing&&!failed&&quit_requests)hv_audio_release();
 if(ctx){JSMemoryUsage usage;JS_ComputeMemoryUsage(rt,&usage);fprintf(stderr,"Memory: JS=%lld bytes; peak assets=%lu bytes; framebuffers=%lu bytes. JS cap=%d\n",(long long)usage.malloc_size,(unsigned long)peak_assets,(unsigned long)(surface_bytes(video)+surface_bytes(screen)+surface_bytes(rotated)),JS_LIMIT);}
cleanup:
 native_water_reset();hv_audio_close();if(ctx)JS_FreeContext(ctx);if(rt)JS_FreeRuntime(rt);for(int i=0;i<ATLAS_COUNT;i++)if(atlases[i])SDL_FreeSurface(atlases[i]);if(background)SDL_FreeSurface(background);if(overlay_image)SDL_FreeSurface(overlay_image);if(font)SDL_FreeSurface(font);if(rotated)SDL_FreeSurface(rotated);if(screen)SDL_FreeSurface(screen);SDL_Quit();return failed?1:0;}
