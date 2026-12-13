'use strict';
window.Handheld=(()=>{
 let open=false,view='home',slotMode='save',member=0,frozen=0,page=0,itemId=null,itemBusy=false,historyPage=0;
 let planNoteIndex=0;
 const quickDiceKey='hells-bubbies-quick-dice-v1';
 let quickDice=false,sessionOnly=false;
 try{quickDice=localStorage.getItem(quickDiceKey)==='true';}catch{}
 function quickDiceLabel(){return 'Quick dice · '+(quickDice?'On':'Off')+(sessionOnly?' (session)':'');}
 function toggleQuickDice(){
  quickDice=!quickDice;
  try{localStorage.setItem(quickDiceKey,String(quickDice));sessionOnly=false;}
  catch{sessionOnly=true;}
 }
 function settingsMenu(){
  const s=GameAudio.settings(),unsaved=GameAudio.status().unsaved||[];
  const audio=(key,label)=>[label+(unsaved.includes(key)?' (session)':''),()=>GameAudio.change(key)];
  return {
   rows:[audio('music','Music · '+s.music+'%'),audio('effects','Effects · '+s.effects+'%'),
    audio('muted','Sound · '+(s.muted?'Muted':'On')),[quickDiceLabel(),toggleQuickDice]],
   warning:unsaved.length||sessionOnly?'Not saved. Check site storage.':''
  };
 }
 let planId=null,planImage=null,planCast={},planPaths=false;
 const planningMaps={
  'barleybridge-approach-v1':'Barleybridge · Scout’s approach',
  'barleybridge-town-v1':'Barleybridge · Gate and market',
  'barleybridge-throne-v1':'Barleybridge · Castle throne room',
  'barleybridge-basement-v1':'Barleybridge · Castle basement',
  'barleybridge-councillor-v1':'Barleybridge · Councillor’s floor',
  'barleybridge-lords-chambers-v1':'Barleybridge · Lord’s chambers',
  'barleybridge-observatory-v1':'Barleybridge · Observatory',
  'barleybridge-roof-v1':'Barleybridge · Castle roof',
  'warlock-library-v1':'Warlock Island · Circular library',
  'warlock-archive-v1':'Warlock Island · Museum archive'
 };
 let slotReview=null;
 const confirm=k=>['Enter','e','E',' '].includes(k),back=k=>['Escape','b','B'].includes(k);
 function navigate(buttons,d,cols=2){
  if(!buttons.length||!['up','down','left','right'].includes(d))return;
  const index=buttons.indexOf(document.activeElement);
  const focus=b=>b.focus({preventScroll:true});
  if(index<0){
   const first=buttons.find(b=>!b.disabled);
   if(first)focus(first);
   return;
  }
  const row=Math.floor(index/cols),col=index%cols,rows=Math.ceil(buttons.length/cols);
  const step=d==='up'||d==='left'?-1:1;
  const horizontal=(d==='left'||d==='right')&&cols>1;
  // Empty slots and full-health companions can leave only diagonal neighbors.
  // Prefer the same column, then the nearest enabled choice in that row.
  for(let n=horizontal?0:1;n<=rows;n++){
   const nextRow=(row+n*step+rows)%rows;
   for(let offset=0;offset<cols;offset++){
    const next=nextRow*cols+(col+offset*step+cols)%cols;
    if(next!==index&&buttons[next]&&!buttons[next].disabled){focus(buttons[next]);return;}
   }
  }
 }
 function partyMembers(){return quest.reeseJoined?CORE:OPENING_ROSTER;}
 function activeMember(){return Math.max(0,partyMembers().indexOf(units[0]?.id??lead));}
 function close(){open=false;$('pause-panel').hidden=true;keys.clear();canvas.focus({preventScroll:true});}
 function show(requested='home'){if(!ready||introOpen||dialogOpen||taskBusy||journeyOpen||levelOpen||battle?.busy)return;open=true;view=requested;if(view==='character')member=activeMember();if(view==='inventory'){page=0;itemId=null;}frozen=performance.now()/1000;releaseWalkInput();
  // The game can be above the viewport after using the PC toolbar.
  if(window.scrollY>0)canvas.scrollIntoView({block:'nearest'});
  paint();
 }
 function navigationHint(){
  if(view==='home'&&$('save-status').dataset.temporary==='true')return 'Saving in this tab only. Export your save before closing.';
  return GameInput.movementLabel()+' · Select   '+GameInput.confirmLabel()+' · Confirm   '+GameInput.backLabel()+' · Back';}
 // Keep the active hint separate from status and error messages, which
 // must survive a change of input device.
 let activeHint=null;
 function message(text){
  activeHint=typeof text==='function'?text:null;
  $('pause-help').textContent=activeHint?activeHint():text;
 }
 function entries(items){$('pause-portrait').hidden=true;$('pause-details').hidden=true;$('pause-options').hidden=false;$('pause-options').replaceChildren();items.forEach(([label,fn,disabled=false])=>{const b=document.createElement('button');b.textContent=label;b.disabled=disabled;b.onclick=fn;$('pause-options').append(b);});$('pause-options').querySelector('button:not(:disabled)')?.focus({preventScroll:true});}
 function turnMember(direction){
  const count=partyMembers().length;
  member=(member+direction+count)%count;
  paintCharacter();
 }
 function paintCharacter(){
  const id=partyMembers()[member],stat=STATS[id],skill=SPECIAL[id],away=!partyRoster().includes(id);
  const revoked=id==='jason'&&quest.egorianJasonBack;
  $('pause-title').textContent=NAMES[id]+' · Level '+progression.levels[id]+(away?' · Away':'');
  // Confirm keeps its established Back action. The other two controls also
  // make this view navigable with a pointer or touch alone.
  entries([['Back',()=>{view='home';paint();}],['Prev',()=>turnMember(-1)],['Next',()=>turnMember(1)]]);
  $('pause-portrait').hidden=false;
  $('pause-portrait').setAttribute('aria-label',NAMES[id]+' ('+(member+1)+'/'+partyMembers().length+')');
  drawPartyArt($('pause-portrait'),id);
  const ratio=Math.max(0,Math.min(1,hp[id]/stat.hp));
  const warning=ratio===0?' DOWN':ratio<=.25?' LOW':'';
  const panel=$('pause-details');
  panel.style.setProperty('--health',100*ratio+'%');
  panel.dataset.condition=warning?'hurt':'well';
  const compactDice=dice=>rollSummary(dice).replace(/ /g,'');
  const rows=[BIOS[id].role,
   'HP '+hp[id]+'/'+stat.hp+warning+' · AC '+stat.ac+' · Attack '+signed(stat.atk),
   WEAPONS[id]+' · '+compactDice(stat.dmg),
   revoked?'Clerical powers revoked':skill.name+' · '+Math.max(0,skill.uses-uses[id])+'/'+skill.uses+' · '+compactDice(skill.dmg),
   'Shared potions · '+potions+'/2 · Heal 2D4+2 HP'];
  if(stat.frostDice)rows.push('Bow and skill add 1D6 frost damage.');
  for(const item of itemList())if(item.owner===id&&item.bonus)rows.push(item.bonus);
  rows.push({
   jamal:'Sneak Attack adds 1D6 against a target already hit this round.',
   jason:revoked?'Jason can still attack, guard and use potions.':'Burning Hands deals fire damage. Mending · '+mendUses+'/2 uses, 2D8+3 HP.',
   draymus:skill.name==='Shocking Grasp'?'Shocking Grasp strikes through Spectral Hand.':'Chill Touch deals necromantic damage without healing Draymus.',
   freya:'Challenge boosts a focused strike.',
   reese:'Aimed Shot adds +2 to hit.',
   guapo:'Panache Thrust adds +2 to hit.'
  }[id]);
  if(id==='freya'&&quest.egorianStandingRestored)rows.push('Military and Hellknight standing restored.');
  if(id==='jason'&&quest.egorianStandingRestored)rows.push('Service recognized by the Church of Asmodeus.');
  if(progression.levels[id]===2){
   rows.push('Ash House rest · +'+Progression.hpGain[id]+' max HP, +1 to hit'+(revoked?'':', +1 skill use')+'.');
   if(id==='jason'&&!revoked)rows.push('Burning Hands grows from 1D4 to 2D4.');
   if(id==='freya')rows.push('Challenge strike gains +1 damage.');
  }
  details(rows);
  panel.children[2].dataset.field='Weapon';
  panel.children[3].dataset.field='Skill';
  message(()=>'← → · Character   '+GameInput.confirmLabel()+' / '+GameInput.backLabel()+' · Back');
 }
 const detailHints=[];
 function setDetail(p,text){
  if(typeof text==='function')detailHints.push(()=>p.textContent=text());
  p.textContent=typeof text==='function'?text():text;
 }
 function details(rows){$('pause-details').hidden=false;$('pause-details').replaceChildren(...rows.map(text=>{const p=document.createElement('p');setDetail(p,text);return p;}));}
 function itemList(){return Inventory.items(quest,potions);}
 function weaponDamage(stat){return rollSummary(stat.dmg)+(stat.frostDice?' + 1D6 frost':'');}
 const bagRows=8;
 function moveInventory(d){
  const items=itemList(),buttons=Array.from($('pause-options').children);
  const row=Math.max(0,Math.min(buttons.indexOf(document.activeElement),buttons.length-4));
  const index=page*bagRows+row;
  const next=d==='up'?(index+items.length-1)%items.length:d==='down'?(index+1)%items.length:
   Math.max(0,Math.min(items.length-1,index+(d==='left'?-bagRows:bagRows)));
  itemId=items[next].id;
  if(Math.floor(next/bagRows)===page)buttons[next%bagRows].focus({preventScroll:true});
  else{page=Math.floor(next/bagRows);paint();}
 }
 function paintInventory(){
  const items=itemList(),pages=Math.ceil(items.length/bagRows);
  page=Math.min(page,pages-1);
  const visible=items.slice(page*bagRows,(page+1)*bagRows);
  $('pause-title').textContent='Inventory · '+(page+1)+'/'+pages;
  const choices=visible.map(item=>[item.name,()=>{itemId=item.id;view='item';paint();}]);
  const turn=d=>{page+=d;itemId=null;paint();};
  entries([...choices,['Previous',()=>turn(-1),page===0],['Next',()=>turn(1),page===pages-1],['Back',()=>{view='home';paint();}]]);
  visible.forEach((item,i)=>{
   const button=$('pause-options').children[i],tag=Inventory.tag(item,inventory,NAMES[item.owner]);
   button.dataset.itemTag=tag;
   button.style.setProperty?.('--icon-x',(Inventory.icon(item)*100/15)+'%');
   button.setAttribute('aria-label',item.name+' · '+(tag==='EQ'?'Equipped':tag));
  });
  const selected=visible.findIndex(item=>item.id===itemId);
  if(selected>=0)$('pause-options').children[selected].focus({preventScroll:true});
  details([battle?'Equipment and potions are locked in combat.':'EQ marks equipped weapons. Changes save immediately.']);
  message(()=>'↑ ↓ Item   ← → Page   '+GameInput.confirmLabel()+' Inspect   '+GameInput.backLabel()+' Back');
 }
 function paintItem(){
  const item=itemList().find(i=>i.id===itemId);
  if(!item){view='inventory';paint();return;}
  $('pause-title').textContent=item.name;
  $('pause-title').style.setProperty?.('--icon-x',(Inventory.icon(item)*100/15)+'%');
  $('pause-details').dataset.itemKind=item.kind;
  const buttons=[],rows=[item.description];
  if(item.kind==='weapon'){
   const id=item.owner,equipped=inventory.equipped[id]===item.id,away=!partyRoster().includes(id);
   const selected=Inventory.stats(Progression.stats(BASE_STATS[id],id,progression.levels[id]),{equipped:{[id]:item.id}},id,quest);
   const compare=stat=>'Hit D20'+signed(stat.atk)+' · Damage '+weaponDamage(stat);
   rows.push(NAMES[id]+' · '+(equipped?'Equipped':'If equipped'),compare(selected));
   if(!equipped)rows.push('Current · '+Inventory.weapon(inventory,id).name,compare(STATS[id]));
   if(id==='freya')rows.push('Challenge uses the equipped weapon’s damage die.');
   if(away)rows.push('This companion is away.');
   buttons.push([equipped?'Equipped':item.equipLocked?'Locked for duel':'Equip · '+NAMES[id],()=>{
    if(battle||item.equipLocked||!partyRoster().includes(id))return;
    inventory=Inventory.equip(inventory,quest,id,item.id);applyProgression();paintParty();save();paint();message(item.name+' equipped.');
   },!!battle||away||equipped||!!item.equipLocked]);
  }else if(item.kind==='consumable'){
   for(const id of partyRoster()){
    const refusal=potionRefusal(id);
    if(refusal)rows.push(refusal);
    buttons.push([NAMES[id]+' · '+hp[id]+'/'+STATS[id].hp,()=>usePotion(id),!!battle||!!refusal||potions<=0||hp[id]>=STATS[id].hp]);
   }
   rows.push('Choose a companion to heal. Full-health companions do not consume a potion.');
  }else if(item.kind==='gear')rows.push((item.record?'Record · ':'Worn by ')+NAMES[item.owner]);
  else rows.push('Story item · Inspect only');
  buttons.push(['Back',()=>{view='inventory';paint();}]);entries(buttons);details(rows);
 }
 async function usePotion(id){
  if(itemBusy||battle||!open||potionRefusal(id)||potions<=0||!partyRoster().includes(id)||hp[id]>=STATS[id].hp)return;
  itemBusy=true;
  $('pause-options').querySelectorAll('button').forEach(b=>b.disabled=true);
  message('Uncorking a healing potion…');
  document.body.classList.add('inventory-roll');
  try{
   const before=hp[id],value=await damage([2,4,2],NAMES[id]+' · Healing potion');
   hp[id]=Math.min(STATS[id].hp,before+value);potions--;
   paintParty();save();paint();
   // Rebuilding the list must not silently retarget a second dose.
   const buttons=$('pause-options').children,target=buttons[partyRoster().indexOf(id)];
   (target&&!target.disabled?target:buttons[buttons.length-1]).focus({preventScroll:true});
   message(NAMES[id]+' healed '+(hp[id]-before)+' HP · '+potions+'/2 potions remain.');
  }catch(error){
   if(error!==CANCEL)message('The potion could not be used.');
  }finally{
   itemBusy=false;$('dice-panel').hidden=true;document.body.classList.remove('inventory-roll');
  }
 }
 // The guide uses the same floor as the field, without actors or HUD.
 // The planning map shares this canvas and needs its original 640×400 surface.
 function paintFieldGuide(goal,guidance){
  const player=units[0],floor=fieldBackdrop();
  if(!player||!floor)return false;
  const visible=new Set(visiblePoints().filter(Boolean).map(p=>p.id));
  const targets=finished()?[]:(goal.targets??(goal.target?[goal.target]:[]))
   .filter(p=>p&&visible.has(p.id)&&Number.isFinite(p.x)&&Number.isFinite(p.y));
  const map=$('pause-plan-map'),g=map.getContext('2d');
  g.save();
  g.imageSmoothingEnabled=false;
  SceneLayers.draw(g,MAP_LAYERS[scene],floor,frozen,{area:scene,reduced:true});
  g.scale(2,2);
  const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
  const dark='#17111c',gold='#ffdc78',aqua='#78f7ef';
  const pos=(n,max)=>Math.max(10,Math.min(max-10,Math.round(n/2)));
  const px=pos(player.x,320),py=pos(player.y,200);
  const key=document.createElement('div');
  key.className='field-key';
  function row(pin,label){
   const p=document.createElement('p');
   if(pin)p.dataset.pin=pin;
   setDetail(p,label);key.append(p);
  }
  row('you','You');
  targets.forEach(({x,y,label},i)=>{
   const tx=pos(x,320),ty=pos(y,200);
   let cy=ty;
   // Many replays start on the interaction tile. Keep both marks visible.
   if(Math.abs(tx-px)<18&&Math.abs(ty-py)<18){
    cy=py+(py<32||ty>py&&py<=168?22:-22);
    const top=Math.min(ty,cy),length=Math.abs(cy-ty);
    rect(tx-1,top,3,length+1,dark);rect(tx,top,1,length+1,gold);
   }
   if(targets.length>1){
    rect(tx-8,cy-9,17,19,dark);rect(tx-6,cy-7,13,15,gold);
    g.fillStyle=dark;g.font='bold 13px FolkenPixel,monospace';g.textAlign='center';g.textBaseline='middle';
    g.fillText(String(i+1),tx+.5,cy+.5);
    row(String(i+1),label);
   }else{
    for(let dy=-9;dy<=9;dy++){
     const r=9-Math.abs(dy);
     rect(tx-r,cy+dy,2*r+1,1,dark);
     if(r>=2)rect(tx-r+2,cy+dy,2*r-3,1,gold);
    }
    rect(tx-2,cy-2,5,5,dark);
    row('goal',label&&!goal.text.includes(label)?label:'Objective');
   }
  });
  rect(px-6,py-6,13,13,dark);rect(px-4,py-4,9,9,aqua);rect(px-1,py-1,3,3,dark);
  g.restore();
  map.setAttribute('aria-label',scenes[scene].name+' · You'+targets.map((p,i)=>' · '+(targets.length>1?(i+1)+' ':'')+p.label).join(''));
  map.hidden=false;
  const hint=targets.length===1&&fieldDetour(player,targets[0],(x,y,feet)=>passable(...cell(x,y),scene,feet));
  if(guidance)row('',guidance);
  else if(hint)row('','Go '+hint.label.replace(' then ', ', then ')+'.');
  else if(targets.length)row('',()=>'Move close and press '+GameInput.confirmLabel()+' to interact.');
  $('pause-title').textContent=scenes[scene].name;
  details([goal.text]);$('pause-details').append(key);
  return true;
 }
 function paint(){ detailHints.length=0;$('pause-plan-map').hidden=true;$('pause-panel').dataset.view=view;$('pause-panel').hidden=false;$('pause-title').textContent='Pause';message(navigationHint);if(view==='character'){paintCharacter();return;}if(view==='inventory'){paintInventory();return;}if(view==='item'){paintItem();return;}
 if(view==='plan-map'){paintPlanMap();return;}
 if(view==='planning-maps'){paintPlanningMaps();return;}
 if(view==='plan-notes'){
  $('pause-title').textContent='Tathlum journal';
  entries([...BarleybridgeScout.planNotes.map(([title],index)=>[title,()=>{planNoteIndex=index;view='plan-note';paint();}]),
   ['Back',leavePlan]]);
  details(['Briefings on the remaining components and the company’s plan for Westcrown.']);
  return;
 }
 if(view==='plan-note'){
  const [title,summary]=BarleybridgeScout.planNotes[planNoteIndex];
  $('pause-title').textContent=title;
  entries([['Back',leavePlan]]);
  details(summary.split('\n\n'));
  return;
 }
 if(view==='home'){entries([['Resume',close],['Party & equipment',()=>{view='character';member=activeMember();paint();}],['Inventory',()=>{view='inventory';page=0;itemId=null;paint();}],[battle?'Combat help':'Current quest',()=>{view=battle?'combat-help':'quest';paint();}],['Progression',()=>{view='progression';historyPage=Infinity;paint();}],['Save game',()=>{slotMode='save';view='slots';paint();},!!battle],['Load game',()=>{slotMode='load';view='slots';paint();},!!battle],['Export save',()=>{SaveFiles.exportSave();message($('save-file-status').textContent);},!!battle],['Import save',()=>{message(navigationHint);$('save-import').click();},!!battle],['Audio & dice',()=>{view='audio';paint();}],['Controls',()=>{view='controls';paint();}],['Title screen',()=>{save();close();reset();TitleScreen.show();},!!battle]]);}
 else if(view==='progression'){
 const rows=Progression.history(quest,progression),pages=Math.max(1,Math.ceil(rows.length/4));historyPage=Math.max(0,Math.min(historyPage,pages-1));
 $('pause-title').textContent='Campaign progression · '+(historyPage+1)+'/'+pages;
 const turn=d=>turnHistory(historyPage+d);
 entries([['Previous',()=>turn(-1),historyPage===0],['Next',()=>turn(1),historyPage===pages-1],['Back',()=>{view='home';paint();}]]);
 details(rows.slice(historyPage*4,historyPage*4+4));
 $('pause-details').scrollTop=0;
 message(()=>'↑ ↓ · Page   ← · Oldest   → · Latest   '+GameInput.backLabel()+' · Back');
 }
 else if(view==='slots'){
  const saving=slotMode==='save';
  $('pause-title').textContent=saving?'Save game':'Load game';
  const items=[1,2,3,4].map(n=>{
   const slot=SaveFiles.slotInfo(n);
   return [slot.label,()=>{
    if(saving&&slot.raw===null){void commitSlot(slot);return;}
    slotReview=slot;
    view='slot-confirm';
    paint();
   },slot.raw===undefined||!saving&&!slot.data];
  });
  entries([...items,['Back',()=>{view='home';paint();}]]);
  if(items.every(item=>item[2])&&saving)message('Browser storage unavailable. Export your save before closing.');
 }
 else if(view==='slot-confirm'){
  const saving=slotMode==='save';
  $('pause-title').textContent=(saving?'Replace':'Load')+' slot '+slotReview.n+'?';
  entries([['Cancel',()=>showSlots(slotReview.n)],
   [saving?'Replace save':'Load game',()=>commitSlot(slotReview)]]);
  details([...slotSummary(slotReview.data),saving?'This will replace the save in this slot.':'This will replace the current checkpoint.']);
 }
 else if(view==='combat-command'){
 const command=selectedCombatCommand();
 $('pause-title').textContent=command?.heading||'Combat command';
 entries([['Resume',close],['Combat help',()=>{view='combat-help';paint();}]]);
 details(command?.rows||['Wait for a party member’s turn to inspect a command.']);
 message(()=>GameInput.hint('B / Select','Esc / F1')+' · Resume combat');
 }
 else if(view==='quest'||view==='combat-help'){
 const combat=view==='combat-help';$('pause-title').textContent=combat?'Combat help':'Current quest';const options=combat?[['Selected command',()=>{view='combat-command';paint();}]]:[];
 if(!combat&&quest.barleybridgePlanReviewed)options.push(['Planning maps',()=>{view='planning-maps';paint();}],['Tathlum journal',()=>{view='plan-notes';paint();}]);
 options.push(['Back',()=>{view='home';paint();}]);entries(options);
 if(combat)details([()=>GameInput.hint('D-pad selects a command. A confirms, then selects a target. B cancels targeting.','Arrows or WASD select a command. Enter confirms it and the target. Esc cancels targeting.'), 'Initiative rolls once; Now / Next shows the fixed turn order.', 'Skill spends a limited use, even on a miss.', 'Guard adds +4 AC and halves damage until your next turn.', ()=>GameInput.hint('Select shows command details. X opens inventory. Y opens party.','F1 shows command details. I opens inventory. O opens party.')]);
 else{
  const goal=QuestGuide.current();
  const guidance=quest.barleybridgePlanReviewed?
   'Open Planning maps and start at the scout’s approach to trace the route from the river.':
   window.DinyarRecon?.parallelObjective();
  if(!battle&&!briefingOpen&&!campaignLoading&&paintFieldGuide(goal,guidance)){
   message(()=>GameInput.confirmLabel()+' · Confirm   '+GameInput.backLabel()+' · Back   '+GameInput.hint('Select / Start','F1 / P')+' · Resume');
   return;
  }
  details([scenes[scene].name,goal.text,...(guidance?[guidance]:
   ['Follow the diamond marker to the next interaction.',()=>GameInput.confirmLabel()+' interacts when you are close enough.'])]);
 }
 message(()=>GameInput.confirmLabel()+' / '+GameInput.backLabel()+' · Back   '+GameInput.hint('Start','P')+' · Resume');
 }
 else if(view==='audio'){
  const {rows,warning}=settingsMenu();$('pause-title').textContent='Audio & dice';
  function change(index,action){action();paint();$('pause-options').children[index].focus();}
  entries([
   ...rows.map(([label,action],i)=>[label,()=>change(i,action)]),
   ['Back',()=>{view='home';paint();}]
  ]);
  const help=['Select a volume to cycle 0 / 25 / 50 / 75 / 100%.','Quick dice shortens rolls and enemy turns.'];
  if(warning)help.unshift(warning);
  details(help);
 }
 else{ $('pause-title').textContent='Controls';entries([['Back',()=>{view='home';paint();}]]);$('pause-details').hidden=false;details(GameInput.controls());}
 }
 function showSlots(n){
  view='slots';paint();
  $('pause-options').children[n-1]?.focus({preventScroll:true});
 }
 async function commitSlot(slot){
  try{
   if(slotMode==='load'){await SaveFiles.loadSlot(slot.n,slot);return;}
   SaveFiles.saveSlot(slot.n,slot);
   showSlots(slot.n);
   message('Saved to slot '+slot.n+'.');
  }catch(error){
   showSlots(slot.n);
   message(error.message);
   return;
  }
  GameAudio.effect('saved');
 }
 // Keep the point the player was reading, including any passage taken on a map.
 function leavePlan(){
  let focus;
  if(view==='plan-map'){focus=Object.keys(planningMaps).indexOf(planId);view='planning-maps';}
  else if(view==='plan-note'){focus=planNoteIndex;view='plan-notes';}
  else{focus=view==='plan-notes'?1:0;view='quest';}
  paint();
  $('pause-options').children[focus]?.focus({preventScroll:true});
 }
 function paintPlanningMaps(){
  $('pause-title').textContent='Tathlum planning maps';
  entries([...Object.entries(planningMaps).map(([id,label])=>[label,()=>openPlanMap(id)]),['Back',leavePlan]]);
  details(['Reference layouts for the Barleybridge and Warlock Island plans.']);
 }
 async function openPlanMap(id,arrival){
  planId=id;planImage=null;planCast={};view='plan-map';ChapterMapPreview.select(id,arrival);paint();
  message('Opening map…');
  try{
   const [loaded,figures]=await Promise.all([
    imageLoad(id+'.png'),
    Promise.all(ChapterMapPreview.castSources(id).map(async src=>[src,await imageLoad(src).catch(()=>null)]))
   ]);
   if(!open||view!=='plan-map'||planId!==id)return;
   planImage=loaded;planCast=Object.fromEntries(figures);drawPlanMap();refreshPlanPrompt();
  }catch{
   if(open&&view==='plan-map'&&planId===id)message(()=>'The map could not load. Press '+GameInput.backLabel()+' to return.');
  }
 }
 function drawPlanMap(){
  const map=$('pause-plan-map'),g=map.getContext('2d');
  g.clearRect(0,0,map.width,map.height);
  if(!planImage)return;
  g.imageSmoothingEnabled=false;
  SceneLayers.foreground(g,planImage,{contain:true});
  ChapterMapPreview.draw(g,{font:'12px FolkenPixel, Georgia',castImages:planCast});
 }
 function hasPlanStops(){
  return ChapterMapPreview.layouts[planId]?.points.some(p=>p.note||p.destination);
 }
 // Confirm inspects the nearest stop. Paths has its own shortcut on these maps.
 function focusPlanAction(){
  const button=$('plan-inspect');
  if(!button)return;
  const target=button.disabled?$('pause-plan-map'):button;
  if(button.disabled)target.tabIndex=-1;
  target.focus({preventScroll:true});
 }
 function refreshPlanPrompt(){
  if(!hasPlanStops()){
   message(()=>GameInput.movementLabel()+' · Move marker   '+GameInput.confirmLabel()+' · Paths   '+GameInput.backLabel()+' · Back');
   return;
  }
  const stop=ChapterMapPreview.nearbyStop(),button=$('plan-inspect');
  button.disabled=!stop;
  button.textContent=stop?.destination?'Use passage':'Inspect';
  focusPlanAction();
  message(()=>(stop?GameInput.confirmLabel()+' · '+stop.label:GameInput.movementLabel()+' · Move   '+GameInput.confirmLabel()+' · Inspect')+'   '+GameInput.hint('X','I')+' · Paths   '+GameInput.backLabel()+' · Back');
 }
 function inspectPlanStop(){
  if(!planImage)return;
  const stop=ChapterMapPreview.nearbyStop();
  if(stop?.destination)openPlanMap(stop.destination,stop.arrival);
  else if(stop?.note)message(stop.note);
 }
 function togglePlanPaths(){
  planPaths=ChapterMapPreview.togglePaths();
  $('pause-options').querySelector('button').textContent=planPaths?'Hide paths':'Show paths';
  drawPlanMap();
  if(hasPlanStops())focusPlanAction();
 }
 function paintPlanMap(){
  const map=$('pause-plan-map'),title=planningMaps[planId];
  $('pause-title').textContent=title;
  map.setAttribute('aria-label',title+'. Move the planning marker with the direction controls.');
  map.hidden=false;
  const options=[[planPaths?'Hide paths':'Show paths',togglePlanPaths],['Back',leavePlan]];
  const interactive=hasPlanStops();
  if(interactive)options.splice(1,0,['Inspect',inspectPlanStop,true]);
  entries(options);
  if(interactive){$('pause-options').children[1].id='plan-inspect';focusPlanAction();}
  drawPlanMap();
 }
 function handlePlanKey(e,d){
  if(!planImage)return;
  if(DIR[d]&&ChapterMapPreview.key(e)){
   drawPlanMap();
   refreshPlanPrompt();
  }else if(confirm(e.key)){
   if(hasPlanStops())inspectPlanStop();else togglePlanPaths();
  }else if(!e.repeat&&e.key.toLowerCase()==='i')togglePlanPaths();
 }
 function turnHistory(next){
  const forward=next>historyPage;
  historyPage=next;paint();
  const button=$('pause-options').children[forward?1:0];
  if(!button.disabled)button.focus({preventScroll:true});
 }
 function key(e){if(!open)return false;e.preventDefault();if(itemBusy)return true;if(e.key.toLowerCase()==='p'||(view==='combat-command'||view==='quest')&&e.key==='F1'){if(!e.repeat)close();return true;}if(e.repeat&&(back(e.key)||view==='slot-confirm'&&KEY[e.key]))return true;if(back(e.key)){if(view==='slot-confirm')showSlots(slotReview.n);else if(view==='home'||view==='combat-command')close();else if(['plan-map','planning-maps','plan-note','plan-notes'].includes(view))leavePlan();else{view=view==='item'?'inventory':'home';paint();}return true;}if(e.repeat&&confirm(e.key))return true;const d=KEY[e.key];if(view==='plan-map'){handlePlanKey(e,d);return true;}if(view==='character'){if(['left','right'].includes(d)){turnMember(d==='left'?-1:1);}else if(confirm(e.key)){view='home';paint();}return true;}if(view==='inventory'&&DIR[d]){moveInventory(d);return true;}if(view==='progression'&&DIR[d]){
   turnHistory(({left:0,right:Infinity,up:historyPage-1,down:historyPage+1})[d]);
  }else if(DIR[d])navigate([...$('pause-options').querySelectorAll('button')],view==='slot-confirm'?(d==='left'||d==='up'?'up':'down'):d,view==='slot-confirm'?1:2);else if(confirm(e.key))document.activeElement?.click();return true;}
 function dialogKey(e){
  if(!dialogOpen)return false;
  const d=KEY[e.key],buttons=[...$('choices').querySelectorAll('button')];
  const focused=buttons.includes(document.activeElement);
  const current=focused?document.activeElement:buttons.find(b=>b.getAttribute('aria-current')==='true')||buttons[0];
  if(d){
   e.preventDefault();
   if(!focused)current?.focus({preventScroll:true});
   const columns=buttons.length<=2&&(d==='up'||d==='down')?1:2;
   navigate(buttons,d,columns);return true;
  }
  if(confirm(e.key)){e.preventDefault();if(!e.repeat)(current||$('close')).click();return true;}
  if(back(e.key)){e.preventDefault();if(!buttons.length)$('close').click();return true;}
  return false;
 }
 function importKey(e){
  if(!$('save-import-dialog').open)return false;
  const d=KEY[e.key],cancel=$('import-cancel'),buttons=[cancel,$('import-confirm')];
  if(d||confirm(e.key)||back(e.key)){
   e.preventDefault();
   if(e.repeat)return true;
   if(back(e.key))cancel.click();
   else if(d)navigate(buttons,d);
   else if(buttons.includes(document.activeElement))document.activeElement.click();
   else cancel.focus({preventScroll:true});
  }
  return true;
 }
 function install(){
  $('pause-toggle').onclick=()=>show();
  document.addEventListener('controlhintschange',()=>{
   if(!open)return;
   if(activeHint)message(activeHint);
   if(view==='controls')details(GameInput.controls());
   for(const refresh of detailHints)refresh();
  });
 }
 return {install,show,close,key,dialogKey,importKey,navigate,isOpen:()=>open,time:t=>open?frozen:t,quickDice:()=>quickDice,quickDiceLabel,toggleQuickDice,settingsMenu};
})();
