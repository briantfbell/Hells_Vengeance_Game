#ifndef HV_NATIVE_WATER_H
#define HV_NATIVE_WATER_H
/* Include after screen/number are defined. Bind ocean -> native_ocean (8 args).
 * Count native_water_bytes() in assets/peakAssets; native_water_reset() on scene
 * background changes and cleanup. Caller first restores the phase-zero backdrop.
 * Extra memory is bounded to one 640x400 alpha plane and one 256x256 RGB tile. */
static unsigned char *native_water_alpha;
static Uint32 *native_water_tile;
static char native_water_mask_name[64];
static Uint32 native_water_palette[4];
static int native_water_palette_ready;
static int native_water_phase_x,native_water_phase_y;
static unsigned char *native_lamp_data;
static unsigned native_lamp_count;
static char native_lamp_name[64];
static size_t asset_bytes(void);
static size_t native_water_bytes(void){return (native_water_alpha?640u*400u:0)+(native_water_tile?256u*256u*sizeof(Uint32):0)+(size_t)native_lamp_count*(4u+33u*49u*4u);}
static void native_water_reset(void){free(native_water_alpha);free(native_water_tile);free(native_lamp_data);native_water_alpha=NULL;native_water_tile=NULL;native_lamp_data=NULL;native_lamp_count=0;native_lamp_name[0]=0;native_water_mask_name[0]=0;native_water_palette_ready=0;native_water_phase_x=native_water_phase_y=0;}
static unsigned native_water_u16(const unsigned char *p){return (unsigned)p[0]|(unsigned)p[1]<<8;}
static unsigned native_water_u32(const unsigned char *p){return native_water_u16(p)|native_water_u16(p+2)<<16;}
static int native_water_load_mask(const char *key){
 if(native_water_alpha&&!strcmp(key,native_water_mask_name))return 1;
 size_t len=strlen(key);if(len!=28||strncmp(key,"water-alpha-",12))return 0;for(size_t i=12;i<len;i++)if(!((key[i]>='0'&&key[i]<='9')||(key[i]>='a'&&key[i]<='f')))return 0;
 char filename[96];snprintf(filename,sizeof(filename),"assets/%s.bin",key);FILE *file=fopen(filename,"rb");if(!file)return 0;
 unsigned char header[12];if(fread(header,1,12,file)!=12||memcmp(header,"HVWA",4)||native_water_u16(header+4)!=640||native_water_u16(header+6)!=400){fclose(file);return 0;}
 unsigned runs=native_water_u32(header+8);if(!runs||runs>640u*400u){fclose(file);return 0;}
 free(native_water_alpha);native_water_alpha=NULL;native_water_mask_name[0]=0;
 unsigned char *alpha=malloc(640u*400u);if(!alpha){fclose(file);return 0;}unsigned at=0;
 /* Read complete runs in batches. Reject partial records and trailing bytes. */
 unsigned char batch[512*3];
 for(unsigned i=0;i<runs;){
  unsigned n=runs-i;if(n>512)n=512;
  if(fread(batch,3,n,file)!=n){free(alpha);fclose(file);return 0;}
  for(unsigned j=0;j<n;j++){
   const unsigned char *row=batch+j*3;unsigned count=native_water_u16(row);
   if(!count||count>640u*400u-at){free(alpha);fclose(file);return 0;}
   memset(alpha+at,row[2],count);at+=count;
  }
  i+=n;
 }
 int okay=at==640u*400u&&fgetc(file)==EOF;fclose(file);if(!okay){free(alpha);return 0;}
 free(native_water_alpha);native_water_alpha=alpha;snprintf(native_water_mask_name,sizeof(native_water_mask_name),"%s",key);return 1;
}
static Uint32 native_water_blend(Uint32 old,Uint32 paint,int a){Uint32 result=0;for(int shift=0;shift<=16;shift+=8)result|=(Uint32)((((old>>shift)&255)*(255-a)+((paint>>shift)&255)*a+127)/255)<<shift;return result;}
static int native_water_build_tile(const Uint32 *colors){
 if(native_water_palette_ready&&!memcmp(colors,native_water_palette,sizeof(native_water_palette)))return 1;
 if(!native_water_tile){native_water_tile=malloc(256u*256u*sizeof(Uint32));if(!native_water_tile)return 0;}
 for(unsigned p=0;p<256u*256u;p++)native_water_tile[p]=colors[0];
 for(size_t i=0;i<sizeof(ocean_rows)/sizeof(ocean_rows[0]);i++){
  const unsigned char *row=ocean_rows[i];
  Uint32 *dest=native_water_tile+(unsigned)row[1]*256u+row[0];
  for(int j=0;j<row[2];j++)dest[j]=native_water_blend(dest[j],colors[row[3]],row[4]);
 }
 memcpy(native_water_palette,colors,sizeof(native_water_palette));native_water_palette_ready=1;return 1;
}
static Uint32 native_water_composite(Uint32 old,Uint32 before,Uint32 after,int foreground_alpha){
 int reveal=255-foreground_alpha;Uint32 result=0;if(!reveal)return old;if(!foreground_alpha)return after;
 /* A stationary ocean sample contributes zero delta through the mask.
  * Keep only RGB, matching the three-channel composite below. */
 if(before==after)return old&0x00ffffffu;
 for(int shift=0;shift<=16;shift+=8){int delta=(((int)((after>>shift)&255)-(int)((before>>shift)&255))*reveal),value=(int)((old>>shift)&255)+(delta>=0?(delta+127)/255:-((-delta+127)/255));if(value<0)value=0;if(value>255)value=255;result|=(Uint32)value<<shift;}return result;
}
/* Source order is ocean -> pursuing ship -> foreground. Applying ordinary SDL
 * alpha to the already-composited foreground would fade the deck itself. */
