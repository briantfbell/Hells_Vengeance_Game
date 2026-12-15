"use strict";

window.AregoAmbush=(()=>{
 const gate='arego_inferno_gate',hell='arego_malebolge_ledge';
 const landing=[312,296];
 const artName='arego-malebolge-ledge-v1.png',devil='arego_bearded_devil',raz='razelago_revealed';
 const commands=[
  {label:'CAST',name:'Invisibility Purge',description:'Jason reveals Fex and Razelago.',title:'The unseen attackers'},
  {label:'ATTACK',name:'Covering shot',description:'Reese fires as the company advances.',title:'Fex is exposed'},
  {label:'REGROUP',name:'Get out of the cloud',description:'Draymus tries to rally the company.',title:'Stinking Cloud'},
  {label:'RECOVER',name:'Take the talisman',description:'Reese grabs Fex’s talisman.',title:'Reese is still standing'},
  {label:'ESCAPE',name:'Jump through the gate',description:'Reese carries the talisman into Hell.',title:'The Inferno Gate'}
 ];
 function install(){
  scenes[gate].points.push({id:'aregoFexAmbush',speaker:'fex',x:472,y:272,label:'Face Fex at the Inferno Gate'});
  scenes[hell]={
   name:'Malebolge · The Basalt Ledge',image:artName,spawn:landing,blocks:[],lights:[],
   walk:[{x:272,y:272,w:80,h:64},{x:224,y:224,w:208,h:48},{x:272,y:176,w:224,h:48},{x:352,y:128,w:176,h:48}],
   points:[{id:'aregoReeseShelter',x:448,y:168,label:'Follow the ledge through the ash'}]
  };
  MAP_LAYERS[hell]={foreground:artName,contain:true,background:{type:'solid',color:'#191116'}};
  NAMES[raz]='Razelago';
  FUTURE_NPCS.fex??=LORE_CAST.fex;
  FUTURE_NPCS[raz]??=LORE_CAST[raz];
 }
 async function load(loader){art[hell]=await loader(artName);}
 function mapImage(){return scene===hell?art[hell]:null;}
 function roster(){return scene===hell?['reese']:null;}
 function points(){
  if(!quest.aregoFirstPact)return null;
  if(scene===gate){
   const stop=point('aregoFexAmbush');
   return [quest.aregoFexArrived?{...stop,label:'Face the unseen attackers'}:stop];
  }
  if(scene===hell)return quest.aregoReeseSheltered?[]:[point('aregoReeseShelter')];
  return null;
 }
 function target(){return points()?.[0]||null;}
 function goal(){return target()?.label||(scene===hell&&quest.aregoReeseSheltered?'Find Visperthul in Malebolge.':null);}
 let withdrawal=null;
 function npcs(t=0){
  if(scene===hell)return [];
  if(scene!==gate||!quest.aregoFirstPact)return null;
  // The two devils hold the approach once Fex and Razelago disappear.
  if(quest.aregoFexArrived||withdrawal===epoch)return [{id:devil,x:320,y:274,height:64},{id:devil,x:376,y:272,height:64}];
  return [...InfernoGate.npcs(t),{id:'fex',x:424,y:248,height:63},{id:raz,x:363,y:242,height:52}];
 }
 function makeEnemy(id,name,hp,hidden=false){return {id,name,hp,max:hp,opacity:hidden?0:1};}
 function start(){
  startBattle(0,false,{
   kind:'arego_fex_ambush',scripted:true,scriptActor:'jason',
   script:{command,act,enemyStatus,partyStatus,opening:'Fex and Razelago vanish. Jason can reveal them.'},
   enemies:[
    makeEnemy('fex','Archbaron Fex',76,true),makeEnemy(raz,'Razelago',55,true),
    makeEnemy(devil,'Bearded Devil',35),makeEnemy(devil,'Bearded Devil',35)
   ]
  });
 }
 function command(){return commands[battle.ambushStage||0];}
 function enemyStatus(enemy){return enemy.opacity===0?'HIDDEN':'';}
 function partyStatus(unit){
  if(unit.id==='guapo'&&battle.guapoDominated)return 'DOMINATED';
  if(unit.id==='jamal'&&battle.jamalConfused)return 'CONFUSED';
  if(unit.id==='freya'&&battle.clouded)return 'IN THE CLOUD';
  return '';
 }
 function proceed(current,stage,actor){
  current.ambushStage=stage;
  current.scriptActor=actor;
  current.busy=false;
  paintBattle();
  canvas.focus({preventScroll:true});
 }
 async function act(action,actor){
  if(action!=='special')return;
  const current=battle,stage=current.ambushStage||0,[fex,accuser,attacker]=current.enemies;
  const ally=id=>units.find(u=>u.id===id);
  current.busy=true;
  paintBattle();
  switch(stage){
   case 0:
    const purge={title:'Invisibility Purge',start:'Jason casts Invisibility Purge',result:'Jason casts Invisibility Purge\nFex and Razelago are revealed.'};
    await animateAction(actor,fex,'purge',true,()=>{fex.opacity=1;accuser.opacity=1;},purge);
    log(purge.result);
    proceed(current,1,'reese');
    break;
   case 1:
    await animateAction(actor,fex,'attack',false,null,{
     title:'Covering shot',start:'Reese · Covering shot\nArchbaron Fex',result:'Reese · Covering shot\nMiss'
    });
    const cloud={title:'Stinking Cloud',start:'Fex casts Stinking Cloud',result:'Fex casts Stinking Cloud\nThe company’s attack breaks apart.'};
    await animateAction(fex,ally('freya'),'arego_cloud',true,null,cloud);
    current.clouded=true;
    log(cloud.result);
    proceed(current,2,'draymus');
    break;
   case 2:
    const domination={title:'Domination',start:'Fex · Domination\nEl Guapo',result:'Fex dominates El Guapo\nGuapo turns against the company.'};
    await animateAction(fex,ally('guapo'),'arego_domination',true,()=>{current.guapoDominated=true;},domination);
    log(domination.result);
    const confusion={title:'Confusion',start:'Razelago · Confusion\nJ’Mal',result:'Razelago · J’Mal is confused.'};
    await animateAction(accuser,ally('jamal'),'arego_confusion',true,()=>{current.jamalConfused=true;},confusion);
    log(confusion.result);
    const lightning={title:'Chain Lightning',start:'Fex casts Chain Lightning',result:'Fex casts Chain Lightning\nJason and Draymus fall unconscious.'};
    await animateAction(fex,ally('jason'),'arego_chain',true,()=>{
     hp.jason=0;
     hp.draymus=0;
     GameAudio.effect('spark-hit');
    },lightning);
    log(lightning.result);
    const strike={title:'Strike',start:'Bearded Devil · Strike\nReese'};
    await animateAction(attacker,ally('reese'),'attack',true,()=>{
     const harm=Math.min(12,Math.max(0,hp.reese-1));
     hp.reese-=harm;
     if(harm){
      strike.result=strike.start+' −'+harm+' HP';
      GameAudio.effect('hit');
      flash(ally('reese'),'−'+harm,'#ee9a88');
     }
    },strike);
    log('Devils wound Reese. The talisman is near.');
    proceed(current,3,'reese');
    break;
   case 3:
    log('Reese grabs the Phlegmatic Talisman\nVisperthul has retreated through the tear.');
    proceed(current,4,'reese');
    break;
   case 4:
    await animateAction(actor,actor,'arego_crossing',true,null,{title:'The Inferno Gate',start:'Reese jumps through the Inferno Gate'});
    if(battle!==current)return;
    battle=null;
    $('battle').hidden=true;
    $('enemy-intents').hidden=true;
    run(()=>journeyCard('Through the Inferno Gate','Still bleeding, Reese jumps through the tear with the talisman. On the other side, the heat and ash hit him before he can find his footing.',()=>{
     quest.aregoReeseCrossed=true;
     setScene(hell,...landing);
    }));
    break;
  }
 }
 async function interact(id){
  if(!points()?.some(p=>p.id===id))return false;
  switch(id){
   case 'aregoFexAmbush':
    if(!quest.aregoFexArrived){
     await say('fex','You have done well to bring everything here. I will take the talisman now.');
     await say('freya','We know what you promised Visperthul. The ritual is over.');
     const token=epoch;
     withdrawal=token;
     try{
      await say('Chronicle','Visperthul withdraws through the tear. Fex and Razelago vanish from sight as two bearded devils move to cut off the company.');
      if(['jason','draymus','reese'].some(id=>hp[id]===0)){
       await say('Chronicle','The company gets its fallen companions back on their feet as Fex closes in.');
      }
     }finally{if(withdrawal===token)withdrawal=null;}
     quest.aregoFexArrived=true;
     for(const id of ['jason','draymus','reese'])hp[id]=Math.max(1,hp[id]);
     save();
    }
    start();
    return true;
   case 'aregoReeseShelter':
    await say('reese','Visperthul went this way. Keep moving, Reese.');
    await say('Chronicle','Reese shields his face from the ash. Ahead, a familiar shape hangs above the rock: Visperthul’s iron throne.');
    quest.aregoReeseSheltered=true;
    break;
  }
  save();
  paintParty();
  updateObjective();
  return true;
 }
 function effects(g,t){
  if(scene!==hell||reduce.matches)return;
  g.save();
  // Hot fragments rise from the chasm. Cool ash blows the other way
  // across the path, with nearer flakes moving faster than the far bank.
  for(let i=0;i<21;i++){
   const age=(t*(.31+.037*(i%5))+i*.381966)%1;
   const left=i%2===0;
   const x=Math.round((left?98:552)+Math.sin(i*18)*63+age*(left?27:-24)+Math.sin(age*8+i)*5);
   const y=Math.round((left?169:262)+i%6*5-age*(42+i%7*10));
   g.globalAlpha=Math.min(1,age*8,(1-age)*3)*.9;
   g.fillStyle='#f26328';g.fillRect(x,y+2,2,2);
   g.fillStyle='#ffdd7e';g.fillRect(x,y,i%3?2:1,2);
  }
  for(let i=0;i<48;i++){
   const age=(t*(.125+i%3*.034)+i*.236068)%1;
   const broad=i%4===0,tilt=Math.sin(i*7+age*8);
   const x=Math.floor((i*79+age*(broad?273:186)+tilt*10)%640);
   const y=Math.floor((i*49+age*(broad?247:138)-tilt*6+26)%394);
   g.globalAlpha=Math.min(1,age*7,(1-age)*4)*(broad?.82:.67);
   g.fillStyle=broad?'#ebd6bc':i%3?'#b9a39b':'#957771';
   g.fillRect(x,y,broad&&tilt>-.35?3:2,broad&&tilt<.3?2:1);
   if(broad){g.fillStyle='#73544d';g.fillRect(x+(tilt>0?1:-1),y+1,2,1);}
  }
  g.restore();
 }
 const limit=n=>Math.max(0,Math.min(1,n));
 // Elliptical three-stop washes use the handheld's native smoke primitive.
 function wash(g,x,y,rx,ry,ink,alpha){
  g.save();g.translate(x,y);g.scale(1,ry/rx);
  const shade=g.createRadialGradient(0,0,0,0,0,rx);
  shade.addColorStop(0,ink);shade.addColorStop(.6,ink+'88');shade.addColorStop(1,ink+'00');
  g.globalAlpha=alpha;g.fillStyle=shade;g.fillRect(-rx,-rx,rx*2,rx*2);
  g.restore();
 }
 // Pixel contours from the top down. The taller lobe crests on the left.
 const billow=[[-7,3],[-11,7],[-14,14],[-18,15],[-20,20],[-18,19],[-12,14],[-5,9]];
 const crests=[31,11,18,36,8,28,16,6,35,13,22];
 function cloud(g,p,floor){
  // Roll in from Freya's end. Vary the lift of the crests, keeping the
  // base above the status panel and the haze below the party's faces.
  for(let i=0;i<crests.length;i++){
   const age=limit((p-i*.022)*1.28),alpha=limit(age*4)*limit((1-p)*3.4);
   if(alpha<.01)continue;
   const wave=Math.sin(age*6+i*3.8),rise=crests[i]*limit(age*2.5);
   const x=Math.round(70+i*50+(age-.45)*17+wave*6);
   const y=Math.round(floor-22-rise+wave*4);
   wash(g,x,Math.round(floor-27-rise*.46),48,24,'#9e9c42',.62*alpha);
   const flip=i%2?1:-1,step=(1.48+i%3*.29)*(.6+.4*alpha),height=(3.1+i%4*.42)*(.55+.45*alpha);
   g.fillStyle=i%2?'#b0b044':'#8a9835';
   for(let k=0;k<billow.length;k++){
    const row=billow[k],x1=x+Math.round(flip*step*row[0]),x2=x+Math.round(flip*step*row[1]);
    const top=y+Math.round((k-4)*height),bottom=y+Math.round((k-3)*height);
    g.globalAlpha=(.38-.031*k)*alpha;g.fillRect(Math.min(x1,x2),top,Math.abs(x1-x2),bottom-top);
   }
   const cx=x-Math.round(step*2*flip+wave*3),cy=y-Math.round(3.5*height);
   g.globalAlpha=.44*alpha;g.fillStyle='#d6cf6c';
   g.fillRect(cx-6,cy,10,2);g.fillRect(cx-7*flip-2,cy+2,5,2);
   g.fillRect(cx-10*flip-1,cy+4,3,4);g.fillRect(cx-7*flip-2,cy+8,4,1);
   g.fillRect(cx+7*flip-2,cy+1,4,1);
   g.globalAlpha=alpha*.72;g.fillStyle='#dfdd8a';
   g.fillRect(cx+12,cy-1-Math.round(age*7),2,2);
   g.fillRect(x-16,y-10-i%4*3,2,1);
  }
 }
 // Distances along the line and perpendicular pixel offsets keep the same
 // broken stroke on the upright desktop arc and the diagonal handheld one.
 const leader=[[0,0],[.10,-3],[.24,7],[.22,0],[.39,-8],[.55,8],[.51,-2],[.68,-10],[.76,2],[.83,-2],[1,0]];
 // The reduced shot stays low for the whole action. Bend it clear of J’Mal.
 const stillLeader=[[0,0],[.12,-5],[.24,-2],[.21,-10],[.39,-23],[.55,-8],[.51,-19],[.68,-22],[.76,-6],[.83,-10],[1,0]];
 const twig=[[0,0],[.33,-4],[.46,1],[.67,3],[1,-2]];
 const fork=[[0,0],[.14,-9],[.31,-6],[.44,-16],[.42,-8],[.61,-11],[.82,2],[1,0]];
 function arc(g,x,y,tx,ty,shape,travel,alpha){
  if(travel<=0||alpha<.01)return;
  const dx=tx-x,dy=ty-y,d=Math.hypot(dx,dy)||1,n=shape.length-1,t=n*limit(travel);
  g.beginPath();g.moveTo(Math.round(x),Math.round(y));
  for(let i=1;i<=Math.ceil(t);i++){
   const [u,r]=shape[i-1],f=Math.min(1,t-i+1);
   const along=u+(shape[i][0]-u)*f,off=r+(shape[i][1]-r)*f;
   g.lineTo(Math.round(x+along*dx-off*dy/d),Math.round(y+along*dy+off*dx/d));
  }
  if(shape===twig){
   g.globalAlpha=.6*alpha;g.lineWidth=1;g.strokeStyle='#b2cdff';g.stroke();return;
  }
  g.globalAlpha=.2*alpha;g.lineWidth=7;g.strokeStyle='#7957e8';g.stroke();
  g.globalAlpha=.85*alpha;g.lineWidth=2;g.strokeStyle='#929cf7';g.stroke();
  g.globalAlpha=alpha;g.lineWidth=1;g.strokeStyle='#fffaff';g.stroke();
 }
 function spark(g,x,y,r,a){
  if(a<.01)return;
  x=Math.round(x);y=Math.round(y);
  wash(g,x,y,r*3,r*3,'#797bff',a*.67);
  g.globalAlpha=a;g.fillStyle='#b5ccff';
  g.fillRect(x-r,y,2*r+1,1);g.fillRect(x,y-r-2,1,2*r+5);
  g.fillRect(x-3,y-1,7,3);g.fillRect(x-1,y-3,3,7);
  g.fillRect(x-r,y-5,2,1);g.fillRect(x+r-2,y+4,1,2);
  g.fillStyle='#f8f9ff';g.fillRect(x-1,y-1,3,3);
 }
 function chain(g,a,p,to){
  const from=battlePosition(a.actor),pose=actionPose(a.actor);
  const other=battlePosition(units.find(u=>u.id==='draymus'));
  // Charge at Fex's clasp, jump from Jason to Draymus by the .62 impact.
  const x=from.x+pose.dx,y=from.y+pose.dy-from.height*.57;
  const reduced=reduce.matches,low=reduced||hp.jason===0;
  const y1=to.y-(low?24:to.height*.55),y2=other.y-(low?24:other.height*.55);
  const charge=reduced?.75:limit(p*6)*limit((.7-p)*7);
  spark(g,x,y,Math.max(1,Math.round(charge*7)),charge);
  if(reduced||!low){
   const trunk=reduced?stillLeader:leader;
   arc(g,x,y,to.x,y1,trunk,reduced?1:(p-.17)/.31,charge);
   const dx=to.x-x,dy=y1-y,d=Math.hypot(dx,dy)||1;
   const [along,off]=trunk[4],midX=x+dx*along-off*dy/d,midY=y+dy*along+off*dx/d;
   arc(g,midX,midY,midX+30,midY+13,twig,reduced?1:(p-.30)*9,charge);
   arc(g,to.x,y1,to.x-21,y1-21,twig,reduced?1:(p-.47)*8,charge);
  }
  const link=reduced?.75:limit((1-p)*3.6);
  arc(g,to.x,y1,other.x,y2,fork,reduced?1:(p-.47)/.14,link);
  arc(g,other.x,y2,other.x+18,y2-15,twig,reduced?1:(p-.61)*9,link);
  spark(g,to.x,y1,low?7:9,reduced?.66:limit((p-.42)*11)*link);
  spark(g,other.x,y2,low?7:8,reduced?.66:limit((p-.55)*13)*link);
 }
 function effect(g,a){
  if(!['purge','arego_cloud','arego_domination','arego_confusion','arego_chain','arego_crossing'].includes(a.type))return false;
  const p=CombatArt.phase(a),to=battlePosition(a.target),x=to.x,y=to.y-to.height*.57;
  g.save();
  g.globalAlpha=Math.sin(p*Math.PI)*.87;
  if(a.type==='arego_chain')chain(g,a,p,to);
  else if(a.type==='arego_cloud')cloud(g,p,to.y);
  else{
   const color={purge:'#dbd6ae',arego_domination:'#a684cd',arego_confusion:'#dda56a',arego_crossing:'#f49a55'}[a.type];
   for(let i=0;i<18;i++){
    const angle=i*Math.PI/9+p*2,r=7+p*(a.type==='purge'?90:44);
    g.fillStyle=color;
    g.fillRect(Math.round(x+Math.cos(angle)*r),Math.round(y+Math.sin(angle)*r*.7),3,3);
   }
  }
  g.restore();
  return true;
 }
 return {install,load,mapImage,roster,points,target,goal,npcs,interact,effects,effect};
})();
