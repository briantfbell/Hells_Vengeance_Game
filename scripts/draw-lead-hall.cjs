// Original 192 x 256 pixel backdrop for the company selection screen.
// Run with Node 22+ to rebuild the checked-in, dependency-free PNG.
'use strict';
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const W=192,H=256,pixels=new Uint32Array(W*H);
const stone=[0x090812,0x100e19,0x1a1620,0x251f28,0x352c34,0x4c3a39,0x695045];
const gold=[0x26121a,0x522527,0x744332,0xa2673e,0xc9955b,0xf5d895];
const cloth=[0x1d0f1d,0x2a101d,0x401422,0x571a24,0x6b2028,0x88262a];
let seed=0x48393;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
function dot(x,y,color){if(x>=0&&x<W&&y>=0&&y<H)pixels[y*W+x]=color;}
function rect(x,y,w,h,color){
 for(let j=0;j<h;j++)for(let i=0;i<w;i++)dot(x+i,y+j,color);
}
function diamond(x,y,r,color){
 for(let j=-r;j<=r;j++){const d=r-Math.abs(j);rect(x-d,y+j,2*d+1,1,color);}
}
function noise(x,y){return random()*.7+((x+y)%2)*.35;}
function shade(colors,n){return colors[Math.min(colors.length-1,Math.max(0,Math.floor(n)))];}
// Recessed stone and crimson damask behind an arch with two centers.
function arch(x,y){return Math.hypot(Math.abs(x-95.5)+32,Math.min(0,y-99));}
const bands=[1,5,4,2,2,3,1,4,3,2,1,3,4,3,3,2,2,2,1,6,5,2,0,1,4,3,2,1,4,3,2,2,1,0];
for(let y=0;y<226;y++)for(let x=0;x<W;x++){
 const dx=Math.abs(x-95.5),n=noise(x,y),radius=arch(x,y),a=Math.floor(radius-92);
 const row=y%14,col=(x+Math.floor(y/14)%2*15)%30;
 let c=shade(stone,(row===0||col===0?.2:row===1?2.8:1.5)+n);
 if(a>=0&&a<bands.length){
  const block=(y<99?Math.floor(120*Math.asin((99-y)/radius))%19:(y-99)%19);
  const mortared=(a>10&&a<19||a>25&&a<32);
  const lum=bands[a]+(mortared&&block===0?-2:mortared&&block===1?1:0);
  c=shade([1,7,19,20,21,24].includes(a)?gold:stone,lum+n-.5);
 }else if(a<0){
  const fold=Math.cos(dx*.23)+Math.sin(dx*.48+y*.014)*.45;
  const light=Math.max(0,1-Math.hypot(dx*.91,y-87)/133);
  const seam=Math.abs(dx-49);
  const damask=(Math.abs((Math.floor(dx)+y)%18-9)===0||Math.abs((Math.floor(dx)-y)%18)===0);
  c=shade(cloth,1.1+2.6*light+fold*.74+n*.84-(damask?.45:0)-(a>-4?1.5:0));
  if(seam<1||seam>5&&seam<7)c=shade(gold,1.75+light+fold*.53+n*.45);
  if(seam>2&&seam<5&&y%7<3)c=gold[2];
 }
 dot(x,y,c);
}
// Carved lintels, column caps and inset brass ornaments.
for(const x of [18,173]){
 for(const [y,w] of [[91,34],[100,28],[189,25],[196,30],[204,35],[213,38]]){
  for(const [j,c] of [0,4,5,3,2,0].entries())rect(x-(w>>1),y+j,w,1,stone[c]);
  rect(x-(w>>1)+2,y+2,w-4,1,gold[3]);
 }
 for(const [r,c] of [[10,stone[0]],[8,gold[3]],[6,gold[1]],[4,stone[0]],[2,gold[4]]])diamond(x,96,r,c);
 for(const side of [-1,1]){
  for(let j=0;j<7;j++)rect(x+side*5,109+j*12,1,7,gold[1]);
 }
}
for(let j=0;j<33;j++){
 const w=Math.round(13*(1-j/33));
 for(let k=-w;k<=w;k++)dot(96+k,j,gold[Math.abs(k)===w?3:k<0?2:1]);
}
for(const [r,c] of [[11,stone[0]],[10,gold[4]],[8,gold[1]],[6,0x480f23],[4,0xc02d30],[2,0xf86e32]])diamond(96,17,r,c);
dot(95,15,0xffeaaa);
// Three courses of dark steps in perspective.
for(let y=217;y<H;y++)for(let x=0;x<W;x++){
 const noiseLevel=noise(x,y),dy=y-217,dx=Math.abs(x-95.5),span=Math.hypot(dx/81,(y-226)/11);
 const tile=Math.abs(Math.round((x-95.5)/(1+dy/34)))%19;
 let level=dy%8===0||!tile?.4:1.6;
 if(span<1.03)level=span>.96?5:span>.91?2:span>.88?4:2;
 else if(Math.hypot(dx/81,(y-236)/11)<=1.03)level=1.2+(Math.floor(x/8)%2)*.5;
 if(y>238&&y<248&&Math.hypot(dx/91,(y-236)/12)<1.025)level=dy===28?4:dy===29?1:2;
 dot(x,y,shade(stone,level+noiseLevel-.32));
}
// Amber candlelight on the columns and reflected across the steps.
for(const x of [21,170]){
 for(let y=57;y<249;y++)for(let i=0;i<W;i++){
  const d=Math.hypot((i-x)*1.28,y-151);
  let brightness=Math.max(0,1-d/56)**2*.65;
  if(y>211)brightness+=Math.max(0,1-Math.hypot((i-x)*1.4,y-219)/36)**2*.6;
  if(brightness<=0)continue;
  const k=y*W+i,c=pixels[k];
  const add=Math.floor(brightness*10+noise(i,y));
  pixels[k]=c+add*0x0f0702;
 }
 for(const [offset,bottom,height] of [[0,205,43],[-8,213,14],[8,218,25],[-13,226,9],[1,226,12],[12,227,7]]){
  const a=x+offset,y=bottom-height;
  for(let i=-3;i<=3;i++)rect(a+i,y,1,height,gold[[1,2,4,5,4,3,1][i+3]]);
  rect(a-2,y+4,1,4,0xffda83);rect(a,y-3,1,4,0x23101a);
  const flame=['...1..','..21..','..32..','..32..','.1331.','.2422.','.3432.','12331.','.111..'];
  for(let j=0;j<flame.length;j++)for(let k=0;k<6;k++){
   const c=Number(flame[j][k]);
   if(c)dot(a+k-2,y-10+j,[0,0xab3717,0xef7322,0xffc53a,0xffffb3][c]);
  }
 }
}
for(let i=0;i<66;i++)dot(Math.floor(random()*W),Math.floor(random()*218),gold[1+Math.floor(random()*3)]);
// Indexed PNG keeps this screen inexpensive during early loading.
function u32(n){const b=Buffer.alloc(4);b.writeUInt32BE(n);return b;}
function chunk(id,data){
 const payload=Buffer.concat([Buffer.from(id),data]);
 return Buffer.concat([u32(data.length),payload,u32(zlib.crc32(payload))]);
}
const colors=[...new Set(pixels)];
if(colors.length>256)throw Error('palette overflow');
const palette=Buffer.from(colors.flatMap(v=>[v>>>16,v>>>8,v]));
const scan=Buffer.alloc(H*(W+1));
for(let i=0;i<pixels.length;i++)scan[1+i+Math.floor(i/W)]=colors.indexOf(pixels[i]);
const png=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
 chunk('IHDR',Buffer.concat([u32(W),u32(H),Buffer.from([8,3,0,0,0])])),
 chunk('PLTE',palette),chunk('IDAT',zlib.deflateSync(scan,{level:9})),chunk('IEND',Buffer.alloc(0))]);
fs.writeFileSync(path.resolve(__dirname,'../art-test/lead-hall.png'),png);
console.log(colors.length+' colors, '+png.length+' bytes');
