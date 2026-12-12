/* Original chapter-engine ambient effects, using the native map's40px origin. */
function drawNativeBriefingGlow(t){
 if(reduce.matches)return;
 Native.box(0,120,640,220,'#db9c58',Math.round(255*(.02+.012*Math.sin(t*2.3))));
}
function drawNativeWorldAmbientBeforeActors(t){
 if(scene!=='street'||reduce.matches)return;
 const g=nativeCanvas();g.fillStyle='#b8aa9044';
 for(let i=0;i<30;i++){
  const p=(t*.05+i*.177)%1,x=(i*71+t*(2+i%3))%640,y=30+p*90;
  g.fillRect(x,y,2,1);
 }
}
function drawNativeWorldAmbientAfterActors(t){
 if(scene!=='tavern'||!quest.burned)return;
 const g=nativeCanvas();g.fillStyle='rgba(80,55,38,.1)';g.fillRect(0,0,640,400);
 if(reduce.matches)return;
 g.fillStyle='#ffb97377';
 for(let i=0;i<12;i++){
  const y=350-(t*35+i*47)%320,x=490+Math.sin(i+t)*60;
  g.fillRect(x,y,1,2);
 }
}
