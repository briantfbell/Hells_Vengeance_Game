'use strict';
// A miniature of the harbor before the title paintings arrive. The native
// executable embeds the same first frame, independent of the asset directory.
(function(root){
 const width=272,height=88;
 const colors=[
  0x120f19,0x201829,0x302037,0x482a46,0x68384e,0x89465a,0xb75e55,0xe8895e,
  0xfaac6c,0xffdc97,0xfff1c2,0xa66842,0x73422e,0x42242b,0x1a1624,0x100f19,
  0x27304b,0x293d56,0x35526b,0x436880,0x6894a0,0x97707a,0x58334a,0x291a2a,
  0x491929,0x702331,0x9a3331,0xc55438,0xe89a58,0x685163,0x402938,0xab7551
 ];
 function frame(tick){
  const f=tick&15, pixels=new Uint8Array(width*height);
  function dot(x,y,c){if(x>=0&&x<width&&y>=0&&y<height)pixels[y*width+x]=c;}
  function bar(x,y,w,h,c){
   for(let j=y;j<y+h;j++)pixels.fill(c,j*width+x,j*width+x+w);
  }
  function line(x,y,u,v,c){
   const n=Math.max(Math.abs(u-x),Math.abs(v-y));
   if(!n)return dot(x,y,c);
   for(let i=0;i<=n;i++)dot(x+Math.round((u-x)*i/n),y+Math.round((v-y)*i/n),c);
  }
  // Scan-convert the gables and curved sail silhouettes one pixel row at a time.
  function fill(c,...points){
   const rows=[];
   for(let i=0;i<points.length;i+=2){
    const j=(i+2)%points.length,x=points[i],y=points[i+1],u=points[j],v=points[j+1];
    for(let r=Math.min(y,v);r<Math.max(y,v);r++)(rows[r]??=[]).push(Math.round(x+(u-x)*(r-y)/(v-y)));
   }
   rows.forEach((row,y)=>{
    row.sort((a,b)=>a-b);
    for(let i=0;i<row.length;i+=2)line(row[i],y,row[i+1],y,c);
   });
  }
  let seed=176;
  function roll(n){seed=(seed*16807)%2147483647;return seed%n;}
  for(const [y,c] of [[0,1],[7,2],[14,3],[21,4],[28,5],[34,6],[40,7],[46,8],[52,9]])
   bar(0,y,width,58-y,c);
  for(let i=0;i<42;i++)dot(roll(width),roll(24)+3,roll(3)?21:9);
  for(let i=0;i<84;i++)bar(roll(247),roll(25)+23,roll(19)+2,1,roll(3)+5);
  // The light cuts through the high cloud above the western quay.
  for(const [radius,c] of [[19,6],[15,7],[13,8],[11,9],[10,10]]){
   for(let y=-radius;y<=radius;y++){
    const half=Math.floor(Math.sqrt(radius*radius-y*y));
    bar(86-half,32+y,2*half+1,1,c);
   }
  }
  for(const [x,y,w,c] of [[55,24,21,6],[70,25,9,7],[64,36,18,7],[94,32,12,8],[91,33,27,7],[83,41,19,8]]){
   bar(x,y,w,1,c);
  }
  for(const [x,y,w] of [[2,20,48],[35,27,26],[104,15,52],[158,28,75],[202,19,63]]){
   fill(3,x,y,x+6,y-2,x+11,y-2,x+16,y-5,x+w-8,y-3,x+w,y);
   bar(x,y,w+5,1,4);bar(x+10,y+2,w-10,1,5);
  }
  // Distant hills, terraced roofs, belfries and lantern windows.
  fill(5,0,36,32,43,79,51,105,46,130,53,190,44,202,39,227,44,271,32,271,58,0,58);
  for(let x=4;x<264;x+=5){
   const y=53-roll(6);
   bar(x,y,7,59-y,22);line(x,y,x+2,y-roll(5),22);
  }
  function tower(x,y,w,spire,c,lit){
   bar(x-w,y,w*2+1,59-y,c);bar(x-w-1,y,w*2+3,2,lit);
   bar(x+w-1,y+2,2,57-y,lit);
   if(spire){
    fill(c,x-w-2,y,x-2,y-spire+6,x,y-spire,x+2,y-spire+5,x+w+2,y);
    line(x,y-spire,x+w+1,y-1,lit);
    line(x,y-spire-2,x,y-spire+3,c);
   }else for(let i=-w;i<=w;i+=3)bar(x+i,y-2,2,2,c);
   for(let i=-w+1;i<w;i+=3)for(let j=y+4;j<56;j+=5)
    bar(x+i,j,1,roll(2)+1,roll(5)<2?7:lit);
  }
  for(const [x,y,w,s] of [[10,32,6,12],[31,38,7,0],[57,42,4,11],[66,45,2,8],[107,47,3,11],[174,40,5,14],[190,34,3,13],[204,35,9,0],[229,29,6,9],[244,24,5,15],[255,29,6,0]])
   tower(x,y,w,s,3,4);
  for(let x=5;x<262;x+=9){
   const y=53-roll(10);
   fill(2,x-5,y,x,y-6,x+6,y);bar(x-4,y,9,59-y,2);line(x,y-6,x+6,y,5);
   for(let i=0;i<3;i++)bar(x-3+i*3,y+2,1,2,roll(3)?4:8);
  }
  for(const [x,y,w,s] of [[13,29,7,0],[24,26,5,17],[44,39,5,13],[206,42,5,14],[223,32,7,20],[234,34,4,15],[253,41,7,0],[264,26,5,14]])
   tower(x,y,w,s,14,3);
  // Gold and violet reflections break across the tide.
  const tide=offset=>4-Math.abs(((f+offset)&15)-8);
  for(let y=59;y<height;y++){
   bar(0,y,width,1,y<64?18:y<71?17:y<76?16:14);
   for(let i=0;i<21;i++){
    const x=6+roll(248)+tide(y+i);
    bar(x,y,2+roll(12),1,roll(3)+16);
   }
   for(const x of [37,52,87,191,227]){
    const r=x===87?21:5;
    bar(x-roll(r),y,2+roll(r),1,y>75?16:roll(3)+(r>5?5:3));
   }
   for(let i=0;i<3;i++){
    const x=72+roll(27)+tide(y+i*3),w=2+roll(y>70?6:11);
    bar(x,y,w,1,y<69?roll(3)+7:roll(2)?6:21);
   }
  }
  // Two masts, the lower rigging and the lit stern go up together on the swell.
  const dy=f<3||f>=13?1:f<6||f>=10?0:-1;
  const sail=(c,...p)=>fill(c,...p.map((v,i)=>v+((i&1)?dy:0)));
  const rope=(x,y,u,v,c=15)=>line(x,y+dy,u,v+dy,c);
  bar(106,68,50,2,16);bar(118,70,31,1,14);
  for(let j=0;j<18;j++)bar(110+roll(40),70+roll(10),roll(9)+2,1,roll(3)?14:3);
  rope(102,58,138,14);rope(138,14,165,59);rope(153,31,138,15);rope(119,60,153,31);
  rope(138,12,138,61);rope(137,21,137,56,12);rope(153,28,153,60);
  rope(115,30,144,26);rope(111,42,147,37);rope(144,35,160,33);
  sail(15,116,31,138,27,139,31,144,36,116,41,113,37);
  sail(25,117,31,137,28,138,32,142,35,117,39,115,36);
  sail(26,117,31,132,29,129,33,131,36,119,38);
  rope(118,31,131,29,27);
  sail(15,114,42,140,39,141,45,148,52,116,56,111,49);
  sail(25,115,42,139,40,140,46,145,51,117,54,113,49);
  sail(26,115,42,134,41,132,46,136,52,117,54,113,49);
  rope(115,42,114,47,28);rope(114,48,117,53,27);rope(115,42,132,41,27);
  sail(15,153,35,164,52,154,51,147,54,145,48,145,37);
  sail(24,152,36,161,50,154,49,148,52,146,48,146,37);
  rope(146,37,146,48,26);rope(147,37,151,36,27);
  sail(15,107,54,111,43,118,36,110,55);
  sail(25,108,53,111,45,116,39,109,54);
  // A torn streamer with a gold tip.
  const tail=f%8<4?1:0;
  sail(26,139,13,146,11,151,12,158,10+tail,154,14,157,15+tail,148,14,144,16,139,16);
  rope(139,13,145,11,27);rope(138,11,138,12,9);
  rope(100,55,119,60);rope(106,58,145,60);rope(109,56,118,60);
  sail(15,106,58,118,59,138,60,145,58,149,54,164,54,162,65,155,68,119,68,113,65);
  rope(112,60,131,62,12);rope(132,62,146,60,12);rope(147,59,162,58,11);
  rope(149,54,164,54,11);rope(163,54,163,50);rope(163,51,164,51,9);
  for(let x=150;x<161;x+=3)rope(x,56,x,57,9);
  for(let x=119;x<145;x+=4)dot(x,64+dy,11);
  for(let i=0;i<9;i++)bar(104+i*7+tide(i),67+dy+i%2,2+i%3,1,i%3?18:20);
  function pier(x,y,w){
   for(let i=0;i<w;i+=10)bar(x+i,y-2,4,88-y,15);
   bar(x,y,w,3,15);bar(x,y,w,1,13);
  }
  pier(0,61,48);pier(207,61,63);pier(0,72,64);pier(233,72,38);
  for(const [x,y] of [[12,38],[29,51],[226,49],[253,33]]){
   bar(x-2,y,4,82-y,15);bar(x+1,y,1,80-y,13);
   bar(x-4,y-2,8,2,15);bar(x-3,y-8,6,6,12);bar(x-2,y-7,4,5,7);
   bar(x-1,y-7,2,4,9);dot(x,y-5,10);fill(15,x-5,y-8,x,y-13,x+5,y-8);
   bar(x-4,y-8,9,1,12);bar(x-2,y-1,4,1,11);
  }
  // Weathered brass bezel, step-cut corners and garnet studs.
  for(const [k,c] of [[0,15],[1,11],[2,12],[3,15],[4,31],[5,0]]){
   bar(k,k,width-k*2,1,c);bar(k,height-1-k,width-k*2,1,c);
   bar(k,k,1,height-k*2,c);bar(width-1-k,k,1,height-k*2,c);
  }
  for(const x of [0,width-1])for(const y of [0,height-1]){
   const corner=(u,v,c)=>dot(x?x-u:u,y?y-v:v,c);
   for(let i=0;i<=10;i++){
    corner(i,11-i,12);corner(i,10-i,28);corner(i,9-i,13);
    for(let j=0;j<9-i;j++)corner(i,j,13);
    corner(i+2,2,28);corner(2,i+2,28);
   }
   corner(4,4,7);corner(5,4,26);corner(4,5,26);corner(5,5,25);
  }
  return pixels;
 }
 let last=-1,bitmap;
 function paint(canvas,tick){
  if(last===(tick&15))return;
  const g=canvas.getContext('2d');
  if(!g)return;
  bitmap??=g.createImageData(width,height);
  const data=bitmap.data,art=frame(tick);
  for(let i=0;i<art.length;i++){
   const c=colors[art[i]],p=4*i;
   data[p]=c>>16;data[p+1]=c>>8&255;data[p+2]=c&255;data[p+3]=255;
  }
  g.putImageData(bitmap,0,0);
  last=tick&15;
 }
 root.LoadingHarbor={width,height,colors,frame,paint};
})(typeof module==='object'&&module.exports?module.exports:window);
