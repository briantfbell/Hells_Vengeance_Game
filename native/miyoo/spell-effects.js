/* Native presentation only. Source actions own all durations, costs and impacts.
 * Grease/fire palette follows ChurchArc and PresentationPolish.worldFire; the
 * original Burning Hands atlas remains the spell's central authored silhouette. */
window.NativeSpellEffects = (() => {
  const worldBox = {x:252,y:136,w:160,h:86};
  const groundBox = {x:4,y:136,w:632,h:44};
  const actionBox = {x:4,y:60,w:632,h:212};
  const bounded = (n,a,b) => Math.max(a,Math.min(b,n));
  const fraction = n => n-Math.floor(n);

  function inBox(g,box,paint) {
    g.save();g.beginPath();g.rect(box.x,box.y,box.w,box.h);g.clip();
    try { paint(); } finally { g.restore(); }
  }
  function rect(g,x,y,w,h,color,alpha=1) {
    if(alpha<=0||w<=0||h<=0)return;
    g.fillStyle=color;g.globalAlpha=bounded(alpha,0,1);
    g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));
  }
  function pool(g,x,y,rx,ry,seed,color,alpha) {
    // Filled scanline contours keep the pixel edge irregular without allocating
    // paths or using unsupported Canvas filters/composites.
    for(let row=-Math.ceil(ry);row<=Math.ceil(ry);row++) {
      const q=(row+.5)/ry;if(Math.abs(q)>=1)continue;
      const half=rx*Math.sqrt(1-q*q)*(1+.055*Math.sin(row*1.7+seed)+.025*Math.cos(row*.8+seed*2));
      rect(g,x-half,y+row,half*2,1,color,alpha);
    }
  }
  function grease(g,x,y,rx,ry,seed,time,spread=1,moving=true) {
    const scale=bounded(spread,.06,1),t=moving?time:0;
    pool(g,x,y,rx*scale,ry*scale,seed,'#655767',.50);
    pool(g,x,y,rx*.94*scale,ry*.80*scale,seed,'#22222d',.91);
    pool(g,x-rx*.08,y-ry*.15,rx*.72*scale,ry*.48*scale,seed+2,'#393342',.55);
    for(let i=0;i<4;i++) {
      const drift=moving?Math.sin(t*2.1+seed+i)*1.8:0;
      const sx=x+(-.57+i*.32)*rx*scale+drift,sy=y+Math.sin(i*2+seed)*ry*.38*scale;
      const length=(4+i%2*3)*scale,shine=moving?.20+.12*(.5+.5*Math.sin(t*3.4+i+seed)):.24;
      rect(g,sx,sy,length,1,'#9fa7a3',shine);
      rect(g,sx+length*.65,sy+1,Math.max(1,length*.38),1,'#778297',shine*.7);
    }
    rect(g,x+rx*.5*scale,y+ry*.25,3,1,'#c4b8cb',.20);
  }
  function light(g,x,y,radius,alpha) {
    if(alpha<=.005)return;
    g.save();g.globalCompositeOperation='lighter';g.globalAlpha=alpha;
    const glow=g.createRadialGradient(x,y,2,x,y,radius);
    glow.addColorStop(0,'#ffb85c');glow.addColorStop(1,'#ffb85c00');
    g.fillStyle=glow;g.fillRect(x-radius,y-radius,radius*2,radius*2);g.restore();
  }
  function flames(g,x,y,seed,time,intensity,scale=1,glow=true) {
    if(intensity<=.005)return;
    if(glow)light(g,x,y-9*scale,24*scale,.16*intensity);
    if(glow)for(let i=0;i<3;i++) {
      // Broad irregular roots and strongly staggered tips keep the world fire
      // from reading as a fence of equally bright vertical cores.
      const wave=.80+.18*Math.sin(time*(8.5+i*1.4)+seed*2.4+i*2)+.08*Math.sin(time*19+seed+i*3);
      const height=([11,30,19][(i+Math.floor(seed))%3]+Math.sin(seed*2.13+i)*3)*wave*scale*intensity;
      const base=x+(i-1)*6*scale+Math.sin(seed*2.6+i)*1.5*scale,foot=y+Math.sin(seed*1.8+i*2)*2*scale;
      const root=(9+i%2*2)*scale*(.6+.4*intensity),bend=(Math.sin(time*5+seed*1.7+i*2)*3.8+((i+seed)%2?1:-1)*1.8)*scale;
      rect(g,base-root*.58,foot-3*scale,root*1.16,4*scale,'#9b321c',.77*intensity);
      for(let band=0;band<7;band++) {
        const t=band/7,step=height/7,top=foot-(band+1)*step;
        const center=base+Math.sin(t*Math.PI/2)*bend+Math.sin(time*8+seed*1.5+i+t*4)*t*t*2*scale;
        const width=Math.max(scale,root*Math.pow(1-t,.8));
        rect(g,center-width/2-scale,top,width+scale*2,step+1,'#9b321c',.72*intensity);
        rect(g,center-width/2,top,width,step+1,'#e95d25',.88*intensity);
        if(band===0||band===2)rect(g,center-width*.22,top+step*.25,Math.max(scale,width*.44),Math.max(scale,step*.7),'#ffbf59',.86*intensity);
      }
      rect(g,base-scale,foot-height*.13,2*scale,2*scale,'#ffe2a1',.78*intensity);
    }
    else for(let i=0;i<5;i++) {
      const wave=.84+.13*Math.sin(time*13+i*1.8+seed)+.07*Math.sin(time*23+i+seed);
      const height=(16+8*Math.sin((i+1)*Math.PI/6)+seed%4)*wave*scale*intensity;
      const base=x+(i-2)*4*scale,lean=Math.sin(time*6+seed+i)*2*scale;
      rect(g,base-4*scale,y-5*scale,9*scale,6*scale,'#9b321c',.77*intensity);
      for(let band=0;band<4;band++) {
        const step=height/4,top=y-(band+1)*step,width=(8-band*1.6)*scale;
        rect(g,base-width/2+lean*band*.45,top,width,step+1,'#e95d25',.90*intensity);
      }
      rect(g,base-2*scale+lean*.3,y-height*.58,4*scale,height*.53,'#ffbf59',.88*intensity);
      rect(g,base-scale,y-height*.28,2*scale,height*.24,'#ffe2a1',.86*intensity);
    }
    for(let i=0;i<2;i++) {
      const p=fraction(time*.83+i*.47+seed*.137),dx=Math.sin(i*2.7+seed)*6+p*5;
      rect(g,x+dx*scale,y-(10+p*38)*scale,1+i%2,2,'#ffc279',(1-p)*.62*intensity);
    }
  }
  function greaseField(g,time,spread,splash) {
    for(const [i,[x,y,rx,ry]] of [[288,197,27,10],[328,200,34,11],[370,193,30,10]].entries())
      grease(g,x,y,rx,ry,i*1.7,time,spread,true);
    if(splash>0&&splash<1)for(let i=0;i<10;i++) {
      const p=bounded((splash-i*.018)/.7,0,1);if(p<=0||p>=1)continue;
      const angle=i*Math.PI*.618,x=328+Math.cos(angle)*p*61,y=197+Math.sin(angle)*p*12-Math.sin(p*Math.PI)*15;
      rect(g,x,y,2+i%2,2,'#716578',(1-p)*.7);
    }
  }

  function churchBreach(g,time=clock) {
    if(!quest.chapter7||!['church_approach','church_entry','church_flank'].includes(scene))return false;
    const stage=ChurchArc.nativeStage(),beat=stage.breachBeat;
    if(!beat||beat.epoch!==epoch||!['grease','fire'].includes(beat.kind))return false;
    // The unchanged source deliberately skips these short beats in reduced mode.
    if(reduce.matches)return true;
    const p=(performance.now()-beat.start)/stage.breachDuration;
    if(p<0||p>=1)return true;
    inBox(g,worldBox,()=>{
      const spread=beat.kind==='grease'?Math.sin(bounded(p/.65,0,1)*Math.PI/2):1;
      greaseField(g,time,spread,beat.kind==='grease'?p:0);
      if(beat.kind==='fire')for(let i=0;i<7;i++) {
        const ignition=bounded((p-i*.05)*5,0,1);
        flames(g,274+i*18,195+Math.sin(i*4)*9,i,time,ignition,.83);
      }
    });
    return true;
  }
  function combatGround(g,time=clock) {
    if(battle?.kind!=='church_entry'||battle.round>=3)return false;
    inBox(g,groundBox,()=>{
      battle.enemies.forEach((enemy,i)=>{
        const foot=battlePosition(enemy);
        grease(g,foot.x,foot.y+1,29,8,i*1.7,reduce.matches?0:time,1,!reduce.matches);
      });
    });
    return true;
  }
  function action(g,a) {
    if(a?.type!=='special'||a.actor?.id!=='jason')return false;
    if(!a.hit)return true;
    const p=reduce.matches?.55:actionPhase(a);if(p<.28)return true;
    const q=bounded((p-.28)/.72,0,1),target=battlePosition(a.target||a.actor);
    const x=bounded(target.x,68,572),y=bounded(target.y-target.height*.55,124,208);
    const frame=reduce.matches?3:Math.min(7,Math.floor(q*8));
    inBox(g,actionBox,()=>{
      const energy=Math.sin(q*Math.PI);
      if(!reduce.matches)light(g,x,y,52,.17*energy);
      Native.blit('effects',Math.round(x-64),Math.round(y-64),frame*128,0,128,128,reduce.matches?166:Math.round(255*spellBloom(p)));
      if(!reduce.matches)for(let i=0;i<2;i++)flames(g,x-15+i*30,y+31,i+3,p*4,energy,.68,false);
    });
    return true;
  }
  return Object.freeze({churchBreach,combatGround,action});
})();