static Uint32 native_water_underlay_pixel(Uint32 old,Uint32 ocean,Uint32 ship,int foreground_alpha,int opacity){
 if(opacity<=0||foreground_alpha>=255)return old;if(opacity>255)opacity=255;
 return native_water_composite(old,ocean,native_water_blend(ocean,ship,opacity),foreground_alpha);
}
/* Returns zero only when the caller did not prepare the current ocean cache.
 * Optional Native.blit underlay calls must bypass SDL_BlitSurface after success. */
static int native_water_underlay_blit(SDL_Surface *atlas,SDL_Rect from,SDL_Rect to,int opacity){
 if(!native_water_alpha||!native_water_tile||!native_water_palette_ready||!atlas)return 0;
 if(opacity<=0)return 1;if(opacity>255)opacity=255;int bytes=atlas->format->BytesPerPixel;if(bytes<1||bytes>4)return 0;
 int left=0,top=0,right=from.w,bottom=from.h;
 if(left<-from.x)left=-from.x;if(left<-to.x)left=-to.x;if(top<-from.y)top=-from.y;if(top<40-to.y)top=40-to.y;
 if(right>atlas->w-from.x)right=atlas->w-from.x;if(right>640-to.x)right=640-to.x;if(bottom>atlas->h-from.y)bottom=atlas->h-from.y;if(bottom>440-to.y)bottom=440-to.y;
 for(int y=top;y<bottom;y++){int dy=to.y+y,my=dy-40;Uint32 *dest=(Uint32 *)((Uint8 *)screen->pixels+dy*screen->pitch);for(int x=left;x<right;x++){
  int dx=to.x+x,a=native_water_alpha[my*640+dx];if(a==255)continue;Uint32 raw=0;memcpy(&raw,(Uint8 *)atlas->pixels+(from.y+y)*atlas->pitch+(from.x+x)*bytes,bytes);Uint8 r,g,b;SDL_GetRGB(raw,atlas->format,&r,&g,&b);if(r==255&&g==0&&b==255)continue;
  Uint32 ocean=native_water_tile[((my-native_water_phase_y)&255)*256+((dx-native_water_phase_x)&255)],ship=SDL_MapRGB(screen->format,r,g,b);dest[dx]=native_water_underlay_pixel(dest[dx],ocean,ship,a,opacity);
 }}return 1;
}
static JSValue native_ocean(JSContext *c,JSValueConst self,int argc,JSValueConst *argv){
 size_t old_bytes=native_water_bytes();
 (void)self;if(argc!=8)return JS_ThrowTypeError(c,"Ocean arguments");int px=number(c,argv[1]),py=number(c,argv[2]),top=number(c,argv[7]);if(px<0||px>255||py<0||py>255||top!=40)return JS_ThrowRangeError(c,"Ocean viewport/phase");
 const char *key=JS_ToCString(c,argv[0]);if(!key)return JS_EXCEPTION;int okay=native_water_load_mask(key);JS_FreeCString(c,key);if(!okay)return JS_ThrowTypeError(c,"Invalid source water alpha mask");
 Uint32 colors[4];for(int i=0;i<4;i++){const char *s=JS_ToCString(c,argv[3+i]);unsigned color=0;int valid=s&&strlen(s)==7&&s[0]=='#'&&sscanf(s+1,"%x",&color)==1;JS_FreeCString(c,s);if(!valid)return JS_ThrowTypeError(c,"Ocean palette");colors[i]=SDL_MapRGB(screen->format,(color>>16)&255,(color>>8)&255,color&255);}
 if(!native_water_build_tile(colors))return JS_ThrowOutOfMemory(c);
 native_water_phase_x=px;native_water_phase_y=py;
 if(native_water_bytes()>old_bytes)asset_bytes();
 if(!px&&!py)return JS_UNDEFINED;
 for(int y=0;y<400;y++){Uint32 *dest=(Uint32 *)((Uint8 *)screen->pixels+(y+top)*screen->pitch);for(int x=0;x<640;x++){int a=native_water_alpha[y*640+x];if(a==255)continue;Uint32 after=native_water_tile[((y-py)&255)*256+((x-px)&255)];if(!a){dest[x]=after;continue;}Uint32 before=native_water_tile[(y&255)*256+(x&255)];dest[x]=native_water_composite(dest[x],before,after,a);}}
 return JS_UNDEFINED;
}
static int native_water_load_lamps(const char *key){
 if(native_lamp_data&&!strcmp(key,native_lamp_name))return 1;size_t len=strlen(key);if(len!=28||strncmp(key,"scene-lamps-",12))return 0;for(size_t i=12;i<len;i++)if(!((key[i]>='0'&&key[i]<='9')||(key[i]>='a'&&key[i]<='f')))return 0;
 char filename[96];snprintf(filename,sizeof(filename),"assets/%s.bin",key);FILE *file=fopen(filename,"rb");if(!file)return 0;unsigned char header[12];if(fread(header,1,12,file)!=12||memcmp(header,"HVLF",4)||native_water_u16(header+4)!=33||native_water_u16(header+6)!=49){fclose(file);return 0;}
 unsigned count=native_water_u32(header+8);if(!count||count>64){fclose(file);return 0;}size_t size=(size_t)count*(4u+33u*49u*4u);free(native_lamp_data);native_lamp_data=NULL;native_lamp_count=0;native_lamp_name[0]=0;
 unsigned char *data=malloc(size);if(!data){fclose(file);return 0;}int okay=fread(data,1,size,file)==size&&fgetc(file)==EOF;fclose(file);if(!okay){free(data);return 0;}native_lamp_data=data;native_lamp_count=count;snprintf(native_lamp_name,sizeof(native_lamp_name),"%s",key);return 1;
}
static JSValue native_map_lights(JSContext *c,JSValueConst self,int argc,JSValueConst *argv){
 (void)self;if(argc!=3)return JS_ThrowTypeError(c,"Map lamp arguments");double t=0;if(JS_ToFloat64(c,&t,argv[1])||!isfinite(t)||t<0||number(c,argv[2])!=40)return JS_ThrowRangeError(c,"Map lamp time/viewport");size_t old_bytes=native_water_bytes();const char *key=JS_ToCString(c,argv[0]);if(!key)return JS_EXCEPTION;int okay=native_water_load_lamps(key);JS_FreeCString(c,key);if(!okay)return JS_ThrowTypeError(c,"Invalid original lamp mask");if(native_water_bytes()>old_bytes)asset_bytes();
 for(unsigned i=0;i<native_lamp_count;i++){
  const unsigned char *lamp=native_lamp_data+(size_t)i*(4u+33u*49u*4u);int left=(int)(int16_t)native_water_u16(lamp),top=(int)(int16_t)native_water_u16(lamp+2);double phase=t+i*1.31,strength=.085+.04*sin(phase*1.9)+.025*sin(phase*3.7);
  for(int y=0;y<49;y++){int wy=top+y;if(wy<0||wy>=400)continue;Uint32 *dest=(Uint32 *)((Uint8 *)screen->pixels+(wy+40)*screen->pitch);for(int x=0;x<33;x++){int wx=left+x;if(wx<0||wx>=640)continue;const unsigned char *p=lamp+4+(y*33+x)*4;if(!p[3])continue;double a=p[3]*strength/255.0;Uint32 old=dest[wx],result=0;for(int shift=0;shift<=16;shift+=8){int before=(old>>shift)&255,color=p[2-shift/8],after=before+(int)(((255-before)*color*a)/255.0+.5);if(after>255)after=255;result|=(Uint32)after<<shift;}dest[wx]=result;}}
 }
 return JS_UNDEFINED;
}
#endif
