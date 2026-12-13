const TitleScreen=(()=>{
 let mode=null,started=0,poster,plain,masks=[],selection=false,reviewedGame=null;
 const confirm=k=>['Enter','e','E',' ','a','A'].includes(k),back=k=>['Escape','b','B'].includes(k);
 const panel=()=>document.getElementById('title-screen');
 async function load(loader){
  [poster,plain]=await Promise.all(['title-card.png','title-background.png'].map(loader));
  const c=document.createElement('canvas');c.width=640;c.height=480;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(plain,0,0,640,480);
  let source;try{source=g.getImageData(0,0,640,480);}catch{masks=[];return;}
  masks=[[0,120,100,170,'purple'],[440,130,200,180,'fire'],[0,230,50,60,'fire'],[590,230,50,60,'fire'],[80,405,500,75,'fire']].map(([x,y,w,h,color])=>{
   const m=document.createElement('canvas');m.width=w;m.height=h;const mg=m.getContext('2d'),pixels=mg.createImageData(w,h);
   for(let py=y;py<Math.min(480,y+h);py++)for(let px=x;px<Math.min(640,x+w);px++){
    const n=(py*640+px)*4,r=source.data[n],b=source.data[n+2],green=source.data[n+1];
    if(color==='purple'?b>120&&r>70&&b>green*1.5:r>200&&green>65&&green<210&&b<100){const i=((py-y)*w+px-x)*4;pixels.data[i]=r;pixels.data[i+1]=green;pixels.data[i+2]=b;pixels.data[i+3]=190;}
   }
   mg.putImageData(pixels,0,0);return {m,x,y};
  });
 }
 function hide(){mode=null;panel().hidden=true;document.body.classList.remove('is-title');}
 function show(menu=false){
  Handheld.close();keys.clear();path=[];introOpen=true;selection=false;reviewedGame=null;$('intro').hidden=true;$('prompt').hidden=true;$('dice-panel').hidden=true;
  document.body.classList.remove('is-combat');document.body.classList.add('is-intro','is-title');canvas.height=480;
  mode=menu?'menu':'prompt';started=performance.now();panel().hidden=false;panel().classList.toggle('menu-open',menu);
  refreshTitleHints();$('title-push').hidden=menu;$('title-menu').hidden=!menu;panel().classList.toggle('booting',!menu&&!reduce.matches);
  if(menu)paint('main');else $('title-push').focus();
 }
 function buttons(rows){
  const box=$('title-options');box.replaceChildren();
  for(const [label,act,disabled=false] of rows){const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-label',label);b.title=label;b.disabled=disabled;b.onclick=()=>{GameAudio.effect('confirm');act();};box.append(b);}
  box.querySelector('button:not(:disabled)')?.focus();
 }
 function review(title,summary,label,action,backTo,index){
  mode=backTo==='load'?'slot-confirm':'new-confirm';
  panel().dataset.view=mode;
  $('title-menu-heading').textContent=title;
  $('title-detail').hidden=false;
  $('title-detail').textContent=summary.join('\n');
  buttons([['Cancel',()=>{
   paint(backTo);
   $('title-options').children[index]?.focus({preventScroll:true});
  }],[label,action]]);
 }
 function newGame(){
  const data=readSave();
  const select=()=>{hide();reset();selection=true;reviewedGame=JSON.stringify(data);};
  if(!data){select();return;}
  review('Start a new game?',[...slotSummary(data),'Your current checkpoint will move to Restore previous save.'],'Choose character',select,'main',1);
 }
 // A second tab can advance the campaign while the player chooses a lead.
 function confirmStart(){
  if(!selection||reviewedGame===JSON.stringify(readSave()))return true;
  show(true);
  $('title-detail').hidden=false;
  $('title-detail').textContent='Checkpoint changed. Review New game again.';
  return false;
 }
 function paint(view,focus){
  mode=view==='main'?'menu':view;panel().dataset.view=view;panel().classList.add('menu-open');$('title-push').hidden=true;$('title-menu').hidden=false;
  $('title-menu-heading').textContent={main:'Main menu',load:'Load game',settings:'Settings',controls:'Controls'}[view];
  $('title-detail').hidden=true;
  const checkpoint=view==='main'||view==='load'?readSave():null;
  const chapter=checkpoint?' · Ch. '+savedChapter(checkpoint.quest):'';
  if(view==='main'&&checkpoint&&$('save-status').dataset.temporary==='true'){
   $('title-detail').hidden=false;
   $('title-detail').textContent='This tab only. Continue and export your save before closing.';
  }
  if(view==='main')buttons([
   ['Continue'+chapter,()=>reset(true),!checkpoint],['New game',newGame],
   ['Load game',()=>paint('load')],['Settings',()=>paint('settings')]
  ]);
  if(view==='load')buttons([
   ['Latest checkpoint'+chapter,()=>reset(true),!checkpoint],
   ...[1,2,3,4].map(n=>{
    const slot=SaveFiles.slotInfo(n);
    return [slot.label,()=>review('Load slot '+n+'?',
     [...slotSummary(slot.data),'This will replace your current checkpoint.'],'Load game',
     async()=>{
      try{await SaveFiles.loadSlot(n,slot);}
      catch(error){paint('load');$('title-detail').hidden=false;$('title-detail').textContent=error.message;}
     },'load',n),!slot.data];
   }),
   ['Import save',()=>$('save-import').click()],['Back',()=>paint('main',2)]
  ]);
  if(view==='settings'){
   // An older cached menu may arrive during a browser update.
   const {rows,warning}=Handheld.settingsMenu?.()||{rows:[],warning:'Refresh to load settings.'};
   if(warning){$('title-detail').hidden=false;$('title-detail').textContent=warning;}
   buttons([
    ...rows.map(([label,change],i)=>[label,()=>{change();paint('settings',i);}]),
    ['Controls',()=>paint('controls')],['Back',()=>paint('main',3)]
   ]);
  }
  if(view==='controls'){
   $('title-detail').hidden=false;refreshTitleHints();
   buttons([['Back',()=>paint('settings',4)]]);
  }
  if(focus!==undefined)$('title-options').children[focus]?.focus({preventScroll:true});
 }
 function key(e){
  if(!mode)return false;
  const d=KEY[e.key],reviewing=mode==='slot-confirm'||mode==='new-confirm';
  if(reviewing&&e.repeat&&(d||e.key==='Tab')){e.preventDefault();return true;}
  if(confirm(e.key)&&!(e.key.toLowerCase()==='a'&&mode!=='prompt')){e.preventDefault();if(!e.repeat)(mode==='prompt'?$('title-push'):document.activeElement.closest('#title-options button'))?.click();}
  else if(back(e.key)){e.preventDefault();if(!e.repeat){if(reviewing)$('title-options').children[0].click();else if(mode==='menu')show();else if(mode==='controls')paint('settings',4);else if(mode!=='prompt')paint('main',mode==='settings'?3:2);}}
  else if(d||e.key==='Tab'){e.preventDefault();if(mode!=='prompt')Handheld.navigate([...$('title-options').querySelectorAll('button')],e.key==='Tab'?(e.shiftKey?'up':'down'):d,1);}
  return true;
 }
 function draw(g,t){
  if(!mode||!poster)return false;
  g.save();g.imageSmoothingEnabled=false;g.drawImage(plain,0,0,640,480);
  // Keep the printed logos fixed while the underlying light sources flicker.
  const logoBand=.46;
  g.drawImage(poster,0,0,poster.width,poster.height*logoBand,0,0,640,480*logoBand);
  if(!reduce.matches){
   const alpha=i=>.10+.075*Math.sin(t*(1.4+i*.12)+i*2)+.025*Math.sin(t*4+i);
   g.globalCompositeOperation='screen';
   if(masks.length)masks.forEach(({m,x,y},i)=>{g.globalAlpha=alpha(i);g.drawImage(m,x,y);});
   else window.LocalLighting?.title(g,alpha);
   g.globalCompositeOperation='source-over';
   // The title and chapter scripts may come from different browser cache entries.
   if(typeof titleFire==='function')titleFire((x,y,w,h,color,alpha)=>{
    g.fillStyle=color;g.globalAlpha=alpha;g.fillRect(x,y,w,h);
   },t);
   for(let i=0;i<20;i++){const life=(t*.11+i*.137)%1;g.globalAlpha=Math.sin(life*Math.PI)*.55;g.fillStyle=i%4?'#ffa735':'#c56aff';const x=i%4?90+(i*83)%480:32+(i*7)%45;g.fillRect(Math.round(x+Math.sin(life*5+i)*4),Math.round(465-life*(i%4?100:240)),i%3?1:2,2);}
  }
  g.globalAlpha=1;
  const age=performance.now()-started;
  if(mode==='prompt'&&!reduce.matches&&age<900){const brightness=age<140?.02:age<190?.45:age<260?.12:age<340?.72:Math.min(1,(age-240)/600);g.fillStyle='rgba(0,0,0,'+(1-brightness)+')';g.fillRect(0,0,640,480);}
  g.restore();return true;
 }
 function refreshTitleHints(){
  if(mode==='prompt')$('title-push').textContent=GameInput.hint('Push A to Start','Press Enter to Start');
  if(mode==='controls')$('title-detail').textContent=GameInput.controls().join('\n');
 }
 function install(){
  $('title-push').onclick=()=>paint('main');
  document.addEventListener('controlhintschange',refreshTitleHints);
 }
 return {load,show,hide,draw,key,install,confirmStart,lightMasks:()=>masks,state:()=>mode,backFromSelection:()=>{if(!selection)return false;show(true);return true;}};
})();

