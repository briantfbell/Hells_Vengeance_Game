/* Authored illustration overlays. The approved image/panel layout stays fixed. */
window.NativeJourneyEffects=(()=>{
 const flicker=[[0,.09],[.19,.29],[.31,.16],[.47,.36],[.58,.22],[.69,.32],[.85,.14],[1,.09]];
 const shimmer=[[0,.12,-.05],[.44,.55,.06],[.69,.25,.01],[1,.12,-.05]];
 function sample(stops,phase,column=1){for(let i=1;i<stops.length;i++)if(phase<=stops[i][0]){const a=stops[i-1],b=stops[i],p=(phase-a[0])/(b[0]-a[0]);return a[column]+(b[column]-a[column])*p;}return stops.at(-1)[column];}
 function mask(y){const p=y/480;return p<=.42?1:p<=.68?1-(p-.42)/.26*(1-2/15):Math.max(0,(1-p)/.32*2/15);}
 function radial(x,y,rx,ry,color,alpha,clip){
  rx=Math.max(1,Math.round(rx));ry=Math.max(1,Math.round(ry));
  const opacity=Math.max(0,Math.min(255,Math.round(alpha*mask(y))));if(!opacity)return;
  const left=Math.max(0,Math.floor(clip.x)),top=Math.max(0,Math.floor(clip.y));
  const right=Math.min(640,Math.ceil(clip.x+clip.w)),bottom=Math.min(UI.panelY,Math.ceil(clip.y+clip.h));
  if(right<=left||bottom<=top)return;
  Native.radial(Math.round(x),Math.round(y),0,rx,color,opacity,color,0,left,top,right-left,bottom-top,1,700,color,0,1000,Math.round(ry/rx*1000));
 }
 function draw(time=clock){
  if(!journey?.illustration||reduce.matches)return 0;
  const meta=NATIVE_ART.journeyEffects?.[journey.illustration];if(!meta)return 0;
  let count=0;
  for(const [index,[x,y,rx,ry,tint]]of(meta.lights||[]).entries()){
   const phase=((time+index*1.17)%(3.9+index*.43))/(3.9+index*.43),cx=x*6.4,cy=y*4.8,w=rx*6.4,h=ry*4.8;
   radial(cx,cy,w,h,tint==='violet'?'#bd78ff':'#ffb04d',(tint==='violet'?170:168)*sample(flicker,phase),{x:cx-w,y:cy-h,w:w*2,h:h*2});count++;
  }
  const patches=[[.43,.24,.35,.05,'#cceaff',133],[.62,.42,.26,.04,'#b9e1ff',128],[.39,.62,.35,.06,'#c5edff',124],[.54,.79,.19,.05,'#d6edff',145]];
  for(const [index,[x,y,rx,ry]]of(meta.water||[]).entries()){
   const phase=((time+index*1.17)%(6.4+index*.43))/(6.4+index*.43),opacity=sample(shimmer,phase),shift=sample(shimmer,phase,2),w=rx*12.8,h=ry*9.6,left=x*6.4-w/2+shift*w,top=y*4.8-h/2;
   for(const [px,py,sx,sy,color,alpha]of patches){radial(left+px*w,top+py*h,sx*w,sy*h,color,alpha*opacity,{x:left,y:top,w,h});count++;}
  }
  return count;
 }
 return Object.freeze({draw});
})();
