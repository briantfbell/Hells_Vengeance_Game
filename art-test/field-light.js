// Per-map color math at the field's native resolution. The browser retains one
// lit floor. The handheld bake uses the same two color planes at build time.
(function(root){
'use strict';
const W=640,H=400;
const jail=[
 [156,104,34,48],[258,84,32,41],[205,159,47,39],
 [44,266,28,35],[555,292,28,35],[265,315,39,45],[352,315,39,45],
 [416,134,33,38],[452,153,36,38],[431,189,57,26],
 [454,42,27,32],[505,63,27,31],[563,86,29,35],
 [365,103,16,23],[408,87,21,30],[464,114,21,31],[474,155,18,26]
];
const square=[
 [34,83,18,25],[63,88,19,23],[110,82,23,25],[90,132,51,39],
 [168,168,29,37],[271,294,31,39],[369,294,31,39],
 [540,304,24,31],[554,215,37,31],[541,181,27,27],[558,116,25,27],
 [242,87,16,48],[398,87,16,48],[281,64,10,16],[359,64,10,16],
 [281,15,12,19],[359,15,12,19],[320,12,21,20],
 [298,102,23,31],[342,102,23,31],[320,146,53,25]
];
const tower=[
 [162,112,22,29],[207,112,22,29],[433,112,22,29],[478,112,22,29],
 [84,194,38,46],[580,167,32,42],[285,96,33,46],[355,96,33,46],
 [281,324,24,40],[355,324,24,40],[204,338,25,35],[435,338,25,35]
];
const front=[[245,285,33,91],[247,268,29,17],[361,285,32,91],[360,268,29,17],
 [224,283,21,71],[393,283,21,71],[137,295,87,56],[414,295,80,56]];
// The central stonework passes between characters at the back of the
// council chamber and those who have stepped through the arch.
const councilArch=[
 [231,270,48,115],[236,255,26,15],[361,270,48,115],[381,255,26,15],
 [313,259,14,28],[308,268,5,20],[327,268,5,20]
];
for(const [x,top,bottom] of [[278,287,306],[284,282,301],[290,277,296],[296,273,293],[302,270,290]]){
 councilArch.push([x,top,6,bottom-top],[634-x,top,6,bottom-top]);
}
const layouts={
 church_night:{lamps:jail,base:[96,130,202,2,6,16]},
 church_approach:{lamps:square,base:[89,122,193,2,6,16]},
 church_flank:{lamps:square,base:[89,122,193,2,6,16]},
 kantaria_council:{lamps:[],base:[255,255,255,0,0,0],front:councilArch},
 kantaria_north_tower:{lamps:tower,base:[229,215,211,3,2,3],front},
 kantaria_west_tower:{lamps:tower,base:[166,186,223,1,4,9],front},
 frost_giant_hall:{lamps:[],base:[255,255,255,0,0,0]},
 darkrain_pass:{lamps:[],base:[218,227,236,3,4,6]},
 darkrain_skull_slope:{lamps:[],base:[255,255,255,0,0,0]}
};
const clamp=x=>x<0?0:x>1?1:x;
function ellipse(x,y,x0,y0,rx,ry){
 const a=(x-x0)/rx,b=(y-y0)/ry;
 const v=Math.max(0,1-a*a-b*b);
 return v*v;
}
// Small slivers of reflected light trace the skulls and ribs under the ice.
// Positions are field pixels, independent of the actor and particle layers.
function frostGlints(glow){
 const tones={'+':[43,67,86],'*':[94,123,141],'#':[178,199,214]};
 const trace=(x,y,rows)=>rows.forEach((row,dy)=>{
  for(let dx=0;dx<row.length;dx++){
   const rgb=tones[row[dx]];
   if(rgb)glow.set(rgb,4*((y+dy)*W+x+dx));
  }
 });
 trace(571,114,[
  '.........+**+', '........+*..*', '........*....+', '........#..#.+',
  '........+....', '.........**+', '.........+', '.....++...++',
  '....**.***..*', '...+....+..+.', '...*.++.*.++.', '..+....*..+.',
  '..*..+*.*+..', '.+.....*..+.', '.+..++.+*..', '....+..+..',
  '+......+..+', '....+.+..+', '....++..+', '.....+++'
 ]);
 trace(599,135,[
  '........+**', '.......+*..+', '.......#.#.+', '.......+..+',
  '........*+', '....+.....+', '...*.***..*', '..+....+.+.',
  '..+.++.*+..', '.+....+..+', '....+*+*..', '...+..+..', '....++.+'
 ]);
}
// The Council Hall's original stone arch opens over an 80-pixel-wide
// passage. Work inside the jambs. Recess the landing, then step down into
// the cool street light on the last four courses. No per-frame drawing.
function councilSteps(shade,glow){
 const cuts=[287,296,302,308,314,321,328,335,342,350,358,366,374,382,391,400];
 const noise=(x,y)=>((Math.imul(1367*x+13883*y,0x45d9f3b)>>>17)%13)-6;
 for(let k=0;k<cuts.length-1;k++){
  const y0=cuts[k],height=cuts[k+1]-y0;
  for(let row=0;row<height;row++){
   const y=y0+row;
   for(let x=280;x<360;x++){
    const d=Math.abs(x-319.5),i=4*(W*y+x),dx=x-280;
    // Shadow behind the hinges. Keep the carved edges of the arch intact.
    if(d>=(y-287)*1.94+9)continue;
    if(d>36&&y<369){shade.fill(104,i,i+3);continue;}
    const scale=.63+.005*(y-288);
    const run=(Math.round((x-320)/scale)+260+(k%2?2:15))%26;
    const grain=noise(dx,y),joint=run===0||row===0;
    const step=k>=11,riser=step&&row>=height-3;
    const sides=clamp((39-d)/15),top=clamp((y-304-d*.32)/58);
    const warm=ellipse(x,y,320,318,52,67);
    const light=.18+.82*(.32+.68*sides)*top;
    const glint=row===1||run===1;
    let tone=104+noise(dx-run,k)+grain*.6+(step?3:0);
    if(joint)tone-=29;
    else if(riser)tone-=row===height-1?46:30;
    else if(step&&row===height-4)tone+=grain<-4?4:35;
    else if(glint)tone+=12;
    const n=light*(tone+24*warm+6*ellipse(x,y,320,388,41,19));
    shade.fill(0,i,i+3);
    glow[i]=n*(.91+.34*warm);
    glow[i+1]=n*(.88+.12*warm);
    glow[i+2]=n*(.96-.15*warm);
    const band=Math.round(d-11-(y-305)*.17);
    if(y>=365||band>1)continue;
    if(band===1||y>=362){
     const fringe=y>=362&&band<0&&dx%3!==0&&(y<364||grain>0);
     const v=light*(fringe?116+grain*2:tone*.62);
     glow[i]=v;glow[i+1]=v*(fringe?.7:.83);glow[i+2]=v*(fringe?.42:.77);
    }else{
     const crest=Math.round(d*.73+Math.abs(y-349));
     const gold=band===0||band===-3||y===361||y===358;
     const weave=crest===6||crest===4||crest<=1||band===-1&&y%4===2;
     const v=light*(109+grain*1.5);
     glow[i]=v*(gold?1.75:weave?1.36:1);
     glow[i+1]=v*(gold?1.33:weave?.71:.31);
     glow[i+2]=v*(gold?.72:weave?.43:.38);
    }
   }
  }
 }
}
function masks(id){
 const {base,lamps}=layouts[id],warm=new Float32Array(W*H);
 for(const [cx,cy,rx,ry] of lamps){
  for(let y=Math.max(0,cy-ry);y<Math.min(H,cy+ry);y++)
   for(let x=Math.max(0,cx-rx);x<Math.min(W,cx+rx);x++){
    const n=y*W+x;
    warm[n]=Math.max(warm[n],ellipse(x,y,cx,cy,rx,ry));
   }
 }
 const shade=new Uint8ClampedArray(4*W*H),glow=new Uint8ClampedArray(4*W*H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=y*W+x,p=i*4;
  const check=((x^y)&1)?.24:-.24;
  const a=Math.floor(clamp(warm[i]*1.35)*12+.5+check)/12;
  let r=base[0]+(255-base[0])*a,g=base[1]+(255-base[1])*a,b=base[2]+(255-base[2])*a;
  let u=base[3]+14*a,v=base[4]+3*a,w=base[5]*(1-a);
  if(id==='church_night'){
   // Silver paving catches the moon along the tracks from the coffins.
   const light=ellipse(x,y-.46*(x-226),223,205,178,66);
   r+=light*27;g+=light*22;b+=light*23;v+=light*4;w+=light*8;
  }else if(id==='church_approach'||id==='church_flank'){
   const light=ellipse(x,y,315,220,246,135);
   r+=light*26;g+=light*17;b+=light*15;
   // Light from the two lancets crosses the paving on either side
   // of the inlaid sun. Keep lead seams between the panes.
   const z=y-152,dx=x-(x<320?242:398)-.29*z;
   if(z>=0&&z<96&&Math.abs(dx)<10+.13*z){
    const pane=Math.abs(dx)/(10+.13*z),band=z%21;
    const q=pane<.09||band<2?0:clamp(1-z/98)*clamp(z/12);
    u+=q*(pane>.77?15:33);v+=q*(pane>.77?5:17);w+=q*(pane>.77?2:5);
   }
  }else if(id==='kantaria_west_tower'){
   // Long raking shafts, interrupted by the recessed window reveals.
   const z=y-125;
   if(z>=0&&z<155){
    const t=clamp(1-z/155)*clamp(z/18);
    for(const cx of [183,457,555]){
     const d=Math.abs(x-cx+z*.96)/(6+z*.17);
     if(d>=1.7)continue;
     const light=t*(d<.15?.42:d<.83?1:d<1?.78:.23*(1.7-d));
     u+=light*42;v+=light*47;w+=light*57;
    }
   }
   const edge=ellipse(x,y,326,141,84,77);
   u+=14*edge;v+=15*edge;w+=20*edge;
  }else if(id==='kantaria_north_tower'){
   const l=ellipse(x,y,320,171,145,115);
   r+=l*24;g+=l*22;b+=l*13;u+=l*10;v+=l*4;
  }else if(id==='frost_giant_hall'&&x>142&&x<526&&y>28&&y<222){
   // Raking window light over the flanking chairs. A softer amber wash
   // from the laden table sets off the blue of Skadi's mail in the center.
   const fire=ellipse(x+.13*(y-135),y,328,143,72,79);
   const crest=ellipse(x,y,328,105,36,29);
   const z=y-40,dx=x-(x<320?205:461)+.06*z;
   const beam=clamp((13+.27*z-Math.abs(dx))/14)*clamp((y-28)/64)*clamp((212-y)/60);
   const ice=Math.floor(beam*(Math.abs(dx)<1.6?.78:1)*20+.5+check)/20;
   const soften=clamp(fire+ice)*105+crest*147;
   r-=soften;g-=soften;b-=soften;
   u+=fire*102+ice*58;v+=fire*76+ice*75;w+=fire*49+ice*94;
  }else if(id==='darkrain_skull_slope'&&x>=545&&y>=90&&y<183){
   // The two winter wights are part of the painting. Backlight the ice
   // around them, leaving the silhouettes in the blue cast of the cliff.
   const glass=Math.max(ellipse(x,y,580,130,24,37),ellipse(x,y,607,148,18,30));
   const taller=ellipse(x+.24*(y-129),y,578,130,10,26);
   const shorter=ellipse(x+.24*(y-147),y,607,147,8,23);
   const dark=clamp(Math.max(taller,shorter)*1.68);
   const rim=Math.floor(clamp((glass-dark)*1.65)*12+.5+check)/12;
   r-=dark*145;g-=dark*119;b-=dark*98;
   u+=rim*59;v+=rim*88;w+=rim*109;
  }else if(id==='darkrain_pass'){
   // Ragged, low banks of fog pick the dark figure out of the scree.
   const ridge=10*Math.sin(x*.053)+4*Math.sin(x*.14)+3*Math.sin(x*.28);
   const l=ellipse(x,y,327,136,151,85);
   const bank=ellipse(x,y+ridge,308,144,177,41)+ellipse(x,y-ridge*.61,368,118,107,34);
   const q=Math.floor((l*.62+bank*.36)*12+.5+check)/12;
   u+=q*58;v+=q*69;w+=q*76;
  }
  shade[p]=r;shade[p+1]=g;shade[p+2]=b;shade[p+3]=255;
  glow[p]=u;glow[p+1]=v;glow[p+2]=w;glow[p+3]=255;
 }
 if(id==='darkrain_skull_slope')frostGlints(glow);
 if(id==='kantaria_council')councilSteps(shade,glow);
 return {shade,glow};
}
let cache;
function paint(g,id,image,drawBase){
 if(!layouts[id]||!image)return false;
 if(cache?.id!==id||cache.image!==image){
  const floor=document.createElement('canvas'),layer=document.createElement('canvas');
  floor.width=layer.width=W;floor.height=layer.height=H;
  const ctx=floor.getContext('2d'),temp=layer.getContext('2d');
  drawBase(ctx);
  const {shade,glow}=masks(id),data=temp.createImageData(W,H);
  for(const [op,values] of [['multiply',shade],['lighter',glow]]){
   data.data.set(values);temp.putImageData(data,0,0);
   ctx.globalCompositeOperation=op;ctx.drawImage(layer,0,0);
  }
  cache={id,image,floor};
 }
 g.drawImage(cache.floor,0,0);
 return true;
}
function foreground(g,id){
 if(cache?.id!==id||!layouts[id]?.front)return;
 for(const [x,y,w,h] of layouts[id].front)g.drawImage(cache.floor,x,y,w,h,x,y,w,h);
}
root.FieldLight={layouts,masks,paint,foreground};
})(typeof module==='object'&&module.exports?module.exports:window);
