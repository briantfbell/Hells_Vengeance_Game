/* Runs unchanged inside the ARM executable and the Node regression harness. */
globalThis.TestDone = false;
function check(value, message) {
  if (!value) throw Error("CHECK FAILED: " + message);
  Native.log("PASS " + message);
}
const capturedFrames = new Set();
// Story and result checks apply to both modes. Motion-only stages are
// deliberately skipped, or end before their capture window, when reduced.
function checkStaging(shared, moving, description) {
  if (!reduce.matches) return check([...shared, ...moving].every(n => capturedFrames.has(n)), description);
  if (shared.length) check(shared.every(n => capturedFrames.has(n)), 'Reduced motion retains ' + shared.join(', '));
  check(moving.every(n => !capturedFrames.has(n)), 'Reduced motion skips ' + moving.join(', '));
}
function captureMotionFrames() {
 if(battle?.kind==='ilnius_paladin'&&battle.animation?.actor.id==='ilnius_sylvestra'&&actionPhase()>.4&&actionPhase()<.65&&!capturedFrames.has('ilnius-sylvestra-arrow')){snapshot('ilnius-sylvestra-arrow');capturedFrames.add('ilnius-sylvestra-arrow');}
 if(battle?.kind==='dinyar_parnoneryx'&&battle.animation?.type==='parnoneryx_breath'&&actionPhase()>.45&&actionPhase()<.65&&!capturedFrames.has('dinyar-dragon-fire-breath')){snapshot('dinyar-dragon-fire-breath');capturedFrames.add('dinyar-dragon-fire-breath');}
 if(scene==='dinyar_ridge'&&currentRoll()?.label==='Freya · Cave Giant rune'&&clock-rollFx.start>rollFx.rollingFor&&!capturedFrames.has('dinyar-belt-rune-roll')){check(rollFx.values[0]===12&&rollFx.modifier===5&&rollFx.total===17,'original cave-giant rune roll is twelve plus five');snapshot('dinyar-belt-rune-roll');capturedFrames.add('dinyar-belt-rune-roll');}
 if(scene==='molthune_remorhaz_slope'&&currentRoll()?.label==='Reese · Stealth'&&clock-rollFx.start>rollFx.rollingFor&&!capturedFrames.has('molthune-failed-scout-roll')){check(rollFx.values[0]===2&&rollFx.total===2,'original Reese scouting roll is fixed at two');snapshot('molthune-failed-scout-roll');capturedFrames.add('molthune-failed-scout-roll');}
 if(scene==='frost_giant_hall'&&currentRoll()?.label==='Freya · Persuasion'&&clock-rollFx.start>rollFx.rollingFor&&!capturedFrames.has('skadi-persuasion-twenty')){check(rollFx.total===20&&rollFx.values[0]===20,'original Freya persuasion story die is twenty');snapshot('skadi-persuasion-twenty');capturedFrames.add('skadi-persuasion-twenty');}
  if(battle?.kind==='darkrain_bear_hunt'&&battle.animation?.actor.id==='darkrain_bear'&&battle.animation.type==='attack'&&actionPhase()>.35&&actionPhase()<.65&&!capturedFrames.has('darkrain-bear-attack')){snapshot('darkrain-bear-attack');capturedFrames.add('darkrain-bear-attack');}
  if(battle?.kind==='tathlum_giant_duel'&&battle.animation?.actor.id==='tathlum_cave_giant'&&battle.animation.type==='attack'&&actionPhase()>.35&&actionPhase()<.65&&!capturedFrames.has('tathlum-giant-club')){snapshot('tathlum-giant-club');capturedFrames.add('tathlum-giant-club');}
  if(battle?.kind==='barrow_malix'&&currentRoll()?.label==='Malix → Jason'&&clock-rollFx.start>rollFx.rollingFor&&!capturedFrames.has('covenant-fatal-spell-die')){check(rollFx.values[0]===20&&rollFx.total===27,'original fatal spell uses fixed twenty plus Malix seven');snapshot('covenant-fatal-spell-die');capturedFrames.add('covenant-fatal-spell-die');}
  if(battle?.kind==='barrow_malix'&&battle.animation?.actor.id==='luthon_malix'&&battle.animation.target.id==='jason'&&battle.animation.type==='arcaneBolt'&&actionPhase()>.35&&actionPhase()<.65&&!capturedFrames.has('covenant-jason-fatal-spell')){snapshot('covenant-jason-fatal-spell');capturedFrames.add('covenant-jason-fatal-spell');}
  if(battle?.kind==='barrow_guardians'&&battle.animation?.actor.id==='barrow_druid'&&actionPhase()>.35&&actionPhase()<.7){const name=battle.animation.type==='arcaneBolt'?'barrow-druid-thorn-volley':battle.animation.type==='attack'?'barrow-druid-oak-staff':null;if(name&&!capturedFrames.has(name)){snapshot(name);capturedFrames.add(name);}}
  if(battle?.kind==='sethic_mansion_duel'&&battle.animation?.actor.id==='sethic'&&actionPhase()>.35&&actionPhase()<.65){const n=battle.animation.type==='arcaneBolt'?'sethic-arcane-bolt-attempt':battle.animation.type==='attack'?'sethic-hidden-dagger':null;if(n&&!capturedFrames.has(n)){snapshot(n);capturedFrames.add(n);}}
  if(battle?.kind==='bellflower_boarding'&&battle.animation?.actor.id==='bellflower_boarder'&&actionPhase()>.35&&actionPhase()<.65&&!capturedFrames.has('bellflower-rescuer-attack')){snapshot('bellflower-rescuer-attack');capturedFrames.add('bellflower-rescuer-attack');}
  if(battle?.kind==='rachikan_raid'&&battle.animation?.actor.id==='rachikan_pirate'&&battle.animation.type==='attack'&&actionPhase()>.35&&actionPhase()<.7&&!capturedFrames.has('rachikan-pirate-cutlass')){snapshot('rachikan-pirate-cutlass');capturedFrames.add('rachikan-pirate-cutlass');}
  if(battle?.kind==='pale_vokadus_duel'&&battle.animation&&['attack','special'].includes(battle.animation.type)&&actionPhase()>.35&&actionPhase()<.65){const n=battle.animation.actor.id==='vokadus'?'pale-vokadus-mace':battle.animation.actor.id==='freya'?'pale-freya-katana':null;if(n&&!capturedFrames.has(n)){snapshot(n);capturedFrames.add(n);}}
  if(scene==='egorian_nicolo_lane'&&currentRoll()?.label==='Nicolo · Opening strike'&&clock-rollFx.start>rollFx.rollingFor&&!capturedFrames.has('nicolo-opening-strike')){check(rollFx.total===17&&rollFx.values[0]===17,'original Nicolo opening story roll is seventeen');snapshot('nicolo-opening-strike');capturedFrames.add('nicolo-opening-strike');}
  if(battle?.kind==='nicolo_gray_men'&&battle.nicoloStrikeAt!=null&&performance.now()-battle.nicoloStrikeAt>=0&&performance.now()-battle.nicoloStrikeAt<360&&!capturedFrames.has('nicolo-support-lunge')){snapshot('nicolo-support-lunge');capturedFrames.add('nicolo-support-lunge');}
  if(scene==='egorian_loan_strongroom'&&currentRoll()&&rollFx.label==='J’Mal · Secure the loan'&&clock-rollFx.start>rollFx.rollingFor&&!capturedFrames.has('sethic-loan-failed-roll')){snapshot('sethic-loan-failed-roll');capturedFrames.add('sethic-loan-failed-roll');}
  if(battle?.kind==='arego_fex_ambush'&&battle.animation&&actionPhase()>.3&&actionPhase()<.65){const n='fex-'+battle.animation.type.replaceAll('_','-');if(!capturedFrames.has(n)){snapshot(n);capturedFrames.add(n);}}
  if(battle?.animation?.type==='dismissal'&&actionPhase()>.3&&actionPhase()<.7&&!capturedFrames.has('senara-dismissal-effect')){snapshot('senara-dismissal-effect');capturedFrames.add('senara-dismissal-effect');}
  if(scene==='whisperwood_night_camp'&&currentRoll()&&clock-rollFx.start>rollFx.rollingFor){const n=quest.whisperwoodBearDrivenOff?'whisperwood-rescue-die':'whisperwood-bear-die';if(!capturedFrames.has(n)){snapshot(n);capturedFrames.add(n);}}
  if(battle?.kind==="senara_daggers"&&battle.animation&&actionPhase()>.35&&actionPhase()<.7){const n=battle.daggerSpell==="tentacles"?"black-daggers-tentacles":"black-daggers-glitterdust";if(!capturedFrames.has(n)){snapshot(n);capturedFrames.add(n);}}
  if(battle?.kind==="south_road_knights"&&battle.animation?.actor.id==="freya"&&actionPhase()>.28&&actionPhase()<.68&&!capturedFrames.has("south-road-lance-charge")){snapshot("south-road-lance-charge");capturedFrames.add("south-road-lance-charge");}
  if(battle?.kind==="armory_heist"&&battle.animation){const a=battle.animation,p=actionPhase(a),n=a.actor.id==="draymus"&&a.type==="special"?"armory-shocking-grasp":a.actor.id==="armory_bo"?"armory-crossbow":null;if(n&&a.hit&&p>.35&&p<.7&&!capturedFrames.has(n)){snapshot(n);capturedFrames.add(n);}}
  if (currentRoll()) {
    const age = clock - rollFx.start,
      name = age < rollFx.rollingFor ? "dice-rolling" : "dice-result";
    if (!capturedFrames.has(name)) {
      snapshot(name);
      capturedFrames.add(name);
    }
  }
  if (battle?.animation) {
    const a = battle.animation,
      p = actionPhase(a),
      name =
        p < 0.35
          ? "attack-windup"
          : p > 0.62 && p < 0.86
            ? "attack-impact"
            : null;
    if (name && !capturedFrames.has(name)) {
      snapshot(name);
      capturedFrames.add(name);
    }
    if (
      a.actor.id === "jason" &&
      a.type === "special" &&
      p > 0.35 &&
      p < 0.55 &&
      !capturedFrames.has("fire-spell")
    ) {
      snapshot("fire-spell");
      capturedFrames.add("fire-spell");
    }
  }
  if (journey?.illustration && !capturedFrames.has("journey-art")) {
    snapshot("journey-art");
    capturedFrames.add("journey-art");
  }
}
async function pause() {
  await delay(1, true);
  captureMotionFrames();
}
async function until(test, message, limit = 600) {
  for (let i = 0; i < limit; i++) {
    if (test()) return;
    await pause();
  }
  throw Error(
    "Timeout: " +
      message +
      " " +
      JSON.stringify({
        mode,
        scene,
        dialog: dialog?.speaker,
        journey: journey?.title,
        busy: taskBusy,
        battle: !!battle,
        errors,
      }),
  );
}
async function key(b) {
  Port.press(b);
  if (b < 4) Port.tick(0.2);
  if (overlay?.kind === "pause") Port.render();
  Port.release(b);
  await pause();
}
const snapshotNames=new Map();
function snapshot(name) {
  Port.render();
  const base=String(name).toLowerCase().replace(/[^a-z0-9-]/g,"-"),count=(snapshotNames.get(base)||0)+1;
  snapshotNames.set(base,count);
  Native.snapshot(count===1?base:base+'-'+count);
}
async function dismiss() {
  for (let i = 0; i < 150; i++) {
    if (dialog) {
      await key(4);
      continue;
    }
    if (journey) {
      await key(4);
      continue;
    }
    if (!taskBusy) return;
    await pause();
  }
  throw Error("Dialogue did not finish");
}
async function selectDialogueResponse(index = 0) {
  const current = dialog;
  if (!current?.choices || !Number.isInteger(index) || index < 0 || index >= current.choices.length)
    throw Error('Invalid dialogue response ' + index);
  for (let i = 0; i < 900 && dialog === current && !current.choosing; i++) await key(4);
  check(dialog === current && current.choosing, 'dialogue responses are visible before selection');
  for (let i = 0; i < current.choices.length && current.choice !== index; i++) await key(1);
  check(current.choice === index, 'visible dialogue response selected through D-pad');
}
async function walkNear(id) {
  const p = visiblePoints().find((p) => p.id === id),
    start = [units[0].x, units[0].y],
    queue = [start],
    parents = new Map([[start.join(","), null]]),
    dirs = [
      [0, -16],
      [0, 16],
      [-16, 0],
      [16, 0],
    ];
  let target;
  for (let i = 0; i < queue.length; i++) {
    const a = queue[i];
    if (Math.hypot(a[0] - p.x, a[1] - p.y) < INTERACTION_RADIUS && nearAt(a, id)) {
      target = a;
      break;
    }
    for (let d = 0; d < 4; d++) {
      const n = [a[0] + dirs[d][0], a[1] + dirs[d][1]],
        k = n.join(",");
      if (passable(...n) && !parents.has(k)) {
        parents.set(k, { from: a, d });
        queue.push(n);
      }
    }
  }
  if (!target) throw Error("No walkable route to " + id);
  let route = [],
    at = target;
  while (parents.get(at.join(","))) {
    const link = parents.get(at.join(","));
    route.unshift(link.d);
    at = link.from;
  }
  for (const d of route) {
    await key(d);
    Port.tick(0.2);
  }
  check(nearPoint()?.id === id, "reachable interaction " + id);
}
function nearAt(a, id) {
  return (
    visiblePoints()
      .filter((p) => Math.hypot(a[0] - p.x, a[1] - p.y) < INTERACTION_RADIUS)
      .sort(
        (p, q) =>
          Math.hypot(a[0] - p.x, a[1] - p.y) -
          Math.hypot(a[0] - q.x, a[1] - q.y),
      )[0]?.id === id
  );
}
async function selectCombatCommand(index){
 const rows=commands(),start=battle.control.index;if(!rows[index])throw Error('Missing command index '+index);
 if(!NativeCombatUI.available(rows[index][0]))throw Error('Command unavailable '+rows[index][0]);
 const seen=new Set([start]),queue=[[start,[]]];let path=null;
 while(queue.length){const [at,steps]=queue.shift();if(at===index){path=steps;break;}for(let button=0;button<4;button++){const next=NativeCombatUI.navigate(at,button,rows);if(!seen.has(next)){seen.add(next);queue.push([next,[...steps,button]]);}}}
 if(!path)throw Error('No controller path to '+rows[index][0]);
 for(const button of path)await key(button);
 check(battle.control.index===index,'controller reaches combat command '+rows[index][0]);
}
async function equipInventoryWeapon(id){
 await key(6);check(overlay?.kind==='inventory','controller opens inventory for equipment');
 const index=Inventory.items(quest,potions).findIndex(item=>item.id===id);check(index>=0,'owned equipment is listed '+id);
 for(let step=0;step<100&&overlay.index!==index;step++)await key(1);
 check(overlay.index===index,'controller selects owned equipment '+id);await key(4);
 check(overlay?.kind==='item'&&overlay.itemId===id,'controller opens equipment comparison '+id);await key(4);await key(6);
 check(!overlay,'controller closes equipment inspection');
}
async function chooseAction(action, ally, enemy=null) {
  await until(
    () => !!battle && !battle.busy && !taskBusy && !!activeUnit(),
    "party turn",
  );
  let c = battle.control;
  const rows = commands(),
    index = rows.findIndex((r) => r[0] === action);
  if (index < 0) throw Error("Missing command " + action);
  await selectCombatCommand(index);
  await key(4);
  if (battle?.control.mode === "ally" && ally) {
    for (let i = 0; i < 6 && battle.ally !== ally; i++) await key(3);
  }
  if(battle?.control.mode==="enemy"&&enemy!==null){for(let i=0;i<battle.enemies.length&&battle.target!==enemy;i++)await key(3);}
  if (battle?.kind === 'temple' && battle.control.mode !== 'commands') {
    const label = action === 'potion' && battle.ally === 'jamal' ? 'temple-injured-target'
      : battle.control.mode === 'enemy' ? 'temple-foe-target' : null;
    if (label && !snapshotNames.has(label)) {
      const info = combatTargetInfo(battle.control, activeUnit());
      check(info && (battle.control.mode === 'ally' ? info.blocked : info.stat.includes('AC ')), label+' before confirmation');
      snapshot(label);
    }
  }
  if (battle?.control.mode !== "commands") await key(4);
  await until(() => !battle || !battle.busy || battle.reveal, "action resolved");
}
/* Chapter Two audit runs with the same button bridge in Node and ARM QEMU. */
async function chapterDismiss(pick=()=>0){
 for(let i=0;i<900;i++){
  if(journey&&(journey.title.startsWith('Tathlum Plan')||journey.title==='To be continued…'||journey.outro)){
   const name=journey.outro?'campaign-final-outro':journey.title==='To be continued…'?'campaign-recorded-end':'campaign-'+ascii(journey.title).toLowerCase().replace(/[^a-z0-9]+/g,'-');
   if(!capturedFrames.has(name)){snapshot(name);capturedFrames.add(name);}
  }
  if(battle?.blink?.at!=null){const phase=IlniusFountain.blinkPhase?.()??((performance.now()-battle.blink.at)/battle.blink.duration),name=phase>.25&&phase<.38?'ilnius-bruce-before-blink':phase>.43&&phase<.53?'ilnius-bruce-blinking':phase>.66&&phase<.85?'ilnius-bruce-escaped':null;if(name&&!capturedFrames.has(name)){check(JSON.stringify(hp)===NativeIlniusOpeningHP,'scripted Blink leaves party HP untouched');snapshot(name);capturedFrames.add(name);}}
  {const s=IlniusFountain.nativeStage().staging;if(s?.epoch===epoch){const phase=(performance.now()-s.at)/s.duration,name=s.kind==='strike'&&phase>.54&&phase<.65?'ilnius-jamal-finishing-strike':s.kind==='rite'&&phase>.55&&phase<.7?'ilnius-head-into-basin':null;if(name&&!capturedFrames.has(name)){snapshot(name);capturedFrames.add(name);}}}
  {const s=window.DinyarRecon?.nativeStage(),now=performance.now(),depart=s?.departure?.epoch===epoch?now-s.departure.at:-1,opening=s?.opening?.epoch===epoch?now-s.opening.at:-1;if(depart>600&&depart<950&&!capturedFrames.has('dinyar-three-travelers-depart')){check(!quest.nidalOperationSought&&DinyarRecon.departurePose({id:'draymus'}).opacity<1,'Draymus Violetta and Corrine fade before source departure flag');snapshot('dinyar-three-travelers-depart');capturedFrames.add('dinyar-three-travelers-depart');}if(opening>250&&opening<650&&!capturedFrames.has('dinyar-postern-opening')){check(!quest.dinyarPosternOpen,'postern opens before its source completion flag');snapshot('dinyar-postern-opening');capturedFrames.add('dinyar-postern-opening');}}
  {const names={'Nidal · Arrival Court':'dinyar-nidal-arrival-card','Isger · Citadel Dinyar':'dinyar-ridge-arrival-card','Citadel Dinyar · Lower Works':'dinyar-lower-arrival-card','Citadel Dinyar · Bridge Ward':'dinyar-bridge-arrival-card','Egorian · Westcrown Orders':'dinyar-return-orders-card','Dinyar dispatch · Hellknight Scipio':'dinyar-scipio-unresolved-dispatch','Orders for Westcrown':'dinyar-westcrown-deployment'},name=names[journey?.title];if(name&&!capturedFrames.has(name)){snapshot(name);capturedFrames.add(name);}}
  if(scene==='molthune_remorhaz_slope'){const t=MolthuneCoffin.nativeStage(),now=performance.now();for(const [state,name,min,max]of [[t.scout,'molthune-reese-retreat',300,750],[t.chase,'molthune-bear-diversion',400,900],[t.breach,reduce.matches?'molthune-breach-settled':'molthune-portals-opening',100,350],[t.breach,'molthune-wights-emerge',700,1050],[t.breach,'molthune-woman-escapes-coffin',1450,1900],[t.flight,'molthune-company-flies',450,800]])if(state?.epoch===epoch&&now-state.at>min&&now-state.at<max&&!capturedFrames.has(name)){snapshot(name);capturedFrames.add(name);}}
  {const names={'Isger · Pass of Dark Rain':'darkrain-pass-arrival-card','Dark Rain · The Dragon’s Skull':'darkrain-slope-arrival-card','Dark Rain · Inside the Dragon’s Jaws':'darkrain-jaws-arrival-card'},name=names[journey?.title];if(name&&!capturedFrames.has(name)){snapshot(name);capturedFrames.add(name);}}
  if(scene==='nidal_giant_lair'){const t=TathlumHunt.nativeStage(),age=t.baitRun?.token===epoch?performance.now()-t.baitRun.at:-1,n=age>180&&age<500?'tathlum-thrall-bait-run':age>720&&age<1050?'tathlum-giants-emerge':null;if(n&&!capturedFrames.has(n)){snapshot(n);capturedFrames.add(n);}}
  if(scene==='tathlum_orders'&&dialog?.lines.join(' ').includes('Lieutenant Colonel')&&!capturedFrames.has('tathlum-lieutenant-colonel')){snapshot('tathlum-lieutenant-colonel');capturedFrames.add('tathlum-lieutenant-colonel');}
  if(journey?.title==='Freya and Boudicca'){check(journey.illustration==='menador-twins-v1.png'&&!quest.menadorComplete,'original childhood illustration precedes the dated meeting');const name=journey.page?'menador-childhood-second-page':'menador-childhood-illustration';if(!capturedFrames.has(name)){snapshot(name);capturedFrames.add(name);}}
  if(journey?.title==='Meeting of the Twins'&&!capturedFrames.has('menador-meeting-date')){check(!journey.illustration&&quest.menadorComplete,'dated meeting clears childhood illustration and commits completion');snapshot('menador-meeting-date');capturedFrames.add('menador-meeting-date');}
  if(scene==='barrow_covenant'){
   const stage=BarrowCovenant.nativeStage(),effect=stage.ritualEffect,age=effect?.epoch===epoch?performance.now()-effect.started:-1,arrival=stage.royalArrival?.epoch===epoch?performance.now()-stage.royalArrival.at:-1;
   const name=effect?.radius===76&&age>200&&age<450?'covenant-human-form-ritual':effect?.radius===76&&age>650&&age<950?'covenant-pit-fiend-reveal':effect?.radius===54&&age>750&&age<1050?'covenant-jason-raised':arrival>50&&arrival<1300?'covenant-royal-portal':null;
   if(name&&!capturedFrames.has(name)){if(name==='covenant-pit-fiend-reveal')check(quest.covenantTrueForm,'source reveal commits at ritual midpoint');if(name==='covenant-jason-raised')check(quest.covenantJasonRaised&&units.length===4&&BarrowCovenant.npcs().some(n=>n.id==='jason'&&!n.pose),'Jason stands at the stone before rejoining party formation');snapshot(name);capturedFrames.add(name);}
  }
  if(scene==='vyre_wish_room'){
   const stage=VyreWish.nativeStage(),age=stage.cast?.epoch===epoch?performance.now()-stage.cast.at:-1,name=age>250&&age<650?'vyre-wish-casting':age>900&&age<1250?'vyre-bob-rising':null;
   if(name&&!capturedFrames.has(name)){if(name==='vyre-bob-rising'){const bob=VyreWish.npcs().find(n=>n.id==='bob');check(!quest.vyreBobHealed&&bob.pose===null&&bob.height>=30&&bob.height<46&&bob.y>stage.cot[1],'original Bob rises during the Wish before the healed flag');}snapshot(name);capturedFrames.add(name);}
  }
  {const n=journey?.title==='Egorian · A choice from the Crown'?'sethic-crown-sacrifice-choice':journey?.title==='Sethic’s Mansion · The paracount returns'?'sethic-paracount-returns':scene==='egorian_sethic_mansion'&&quest.sethicMansionSethicDown&&!quest.sethicMansionBound&&dialog?.lines.some(l=>l.includes('Feeblemind'))?'sethic-feeblemind-restraint':null;if(n&&!capturedFrames.has(n)){snapshot(n);capturedFrames.add(n);}}
  if(scene==='egorian_bellflower_barn'){const t=BellflowerBarn.nativeStage(),age=t.siege?.epoch===epoch?performance.now()-t.siege.at:-1;for(const [name,min,max]of [['bellflower-barn-elementals-rise',100,400],['bellflower-barn-agents-flee',1150,1450],['bellflower-barn-collapse',1280,1510],['bellflower-barn-elementals-fade',2100,2450]])if(age>min&&age<max&&!capturedFrames.has(name)){if(name==='bellflower-barn-agents-flee')check(BellflowerBarn.npcs().length===3,'three original Bellflower agents escape through the side lanes');snapshot(name);capturedFrames.add(name);}}
  if(scene==='egorian_bellflower_barge'){
   const state=BellflowerBarge.nativeStage(),effect=state.cutaway,age=effect?performance.now()-effect.started:-1,name=effect?.epoch===epoch&&effect.name==='rescue'&&age>300&&age<1350?'bellflower-captives-rescued':effect?.epoch===epoch&&effect.name==='recall'&&age>200&&age<800?'bellflower-word-of-recall':null;
   if(name&&!capturedFrames.has(name)){snapshot(name);capturedFrames.add(name);}
  }
  {const name=scene==='pezzack_egorian'&&dialog?.speakerId==='corrine'?'bellflower-assignment':journey?.title==='Migos Street · Word of recall'?'bellflower-migos-recall-card':null;if(name&&!capturedFrames.has(name)){snapshot(name);capturedFrames.add(name);}}
  if(scene==='pezzack_manse'){const t=Pezzack.nativeStage(),now=performance.now(),age=t.attack?.epoch===epoch?now-t.attack.at:Infinity,leaving=t.evacuation?.epoch===epoch?now-t.evacuation.at:-1,names=[];if(age>100&&age<450)names.push('pezzack-dragon-flight');if(age>550&&age<950)names.push('pezzack-dragon-fire');if(leaving>600&&leaving<1000){check(Pezzack.npcs().length===3&&Pezzack.npcs().some(n=>n.dir==='left'),'three original prisoners cross the bridge before evacuation completes');names.push('pezzack-prisoner-bridge');}if(leaving>1850&&leaving<2010){check(Pezzack.npcs().length>0&&Pezzack.npcs().length<3&&!quest.pezzackPrisonersFreed,'last prisoners remain in motion before the source evacuation flag');names.push('pezzack-prisoners-last');}if(quest.pezzackStrixSeen&&!journey)names.push('pezzack-strix-flight');if(journey?.illustration==='transition-pezzack-manse-v1.png')names.push('pezzack-fire-journey');for(const n of names)if(!capturedFrames.has(n)){snapshot(n);capturedFrames.add(n);}}
  if(scene==='pezzack_egorian'&&quest.pezzackComplete&&journey?.title==='Return to Egorian'&&!capturedFrames.has('pezzack-return-home')){snapshot('pezzack-return-home');capturedFrames.add('pezzack-return-home');}
  {
   const body=dialog?.lines.join(' ')||'';
   const name=scene==='corentyn_quay'&&journey?.title==='Corentyn · Cargo Quay'?'corentyn-arrival-card':scene==='ballerina_deck'&&journey?.title==='The Ballerina · Cargo Deck'?'ballerina-castoff-card':scene==='corentyn_quay'&&dialog?.speakerId==='ballerina_quartermaster'?'ballerina-guard-contract':scene==='ballerina_deck'&&body.includes('loose line')?'ballerina-cargo-lashings':scene==='ballerina_deck'&&dialog?.speakerId==='ballerina_quartermaster'?'ballerina-pirate-warning':scene==='ballerina_deck'&&dialog?.speakerId==='freya'&&body.includes('Two on watch.')?'ballerina-watch-orders':null;
   if(name&&!capturedFrames.has(name)){snapshot(name);capturedFrames.add(name);}
  }
  if(scene==='hinji_tavern'){const t=HinjiTavern.nativeStage(),age=t.escort?performance.now()-t.escort.at:-1;if(t.escort?.token===epoch&&age>250&&age<1000&&!capturedFrames.has('hinji-tavern-escort')){const actors=HinjiTavern.npcs();check(actors.find(n=>n.id==='titus_vel')?.y>t.barGuest.y&&actors.find(n=>n.id==='guard')?.y>t.watchman.y,'original watch and Titus move together toward the tavern exit');snapshot('hinji-tavern-escort');capturedFrames.add('hinji-tavern-escort');}}
  if(scene==='belde_square'&&dialog?.speakerId==='yunero'){
   const names={beldeQuestionOne:'belde-trivia-first-question',beldeQuestionTwo:'belde-trivia-second-question',beldeQuestionThree:'belde-trivia-final-question'},body=dialog.lines.join(' ');
   const name=dialog.choices?names[Belde.target()?.id]:body.includes('Try again.')?'belde-trivia-retry':body.includes('Three correct.')?'belde-trivia-victory':null;
   if(name&&!capturedFrames.has(name)){snapshot(name);capturedFrames.add(name);}
  }
  if(scene==='egorian_pale_graveyard'){const t=PaleBall.nativeStage();if(t.illusionEpoch===epoch&&!capturedFrames.has('pale-mysterio-cabin')){snapshot('pale-mysterio-cabin');capturedFrames.add('pale-mysterio-cabin');}if(t.armorFlash?.token===epoch&&performance.now()-t.armorFlash.start<520&&!capturedFrames.has('pale-armor-summoned')){snapshot('pale-armor-summoned');capturedFrames.add('pale-armor-summoned');}}
  if(quest.paleBallComplete&&journey?.title==='The Night of the Pale ends'&&!capturedFrames.has('pale-ball-ends')){snapshot('pale-ball-ends');capturedFrames.add('pale-ball-ends');}
  if(scene==='egorian_nicolo_lane'&&!quest.nicoloAmbushed&&NicoloArc.nativeStage().ambushRevealEpoch===epoch&&!capturedFrames.has('nicolo-ambush-reveal')){check(NicoloArc.npcs().filter(n=>n.id==='gray_man').length===3,'all three Gray Men appear during the original reveal before the ambush flag');snapshot('nicolo-ambush-reveal');capturedFrames.add('nicolo-ambush-reveal');}
  {const n=scene==='egorian_judicial_records'&&journey?.title==='Egorian · The judges indicted'?'sethic-judges-indicted':scene==='egorian_feud_salon'&&quest.sethicFinanceComplete&&journey?.title==='Back in Egorian'?'sethic-return-empty-handed':null;if(n&&!capturedFrames.has(n)){snapshot(n);capturedFrames.add(n);}}
  {const t=SethicFarm.nativeStage(),age=t.burn?performance.now()-t.burn.at:-1;if(t.burn?.token===epoch&&age>250&&age<800&&!capturedFrames.has('sethic-farm-burning')){snapshot('sethic-farm-burning');capturedFrames.add('sethic-farm-burning');}}
  {const t=RemesianaMarket.nativeStage(),now=performance.now();for(const [state,name,min,max]of [[t.evacuation,'remesiana-captives-evacuating',350,1050],[t.ignition,'remesiana-market-igniting',300,750]])if(state?.token===epoch&&now-state.at>min&&now-state.at<max&&!capturedFrames.has(name)){snapshot(name);capturedFrames.add(name);}}
  {const t=EgorianDischarge.nativeStage(),now=performance.now();for(const [state,name,min,max]of [[t.throwsAt,'egorian-rotten-fruit',50,4500],[t.strike,'egorian-zara-sword',180,500]])if(state?.token===epoch&&now-state.at>min&&now-state.at<max&&!capturedFrames.has(name)){snapshot(name);capturedFrames.add(name);}}
  {const t=AregoExit.nativeStage(),now=performance.now();for(const [state,name,min]of [[t.sealStart,'arego-gate-closing',850],[t.escapeStart,'arego-teleport-escape',150]])if(state?.token===epoch&&now-state.at>min&&!capturedFrames.has(name)){snapshot(name);capturedFrames.add(name);}}
  {const t=EgorianExecution.nativeStage(),names=[];if(t.crowdParting!==null&&performance.now()-t.crowdParting>250)names.push("ceremony-crowd-parting");if(t.spell&&performance.now()-t.spell.start>100)names.push(t.spell.index===0?"ceremony-shocking-grasp":"ceremony-hold-person");if(t.jamalPhasing!==null&&performance.now()-t.jamalPhasing>200)names.push("jamal-ethereal-escape");for(const n of names)if(!capturedFrames.has(n)){snapshot(n);capturedFrames.add(n);}}
  {const t=EgorianMort.nativeStage();if(t.spell&&t.spell.token===epoch&&t.spellProgress()>.25&&t.spellProgress()<.8){const n=t.spell.kind===0?"phantasmal-killer":"flesh-puppet";if(!capturedFrames.has(n)){snapshot(n);capturedFrames.add(n);}}}
  {const t=EgorianNight.nativeStage();if(t.leadStarted!==null&&performance.now()-t.leadStarted>500&&!capturedFrames.has("svetlana-lead-walk")){snapshot("svetlana-lead-walk");capturedFrames.add("svetlana-lead-walk");}}
  {const t=EgorianArrival.nativeStage();if(t.custodyWalkStarted!==null&&performance.now()-t.custodyWalkStarted>180&&!capturedFrames.has("oppian-custody-handover")){snapshot("oppian-custody-handover");capturedFrames.add("oppian-custody-handover");}}
  {const t=SouthRoad.nativeStage();if(t.opening&&performance.now()-t.opening.start>250){const n="south-road-"+t.opening.kind+"-opening";if(!capturedFrames.has(n)){snapshot(n);capturedFrames.add(n);}}}
  if(quest.chapter15){const t=FastnessArc.nativeStage(),names=[];if(t.chargeStarted!==null&&performance.now()-t.chargeStarted>300)names.push("fastness-undead-charge");if(t.fallStarted!==null&&performance.now()-t.fallStarted>250&&performance.now()-t.fallStarted<700)names.push("oppian-fall");if(journey?.illustration==="transition-valors-fastness-v1.png")names.push("fastness-journey-art");for(const n of names)if(!capturedFrames.has(n)){snapshot(n);capturedFrames.add(n);}}
  if(quest.chapter14){const age=performance.now()-SupplyArc.nativeStage().altarBrokenAt;if(age>100&&age<900&&!capturedFrames.has("cult-altar-collapse")){snapshot("cult-altar-collapse");capturedFrames.add("cult-altar-collapse");}}
  if(quest.chapter13){const t=CovertArc.nativeStage();if(t.crowdMovesAt!==null&&performance.now()-t.crowdMovesAt>300&&!capturedFrames.has("market-crowd-dispersal")){snapshot("market-crowd-dispersal");capturedFrames.add("market-crowd-dispersal");}}
  if(quest.chapter11){const t=KantariaArc.nativeStage();if(t.cellOpened&&t.openingProgress()>.5&&!capturedFrames.has("zara-cell-opening")){snapshot("zara-cell-opening");capturedFrames.add("zara-cell-opening");}}
  if(quest.chapter10){const t=CourtArc.nativeStage();if(t.escapeBeat&&performance.now()-t.escapeBeat.at>700&&!capturedFrames.has("lencia-feather-fall")){snapshot("lencia-feather-fall");capturedFrames.add("lencia-feather-fall");}}
  if(quest.chapter9){const t=FortArc.nativeStage(),names=[];if(t.scoutMotion)names.push(t.scoutMotion.to.y<t.scoutMotion.from.y?"scout-levitate":"scout-retreat");if(t.hammerThrow)names.push("manticore-hammer");for(const n of names)if(!capturedFrames.has(n)){snapshot(n);capturedFrames.add(n);}}
  if(quest.chapter8){const t=ArmoryArc.nativeStage(),names=[];if(t.release)names.push("river-release");if(t.jailBeat)names.push("jail-duel");for(const n of names)if(!capturedFrames.has(n)){snapshot(n);capturedFrames.add(n);}}
  if(quest.chapter7){const t=ChurchArc.nativeStage(),names=[];if(t.breachBeat&&!reduce.matches)names.push((scene==="mantis_training"?"mantis-":"church-")+t.breachBeat.kind);if(t.ritualBeat)names.push("ritual-"+t.ritualBeat.phase);if(t.collapseStart&&!reduce.matches)names.push("altar-collapse");if(t.assassinStrike)names.push("assassin-strike");if(t.dedicationEpoch===epoch)names.push("church-dedication");for(const n of names)if(!capturedFrames.has(n)){snapshot(n);capturedFrames.add(n);}}
  if(quest.chapter6){const t=PoliticalMovement.nativeStage(),names=[];if(t.gateRush)names.push("guardian-rush");if(t.deputyArrival&&!reduce.matches)names.push("deputy-arrival");if(t.arrestBeat&&!reduce.matches)names.push("bo-arrest");if(t.executionArrival)names.push("false-knight-arrival");if(t.mountedStart&&performance.now()-t.mountedStart>650)names.push("freya-execution-charge");for(const n of names)if(!capturedFrames.has(n)){snapshot(n);capturedFrames.add(n);}}
  if(quest.chapter4){const t=LastStand.nativeStage(),d=DebtsRumors.nativeStage(),names=[];if(t.tavernBeat?.phase==="pan")names.push("tavern-pan");if(t.tavernBeat?.phase==="capture")names.push("riley-capture");if(t.jailBeat?.phase==="breakout")names.push("stocks-breakout");if(t.jailBeat?.phase==="charge")names.push("mounted-finish");if(d.breach)names.push("church-breach");for(const n of names)if(!capturedFrames.has(n)){snapshot(n);capturedFrames.add(n);}}
  if(quest.chapter3){const t=NextArc.nativeStage();const names=[];if(t.sermonStage?.helm)names.push("sermon-helm");if(!reduce.matches&&t.sermonStage?.dispersingAt!==null&&t.sermonStage)names.push("sermon-dispersal");if(t.compactStage?.member==="jason")names.push("compact-jason");if(t.compactStage?.curtain?.opening&&(performance.now()-t.compactStage.curtain.start)>400)names.push("curtain-open");for(const n of names)if(!capturedFrames.has(n)){snapshot(n);capturedFrames.add(n);}}
  const st=NextChapter.nativeStage();
  if(st.tanneryBeat?.epoch===epoch){const n='tannery-'+st.tanneryBeat.phase;if(!capturedFrames.has(n)){snapshot(n);capturedFrames.add(n);}}
  if(st.approach?.epoch===epoch&&!battle&&scene==='western_star'&&!capturedFrames.has('pirate-approach')){snapshot('pirate-approach');capturedFrames.add('pirate-approach');}
  if(dialog){
   if(dialog.choosing){const wanted=pick(dialog)||0;await selectDialogueResponse(wanted);}
   await key(4);continue;
  }
  if(journey){await key(4);continue;}
  if(!taskBusy&&!battle?.blink)return;
  await pause();
 }
 throw Error('Chapter dialogue/cutscene did not finish');
}
async function chapterInteract(id,pick){await walkNear(id);await key(4);await chapterDismiss(pick);check(errors.length===0,'chapter interaction '+id);}
// Some routes guard through an opening before chapterFight takes over.
// Capture the actual order before A closes it, including those nine openings.
async function checkInitiative(name=battle.kind){
 const fight=battle;
 if(!fight.reveal||!fight.order?.length)throw Error('Missing initiative for '+name);
 const order=JSON.stringify(fight.order);
 if(!reduce.matches)await delay(1500,true);
 if(battle!==fight||!fight.reveal||JSON.stringify(fight.order)!==order)
  throw Error('Initiative changed before confirmation for '+name);
 snapshot(name+'-initiative');
 await key(4);
}
async function chapterFight(expectedKind){
 check(battle?.kind===expectedKind,'original encounter '+expectedKind);
 if(battle.reveal)await checkInitiative();
 snapshot(expectedKind+"-combat");
 if(expectedKind==='church_hall')snapshot('church-giant-combat');
 for(let n=0;n<150&&battle;n++){
  await until(()=>!battle||!battle.busy,'chapter combat turn');if(!battle)break;
  const actor=activeUnit();if(!actor){await pause();continue;}
  const lowest=units.map(u=>u.id).sort((a,b)=>hp[a]/STATS[a].hp-hp[b]/STATS[b].hp)[0];
  let action=!unarmedWeapon(actor.id)&&uses[actor.id]<SPECIAL[actor.id].uses?'special':'attack';
  if(expectedKind==='fastness_chapel'&&actor.id==='jamal'&&!quest.smokeUsed)action='smoke';
  if(hp[lowest]<STATS[lowest].hp*.5&&potions)action='potion';
  if(hp[lowest]<STATS[lowest].hp*.5&&actor.id==='jason'&&mendUses&&commands().some(r=>r[0]==='mend'))action='mend';
  const priority=expectedKind==='fastness_chapel'?'fastness_cleric':expectedKind==='fastness_summit'?'fastness_archon':null;
  const target=priority?battle.enemies.findIndex(e=>e.hp>0&&(e.id===priority||!battle.enemies.some(p=>p.id===priority&&p.hp>0))):expectedKind==='western_star_boarding'?battle.enemies.findIndex(e=>e.id==='western_star_captain'):expectedKind==='armory_porch'?battle.enemies.findIndex(e=>e.hp>0):null;
  await chooseAction(action,lowest,target);
 }
 await chapterDismiss();
 check(!battle&&hp[units[0].id]>=0,'chapter combat resolved');
}
async function runChapterTwoChecks(){
 check(quest.done&&!quest.chapter2,'opening checkpoint enters Chapter Two');
 await key(4);await chapterDismiss();
 check(scene==='western_star'&&quest.chapter2,'Western Star reached through A');snapshot('western-star');
 await chapterInteract('voyage');snapshot('pezzack');
 await chapterInteract('voyageSellInstruments');await chapterInteract('voyageDisguiseBlade');await chapterInteract('voyageRest');
 check(units.map(u=>u.id).join(',')==='guapo,jamal','Pezzack uses only El Guapo and JMal');
 await chapterInteract('voyagePezzackAmbush');
 check(unarmedWeapon('guapo').name==='Unarmed','El Guapo fights unarmed at Pezzack');
 await chapterFight('western_star_pezzack_ambush');check(quest.voyagePezzackWon,'Pezzack brigands defeated');
 await chapterInteract('voyageLeavePezzack');check(units.length===5,'full company returns aboard');
 await chapterInteract('voyageLookout');await chapterInteract('land');
 const boarding=battle;await chapterFight('western_star_boarding');check(quest.voyageBoardingWon&&boarding.enemies.some(e=>e.id!=='western_star_captain'&&e.hp>0),'captain defeat forces living boarders to surrender');
 await chapterInteract('voyageCorentyn');snapshot('corentyn');
 await chapterInteract('voyagePlantBlade');check(quest.scimitarDisposed&&inventory.equipped.freya!=='scimitar','blade disposed and unequipped');
 await chapterInteract('voyageHandOverPrize');await chapterInteract('voyageReequip');await chapterInteract('voyageLand');snapshot('remesiana');
 await chapterInteract('supplies');check(inventory.equipped.jamal==='masterwork_daggers','original market equipment reward');
 await chapterInteract('cimri');await chapterInteract('guapoDeparture');check(!units.some(u=>u.id==='guapo')&&units.length===4,'El Guapo departs the roster');
 await chapterInteract('road');check(units.length===1&&units[0].id==='jamal','JMal scouts tannery alone');snapshot('tannery');
 await chapterInteract('scout');check(quest.scouted&&units.length===4,'scripted dung vat sap and bolt restore company');
 await chapterInteract('owner');await chapterInteract('payroll');await chapterInteract('ashRoad');snapshot('ash-house');
 await chapterInteract('razelago');check(quest.goldReward===100,'hidden employer rewards 100 gold each');
 await chapterInteract('rest');await chapterInteract('bathStairs');check(units.length===1&&units[0].id==='jamal','JMal enters bath alone');snapshot('bathroom');
 await chapterInteract('bath');check(quest.jamalRescued&&quest.spiritCalmed&&units.length===4,'bath rescue and undead control complete');
 await chapterInteract('bathExit');await chapterInteract('razelago');
 check(quest.chapter2Complete,'Chapter Two completes with original sermon order');
 check(save(true)&&readSave()?.quest.chapter2Complete,'Chapter Two checkpoint validates and persists');
 const saved=JSON.stringify(capture());resume();check(quest.chapter2Complete&&JSON.stringify(capture())===saved,'Chapter Two resume preserves exact state');
 check(['delivery','dump','escape','sap','bolt'].every(p=>capturedFrames.has('tannery-'+p)),'all scripted tannery animation beats rendered');
 check(errors.length===0,'no Chapter Two asynchronous bridge errors');snapshot('chapter-two-complete');
 const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Chapter Two stays within native memory budget');Native.log('CHAPTER TWO METRICS '+JSON.stringify(m));
 Native.log('PASS COMPLETE NATIVE CHAPTER TWO');
}

async function runChapterThreeChecks(){
 check(quest.chapter2Complete&&!quest.chapter3,'Chapter Two checkpoint enters Three');
 await chapterInteract('chapterThree');check(scene==='longacre_square','Longacre square reached');snapshot('longacre-square');
 await chapterInteract('sermon');check(quest.sermonDispersed,'sermon disperses the crowd');
 await chapterInteract('ashReturn');await chapterInteract('razelago');
 check(quest.decreesIssued&&Progression.members.every(id=>progression.levels[id]===2),'source sermon milestone awards level two');
 check(hp.freya===STATS.freya.hp&&SPECIAL.freya.uses===2,'milestone heals and expands resources');
 await chapterInteract('longacreRoad');await chapterInteract('noticeDecree');await chapterInteract('tavernDecree');await chapterInteract('jailRoad');snapshot('longacre-jail');
 await chapterInteract('gateDecree');await chapterInteract('jailDecree');check(quest.rhonaDismissed&&quest.jailPosted,'four decrees posted and Rhona dismissed');
 await chapterInteract('jailReport');await chapterFight('deputies');check(quest.deputiesDefeated,'former deputies subdued alive');
 await chapterInteract('jailReport');await chapterInteract('ashReturn');await chapterInteract('razelago');check(quest.deputiesReported,'deputies ambush reported');
 await chapterInteract('longacreRoad');await chapterInteract('tornDecree');await chapterInteract('manorRoad');snapshot('scarlet-approach');
 await chapterInteract('manorGreeting');await chapterInteract('manorOffice');snapshot('scarlet-office');await chapterInteract('fexAudience');
 check(quest.compactSworn&&quest.chapter3Complete&&quest.reeseJoined,'Hellfire Compact and devil reveal complete; Reese joins');
 check(units.length===5&&units.some(u=>u.id==='reese')&&!units.some(u=>u.id==='guapo'),'Reese joins the correct active company');
 check(progression.levels.reese===1,'Reese retains his original entry level');
 check(save(true)&&readSave()?.quest.chapter3Complete,'completed Chapter Three checkpoint persists');const saved=JSON.stringify(capture());resume();check(JSON.stringify(capture())===saved,'Chapter Three checkpoint round trips');
 snapshot('chapter-three-complete');
 checkStaging(['sermon-helm','compact-jason'],['sermon-dispersal','curtain-open'],'source sermon and compact staging rendered');
 check(errors.length===0,'no Chapter Three bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Chapter Three remains within memory budget');Native.log('CHAPTER THREE METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER THREE');
}

async function runChapterFourChecks(){
 check(quest.chapter3Complete&&!quest.chapter4,'Chapter Three checkpoint enters Four');
 await chapterInteract('lastStandRoad');check(scene==='last_stand','Last Stand reached');snapshot('last-stand');
 await chapterInteract('lastDecree');check(battle?.kind==='bolgart'&&!units.some(u=>u.id==='jamal'),'JMal holds the rear door outside tavern combat');await chapterFight('bolgart');
 check(quest.bolgartSubdued&&quest.rileyCaptured&&units.some(u=>u.id==='jamal'),'Bolgart subdued and Riley caught at rear door');
 await chapterInteract('takePrisoners');await chapterInteract('jailCells');snapshot('jail-cells');await chapterInteract('rileyQuestion');check(quest.rileyQuestioned,'Riley describes hill and mistaken angel');
 await chapterInteract('hospiceRoad');snapshot('hospice');await chapterInteract('doctorTalk');check(quest.doctorAlliance,'doctor alliance secured');await chapterInteract('churchRoad');await chapterInteract('churchForceDoor');snapshot('deserted-church');
 await chapterInteract('churchInspect');await chapterInteract('churchRepair');check(quest.churchDoorsRepaired&&scene==='longacre_jail','repairs return early visits to jail');
 await chapterInteract('hillRoad');snapshot('angel-hill');await chapterInteract('hillSearch');await chapterInteract('hillTree');check(!quest.hillSearched,'hill requires both search areas');await chapterInteract('hillRidge');check(quest.hillSearched,'Riley hill fully searched');
 await chapterInteract('hillReturn');snapshot('bolgart-stocks');await chapterInteract('bolgartStocks');await chapterFight('wereboar');check(quest.bolgartSecured,'wereboar subdued and mounted finish completes');
 await chapterInteract('lastReport');check(quest.chapter4Complete&&scene==='ash_house','Chapter Four report complete');
 check(save(true)&&readSave()?.quest.chapter4Complete,'Chapter Four checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Chapter Four checkpoint round trips');
 snapshot('chapter-four-complete');check(errors.length===0,'no Chapter Four bridge errors');check(['tavern-pan','riley-capture','church-breach','stocks-breakout','mounted-finish'].every(n=>capturedFrames.has(n)),'all Chapter Four timed actions rendered');
 const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Chapter Four stays within memory budget');Native.log('CHAPTER FOUR METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER FOUR');
}

async function runChapterFiveChecks(){
 check(quest.chapter4Complete&&!quest.chapter5,'Chapter Four checkpoint enters Five');
 await chapterInteract('debtsRoad');check(scene==='longacre_north_docks'&&quest.chapter5,'north docks reached in present chronology');snapshot('north-docks');
 await chapterInteract('dockCargo');await chapterInteract('ingoeTalk');check(quest.ingoeAgreement,'Ingoe agrees to original weekly report terms');
 await chapterInteract('docksReport');await chapterInteract('razelago');check(quest.chapter5Complete&&scene==='ash_house','Chapter Five agreement reported');
 check(save(true)&&readSave()?.quest.chapter5Complete,'Chapter Five checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Chapter Five checkpoint round trips');
 snapshot('chapter-five-complete');check(errors.length===0,'no Chapter Five bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Chapter Five stays within memory budget');Native.log('CHAPTER FIVE METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER FIVE');
}

async function runChapterSixChecks(){
 check(quest.chapter5Complete&&!quest.chapter6,'Chapter Five checkpoint enters Six');
 await chapterInteract('movementRoad');check(quest.guapoReturned&&!quest.guapoAway&&units.length===6,'El Guapo returns to the full company');snapshot('open-gate');
 await chapterInteract('gateDisturbance');check(battle?.kind==='ovinnik'&&hp.jamal===0,'source guardian ambush incapacitates JMal');await chapterFight('ovinnik');check(quest.ovinnikSubdued&&hp.jamal>0,'ovinnik taken alive and JMal recovers');
 await chapterInteract('gateReturn');await chapterInteract('feyReport');await chapterInteract('churchStandRoad');await chapterInteract('churchConfront');check(quest.churchStandoff,'wounded company confronts church without battle');
 await chapterInteract('churchRestRoad');await chapterInteract('watchRoad');check(units.length===1&&units[0].id==='jamal','only JMal watches the church');snapshot('church-watch');await chapterInteract('watchPost');check(quest.watchHoursPassed,'hours pass and wounded deputy arrives');
 await chapterInteract('churchWatch');check(scene==='escape_jail'&&units.length===6,'alarm gathers full party at broken jail');snapshot('broken-jail');await chapterInteract('cimriAccount');await chapterInteract('escapeTrail');
 await chapterInteract('trailStreet');check(!quest.escapeTrailLost,'both escape routes must be checked');await chapterInteract('trailWoods');check(quest.escapeTrailLost,'tracks lost after checking street and forest');
 await chapterInteract('freeBolgart');await chapterInteract('ordersRoad');await chapterInteract('executionOrders');await chapterInteract('gramelRoad');await chapterInteract('arrestBo');check(quest.boCaptured&&scene==='execution_square','Bo arrested and square prepared at dusk');snapshot('dusk-square');
 await chapterInteract('prepareExecution');await chapterInteract('executionStart');check(battle?.kind==='execution'&&!units.some(u=>u.id==='freya')&&quest.boExecuted,'Freya waits mounted while stage defenders enter combat');check(combatAC('jason')===STATS.jason.ac+2,'source Shield of Faith protects Jason');
 await chapterFight('execution');check(rollFx?.values[0]===1,'original failed Cause Fear save is shown once');check(quest.executionResolved,'false knight exposed and original outcome resolves');await chapterInteract('movementReport');check(quest.chapter6Complete,'Chapter Six report completes');
 check(save(true)&&readSave()?.quest.chapter6Complete,'Chapter Six checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Chapter Six checkpoint round trips');
 snapshot('chapter-six-complete');check(errors.length===0,'no Chapter Six bridge errors');checkStaging(['guardian-rush','false-knight-arrival'],['deputy-arrival','bo-arrest','freya-execution-charge'],'all Chapter Six timed events rendered');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Chapter Six stays within memory budget');Native.log('CHAPTER SIX METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER SIX');
}

async function runChapterSevenChecks(){
 check(quest.chapter6Complete&&!quest.chapter7,'Chapter Six checkpoint enters Seven');
 await chapterInteract('churchArcRoad');snapshot('missing-dead');await chapterInteract('missingRemains');await chapterInteract('followChurchTracks');await chapterInteract('breachChurch');check(quest.churchLoadout&&inventory.equipped.freya==='naginata'&&inventory.equipped.jamal==='kukri','source church loadout applied');
 await chapterInteract('entryFight');check(battle.enemies.length===4&&battle.enemies.every(e=>e.shaken===2),'four acolytes start shaken by grease');await chapterFight('church_entry');check(quest.entryCleared,'vestibule secured');
 await chapterInteract('hallRoad');await chapterInteract('hallFight');check(!units.some(u=>u.id==='jamal'),'JMal flanks outside during hall combat');snapshot('church-hall-giant');await chapterFight('church_hall');check(quest.hallCleared,'hallway secured with Kuribu volleys');
 await chapterInteract('sanctuaryRoad');check(units.length===1&&units[0].id==='jamal','window flank follows JMal alone');await chapterInteract('kantariaWindow');check(units.length===6,'company rejoins in sanctuary');await chapterInteract('interruptRitual');check(quest.resurrectionBroken,'resurrection interrupted and ghast commanded');
 await chapterInteract('sanctuaryFight');check(battle.paralyzed==='jamal','JMal paralyzed in first sanctuary round');await chapterFight('church_sanctuary');await chapterInteract('allamarFight');check(!units.some(u=>u.id==='draymus'),'Draymus withdraws with controlled ghast');const finalStand=battle;await chapterFight('church_allamar');check(quest.allamarDefeated&&finalStand.enemies.find(e=>e.id==='celestial_wolf').hp===0,'Allamar defeat dismisses her celestial wolf');
 await chapterInteract('destroyGhast');await chapterInteract('altarRoad');await chapterInteract('breakAltar');check(quest.altarBroken,'altar collapses and assassin released');snapshot('church-broken');await chapterInteract('assassinBoon');await chapterInteract('trainingRoad');check(units.length===1&&units[0].id==='jamal','Mantis training follows JMal alone');
 await chapterInteract('mantisLesson');await chapterInteract('mantisDrill');await chapterInteract('mantisFinish');check(quest.mantisTraining&&inventory.equipped.jamal==='mantis_blades'&&units.length===6,'24 hour training awards original blades and restores party');
 await chapterInteract('conversionRoad');snapshot('church-before-renovation');await chapterInteract('dedicateChurch');check(quest.churchRenovationPaid&&!quest.churchConverted,'renovations precede rededication');await chapterInteract('rededicateChurch');check(quest.churchConverted,'Jason rededicates sanctuary');snapshot('church-converted');await chapterInteract('churchArcComplete');
 check(quest.chapter7Complete,'Chapter Seven completes with Jason pastor and Cimri sheriff');check(save(true)&&readSave()?.quest.chapter7Complete,'Chapter Seven checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Chapter Seven checkpoint round trips');
 check(errors.length===0,'no Chapter Seven bridge errors');checkStaging(['ritual-command','assassin-strike','church-dedication'],['church-daggers','church-glass','church-grease','church-fire','church-innerDoors','altar-collapse','mantis-pairedStrike'],'source church ritual breach training and dedication effects rendered');snapshot('chapter-seven-complete');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Chapter Seven stays within memory budget');Native.log('CHAPTER SEVEN METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER SEVEN');
}

async function runChapterEightChecks(){
 check(quest.chapter7Complete&&!quest.chapter8,'Chapter Seven checkpoint enters Eight');
 await chapterInteract('armoryArcRoad');await chapterInteract('smearReport');await chapterInteract('accuserRoad');check(units.length===1&&units[0].id==='jamal','JMal visits accuser alone');snapshot('accuser-home');await chapterInteract('visitAccuser');await chapterInteract('riverRoad');snapshot('river-carry');await chapterInteract('disposeBody');check(quest.bodyDisposed&&!ArmoryArc.nativeStage().release&&!ArmoryArc.npcs().length,'river disposal completes');
 await chapterInteract('heistChurchRoad');await chapterInteract('heistWarning');await chapterInteract('armoryRoad');check(units.map(u=>u.id).join(',')==='freya,jamal,jason,draymus','four-person armory party');snapshot('armory');await chapterInteract('prepareAmbush');await chapterInteract('takeCover');await chapterInteract('hearIntruders');check(units.length===1&&units[0].id==='jamal','JMal hears the fight from outside');snapshot('armory-intruders');
 await chapterInteract('armoryFight');check(units.length===4&&battle.enemies.length===5&&SPECIAL.draymus.name==='Shocking Grasp','party joins ambush with original Shocking Grasp');await chapterFight('armory_heist');check(quest.armoryCleared,'armory heist thwarted');
 await chapterInteract('jailFireRoad');check(units.length===1&&units[0].id==='guapo','El Guapo approaches jail alone');snapshot('burning-jail');await chapterInteract('porchFight');const porch=battle;await chapterFight('armory_porch');check(quest.porchCleared&&porch.enemies.every(e=>e.hp===0),'porch opponent falls and survivor flees');
 await chapterInteract('watchJailDuel');check(units.map(u=>u.id).join(',')==='freya,jamal,jason,guapo','rescuers join Guapo at the jail');await chapterInteract('rescueCimri');check(quest.rhonaFledJail,'Rhona releases Cimri and escapes');await chapterInteract('douseJail');check(quest.cimriRecovered,'bucket line extinguishes jail fire');snapshot('jail-fire-out');
 await chapterInteract('aftermathRoad');await chapterInteract('tendCimri');await chapterInteract('questionPrisoners');await chapterInteract('armoryArcComplete');check(quest.chapter8Complete&&quest.prisonersQuestioned&&quest.cimriTreated,'Chapter Eight closes with Fort Estazano lead');
 check(save(true)&&readSave()?.quest.chapter8Complete,'Chapter Eight checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Chapter Eight checkpoint round trips');snapshot('chapter-eight-complete');check(errors.length===0,'no Chapter Eight bridge errors');checkStaging(['jail-duel'],['river-release'],'river and jail duel staging rendered');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Chapter Eight stays within memory budget');Native.log('CHAPTER EIGHT METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER EIGHT');
}

async function runChapterNineChecks(){
 check(quest.chapter8Complete&&!quest.chapter9,'Chapter Eight checkpoint enters Nine');await chapterInteract('fortArcRoad');check(units.map(u=>u.id).join(',')==='jamal,guapo','JMal scouts with Guapo as backup');snapshot('fort-recon');
 await chapterInteract('scoutFort');check(quest.fortWallReached,'Levitate reaches watchtower');await chapterInteract('inspectParapet');check(hp.jamal===Math.max(1,Math.floor(STATS.jamal.hp*.25)),'surprise arrow inflicts source scout injury');await chapterInteract('reachLookout');check(quest.fortScouted,'manticore revealed at lookout');snapshot('fort-manticore-reveal');
 await chapterInteract('retreatFort');check(units.length===4&&hp.jamal===STATS.jamal.hp,'retreat heals four-person return group');await chapterInteract('planFort');await chapterInteract('returnFort');check(units.length===1&&units[0].id==='jamal','JMal advances alone');await chapterInteract('drinkInvisibility');snapshot('fort-invisible');await chapterInteract('ambushArcher');await chapterInteract('rallyAtTower');check(units.length===4&&hp.jamal===Math.floor(STATS.jamal.hp*.5),'party rallies with injured JMal');
 await chapterInteract('manticoreFight');check(battle.enemies[0].max===96,'original manticore encounter tuning');await chapterFight('fort_manticore');check(quest.manticoreDrivenOff&&!quest.manticoreDefeated,'combat drives manticore airborne before finishing throw');await chapterInteract('finishManticore');check(quest.manticoreDefeated&&scene==='fort_search','Jason hammer throw finishes manticore');
 await chapterInteract('searchKeep');check(!quest.fortSearched,'keep inspection does not skip road trail');await chapterInteract('findForestTrail');await chapterInteract('forestRoad');snapshot('whisperwood-trail');await chapterInteract('canopyLookout');await chapterInteract('markCourt');await chapterInteract('patrolRoad');
 await chapterInteract('questionPatrol');check(quest.fortPatrolNamed&&!quest.patrolQuestioned,'patrol identifies Court before undead step');await chapterInteract('raisePatrol');await chapterInteract('fortArcComplete');check(quest.chapter9Complete,'Chapter Nine completes with Court of Spears lead');
 check(save(true)&&readSave()?.quest.chapter9Complete,'Chapter Nine checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Chapter Nine checkpoint round trips');snapshot('chapter-nine-complete');check(errors.length===0,'no Chapter Nine bridge errors');checkStaging(['manticore-hammer'],['scout-levitate','scout-retreat'],'recon movement and finishing hammer rendered');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Chapter Nine stays within memory budget');Native.log('CHAPTER NINE METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER NINE');
}

async function runChapterTenChecks(){
 check(quest.chapter9Complete&&!quest.chapter10,'Chapter Nine checkpoint enters Ten');await chapterInteract('courtArcRoad');check(units.map(u=>u.id).join(',')==='freya,jamal,jason,draymus,guapo,reese','all six return for Court assault');await chapterInteract('courtBriefing');await chapterInteract('courtClimb');snapshot('court-lower');
 await chapterInteract('courtSurveyCrossing');await chapterInteract('courtLowerFight');check(battle.enemies.length===3,'three original lower defenders');await chapterFight('court_lower');await chapterInteract('courtRhonaFight');check(battle.enemies[0].id==='court_rhona'&&battle.enemies[0].max===46,'Rhona leads original bridge encounter');await chapterFight('court_rhona');check(quest.rhonaDefeated&&!quest.courtBridgeChecked,'Rhona fall leaves bridge check pending');snapshot('rhona-fallen');await chapterInteract('checkUpperBridge');await chapterInteract('courtUpperRoad');await chapterInteract('courtLenciaFight');check(battle.enemies[0].max===70,'original Lencia encounter');await chapterFight('court_lencia');check(quest.lenciaDefeated&&!quest.lenciaEscaped,'defeat leaves Lencia alive at east rail');snapshot('lencia-east-rail');await chapterInteract('courtEscape');check(quest.lenciaEscaped,'source feather-fall escape completes');await chapterInteract('secureCourt');check(units.every(u=>hp[u.id]>0),'all six survive Court assault');await chapterInteract('courtReportRoad');await chapterInteract('courtDebrief');await chapterInteract('courtArcComplete');check(quest.chapter10Complete,'Fex report and four-week furlough complete');
 check(save(true)&&readSave()?.quest.chapter10Complete,'Chapter Ten checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Chapter Ten checkpoint round trips');snapshot('chapter-ten-complete');checkStaging([],['lencia-feather-fall'],'Lencia descent rendered');check(errors.length===0,'no Chapter Ten bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Chapter Ten stays within memory budget');Native.log('CHAPTER TEN METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER TEN');
}

async function runChapterElevenChecks(){
 check(quest.chapter10Complete&&!quest.chapter11,'Chapter Ten checkpoint enters Eleven');await chapterInteract('kantariaRoad');check(quest.kantariaRoadBandits&&quest.kantariaRoadEgorian,'both original road interludes preserved');check(units.length===6,'Kantaria uses six-person company');snapshot('uskwood-inn');await chapterInteract('uskwoodBriefing');await chapterInteract('kantariaIntelRoad');await chapterInteract('kantariaTowers');await chapterInteract('kantariaManorIntel');await chapterInteract('kantariaAssessment');check(quest.kantariaTowersScouted&&quest.kantariaManorScouted,'both intelligence stops precede patrol');await chapterInteract('kantariaPatrol');await chapterFight('kantaria_patrol');await chapterInteract('hardshipRoad');await chapterInteract('hardshipObserve');await chapterInteract('hardshipYardFight');await chapterFight('kantaria_yard');await chapterInteract('hardshipEnter');await chapterInteract('hardshipHallFight');check(battle.enemies[0].id==='jalila'&&battle.enemies[0].max===55,'original Jalila hall encounter');await chapterFight('kantaria_hall');await chapterInteract('zaraContact');check(!quest.zaraFreed,'Zara still behind bars before recovering equipment');await chapterInteract('zaraEquipment');snapshot('zara-behind-bars');await chapterInteract('zaraRelease');check(quest.zaraGearRecovered&&quest.zaraFreed,'Zara and all equipment extracted');snapshot('zara-escort');await chapterInteract('uskwoodReturn');await chapterInteract('zaraShelter');await chapterInteract('kantariaOpeningComplete');check(quest.chapter11Complete&&quest.zaraHidden,'Zara hidden at Uskwood and Chapter Eleven complete');
 check(save(true)&&readSave()?.quest.chapter11Complete,'Chapter Eleven checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Chapter Eleven checkpoint round trips');snapshot('chapter-eleven-complete');checkStaging([],['zara-cell-opening'],'source cell door animation rendered');check(errors.length===0,'no Chapter Eleven bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Chapter Eleven stays within memory budget');Native.log('CHAPTER ELEVEN METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER ELEVEN');
}

async function runChapterTwelveChecks(){
 const leftBow='reese-left-actions',loadsBefore=Native.metrics().atlasLoads?.[leftBow]||0;
 check(quest.chapter11Complete&&!quest.chapter12,'Chapter Eleven checkpoint enters Twelve');await chapterInteract('disruptionRoad');await chapterInteract('disruptionBrief');await chapterInteract('dockRoad');snapshot('kantaria-docks');await chapterInteract('dockObserve');await chapterInteract('dockFight');check(battle.enemies[0].id==='jonas'&&battle.enemies[0].max===42,'original Jonas dock encounter');await chapterFight('disruption_docks');await chapterInteract('dockOfficeBurned');check(!quest.docksBurned&&DisruptionArc.points().length===2,'each dock fire remains independently required');await chapterInteract('dockStoresBurned');await chapterInteract('dockPierBurned');check(quest.docksBurned,'all three dock facilities burn');snapshot('docks-burning');await chapterInteract('dockEscape');check(quest.jonasEscaped&&quest.southTowerDamaged,'source Jonas escape and simultaneous south tower damage');await chapterInteract('northFight');await chapterFight('disruption_north');await chapterInteract('westRoad');await chapterInteract('angelFight');check(battle.enemies[0].id==='angel_bro'&&battle.enemies[0].max===65,'original west tower angel');await chapterFight('disruption_angel');await chapterInteract('westBurn');snapshot('west-tower-burning');await chapterInteract('disruptionReturn');await chapterInteract('disruptionDebrief');await chapterInteract('disruptionEnd');check(quest.chapter12Complete,'dock and tower report completes');
 check(save(true)&&readSave()?.quest.chapter12Complete,'Chapter Twelve checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Chapter Twelve checkpoint round trips');snapshot('chapter-twelve-complete');check(errors.length===0,'no Chapter Twelve bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Chapter Twelve stays within memory budget');
 // Docks, north tower, west tower. Never reopen the bow atlas per frame.
 const bowLoads=Native.metrics().atlasLoads;
 if(bowLoads){
  const reads=(bowLoads[leftBow]||0)-loadsBefore;
  check(reads<=3,'Reese reads the left-facing row at most once per Chapter Twelve battle');
 }
 Native.log('CHAPTER TWELVE METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER TWELVE');
}

async function runChapterThirteenChecks(){
 check(quest.chapter12Complete&&!quest.chapter13,'Chapter Twelve checkpoint enters Thirteen');await chapterInteract('covertRoad');await chapterInteract('covertBrief');await chapterInteract('marketRoad');snapshot('quiet-knives-market');await chapterInteract('marketSurvey');await chapterInteract('marketStir',()=>1);check(quest.marketRiot&&CovertArc.npcs().length===0,'Jason speech disperses source market crowd');await chapterInteract('patrolRoad');await chapterInteract('covertPatrolFight');await chapterFight('covert_patrol');await chapterInteract('framePatrol');await chapterInteract('guildRoad');await chapterInteract('guildEntry');await chapterInteract('alterGuildRecords');snapshot('guild-records');await chapterInteract('manorRoad');await chapterInteract('manorSurvey');await chapterInteract('takeManorArtifacts');await chapterInteract('innReturn');await chapterInteract('uskwoodEscapeFight');check(quest.uskwoodBurned&&!battle&&!quest.escapeOpened,'first inn interaction starts fire before combat');snapshot('uskwood-burning');check(save(true),'burning inn checkpoint saves');resume();check(quest.uskwoodBurned&&scene==='uskwood_last_night','burned inn resumes without replaying fireballs');await chapterInteract('uskwoodEscapeFight');await chapterFight('covert_escape');await chapterInteract('cavesRoad');await chapterInteract('caveRest');check(units.every(u=>hp[u.id]===STATS[u.id].hp&&uses[u.id]===0)&&potions===2&&mendUses===2,'cave rest restores original health and supplies');snapshot('cave-refuge');await chapterInteract('corrineArrival');await chapterInteract('covertEnd');check(quest.chapter13Complete&&quest.corrineAssigned,'Corrine liaison and cave refuge chapter complete');
 check(save(true)&&readSave()?.quest.chapter13Complete,'Chapter Thirteen checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Chapter Thirteen checkpoint round trips');snapshot('chapter-thirteen-complete');checkStaging([],['market-crowd-dispersal'],'source market crowd movement rendered');check(errors.length===0,'no Chapter Thirteen bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Chapter Thirteen stays within memory budget');Native.log('CHAPTER THIRTEEN METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER THIRTEEN');
}

async function runChapterFourteenChecks(){
 check(quest.chapter13Complete&&!quest.chapter14,'Chapter Thirteen checkpoint enters Fourteen');await chapterInteract('supplyRoad');await chapterInteract('supplyBrief');await chapterInteract('mineRoad');snapshot('kantaria-mines');await chapterInteract('mineSurvey');await chapterInteract('mineFight');await chapterFight('supply_mines');await chapterInteract('secureMines');await chapterInteract('cultRoad');await chapterInteract('locateCult');await chapterInteract('cultFight');check(battle.enemies.filter(e=>e.id==='lamashtu_sentry').length===2&&battle.enemies[2].id==='lamashtu_adept','original two sentries and adept');await chapterFight('supply_cult');await chapterInteract('destroyCult');Port.tick(.2);check(performance.now()-SupplyArc.nativeStage().altarBrokenAt<1100,'altar collapse still active');snapshot('cult-altar-collapse');capturedFrames.add('cult-altar-collapse');snapshot('cult-altar-broken');await chapterInteract('tradeRoad');await chapterInteract('observeTrade');await chapterInteract('strikeMerchant',d=>d.choices.length===2?1:0);check(quest.merchantStruck&&!quest.captainStruck,'merchant action leaves shipping contact pending');await chapterInteract('strikeCaptain');await chapterInteract('perimeterRoad');await chapterInteract('observeFort');await chapterInteract('isolateFort');await chapterInteract('perimeterFight');check(battle.enemies.length===4,'four original isolated fort defenders');await chapterFight('supply_fort');await chapterInteract('supplyReportRoad');await chapterInteract('supplyReport');await chapterInteract('supplyEnd');check(quest.chapter14Complete,'supply network chapter completes with Fastness lead');
 check(save(true)&&readSave()?.quest.chapter14Complete,'Chapter Fourteen checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Chapter Fourteen checkpoint round trips');snapshot('chapter-fourteen-complete');check(capturedFrames.has('cult-altar-collapse'),'source altar collapse rendered');check(errors.length===0,'no Chapter Fourteen bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Chapter Fourteen stays within memory budget');Native.log('CHAPTER FOURTEEN METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER FOURTEEN');
}

async function runChapterFifteenChecks(){
 check(quest.chapter14Complete&&!quest.chapter15,'Chapter Fourteen checkpoint enters Fifteen');await chapterInteract('fastnessRoad');await chapterInteract('fastnessMuster');snapshot('fastness-undead-muster');await chapterInteract('fastnessCharge');check(battle.enemies.length===4&&battle.enemies.slice(0,3).every(e=>e.hp===e.max-6),'undead charge inflicts original gate injuries');await chapterFight('fastness_gate');await chapterInteract('fastnessThreshold');await chapterInteract('fastnessHallRoad');await chapterInteract('fastnessHallFight');await chapterFight('fastness_hall');await chapterInteract('fastnessChapelRoad');await chapterInteract('fastnessChapelFight');await chapterFight('fastness_chapel');await chapterInteract('fastnessStairs');await chapterInteract('fastnessStudyRoad');await chapterInteract('fastnessMageFight');await chapterFight('fastness_study');await chapterInteract('fastnessLandingRoad');await chapterInteract('fastnessWarpriestFight');await chapterFight('fastness_landing');await chapterInteract('fastnessGalleryRoad');await chapterInteract('fastnessLenciaFight');await chapterFight('fastness_gallery');check(quest.fastnessLenciaSlain,'Lencia is slain after her earlier escape');snapshot('fastness-lencia-slain');await chapterInteract('fastnessAscentEnd');await chapterInteract('fastnessSummitRoad');await chapterInteract('fastnessOppianFight');check(battle.enemies[0].resolve&&battle.enemies[0].hp===58&&battle.enemies[0].max===66,'Oppian fights with original injured resolve');check(EnemyTactics.defense(battle.enemies[0],battle.enemies,STATS)===STATS.oppian.ac+2,'living Archon shields Oppian');await chapterFight('fastness_summit');check(quest.fastnessSummitWon&&!quest.fastnessOppianRescued,'summit fight leaves separate rescue pending');await chapterInteract('fastnessOppianRescue');check(quest.fastnessOppianRescued&&scene==='fastness_tower_base','source fall and catch preserve Oppian alive');snapshot('fastness-oppian-rescued');await chapterInteract('fastnessOppianCapture');await chapterInteract('fastnessCampaignReport');check(quest.chapter15Complete&&quest.fastnessOppianCaptured,'Oppian captive and Kantaria secured');
 check(save(true)&&readSave()?.quest.chapter15Complete,'Chapter Fifteen checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Chapter Fifteen checkpoint round trips');snapshot('chapter-fifteen-complete');checkStaging(['fastness-journey-art'],['fastness-undead-charge','oppian-fall'],'undead charge fall and original transition art rendered');check(errors.length===0,'no Chapter Fifteen bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Chapter Fifteen stays within memory budget');Native.log('CHAPTER FIFTEEN METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER FIFTEEN');
}

async function runGiftCommandChecks(){
 const stable=JSON.stringify(capture());check(save(true),'pre-mechanic checkpoint saved');for(const id of CORE){hp[id]=STATS[id].hp;uses[id]=0;}quest.mosswaterSpent=4;quest.dragonHelmSpent=2;run(()=>startBattle(0,false,FastnessArc.encounter('fastness_gate')));await until(()=>!!battle?.reveal,'gift initiative');await key(4);let phased=false,maximized=false;
 for(let n=0;n<40&&(!phased||!maximized);n++){await until(()=>!battle?.busy,'gift action ready');const actor=activeUnit();if(!actor){await pause();continue;}if(actor.id==='jamal'&&!phased){snapshot('mosswater-command');await chooseAction('phase');check(quest.mosswaterSpent===5,'Phase spends last tunic charge');phased=true;snapshot('mosswater-phase');}else if(actor.id==='jason'&&!maximized){snapshot('dragon-helm-command');await chooseAction('maximize',null,battle.enemies.findIndex(e=>e.hp>0));check(quest.dragonHelmSpent===3&&uses.jason===1,'Maximize spends helm and spell uses');maximized=true;}else await chooseAction('guard');}
 check(phased&&maximized&&Inventory.giftCharges(quest,'jamal')===0&&Inventory.giftCharges(quest,'jason')===0,'both gift actions exhaust bounded charges');resume();check(JSON.stringify(capture())===stable,'isolated gift checks preserve campaign checkpoint');
}
async function runChapterSixteenChecks(){
 check(quest.chapter15Complete&&!quest.kantariaDepartureReady,'Fastness checkpoint enters council aftermath');await chapterInteract('kantariaAftermathRoad');snapshot('kantaria-council');await chapterInteract('kantariaMayor');await chapterInteract('uskwoodDeed');const spent=uses.draymus;await chapterInteract('kantariaGifts');check(inventory.equipped.reese==='silent_sentry'&&STATS.reese.frostDice===1,'Reese equips original frost bow');check(SPECIAL.draymus.uses===Progression.skill(originalSpecial.draymus,progression.levels.draymus,'draymus').uses+4&&uses.draymus===spent,'Wizardry ring adds allowance without refreshing spent uses');check(Inventory.giftCharges(quest,'jamal')===5&&Inventory.giftCharges(quest,'jason')===3,'original tunic and helm charge allowances');await chapterInteract('capitalOrders');check(quest.kantariaDepartureReady,'deed rewards and five-day transport orders complete');check(save(true)&&readSave()?.quest.kantariaDepartureReady,'council checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'council checkpoint round trips');await runGiftCommandChecks();snapshot('chapter-sixteen-complete');check(errors.length===0,'no council or gift bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'council stays within memory budget');Native.log('CHAPTER SIXTEEN METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER SIXTEEN');
}

async function runChapterSeventeenChecks(){
 check(quest.kantariaDepartureReady&&!quest.southRoadComplete,'council checkpoint enters South Road');const stock=potions;await chapterInteract('southRoadDeparture');check(units.map(u=>u.id).join(',')==='freya,jason,draymus,reese','original four-person escort fights on road');check(CORE.every(id=>hp[id]===STATS[id].hp&&uses[id]===0)&&potions===stock,'departure recovers health and spells without adding potions');snapshot('south-road-roadblock');await chapterInteract('southRoadScout',()=>0);check(quest.roadSentryMarked,'Silent Sentry marks roadblock');await chapterInteract('southRoadInfantry');check(battle.enemies.length===4&&battle.enemies.every(e=>e.hp===e.max-12)&&battle.enemies[0].shaken===1&&battle.enemies[1].shaken===1,'opening blast and Sentry mark use original infantry injuries');await chapterFight('south_road_infantry');await chapterInteract('southRoadCavalry');check(battle.enemies.length===4&&battle.enemies.every(e=>e.id==='south_road_knight'&&e.hp===16),'four Sword Knights survive wall of fire with original injuries');check(SouthRoad.damageDice('freya',battle.kind,[1,10,6]).join(',')==='1,8,8','source mounted lance damage applies');await chapterFight('south_road_knights');await chapterInteract('southRoadClerics');check(quest.roadClericsCleared,'Reese fixed rolls defeat both clerics');await chapterInteract('southRoadHeal');await chapterInteract('southRoadCamp');check(units.length===6,'full party rejoins at night camp');const remaining=potions;await chapterInteract('southRoadRest');check(potions===remaining&&CORE.every(id=>uses[id]===0)&&quest.mosswaterSpent===0&&quest.dragonHelmSpent===0,'short rest refreshes spells and gear while preserving potions');await chapterInteract('southRoadDawn');check(quest.southRoadComplete,'South Road completes at Egorian approach');
 check(save(true)&&readSave()?.quest.southRoadComplete,'South Road checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'South Road checkpoint round trips');snapshot('chapter-seventeen-complete');checkStaging(['south-road-lance-charge'],['south-road-infantry-opening','south-road-cavalry-opening'],'source fire openings and lance frames rendered');check(errors.length===0,'no South Road bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'South Road stays within memory budget');Native.log('CHAPTER SEVENTEEN METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER SEVENTEEN');
}

async function runChapterEighteenChecks(){
 check(quest.southRoadComplete&&!quest.egorianArrivalComplete,'South Road checkpoint enters Egorian');await chapterInteract('egorianApproach');check(EgorianArrival.npcs().length===8,'eight original mounted escort riders');snapshot('egorian-west-bridge');await chapterInteract('egorianSalute');await chapterInteract('egorianCross');await chapterInteract('egorianHandover');check(quest.oppianDelivered&&!EgorianArrival.npcs().some(u=>u.id==='oppian'),'Oppian transfers into Dottari custody');await chapterInteract('egorianEnterTemple');await chapterInteract('egorianSupply');check(potions===2,'Midnight Temple refills original potion stock');snapshot('egorian-midnight-temple');await chapterInteract('egorianLeaveTemple');await chapterInteract('egorianThorntown');await chapterInteract('egorianWelcome');snapshot('falco-manor-tria');await chapterInteract('egorianRooms');check(quest.egorianArrivalComplete,'Falco rooms and night-watch decision complete');
 check(save(true)&&readSave()?.quest.egorianArrivalComplete,'Egorian arrival checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Egorian arrival checkpoint round trips');snapshot('chapter-eighteen-complete');checkStaging([],['oppian-custody-handover'],'source prisoner walk rendered');check(errors.length===0,'no Egorian arrival bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Egorian arrival stays within memory budget');Native.log('CHAPTER EIGHTEEN METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER EIGHTEEN');
}

async function runChapterNineteenChecks(){
 check(quest.egorianArrivalComplete&&!quest.egorianNightReturned,'arrival checkpoint enters night outing');await chapterInteract('nightLeave');check(units.map(u=>u.id).join(',')==='jamal,guapo','only JMal and El Guapo slip out');snapshot('egorian-lantern-lane');check(save(true),'night pair checkpoint saves');resume();check(units.map(u=>u.id).join(',')==='jamal,guapo','night pair resumes correctly');await chapterInteract('nightSvetlana');check(quest.egorianSvetlanaMet,'Svetlana supplies original guard lead');await chapterInteract('nightFollowLead');await chapterInteract('nightInspect');await chapterInteract('nightContract');check(quest.egorianContractAccepted,'Jaquen contract accepted');snapshot('jaquen-contract-lane');await chapterInteract('nightReturn');check(quest.egorianNightReturned&&scene==='egorian_manor'&&units.length===6,'pair returns before dawn and restores full company');check(save(true)&&readSave()?.quest.egorianNightReturned,'night outing checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'night outing checkpoint round trips');snapshot('chapter-nineteen-complete');checkStaging([],['svetlana-lead-walk'],'original Svetlana lead movement rendered');check(errors.length===0,'no Egorian night bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'night outing stays within memory budget');Native.log('CHAPTER NINETEEN METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER NINETEEN');
}

async function runChapterTwentyChecks(){
 check(quest.egorianNightReturned&&!quest.egorianPlateReturned,'night checkpoint enters court summons');await chapterInteract('trialSummons');check(units.map(u=>u.id).join(',')==='freya,jason','Freya and Jason testify without the rest of the company');snapshot('egorian-trial-court');await chapterInteract('trialMeetZara');await chapterInteract('trialFreya');await chapterInteract('trialJason');await chapterInteract('trialVerdict');check(quest.egorianVerdict,'six-hour testimony ends in original verdict');await chapterInteract('trialRide');check(units.length===1&&units[0].id==='freya','Freya visits forge alone');await chapterInteract('trialSmith');snapshot('zara-geitta-display');const baseAC=STATS.freya.ac;await chapterInteract('trialPlate');check(quest.zaraGeitta&&STATS.freya.ac===baseAC+2&&STATS.freya.physicalDR===3,'Zara Geitta grants source armor and physical reduction');check(EgorianTrial.movement()?.image.nativeWalkingAtlas==='chapter-20-plate-walking','source armored movement selects baked frames');snapshot('freya-zara-geitta');await chapterInteract('trialReturn');check(quest.egorianPlateReturned&&units.length===6,'Freya returns in plate and restores full company');check(save(true)&&readSave()?.quest.egorianPlateReturned,'trial and plate checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw&&Inventory.hasFreyaPlate(quest),'plate checkpoint round trips with equipment');snapshot('chapter-twenty-complete');check(errors.length===0,'no trial or armor bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'trial stays within memory budget');Native.log('CHAPTER TWENTY METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER TWENTY');
}

async function runChapterTwentyOneChecks(){
 check(quest.egorianPlateReturned&&!quest.egorianDraymusReturned,'plate checkpoint enters Draymus outing');await chapterInteract('mortLeave');check(units.length===1&&units[0].id==='draymus','Draymus seeks the lower lane alone');snapshot('egorian-lower-lane');await chapterInteract('mortAmbush');check(quest.egorianAmbushResolved,'Phantasmal Killer resolves original ambush');snapshot('mort-assailant-fallen');await chapterInteract('mortPuppet');check(quest.egorianJoeRaised,'Flesh Puppet raises Joe Kek');await chapterInteract('mortChair');snapshot('antique-wheelchair');await chapterInteract('mortDisguise');check(quest.egorianDisguiseReady&&EgorianMort.movement()?.image.nativeWalkingAtlas==='chapter-21-chair-walking','source disguise selects chair walking');snapshot('draymus-chair-disguise');check(save(true),'disguise checkpoint saves');resume();check(EgorianMort.movement()?.image.nativeWalkingCell===128,'disguise and full chair width resume');await chapterInteract('mortDawn');check(quest.egorianDraymusReturned&&units.length===6,'disguised Draymus returns to full company');check(save(true)&&readSave()?.quest.egorianDraymusReturned,'Draymus outing checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Draymus outing checkpoint round trips');snapshot('chapter-twenty-one-complete');check(['phantasmal-killer','flesh-puppet'].every(n=>capturedFrames.has(n)),'both original four-frame world spells render');check(errors.length===0,'no Draymus outing bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Draymus outing stays within memory budget');Native.log('CHAPTER TWENTY ONE METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER TWENTY ONE');
}

async function runChapterTwentyTwoChecks(){
 check(quest.egorianDraymusReturned&&!quest.egorianExcruciated,'disguise checkpoint enters public ceremony');await chapterInteract('excruciationLeave');check(townsfolk().length===30,'source spectators populate ceremony');snapshot('egorian-ceremony-crowd');await chapterInteract('excruciationCharges');check(units.length===1&&units[0].id==='freya','Freya becomes solo controlled character');await chapterInteract('excruciationFollow');await chapterInteract('excruciationNoble');check(quest.egorianAssassination&&hp.jamal===0,'three source electric strikes leave JMal unconscious');snapshot('jamal-unconscious');await chapterInteract('excruciationFight');check(battle.enemies.length===2&&battle.enemies.every(e=>e.max===15),'original two-bodyguard duel');await chapterFight('egorian_bodyguards');check(quest.egorianDuelWon,'Freya wins solo duel');await chapterInteract('excruciationHold');check(quest.egorianLastGuardDown,'Hold Person and Guapo finish final guard');const tunic=quest.mosswaterSpent||0;await chapterInteract('excruciationHeal');check(quest.egorianJmalEscaped&&hp.jamal>0&&quest.mosswaterSpent===Math.min(5,tunic+1),'Jason stabilizes JMal and one tunic charge enables escape');await chapterInteract('excruciationInquiry');await chapterInteract('excruciationResume');check(quest.egorianExcruciated,'ceremony resumes and concludes');check(!EgorianMort.movement(),'Draymus disguise ends under source predicate');check(save(true)&&readSave()?.quest.egorianExcruciated,'ceremony checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'ceremony checkpoint round trips');snapshot('chapter-twenty-two-complete');checkStaging(['ceremony-shocking-grasp','ceremony-hold-person'],['ceremony-crowd-parting','jamal-ethereal-escape'],'crowd spells and phase escape render');check(errors.length===0,'no ceremony or solo-duel bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'ceremony stays within memory budget');Native.log('CHAPTER TWENTY TWO METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER TWENTY TWO');
}

async function runChapterTwentyThreeChecks(){
 check(quest.egorianExcruciated&&!quest.senaraTalismanMissing,'ceremony checkpoint enters inquiry and Senara');await chapterInteract('senaraInquiry');check(units.length===1&&units[0].id==='freya','Freya attends inquiry alone');await chapterInteract('senaraRuling');check(quest.egorianChargesDropped,'original ruling closes case');await chapterInteract('senaraBriefing');check(quest.senaraOrders,'Fex ritual list and Whisperwood orders received');await chapterInteract('senaraRoad');check(units.map(u=>u.id).join(',')==='freya,jason,draymus,guapo,reese','five visitors travel while JMal stays hidden');snapshot('senara-waterfront');check(save(true),'Senara visitor checkpoint saves');resume();check(units.length===5&&!units.some(u=>u.id==='jamal'),'visitor roster survives resume');await chapterInteract('senaraPatrols');await chapterInteract('senaraVilla');await chapterInteract('senaraCoffer');check(quest.senaraTalismanMissing,'open coffer reveals original burglary and missing talisman');check(save(true)&&readSave()?.quest.senaraTalismanMissing,'Senara arrival checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Senara arrival checkpoint round trips');snapshot('chapter-twenty-three-complete');check(errors.length===0,'no Senara arrival bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Senara arrival stays within memory budget');Native.log('CHAPTER TWENTY THREE METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER TWENTY THREE');
}

async function runChapterTwentyFourChecks(){
 check(quest.senaraTalismanMissing&&!quest.senaraOrphanageComplete,'villa checkpoint enters reception cover');await chapterInteract('senaraHost');check(units.length===1&&units[0].id==='guapo','El Guapo hosts reception alone');snapshot('senara-reception');await chapterInteract('senaraToast',()=>1);await chapterInteract('senaraSlipOut');check(units.map(u=>u.id).join(',')==='draymus,jason','Draymus and Jason infiltrate as pair');check(visiblePoints().some(p=>p.id==='orphanFront')&&visiblePoints().some(p=>p.id==='orphanSide'),'both original entrances remain available');snapshot('senara-orphan-yard');await chapterInteract('orphanSide');check(quest.senaraOrphanEntered&&scene==='senara_orphanage','side entry follows original quiet approach');await chapterInteract('orphanSearch');check(SenaraCover.npcs().filter(u=>u.id.startsWith('senara_witness_')).length===3,'three original witnesses appear after records');snapshot('senara-orphan-witnesses');await chapterInteract('orphanWitnesses');await chapterInteract('orphanWithdraw');check(quest.senaraOrphanageComplete&&scene==='senara_fex_villa'&&units.length===5,'pair returns sewer lead to five-person company');check(save(true)&&readSave()?.quest.senaraOrphanageComplete,'reception and orphanage checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'orphanage checkpoint round trips');snapshot('chapter-twenty-four-complete');check(errors.length===0,'no reception or orphanage bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'orphanage section stays within memory budget');Native.log('CHAPTER TWENTY FOUR METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER TWENTY FOUR');
}

async function runChapterTwentyFiveChecks(){
 check(quest.senaraOrphanageComplete&&!quest.senaraTalismanRecovered,'orphanage checkpoint enters sewers');await chapterInteract('senaraSewers');check(units.length===1&&units[0].id==='draymus'&&SenaraDaggers.npcs()[0].id==='jamal','solo Draymus finds visible JMal');snapshot('senara-sewer-rendezvous');await chapterInteract('sewerRendezvous');check(units.map(u=>u.id).join(',')==='draymus,jamal','JMal joins Draymus in sewer');await chapterInteract('sewerGuild');await chapterInteract('daggersScout');await chapterInteract('daggersStrike');check(battle.scripted&&commands().length===1&&commands()[0][1]==='Glitterdust','original scripted surprise command only');snapshot('daggers-surprise-command');const spent=uses.draymus;await chooseAction('special');check(battle.daggerSpell==='tentacles'&&commands()[0][1]==='Black Tentacles'&&battle.enemies.every(e=>e.hp===1),'fixed initiative leads to binding without casualties');snapshot('daggers-blinded-command');await chooseAction('special');await chapterDismiss();check(quest.senaraGuildSurrendered&&units.map(u=>u.id).join(',')==='freya,draymus,jamal','guild surrenders and Freya joins the terms');check(uses.draymus===spent,'source story spells preserve normal spell allowance');await chapterInteract('daggersTerms');check(quest.senaraTalismanRecovered&&scene==='senara_fex_villa'&&units.length===6,'talisman and full company return to residence');check(save(true)&&readSave()?.quest.senaraTalismanRecovered,'Black Daggers checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Black Daggers checkpoint round trips');snapshot('chapter-twenty-five-complete');check(['black-daggers-glitterdust','black-daggers-tentacles'].every(n=>capturedFrames.has(n)),'both original scripted spell effects rendered');check(errors.length===0,'no Black Daggers bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Black Daggers stay within memory budget');Native.log('CHAPTER TWENTY FIVE METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER TWENTY FIVE');
}

async function runChapterTwentySixChecks(){
 check(quest.senaraTalismanRecovered&&!quest.senaraWhisperwoodReady,'talisman checkpoint enters Hellknight citadel');await chapterInteract('senaraCitadel');check(units.length===6,'full company visits citadel');snapshot('senara-hellknight-citadel');await chapterInteract('citadelRespect');await chapterInteract('citadelStudy',()=>1);check(quest.senaraDraymusTrained,'Draymus completes rehearsal-first source training');await chapterInteract('citadelTrail');check(quest.senaraForestIntel,'old patrol reports identify southwest unicorn country');await chapterInteract('citadelDepart');snapshot('whisperwood-carriage-road');await chapterInteract('whisperwoodBob');check(quest.senaraWhisperwoodReady,'Bob stays with carriage while company prepares forest camp');check(save(true)&&readSave()?.quest.senaraWhisperwoodReady,'citadel and carriage checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'citadel checkpoint round trips');snapshot('chapter-twenty-six-complete');check(errors.length===0,'no citadel or carriage bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'citadel stays within memory budget');Native.log('CHAPTER TWENTY SIX METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER TWENTY SIX');
}

async function runChapterTwentySevenChecks(){
 check(quest.senaraWhisperwoodReady&&!quest.whisperwoodNightComplete,'carriage checkpoint enters forest camp');await chapterInteract('whisperwoodMakeCamp');snapshot('whisperwood-night-camp');const stock=potions;await chapterInteract('whisperwoodWatch');check(quest.whisperwoodWatchSet&&potions===stock,'half rest sets watch without changing potion stock');snapshot('whisperwood-web-intruders');await chapterInteract('whisperwoodWebs');await chapterFight('whisperwood_webs');check(quest.whisperwoodWebsCleared,'spiders and ettercap cleared');snapshot('whisperwood-giant-approach');await chapterInteract('whisperwoodGiant');await chapterFight('whisperwood_giant');check(quest.whisperwoodGiantCleared,'forest giant cleared');await chapterInteract('whisperwoodBear');check(quest.whisperwoodBobMauled&&readSave()?.quest.whisperwoodGiantCleared,'original failed evade roll injures Bob while safe checkpoint remains before bear battle');await chapterFight('whisperwood_bear');check(quest.whisperwoodBearDrivenOff&&readSave()?.quest.whisperwoodBobMauled&&WhisperwoodCamp.npcs()[0].pose==='prone','bear driven off and injured Bob visible prone');snapshot('whisperwood-bob-mauled');await chapterInteract('whisperwoodRescue');check(quest.whisperwoodBobRescued&&WhisperwoodCamp.npcs()[0].x===144,'JMal and Guapo carry Bob to recovery spot');snapshot('whisperwood-bob-rescued');await chapterInteract('whisperwoodDawn');check(quest.whisperwoodNightComplete&&units.length===6,'dawn prepares full company for unicorn trail');check(save(true)&&readSave()?.quest.whisperwoodNightComplete,'night camp checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'night camp checkpoint round trips');snapshot('chapter-twenty-seven-complete');check(['whisperwood-bear-die','whisperwood-rescue-die'].every(n=>capturedFrames.has(n)),'both original forest story dice rendered');check(errors.length===0,'no forest camp bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'forest camp stays within memory budget');Native.log('CHAPTER TWENTY SEVEN METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER TWENTY SEVEN');
}

async function runChapterTwentyEightChecks(){
 check(quest.whisperwoodNightComplete&&!quest.whisperwoodGladeComplete,'night camp checkpoint enters unicorn trail');await chapterInteract('gladeTrail');snapshot('whisperwood-unicorn-glade');await chapterInteract('gladeAssault');await chapterFight('whisperwood_unicorn_assault');check(quest.whisperwoodUnicornsDefeated&&WhisperwoodGlade.npcs().every(n=>n.pose==='prone'),'three unicorns fall by creek');snapshot('glade-fallen-unicorns');await chapterInteract('gladeCollect');check(quest.whisperwoodThreeHorns,'first three horns recovered');const stock=potions;await chapterInteract('gladeCamp');check(quest.whisperwoodGladeCamped&&potions===stock,'creek rest preserves potion stock');snapshot('glade-creek-defenders');await chapterInteract('gladeCounterattack');check(battle.scripted&&activeUnit().id==='freya'&&commands()[0][1]==='Hold the line','Freya starts original retreat script');snapshot('glade-counterattack');await chooseAction('special');check(battle.gladeStage===1&&battle.enemies[2].hp===0&&activeUnit().id==='jamal','covering retreat leaves a fallen unicorn and passes control to JMal');snapshot('glade-fourth-horn');await chooseAction('special');check(battle.gladeStage===2&&commands()[0][1]==='Leave the glade','fixed reach roll advances to withdrawal');await chooseAction('special');await chapterDismiss();check(quest.whisperwoodFourthHorn&&quest.whisperwoodGladeComplete&&scene==='whisperwood_night_camp','company retreats to camp with all four horns');check(save(true)&&readSave()?.quest.whisperwoodGladeComplete,'unicorn glade checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'unicorn glade checkpoint round trips');snapshot('chapter-twenty-eight-complete');check(errors.length===0,'no unicorn glade bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'unicorn glade stays within memory budget');Native.log('CHAPTER TWENTY EIGHT METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER TWENTY EIGHT');
}

async function runChapterTwentyNineChecks(){
 check(quest.whisperwoodGladeComplete&&!quest.senaraReturnPatrolsSeen,'four-horn checkpoint enters prison escort');await chapterInteract('senaraWagonRoad');snapshot('senara-prison-escort');await chapterInteract('senaraWagonStop');await chapterInteract('senaraWagonFight');check(battle.scripted&&activeUnit().id==='jason'&&commands()[0][1]==='Dismissal'&&battle.enemies.length===4,'Jason faces original archon and three paladins');snapshot('senara-dismissal-command');const spells=uses.jason;await chooseAction('special');check(!battle.scripted&&battle.enemies.length===3&&battle.enemies.every(e=>e.id==='fastness_paladin')&&uses.jason===spells,'misfired Dismissal removes archon and restores ordinary initiative without spending normal allowance');await chapterFight('senara_wagon_escort');check(quest.senaraEscortDefeated,'escort paladins defeated');await chapterInteract('senaraWagonFree');check(quest.senaraPrisonerFreed&&SenaraWagon.npcs()[0].id==='orn','Orn steps out of unlocked wagon');snapshot('senara-open-prison-wagon');await chapterInteract('senaraOrnRecruit');check(quest.senaraOrnRecruited&&units.length===6,'Orn joins story escort while original playable six remain');await chapterInteract('senaraWagonQuay');snapshot('senara-patrolled-quay');await chapterInteract('senaraMorePatrols');check(quest.senaraReturnPatrolsSeen,'increased patrols lead back to Black Daggers');check(save(true)&&readSave()?.quest.senaraReturnPatrolsSeen,'prison escort checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'prison escort checkpoint round trips');snapshot('chapter-twenty-nine-complete');check(capturedFrames.has('senara-dismissal-effect'),'original Dismissal particles rendered');check(errors.length===0,'no prison escort bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'prison escort stays within memory budget');Native.log('CHAPTER TWENTY NINE METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER TWENTY NINE');
}

async function runChapterThirtyChecks(){
 check(quest.senaraReturnPatrolsSeen&&!quest.senaraLockdownObserved,'patrolled quay checkpoint enters Black Daggers intelligence');await chapterInteract('senaraSlipToGuild');await chapterInteract('senaraGuildBrief');check(quest.senaraGraveTip,'guild scouts reveal graveyard angel');await chapterInteract('senaraGraveRoad');snapshot('senara-graveyard-angel');await chapterInteract('senaraAngelFight');await chapterFight('senara_graveyard_angel');check(quest.senaraBalisseDefeated&&SenaraGraveyard.npcs()[0].pose==='prone','Balisse falls by the graves');snapshot('senara-fallen-angel');await chapterInteract('senaraAngelHeart');check(quest.senaraAngelHeart&&scene==='senara_locked_quay','heart recovered and city locked down');snapshot('senara-lockdown-barricade');await chapterInteract('senaraConfirmLockdown');check(quest.senaraLockdownObserved,'company observes guarded escape routes');check(save(true)&&readSave()?.quest.senaraLockdownObserved,'graveyard and lockdown checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'graveyard checkpoint round trips');snapshot('chapter-thirty-complete');check(errors.length===0,'no graveyard bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'graveyard stays within memory budget');Native.log('CHAPTER THIRTY METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER THIRTY');
}

async function runChapterThirtyOneChecks(){
 const fallen='fallen-adversaries',loadsBefore=Native.metrics().atlasLoads?.[fallen]||0;
 check(quest.senaraLockdownObserved&&!quest.aregoExteriorSecured,'lockdown checkpoint enters Arego approach');await chapterInteract('aregoDepart');snapshot('arego-loose-devils');await chapterInteract('aregoDevils');check(quest.aregoBetrayalKnown,'loose devils reveal Fex sacrifice and permanent gate plan');const before={...hp},stock=potions;await chapterInteract('aregoDecision');check(quest.aregoFexOpposed&&CORE.every(id=>hp[id]===Math.min(STATS[id].hp,before[id]+Math.ceil(STATS[id].hp*.55)))&&potions===stock,'company opposes Fex and receives exact source recovery');await chapterInteract('aregoCross');snapshot('arego-viona-line');await chapterInteract('aregoFirstLine');await chapterFight('arego_viona_line');check(quest.aregoVionaFell&&FortArego.npcs()[0].pose==='prone','Viona falls and champion holds doorway');snapshot('arego-second-line');await chapterInteract('aregoSecondLine');await chapterFight('arego_prison_door');check(quest.aregoChampionsDefeated,'second champion and defender defeated');await chapterInteract('aregoSecureYard');check(quest.aregoExteriorSecured,'prison doors opened for descent');check(save(true)&&readSave()?.quest.aregoExteriorSecured,'Arego yard checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Arego yard checkpoint round trips');snapshot('chapter-thirty-one-complete');check(errors.length===0,'no Arego yard bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Arego yard stays within memory budget');
 if(m.atlasLoads){
  const reads=(m.atlasLoads[fallen]||0)-loadsBefore;
  check(reads>0&&reads<=2,'Arego reads the shared fallen poses at most once per battle');
 }
 Native.log('CHAPTER THIRTY ONE METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER THIRTY ONE');
}

async function runChapterThirtyTwoChecks(){
 check(quest.aregoExteriorSecured&&!quest.aregoFirstPact,'secured yard checkpoint enters dungeon');await chapterInteract('aregoDescend');snapshot('arego-prison-cells');await chapterInteract('aregoCellFight');await chapterFight('arego_cell_devils');check(quest.aregoCellDevilsDefeated&&InfernoGate.npcs()[0].id==='arego_stair_devil','cellblock devils fall and stair envoy awaits');await chapterInteract('aregoDevilParley');check(quest.aregoStairParley&&InfernoGate.npcs().length===0,'stair devil yields passage');await chapterInteract('aregoLowerStair');check(scene==='arego_inferno_gate'&&InfernoGate.npcs().length===0,'company reaches unsurveyed Inferno Gate');snapshot('arego-inferno-gate');await chapterInteract('aregoSurveyGate');check(quest.aregoGateSurveyed&&InfernoGate.npcs()[0].id==='visperthul','Visperthul revealed above lava pentagram');snapshot('arego-visperthul');await chapterInteract('aregoWarnVisperthul');check(quest.aregoTalismanExposed,'Fex talisman betrayal exposed');await chapterInteract('aregoAcceptPact');check(quest.aregoFirstPact,'original first terms accepted');check(save(true)&&readSave()?.quest.aregoFirstPact,'Inferno Gate checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Inferno Gate checkpoint round trips');snapshot('chapter-thirty-two-complete');check(errors.length===0,'no Inferno Gate bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Inferno Gate stays within memory budget');Native.log('CHAPTER THIRTY TWO METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER THIRTY TWO');
}

async function runChapterThirtyThreeChecks(){
 check(quest.aregoFirstPact&&!quest.aregoReeseSheltered,'first pact checkpoint enters Fex ambush');await chapterInteract('aregoFexAmbush');check(battle.scripted&&activeUnit().id==='jason'&&battle.enemies[0].opacity===0&&battle.enemies[1].opacity===0,'Fex and Razelago begin invisible');snapshot('arego-hidden-attackers');await chooseAction('special');check(activeUnit().id==='reese'&&battle.enemies.slice(0,2).every(e=>e.opacity===1),'Invisibility Purge reveals both attackers and Reese takes covering shot');snapshot('arego-attackers-revealed');await chooseAction('special');check(activeUnit().id==='draymus'&&battle.clouded,'Stinking Cloud interrupts company attack');await chooseAction('special');check(activeUnit().id==='reese'&&battle.guapoDominated&&battle.jamalConfused&&hp.jason===0&&hp.draymus===0&&hp.reese>=1,'domination confusion and lightning leave Reese standing');snapshot('arego-company-overwhelmed');await chooseAction('special');check(battle.ambushStage===4&&commands()[0][1]==='Jump through the gate','Reese recovers talisman and prepares escape');await chooseAction('special');await chapterDismiss();check(quest.aregoReeseCrossed&&scene==='arego_malebolge_ledge'&&units.length===1&&units[0].id==='reese','Reese crosses into Hell alone');snapshot('arego-reese-in-malebolge');await chapterInteract('aregoReeseShelter');check(quest.aregoReeseSheltered,'Reese follows ash toward Visperthul');check(save(true)&&readSave()?.quest.aregoReeseSheltered,'Reese solo checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw&&units.length===1&&units[0].id==='reese','Reese solo checkpoint round trips with fallen companions');snapshot('chapter-thirty-three-complete');check(['purge','arego_cloud','arego_domination','arego_confusion','arego_chain','arego_crossing'].every(t=>capturedFrames.has('fex-'+t.replaceAll('_','-'))),'all original ambush spell effects rendered');check(errors.length===0,'no Fex ambush bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Fex ambush stays within memory budget');Native.log('CHAPTER THIRTY THREE METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER THIRTY THREE');
}

async function runChapterThirtyFourChecks(){
 check(quest.aregoReeseSheltered&&!quest.aregoFexAftermath&&units[0].id==='reese','solo Reese checkpoint enters bargain');await chapterInteract('aregoReeseBargain');check(quest.aregoReeseContract,'Reese signs original company fealty contract');await chapterInteract('aregoRaiseBoneDevils');check(quest.aregoBoneDevilsSummoned&&hp.reese===STATS.reese.hp&&AregoReturn.npcs().length===3,'Visperthul heals Reese and summons two bone devils');snapshot('arego-reese-bargain');await chapterInteract('aregoReturnThroughGate');check(quest.aregoReeseReturned&&units.length===1&&units[0].id==='reese'&&AregoReturn.npcs().filter(n=>n.pose==='prone').length===3,'Reese returns to three fallen companions');snapshot('arego-fallen-company');await chapterInteract('aregoFreeCompany');check(quest.aregoCompanyFreed&&units.length===5&&!units.some(u=>u.id==='guapo')&&['jason','draymus','jamal'].every(id=>hp[id]>=Math.ceil(STATS[id].hp*.6)),'five regroup while dominated Guapo stays out');const loadsBefore=Native.metrics().atlasLoads||{};await chapterInteract('aregoFexRematch');snapshot('arego-visperthul-support');await chapterFight('arego_fex_rematch');const loadsAfter=Native.metrics().atlasLoads;check(!loadsAfter||['visperthul','arego_bone_devil'].every(id=>(loadsAfter['chapter-34-combat-support-'+id]||0)-(loadsBefore['chapter-34-combat-support-'+id]||0)===1),'ARM support atlases load once across entire rematch');check(quest.aregoFexSlain&&units.length===6,'Fex falls and full six reunite');snapshot('arego-fex-slain');await chapterInteract('aregoConsiderContract');check(quest.aregoFexAftermath,'company considers price of Reese contract');check(save(true)&&readSave()?.quest.aregoFexAftermath,'Fex aftermath checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Fex aftermath checkpoint round trips');snapshot('chapter-thirty-four-complete');check(errors.length===0,'no Fex rematch bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Fex rematch stays within memory budget');Native.log('CHAPTER THIRTY FOUR METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER THIRTY FOUR');
}

async function runChapterThirtyFiveChecks(){
 check(quest.aregoFexAftermath&&!quest.aregoReportsSent,'Fex aftermath checkpoint enters envoy intervention');await chapterInteract('aregoIntervention');check(quest.aregoCorrineArrived&&AregoExit.npcs().some(n=>n.id==='contessa'),'Corrine and Queen envoy arrive');snapshot('arego-queens-envoy');await chapterInteract('aregoNegotiateExit');check(quest.aregoExitTerms,'contract remains while company may stay in Cheliax');await chapterInteract('aregoSealPortal');check(quest.aregoGateSealed&&AregoExit.mapImage()?.nativeScene==='arego-inferno-gate-sealed','source seal closes tear and stops ash');snapshot('arego-sealed-gate');await chapterInteract('aregoEscape');check(quest.aregoEgorianEscaped&&scene==='egorian_hotel_barato'&&units.length===6,'Corrine and Contessa teleport full company to Hotel Barato');snapshot('egorian-hotel-barato');await chapterInteract('aregoHotelReports');check(quest.aregoReportsSent&&units.length===4&&!units.some(u=>u.id==='freya'||u.id==='jason'),'Freya and Jason leave separately to report');check(save(true)&&readSave()?.quest.aregoReportsSent,'hotel checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw&&units.length===4,'hotel checkpoint resumes four waiting companions');snapshot('chapter-thirty-five-complete');checkStaging([],['arego-gate-closing','arego-teleport-escape'],'original seal and teleport animations rendered');check(errors.length===0,'no Arego escape bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Arego escape stays within memory budget');Native.log('CHAPTER THIRTY FIVE METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER THIRTY FIVE');
}

async function runChapterThirtySixChecks(){
 check(quest.aregoReportsSent&&!quest.egorianDischargeComplete,'hotel reports checkpoint enters public discharge');await chapterInteract('egorianJasonReturns');check(quest.egorianJasonBack&&SPECIAL.jason.uses===0&&mendUses===0&&units.length===4,'Jason returns disguised without divine spell access');snapshot('egorian-jason-disguised');await chapterInteract('egorianHearDischarge');await chapterInteract('egorianGoToKeep');check(quest.egorianFreyaDischarged&&units.length===1&&units[0].id==='freya'&&!Inventory.hasFreyaPlate(quest),'Freya faces crowd alone after losing rank and plate');snapshot('egorian-discharge-crowd');await chapterInteract('egorianWalkShame');await chapterInteract('egorianZaraIntervenes');check(quest.egorianZaraStoppedCrowd&&EgorianDischarge.npcs().find(n=>n.id==='citizen-discharge-thrower').pose==='prone','helmeted Zara stops crowd and thrower falls');snapshot('egorian-zara-stops-crowd');await chapterInteract('egorianLeaveKeep');check(quest.egorianDischargeHome&&units.length===6,'full company returns to hotel with Freya');await chapterInteract('egorianAfterDischarge');check(quest.egorianDischargeComplete&&CORE.every(id=>hp[id]===STATS[id].hp)&&SPECIAL.jason.uses===0&&mendUses===0,'dinner fully recovers company while Jason magic remains lost');check(save(true)&&readSave()?.quest.egorianDischargeComplete,'public discharge checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'civilian company checkpoint round trips');snapshot('chapter-thirty-six-complete');checkStaging(['egorian-rotten-fruit'],['egorian-zara-sword'],'original crowd and sword effects rendered');check(errors.length===0,'no public discharge bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'public discharge stays within memory budget');Native.log('CHAPTER THIRTY SIX METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER THIRTY SIX');
}

async function runChapterThirtySevenChecks(){
 check(quest.egorianDischargeComplete&&!quest.remesianaFlorioLead,'regrouped hotel checkpoint enters fountain vision');await chapterInteract('egorianFountainVision');check(units.map(u=>u.id).join(',')==='reese,jamal','Reese and JMal follow the vision together');snapshot('egorian-fountain-stranger');await chapterInteract('egorianFountainMeeting');await chapterInteract('egorianScoutTailor');check(units.map(u=>u.id).join(',')==='jamal,guapo','JMal and Guapo scout tailor routine');snapshot('egorian-tailor-quarter');for(const id of ['egorianObserveShop','egorianObserveHome','egorianObserveSchools'])await chapterInteract(id);await chapterInteract('egorianTailorReport');check(quest.egorianTailorScouted&&scene==='egorian_hotel_barato'&&units.length===6,'pair reports routine to full company');await chapterInteract('egorianCarryOutOrders');check(quest.egorianTailorOrdersCarriedOut&&EgorianFountain.mapImage()?.nativeScene==='egorian-tailor-aftermath','original assignment aftermath background selected');snapshot('egorian-tailor-aftermath');await chapterInteract('egorianSeeTailorAftermath');await chapterInteract('egorianDepartForRemesiana');check(quest.remesianaReturned&&scene==='remesiana_return','company returns to Remesiana harbor');snapshot('remesiana-return-harbor');await chapterInteract('remesianaFindContact');check(quest.remesianaFlorioLead,'Florio contact lead completes section');check(save(true)&&readSave()?.quest.remesianaFlorioLead,'fountain and harbor checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'fountain and harbor checkpoint round trips');snapshot('chapter-thirty-seven-complete');check(errors.length===0,'no fountain bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'fountain stays within memory budget');Native.log('CHAPTER THIRTY SEVEN METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER THIRTY SEVEN');
}

async function runChapterThirtyEightChecks(){
 check(quest.remesianaFlorioLead&&!quest.remesianaFlorioReported,'harbor lead checkpoint enters Florio favor');await chapterInteract('remesianaMeetFlorio');await chapterInteract('remesianaMarketRoad');snapshot('remesiana-rival-market');await chapterInteract('remesianaOpenBays');check(quest.remesianaMarketBaysOpen&&RemesianaMarket.npcs().length===4,'four captives leave opened holding bays');snapshot('remesiana-market-captives');await chapterInteract('remesianaClearExit');check(quest.remesianaMarketEvacuated&&RemesianaMarket.npcs().length===0,'all captives reach street before destruction');await chapterInteract('remesianaBreakMarket');check(quest.remesianaMarketDestroyed&&RemesianaMarket.mapImage()?.nativeScene==='remesiana-market-ruined','empty market destroyed and original ruined art selected');snapshot('remesiana-market-destroyed');await chapterInteract('remesianaWithdrawMarket');await chapterInteract('remesianaReportMarket');check(quest.remesianaFlorioReported&&scene==='remesiana_return','favor reported to Florio at harbor');check(save(true)&&readSave()?.quest.remesianaFlorioReported,'market checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'market checkpoint round trips');snapshot('chapter-thirty-eight-complete');checkStaging([],['remesiana-captives-evacuating','remesiana-market-igniting'],'original evacuation and ignition animations rendered');check(errors.length===0,'no market bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'market stays within memory budget');Native.log('CHAPTER THIRTY EIGHT METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER THIRTY EIGHT');
}

async function runChapterThirtyNineChecks(){
 check(quest.remesianaFlorioReported&&!quest.hinjiComplete,'Florio report checkpoint enters Hinji');await chapterInteract('hinjiDepart');snapshot('hinji-naval-shipyard');await chapterInteract('hinjiSpeakToBarksdale');check(quest.hinjiDeclined,'Barksdale refuses admiralty');await chapterInteract('hinjiFileRefusal');check(quest.hinjiPapersSent,'refusal enters outgoing dispatch docket');await chapterInteract('hinjiHearAppointment');check(quest.hinjiComplete&&units.length===6,'LeBeau receives appointment and company prepares Westcrown');check(save(true)&&readSave()?.quest.hinjiComplete,'Hinji checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Hinji checkpoint round trips');snapshot('chapter-thirty-nine-complete');check(errors.length===0,'no Hinji bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Hinji stays within memory budget');Native.log('CHAPTER THIRTY NINE METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER THIRTY NINE');
}

async function runChapterFortyChecks(){
 check(quest.hinjiComplete&&!quest.westcrownComplete,'Hinji checkpoint enters Westcrown');await chapterInteract('westcrownDepart');snapshot('westcrown-canal-quay');await chapterInteract('westcrownMeetBrado');check(quest.westcrownHired&&Westcrown.points().length===3,'Brado offers all three favors');for(const id of ['westcrownCheckManifest','westcrownDeliverNote','westcrownCheckBerth'])await chapterInteract(id);check(quest.westcrownManifestChecked&&quest.westcrownNoteDelivered&&quest.westcrownBerthChecked,'freight note and berth favors complete');await chapterInteract('westcrownReport');check(quest.westcrownComplete,'all favors reported to Brado');check(save(true)&&readSave()?.quest.westcrownComplete,'Westcrown checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Westcrown checkpoint round trips');snapshot('chapter-forty-complete');check(errors.length===0,'no Westcrown bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Westcrown stays within memory budget');Native.log('CHAPTER FORTY METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER FORTY');
}

async function runChapterFortyOneChecks(){
 check(quest.westcrownComplete&&!quest.efisioDefeated,'Westcrown checkpoint enters Efisio arrest');await chapterInteract('efisioLeaveWestcrown');snapshot('efisio-apartment');await chapterInteract('efisioArrest');check(quest.efisioContractInvoked&&units.length===5&&!units.some(u=>u.id==='reese'),'contract turns Reese against company and removes him from playable roster');await chapterInteract('efisioRestrainReese');check(quest.efisioReeseRestrained&&EfisioArc.npcs().find(n=>n.id==='reese').pose==='prone','Reese restrained without harm');snapshot('efisio-reese-restrained');await chapterInteract('efisioFightGuards');await chapterFight('efisio_guards');check(quest.efisioGuardsDefeated,'Efisio guards defeated with five members');await chapterInteract('efisioFollowWindow');check(quest.efisioWindowFollowed&&units.length===1&&units[0].id==='freya'&&hp.freya>=18,'Freya follows window alone with source minimum health');snapshot('efisio-street-crowd');await chapterInteract('efisioStreetFight');await chapterFight('efisio_duel');check(quest.efisioDefeated&&units.length===6&&EfisioArc.npcs()[0].pose==='prone','Freya defeats Efisio and full company catches up');check(save(true)&&readSave()?.quest.efisioDefeated,'Efisio checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Efisio checkpoint round trips');snapshot('chapter-forty-one-complete');const m=Native.metrics();check(!m.atlasLoads||m.atlasLoads['chapter-36-combat-civilian']===1,'ARM civilian Jason atlas stays cached throughout guard battle');check(errors.length===0,'no Efisio bridge errors');check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Efisio stays within memory budget');Native.log('CHAPTER FORTY ONE METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER FORTY ONE');
}

async function runChapterFortyTwoChecks(){
 check(quest.efisioDefeated&&!quest.egorianStingDebriefed,'Efisio checkpoint enters Crown debrief');await chapterInteract('stingGoToCorrine');snapshot('egorian-crown-debrief');await chapterInteract('stingBriefing');await chapterInteract('stingReports');check(quest.egorianStingComplete,'reports confirm four agents captured or killed and network collapse');await chapterInteract('stingStanding');check(quest.egorianStandingRestored,'Crown restores Freya rank and recognizes Jason');check(SPECIAL.jason.uses===0&&!Inventory.hasFreyaPlate(quest),'source restores standing without inventing returned spells or armor');await chapterInteract('stingNewOrders');check(quest.egorianStingDebriefed,'Queen assigns noble feud');check(save(true)&&readSave()?.quest.egorianStingDebriefed,'Crown debrief checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Crown debrief checkpoint round trips');snapshot('chapter-forty-two-complete');check(errors.length===0,'no Crown debrief bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Crown debrief stays within memory budget');Native.log('CHAPTER FORTY TWO METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER FORTY TWO');
}

async function runChapterFortyThreeChecks(){
 check(quest.egorianStingDebriefed&&!quest.egorianVasvionChosen,'Crown assignment checkpoint enters noble reception');await chapterInteract('feudAttendReception');snapshot('egorian-noble-reception');await chapterInteract('feudHearSethic');check(quest.egorianSethicHeard&&!quest.egorianVasvionHeard&&!EgorianFeud.npcs().some(n=>n.id==='corrine'),'Sethic offer alone leaves second invitation open');await chapterInteract('feudHearVasvion');check(quest.egorianVasvionHeard&&EgorianFeud.npcs().some(n=>n.id==='corrine'),'both offers heard before Crown pressure');snapshot('egorian-feud-corrine');await chapterInteract('feudHearPressure');await chapterInteract('feudChooseVasvion');check(quest.egorianFeudPressure&&quest.egorianVasvionChosen,'company backs Vasvion and receives farm lead');check(save(true)&&readSave()?.quest.egorianVasvionChosen,'noble feud checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'noble feud checkpoint round trips');snapshot('chapter-forty-three-complete');check(errors.length===0,'no noble feud bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'noble feud stays within memory budget');Native.log('CHAPTER FORTY THREE METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER FORTY THREE');
}

async function runChapterFortyFourChecks(){
 check(quest.egorianVasvionChosen&&!quest.sethicFarmComplete,'Vasvion commitment checkpoint enters Sethic farm');
 await chapterInteract('farmLeaveSalon');
 check(quest.sethicFarmReached&&scene==='sethic_devil_hog_farm'&&units.length===6,'full company reaches devil-hog farm');
 check(SethicFarm.mapImage()?.nativeScene==='sethic_devil_hog_farm'&&SethicFarm.npcs().length===0,'intact farm appears before the herd surges');
 snapshot('sethic-farm-intact');
 await chapterInteract('farmSurveyPens');
 check(quest.sethicFarmSurveyed&&SethicFarm.npcs().length===3,'survey reveals original three devil-hogs');
 snapshot('sethic-farm-devil-hogs');
 check(save(true),'surveyed farm checkpoint saves');resume();
 check(quest.sethicFarmSurveyed&&!quest.sethicHogsDriven&&SethicFarm.target()?.id==='farmHogsFight','partial farm checkpoint resumes before hog encounter');
 await chapterInteract('farmHogsFight');
 check(battle.enemies.length===3&&battle.enemies.every(e=>e.id==='devil_hog'&&e.hp===15&&e.max===15),'source encounter contains three fifteen-HP devil-hogs');
 const position=battle.returnPosition.slice();
 await chapterFight('sethic_hogs');
 check(quest.sethicHogsDriven&&SethicFarm.npcs().length===0&&units[0].x===position[0]&&units[0].y===position[1]&&units[0].dir===position[2],'herd scatters and company returns to encounter position');
 await chapterInteract('farmDestroy');
 check(quest.sethicFarmDestroyed&&SethicFarm.mapImage()?.nativeScene==='sethic-farm-ruins','source burn selects original ruined farm artwork');
 checkStaging([],['sethic-farm-burning'],'original timed farm burn rendered');
 snapshot('sethic-farm-ruins');
 await chapterInteract('farmLeaveRuins');
 check(quest.sethicFarmComplete&&scene==='egorian_feud_salon'&&units.length===6,'company returns to Egorian after ruining the farm');
 check(save(true)&&readSave()?.quest.sethicFarmComplete,'Sethic farm checkpoint persists');
 const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Sethic farm checkpoint round trips');
 snapshot('chapter-forty-four-complete');
 check(errors.length===0,'no Sethic farm bridge errors');
 const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Sethic farm stays within memory budget');
 Native.log('CHAPTER FORTY FOUR METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER FORTY FOUR');
}

async function runChapterFortyFiveChecks(){
 check(quest.sethicFarmComplete&&!quest.sethicFinanceComplete&&scene==='egorian_feud_salon','ruined farm checkpoint enters Sethic records investigation');
 await chapterInteract('ledgersLeaveSalon');check(quest.sethicRecordsReached&&scene==='egorian_judicial_records','company reaches original judicial records');snapshot('sethic-judicial-records');
 check(SethicLedgers.points().map(p=>p.id).join(',')==='ledgersFindPayments,ledgersMatchRegister','both evidence records are open before indictment');
 await chapterInteract('ledgersFindPayments');check(quest.sethicPaymentsFound&&!quest.sethicRegisterMatched&&!quest.sethicJudgesIndicted&&SethicLedgers.goal()==='Collect the records [1/2]','payment ledger alone does not indict judges');
 check(save(true)&&readSave()?.quest.sethicPaymentsFound,'partial payment evidence checkpoint persists');const partial=JSON.stringify(capture());resume();check(JSON.stringify(capture())===partial&&SethicLedgers.points().map(p=>p.id).join(',')==='ledgersMatchRegister','partial payment evidence resumes with court register still pending');snapshot('sethic-payment-evidence');
 await chapterInteract('ledgersMatchRegister');check(quest.sethicRegisterMatched&&SethicLedgers.points().map(p=>p.id).join(',')==='ledgersFileEvidence','both records are required before evidence submission');
 await chapterInteract('ledgersFileEvidence');check(quest.sethicJudgesIndicted&&SethicLedgers.target()?.id==='ledgersFollowLoan','matching records indict judges before the loan lead opens');
 await chapterInteract('ledgersFollowLoan');check(quest.sethicLoanReached&&scene==='egorian_loan_strongroom'&&SethicLedgers.target()?.id==='ledgersReadDispatch','company reaches original strongroom and must trace the loan');snapshot('sethic-loan-strongroom');
 await chapterInteract('ledgersReadDispatch');check(quest.sethicLoanTraced&&!quest.sethicLoanFailed&&SethicLedgers.target()?.id==='ledgersTryVault','dispatch papers identify loan before the vault attempt');
 const resources=JSON.stringify({hp,uses,potions,mendUses,inventory});await chapterInteract('ledgersTryVault');
 check(quest.sethicLoanFailed&&!quest.sethicFinanceComplete&&SethicLedgers.target()?.id==='ledgersWithdraw','original vault attempt fails and leaves withdrawal pending');
 check(rollFx?.label==='J’Mal · Secure the loan'&&rollFx.sides===20&&rollFx.values.join(',')==='3'&&rollFx.modifier===0&&rollFx.total===3&&rollFx.context==='The attempt fails · Story roll','loan roll preserves fixed failed d20 face 3');
 check(JSON.stringify({hp,uses,potions,mendUses,inventory})===resources,'failed loan attempt awards no resources or equipment');snapshot('sethic-loan-empty-handed');
 check(save(true)&&readSave()?.quest.sethicLoanFailed,'failed loan checkpoint persists before withdrawal');const failed=JSON.stringify(capture());resume();check(JSON.stringify(capture())===failed&&SethicLedgers.target()?.id==='ledgersWithdraw','failed loan checkpoint resumes without retrying vault');
 await chapterInteract('ledgersWithdraw');check(quest.sethicFinanceComplete&&quest.sethicJudgesIndicted&&quest.sethicLoanFailed&&scene==='egorian_feud_salon'&&units.length===6,'full company returns empty-handed to salon with indictments intact');
 check(SethicLedgers.goal()==='The judges face indictment. The attempt to take Sethic’s loan failed.','returned salon retains original failed-loan outcome');
 check(save(true)&&readSave()?.quest.sethicFinanceComplete,'Sethic ledgers checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw&&scene==='egorian_feud_salon','returned salon checkpoint round trips');snapshot('chapter-forty-five-complete');
 check(['sethic-judges-indicted','sethic-loan-failed-roll','sethic-return-empty-handed'].every(n=>capturedFrames.has(n)),'original indictment card failed die and empty-handed return rendered');check(errors.length===0,'no Sethic ledgers bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Sethic ledgers stays within memory budget');Native.log('CHAPTER FORTY FIVE METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER FORTY FIVE');
}

async function runChapterFortySixChecks(){
 check(quest.sethicFinanceComplete&&!quest.nicoloRescueComplete,'failed loan checkpoint enters Nicolo rescue');
 await chapterInteract('nicoloLeaveSalon');check(scene==='egorian_nicolo_lane'&&NicoloArc.npcs().length===1,'Nicolo waits alone before the ambush');snapshot('nicolo-townhouse-lane');
 await chapterInteract('nicoloMeet');check(quest.nicoloAmbushed&&NicoloArc.npcs().filter(n=>n.id==='gray_man').length===3,'original three Gray Men ambush Nicolo');snapshot('nicolo-gray-men-revealed');
 const supportAtlas='chapter-46-combat-nicolo-support',loadsBefore=Native.metrics().atlasLoads?.[supportAtlas]||0;
 await chapterInteract('nicoloFight');check(battle?.kind==='nicolo_gray_men'&&battle.enemies.length===3&&battle.enemies[0].hp===15&&battle.enemies.slice(1).every(e=>e.hp===22),'Nicolo opening wound removes seven HP from the lead attacker');snapshot('nicolo-support-ready');
 await checkInitiative();
 for(let n=0;n<12&&battle?.round===1;n++){await until(()=>!battle||!battle.busy,'Nicolo opening guard turn');if(!battle||battle.round!==1)break;await chooseAction('guard');}
 check(battle?.round===2&&battle.enemies[0].hp===9&&battle.enemies.slice(1).every(e=>e.hp===22),'end of the guarded opening round applies original six HP Nicolo flank');
 await chapterFight('nicolo_gray_men');check(quest.nicoloGrayMenDriven&&NicoloArc.npcs().length===1&&NicoloArc.npcs()[0].id==='nicolo','Gray Men driven off while Nicolo remains standing');snapshot('nicolo-ambush-aftermath');
 await chapterInteract('nicoloAftermath');await chapterInteract('nicoloLeaveLane');check(quest.nicoloChecked&&quest.nicoloRescueComplete&&scene==='egorian_feud_salon','company gets Nicolo clear and returns to reception');
 check(save(true)&&readSave()?.quest.nicoloRescueComplete,'Nicolo rescue checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Nicolo rescue checkpoint round trips');snapshot('chapter-forty-six-complete');
 check(['nicolo-ambush-reveal','nicolo-opening-strike','nicolo-support-lunge'].every(n=>capturedFrames.has(n)),'original ambush reveal, opening die and support lunge rendered');check(errors.length===0,'no Nicolo bridge errors');const m=Native.metrics();check(!m.atlasLoads||m.atlasLoads[supportAtlas]===loadsBefore+1,'ARM Nicolo combat support atlas loads once for the battle');check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Nicolo rescue stays within memory budget');Native.log('CHAPTER FORTY SIX METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER FORTY SIX');
}

async function runChapterFortySevenChecks(){
 check(quest.nicoloRescueComplete&&!quest.paleBallComplete&&scene==='egorian_feud_salon','Nicolo rescue checkpoint enters Night of the Pale');const stock=potions;
 await chapterInteract('paleLeaveSalon');check(quest.paleBallReached&&scene==='egorian_pale_graveyard'&&units.length===1&&units[0].id==='freya','Freya enters graveyard alone while invited companions remain NPC guests');
 check(CORE.length===6&&!CORE.includes('bruce')&&!Object.hasOwn(NATIVE_ART.partyRows,'bruce')&&PaleBall.npcs().some(n=>n.id==='bruce'&&n.dir==='right'),'Bruce remains an original right-facing guest outside the playable CORE');
 check(CORE.every(id=>hp[id]===STATS[id].hp&&uses[id]===0)&&mendUses===0&&SPECIAL.jason.uses===0&&potions===stock,'original pre-ball recovery restores company without returning Jason magic or adding potions');
 check(!Inventory.hasFreyaPlate(quest)&&!EgorianTrial.movement()&&!EgorianExecution.freyaCombat(),'Freya arrives without her dismissed plate');snapshot('pale-graveyard-guests');
 await chapterInteract('paleMeetGuests');await chapterInteract('paleMysterio');check(quest.paleShowSeen&&PaleBall.nativeStage().illusionEpoch===-1&&PaleBall.npcs().some(n=>n.id==='abrogail')&&PaleBall.npcs().some(n=>n.id==='pale_white_attendant'),'Mysterio cabin fades before Queen and white attendant appear');snapshot('pale-queen-arrives');
 await chapterInteract('paleMeetQueen');check(PaleBall.npcs().some(n=>n.id==='vokadus'&&n.x===376),'Vokadus arrives after presentation to the Queen');await chapterInteract('paleChallenge');check(PaleBall.npcs().some(n=>n.id==='vokadus'&&n.x===328),'Queen consents and Vokadus takes duel position');
 const unarmoredAC=STATS.freya.ac;await chapterInteract('paleSummonArmor');check(quest.paleArmorSummoned&&Inventory.hasFreyaPlate(quest)&&inventory.equipped.freya==='freya'&&WEAPONS.freya==='Katana'&&STATS.freya.dmg[1]===10&&STATS.freya.ac===unarmoredAC+2&&STATS.freya.physicalDR===3,'summoned Zara Geitta restores actual armor bonuses and equips original katana');
 check(EgorianTrial.movement()?.image.nativeWalkingAtlas==='chapter-20-plate-walking'&&EgorianExecution.freyaCombat()===EgorianExecution.armorModels.katana,'source movement and combat predicates select returned plate artwork');
 check(save(true)&&readSave()?.quest.paleArmorSummoned,'solo armored checkpoint persists before duel');const armored=JSON.stringify(capture());resume();check(JSON.stringify(capture())===armored&&units.length===1&&units[0].id==='freya'&&PaleBall.target()?.id==='paleDuel','armored checkpoint resumes Freya alone with duel pending');snapshot('pale-armored-freya');
 await chapterInteract('paleDuel');check(battle?.kind==='pale_vokadus_duel'&&units.length===1&&units[0].id==='freya'&&battle.enemies.length===1&&battle.enemies[0].id==='vokadus'&&battle.enemies[0].max===25,'original duel pits armored Freya alone against Vokadus');
 await checkInitiative();for(let n=0;n<8&&battle&&!capturedFrames.has('pale-vokadus-mace');n++){await until(()=>!battle||!battle.busy,'Pale duel guarded opening');if(!battle||capturedFrames.has('pale-vokadus-mace'))break;await chooseAction('guard');}check(capturedFrames.has('pale-vokadus-mace'),'guarded opening renders original Vokadus mace before Freya attacks');await chapterFight('pale_vokadus_duel');
 check(quest.paleDuelWon&&PaleBall.npcs().find(n=>n.id==='vokadus')?.pose==='prone'&&PaleBall.npcs().find(n=>n.id==='jamal')?.x===359,'Vokadus falls prone and JMal moves toward his pockets');snapshot('pale-vokadus-fallen');const remainingHealth=hp.freya;
 await chapterInteract('paleAftermath');check(quest.paleLootSeen,'JMal loots fallen Hellknight and Queen keeps original response');await chapterInteract('paleClose');
 check(quest.paleBallComplete&&scene==='egorian_feud_salon'&&units.length===6&&!units.some(u=>u.id==='bruce')&&hp.freya===remainingHealth,'ball ends and full original company returns without extra recovery or recruiting Bruce');
 check(Inventory.hasFreyaPlate(quest)&&inventory.equipped.freya==='freya'&&STATS.freya.physicalDR===3&&SPECIAL.jason.uses===0,'returned company retains plate and katana while Jason powers remain lost');
 check(save(true)&&readSave()?.quest.paleBallComplete,'Pale Ball checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw&&units.length===6,'Pale Ball checkpoint round trips with full company');snapshot('chapter-forty-seven-complete');
 check(['pale-mysterio-cabin','pale-armor-summoned','pale-vokadus-mace','pale-freya-katana','pale-ball-ends'].every(n=>capturedFrames.has(n)),'original illusion armor flash duel attacks and closing card rendered');check(errors.length===0,'no Pale Ball bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Pale Ball stays within memory budget');Native.log('CHAPTER FORTY SEVEN METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER FORTY SEVEN');
}

async function runChapterFortyEightChecks(){
 check(quest.paleBallComplete&&!quest.beldeComplete,'Night of the Pale checkpoint enters Belde');
 await chapterInteract('beldeLeaveEgorian');
 check(quest.beldeReached&&scene==='belde_square'&&units.length===6,'full company travels down the coast to Belde');
 check(Belde.mapImage()?.nativeScene==='belde_square'&&Belde.npcs().length===3&&Belde.npcs().every(n=>n.id==='kantaria_guard'),'original three Reclamation guards occupy the square');snapshot('belde-occupied-square');
 await chapterInteract('beldeSurveyWatch');await chapterInteract('beldeFightWatch');
 check(battle?.kind==='belde_watch'&&battle.enemies.length===3&&battle.enemies.every(e=>e.id==='kantaria_guard'&&e.hp===24&&e.max===24),'original Belde watch has three twenty-four-HP guards');
 const position=battle.returnPosition.slice();await chapterFight('belde_watch');
 check(quest.beldeLiberated&&units[0].x===position[0]&&units[0].y===position[1]&&units[0].dir===position[2],'liberation returns the company to its original encounter position');
 check(Belde.mapImage()?.nativeScene==='belde-square-liberated'&&Belde.npcs().length===4&&Belde.npcs().some(n=>n.id==='yunero'&&n.height===69)&&Belde.npcs().filter(n=>typeof n.variant==='number').length===3,'original liberated art, Yunero and three townsfolk replace the watch');snapshot('belde-liberated-square');
 await chapterInteract('beldeMeetYunero');snapshot('belde-yunero');
 const resources=JSON.stringify({hp,uses,potions,mendUses,inventory});
 await chapterInteract('beldeQuestionOne',()=>0);check(!quest.beldeTriviaFirst&&Belde.target()?.id==='beldeQuestionOne'&&Belde.goal()==='Chelaxian Noble Trivia [0/3]','wrong first answer offers the original retry without progress');
 await chapterInteract('beldeQuestionOne',()=>1);check(quest.beldeTriviaFirst&&!quest.beldeTriviaSecond&&Belde.goal()==='Chelaxian Noble Trivia [1/3]','Taldor advances the first trivia round');
 check(save(true),'partial trivia checkpoint saves');const partial=JSON.stringify(capture());resume();check(JSON.stringify(capture())===partial&&Belde.target()?.id==='beldeQuestionTwo','partial trivia checkpoint resumes at the second question');
 await chapterInteract('beldeQuestionTwo',()=>0);check(quest.beldeTriviaSecond&&!quest.beldeTriviaWon&&Belde.goal()==='Chelaxian Noble Trivia [2/3]','House Davian advances the second trivia round');
 await chapterInteract('beldeQuestionThree',()=>2);check(quest.beldeTriviaWon&&!quest.beldeComplete&&Belde.target()?.id==='beldeHearResult','Egorian wins all three questions before Yunero concedes');
 await chapterInteract('beldeHearResult');check(quest.beldeComplete&&scene==='belde_square'&&units.length===6,'Yunero concedes Freya wins and full company remains in liberated Belde');
 check(JSON.stringify({hp,uses,potions,mendUses,inventory})===resources,'trivia preserves resources and equipment');
 check(save(true)&&readSave()?.quest.beldeComplete,'Belde checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Belde checkpoint round trips');snapshot('chapter-forty-eight-complete');
 check(['belde-trivia-first-question','belde-trivia-second-question','belde-trivia-final-question','belde-trivia-retry','belde-trivia-victory'].every(n=>capturedFrames.has(n)),'original questions, correction and concession rendered');
 check(errors.length===0,'no Belde bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Belde stays within memory budget');Native.log('CHAPTER FORTY EIGHT METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER FORTY EIGHT');
}

async function runChapterFortyNineChecks(){
 check(quest.beldeComplete&&!quest.hinjiTavernArrested,'Belde checkpoint enters the Hinji tavern stop');await chapterInteract('hinjiTavernDepart');
 check(quest.hinjiTavernReached&&scene==='hinji_tavern'&&units.length===5&&!units.some(u=>u.id==='guapo'),'disguised El Guapo stands at the bar outside the playable roster');
 check(HinjiTavern.npcs().length===3&&HinjiTavern.npcs().some(n=>n.id==='titus_vel')&&!HinjiTavern.npcs().some(n=>n.id==='guard'),'two original patrons and Titus appear before the watch');snapshot('hinji-tavern-titus-vel');
 const resources=JSON.stringify({hp,uses,potions,mendUses,inventory});await chapterInteract('hinjiTavernToast',()=>0);
 check(quest.hinjiTavernToast&&!quest.hinjiTavernArrested&&HinjiTavern.target()?.id==='hinjiTavernArrest'&&HinjiTavern.npcs().some(n=>n.id==='guard'),'playing along with the original toast brings in the watch');snapshot('hinji-tavern-watch-arrives');
 check(save(true)&&readSave()?.quest.hinjiTavernToast,'partial toast checkpoint persists');const partial=JSON.stringify(capture());resume();check(JSON.stringify(capture())===partial&&!units.some(u=>u.id==='guapo')&&HinjiTavern.target()?.id==='hinjiTavernArrest','partial toast checkpoint restores disguise roster and watch');
 await chapterInteract('hinjiTavernArrest');check(quest.hinjiTavernArrested&&HinjiTavern.npcs().length===2&&!HinjiTavern.npcs().some(n=>['titus_vel','guard'].includes(n.id)),'watch takes Titus away and leaves only the two patrons');check(!units.some(u=>u.id==='guapo')&&JSON.stringify({hp,uses,potions,mendUses,inventory})===resources,'arrest leaves El Guapo absent without inventing resource changes');
 check(save(true)&&readSave()?.quest.hinjiTavernArrested,'Hinji arrest checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Hinji arrest checkpoint round trips');snapshot('chapter-forty-nine-complete');
 checkStaging([],['hinji-tavern-escort'],'original timed watch escort rendered');check(errors.length===0,'no Hinji tavern bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Hinji tavern stays within memory budget');Native.log('CHAPTER FORTY NINE METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER FORTY NINE');
}

async function runChapterFiftyChecks(){
 check(quest.hinjiTavernArrested&&!quest.ballerinaWatchTaken,'Hinji arrest checkpoint enters Corentyn voyage');
 const resources=JSON.stringify({hp,uses,potions,mendUses,inventory});
 await chapterInteract('ballerinaLeaveHinji');
 check(quest.corentynReached&&scene==='corentyn_quay'&&units.length===5&&!units.some(u=>u.id==='guapo'),'five companions reach Corentyn while El Guapo remains absent');
 check(Ballerina.mapImage()?.nativeScene==='corentyn_quay'&&Ballerina.npcs().length===3&&Ballerina.npcs().some(n=>n.id==='ballerina_quartermaster'),'original quartermaster and two quay townsfolk appear');snapshot('corentyn-cargo-quay');
 check(save(true),'Corentyn quay checkpoint saves');const quay=JSON.stringify(capture());resume();check(JSON.stringify(capture())===quay&&Ballerina.target()?.id==='ballerinaSignOn'&&units.length===5,'quay checkpoint resumes before boarding');
 await chapterInteract('ballerinaSignOn');
 check(quest.ballerinaBoarded&&scene==='ballerina_deck'&&units.length===5&&!units.some(u=>u.id==='guapo'),'five companions sign on as guards aboard the Ballerina');
 check(Ballerina.mapImage()?.nativeScene==='ballerina_deck'&&Ballerina.npcs().length===1&&Ballerina.npcs()[0].id==='ballerina_quartermaster','quartermaster appears on original ocean-backed cargo deck');snapshot('ballerina-cargo-deck');
 check(!passable(232,152)&&!passable(408,152)&&passable(184,152)&&passable(304,360),'source cargo blocks and narrow lower walkway retain their collision');
 await chapterInteract('ballerinaInspectCargo');
 check(quest.ballerinaCargoChecked&&!quest.ballerinaWatchTaken&&Ballerina.target()?.id==='ballerinaTakeWatch','lashings must be checked before the coastal watch');
 check(save(true),'checked lashings checkpoint saves');const cargo=JSON.stringify(capture());resume();check(JSON.stringify(capture())===cargo&&Ballerina.target()?.id==='ballerinaTakeWatch'&&units.length===5,'cargo checkpoint resumes before taking watch');
 await chapterInteract('ballerinaTakeWatch');
 check(quest.ballerinaWatchTaken&&scene==='ballerina_deck'&&units.length===5&&!units.some(u=>u.id==='guapo'),'original two-person watch is ordered without inventing an El Guapo release');
 check(Ballerina.goal()==='The watch is set. The Ballerina sails up the coast.','original coastal-watch outcome is retained');
 check(JSON.stringify({hp,uses,potions,mendUses,inventory})===resources,'signing on and setting watch preserve resources and equipment');
 check(save(true)&&readSave()?.quest.ballerinaWatchTaken,'Ballerina checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Ballerina checkpoint round trips');snapshot('chapter-fifty-complete');
 check(['corentyn-arrival-card','ballerina-castoff-card','ballerina-guard-contract','ballerina-cargo-lashings','ballerina-pirate-warning','ballerina-watch-orders'].every(n=>capturedFrames.has(n)),'original arrival, castoff, guard contract, lashings and watch dialogue rendered');
 check(errors.length===0,'no Ballerina bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Ballerina stays within memory budget');Native.log('CHAPTER FIFTY METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER FIFTY');
}

async function runChapterFiftyOneChecks(){
 check(quest.ballerinaWatchTaken&&!quest.rachikanComplete,'Ballerina watch checkpoint enters the Rachikan raid');await chapterInteract('rachikanLand');
 check(quest.rachikanReached&&scene==='rachikan_ruins'&&units.length===5&&!units.some(u=>u.id==='guapo'),'five companions land at Rachikan while El Guapo remains absent');check(Rachikan.npcs().length===4&&Rachikan.npcs().every(n=>!n.pose),'four original courtyard defenders guard the storehouse');snapshot('rachikan-coastal-ruins');
 await chapterInteract('rachikanSurvey');check(quest.rachikanSurveyed&&Rachikan.target()?.id==='rachikanRaid','scouting precedes the courtyard raid');check(save(true),'scouted Rachikan checkpoint persists');const partial=JSON.stringify(capture());resume();check(JSON.stringify(capture())===partial&&units.length===5&&Rachikan.target()?.id==='rachikanRaid','scouted Rachikan checkpoint restores the five-member raid');
 const pirateAtlas=NATIVE_ART.enemies.rachikan_pirate.atlas,loadsBefore=Native.metrics().atlasLoads?.[pirateAtlas]||0;await chapterInteract('rachikanRaid');
 check(battle?.kind==='rachikan_raid'&&battle.enemies.length===4&&battle.enemies.every((e,i)=>e.id==='rachikan_pirate'&&e.hp===21&&e.max===21&&e.shortName==='Pirate '+(i+1)),'raid uses the original four twenty-one-HP defenders');check(STATS.rachikan_pirate.ac===14&&STATS.rachikan_pirate.atk===5&&STATS.rachikan_pirate.dmg.join(',')==='1,6,2'&&battle.enemies.every(e=>e.intent.move==='Strike'&&e.intent.extra===0&&e.intent.physical),'original pirate attack, armor, damage dice and physical strike tactics');
 await chapterFight('rachikan_raid');check(quest.rachikanRaidWon&&!quest.rachikanComplete&&units.length===5&&Rachikan.npcs().every(n=>n.pose==='prone'),'raid victory leaves all four courtyard pirates fallen before the count');snapshot('rachikan-fallen-pirates');
 const resources=JSON.stringify({hp,uses,potions,mendUses,inventory});await chapterInteract('rachikanCount');check(quest.rachikanComplete&&units.length===1&&units[0].id==='draymus','forty dead are counted and Draymus alone remains at the ruins');check(JSON.stringify({hp,uses,potions,mendUses,inventory})===resources,'counting the dead preserves resources and leaves the original aftermath unresolved');
 check(save(true)&&readSave()?.quest.rachikanComplete,'Rachikan aftermath checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw&&units.length===1&&units[0].id==='draymus','Rachikan aftermath checkpoint restores solo Draymus');snapshot('chapter-fifty-one-complete');
 check(capturedFrames.has('rachikan-pirate-cutlass'),'original pirate cutlass attack frame rendered');check(errors.length===0,'no Rachikan bridge errors');const m=Native.metrics();check(!m.atlasLoads||m.atlasLoads[pirateAtlas]===loadsBefore+1,'ARM Rachikan combat atlas loads once throughout the raid');check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Rachikan raid stays within memory budget');Native.log('CHAPTER FIFTY ONE METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER FIFTY ONE');
}

async function runChapterFiftyTwoChecks(){
 check(quest.rachikanComplete&&!quest.pezzackComplete&&scene==='rachikan_ruins'&&units.length===1&&units[0].id==='draymus','Rachikan checkpoint leaves Draymus at the ruins before company departs');const resources=JSON.stringify({hp,uses,potions,mendUses,inventory}),roster=JSON.stringify(quest.activeRoster);
 await chapterInteract('pezzackDepartRachikan');check(quest.pezzackReached&&scene==='pezzack_manse'&&units.length===4&&!units.some(u=>['guapo','draymus'].includes(u.id))&&units[0].id!=='draymus','later Pezzack restores four departing companions while Guapo and Draymus remain absent');
 check(NextChapter.rosterOverride()===null&&scenes.western_star_pezzack.points.some(p=>p.id==='voyageRest')&&Pezzack.mapImage()?.nativeScene==='pezzack_manse','later manse stays separate from the earlier Western Star Pezzack visit');check(JSON.stringify({hp,uses,potions,mendUses,inventory})===resources,'Pezzack departure performs no extra rest or recovery');snapshot('pezzack-governors-manse');
 await chapterInteract('pezzackWatchDragon');check(quest.pezzackManseBurned&&Pezzack.mapImage()?.nativeScene==='pezzack-manse-ruined'&&Pezzack.npcs().length===3&&Pezzack.target()?.id==='pezzackFreePrisoners','Bruce dragon attack burns manse while three prisoners remain in holding wing');snapshot('pezzack-burning-manse');
 check(save(true)&&readSave()?.quest.pezzackManseBurned,'burned manse checkpoint persists before prisoner evacuation');const burned=JSON.stringify(capture());resume();check(JSON.stringify(capture())===burned&&Pezzack.npcs().length===3&&Pezzack.target()?.id==='pezzackFreePrisoners','burned checkpoint resumes three prisoners without repeating dragon attack');
 await chapterInteract('pezzackFreePrisoners');check(quest.pezzackPrisonersFreed&&Pezzack.npcs().length===0&&Pezzack.nativeStage().evacuation===null,'all three prisoners finish original timed bridge evacuation before Strix');snapshot('pezzack-prisoners-safe');
 await chapterInteract('pezzackWatchStrix');check(quest.pezzackStrixSeen&&Pezzack.target()?.id==='pezzackTeleport','Strix assault opens only after the last prisoner escapes');snapshot('pezzack-strix-assault');
 await chapterInteract('pezzackTeleport');check(quest.pezzackComplete&&scene==='pezzack_egorian'&&units.length===4&&!units.some(u=>['guapo','draymus'].includes(u.id))&&Pezzack.mapImage()?.nativeScene==='egorian_hotel_barato','company teleports to original Egorian hotel with four companions');check(JSON.stringify({hp,uses,potions,mendUses,inventory})===resources&&JSON.stringify(quest.activeRoster)===roster,'return preserves source health resources equipment and active roster without recovery');
 check(save(true)&&readSave()?.quest.pezzackComplete,'Pezzack return checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw&&units.length===4,'Pezzack return checkpoint round trips with absent companions');snapshot('chapter-fifty-two-complete');
 checkStaging(['pezzack-dragon-flight','pezzack-dragon-fire','pezzack-strix-flight','pezzack-fire-journey','pezzack-return-home'],['pezzack-prisoner-bridge','pezzack-prisoners-last'],'original dragon fire bridge evacuation Strix and journey artwork rendered');check(errors.length===0,'no Pezzack bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Pezzack stays within memory budget');Native.log('CHAPTER FIFTY TWO METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER FIFTY TWO');
}

async function holdBellflowerRound(dismissAfter=true){
 check(battle?.kind==='bellflower_boarding','original Bellflower boarding encounter');const encounter=battle;
 // The recovery tests can rejoin after the opening has already played.
 if(battle.reveal)await checkInitiative('bellflower-boarding');
 snapshot('bellflower-boarding-combat');
 for(let count=0;count<16&&battle;count++){await until(()=>!battle||!battle.busy,'Bellflower guard turn');if(battle)await chooseAction('guard');}
 check(!battle&&quest.bellflowerHeld&&encounter.round===1,'original first-round hold triggers retreat');
 check(encounter.enemies.length===4&&encounter.enemies.every(e=>e.hp===19),'all four Bellflower rescuers remain alive after guarding');
 if(dismissAfter)await chapterDismiss();return encounter;
}
async function runChapterFiftyThreeChecks(){
 check(quest.pezzackComplete&&!quest.bellflowerBargeComplete,'returned Pezzack checkpoint enters Bellflower assignment');
 check(units.length===4&&!units.some(u=>u.id==='guapo'||u.id==='draymus'),'four companions return from Pezzack before Draymus rejoins');snapshot('bellflower-corrine-orders');
 await chapterInteract('bellflowerBrief');check(quest.bellflowerReached&&scene==='egorian_bellflower_barge'&&units.length===5&&units.some(u=>u.id==='draymus')&&!units.some(u=>u.id==='guapo'),'Draymus rejoins to host the party barge while El Guapo remains absent');
 check(BellflowerBarge.npcs().length===5&&BellflowerBarge.npcs().filter(n=>n.height===37).length===2,'original two captives and three guests appear before the party');snapshot('bellflower-party-barge');
 await chapterInteract('bellflowerPrepare');await chapterInteract('bellflowerHost');check(quest.bellflowerPrepared&&quest.bellflowerPartyStarted&&BellflowerBarge.npcs().filter(n=>n.id==='bellflower_boarder').length===2,'host signal brings the rescuers aboard');snapshot('bellflower-boarders-arrive');
 check(save(true),'party checkpoint saves');const partial=JSON.stringify(capture());resume();check(JSON.stringify(capture())===partial&&BellflowerBarge.target()?.id==='bellflowerBoarders'&&units.length===5,'party checkpoint resumes before the boarding encounter');
 const before=hp.draymus;await chapterInteract('bellflowerBoarders');
 check(battle.enemies.length===4&&battle.enemies.every(e=>e.id==='bellflower_boarder'&&e.hp===19&&e.max===19),'original four nineteen-HP rescuers board the barge');
 check(hp.draymus===Math.min(Math.max(1,before),5),'source wounds Draymus to at most five HP before combat');const position=battle.returnPosition.slice();
 await holdBellflowerRound();check(units[0].x===position[0]&&units[0].y===position[1]&&units[0].dir===position[2]&&BellflowerBarge.npcs().length===0,'captives escape and company returns to the encounter position');snapshot('bellflower-rescue-aftermath');
 await chapterInteract('bellflowerRecall');check(quest.bellflowerBargeComplete&&scene==='egorian_migos_hideaway'&&units.length===5&&!units.some(u=>u.id==='guapo'),'Jason recalls five companions to Migos Street after the trap fails');
 check(BellflowerBarge.goal()==='The company has retreated. The Bellflower Network freed many captives.','source failed-trap outcome remains intact');
 check(save(true)&&readSave()?.quest.bellflowerBargeComplete,'Bellflower barge checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Bellflower barge checkpoint round trips');snapshot('chapter-fifty-three-complete');
 checkStaging(['bellflower-assignment','bellflower-rescuer-attack','bellflower-migos-recall-card'],['bellflower-captives-rescued','bellflower-word-of-recall'],'original assignment, rescuer attack, captive escape and recall rendered');
 check(errors.length===0,'no Bellflower barge bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Bellflower barge stays within memory budget');Native.log('CHAPTER FIFTY THREE METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER FIFTY THREE');
}

async function runChapterFiftyFourChecks(){
 check(quest.bellflowerBargeComplete&&!quest.bellflowerBarnComplete,'Migos recall checkpoint enters the Bellflower barn lead');const resources=JSON.stringify({hp,uses,potions,mendUses,inventory});await chapterInteract('bellflowerBarnLead');
 check(quest.bellflowerBarnReached&&scene==='egorian_bellflower_barn'&&units.length===5&&!units.some(u=>u.id==='guapo'),'original five wounded companions reach the barn without El Guapo');check(BellflowerBarn.mapImage()?.nativeScene==='egorian_bellflower_barn'&&BellflowerBarn.npcs().length===0,'intact safehouse appears before the scripted siege');snapshot('bellflower-barn-intact');
 await chapterInteract('bellflowerBarnScout');check(quest.bellflowerBarnScouted&&!quest.bellflowerBarnLeveled,'scouting preserves both escape routes before demolition');check(save(true),'scouted barn checkpoint persists');const partial=JSON.stringify(capture());resume();check(JSON.stringify(capture())===partial&&BellflowerBarn.target()?.id==='bellflowerBarnSummon','scouted barn checkpoint restores the summon gate');
 await chapterInteract('bellflowerBarnSummon');check(quest.bellflowerBarnLeveled&&!quest.bellflowerBarnComplete&&BellflowerBarn.mapImage()?.nativeScene==='bellflower-barn-ruined'&&BellflowerBarn.npcs().length===0&&!battle,'original elementals level the safehouse while agents escape');snapshot('bellflower-barn-ruins');check(save(true),'leveled barn checkpoint persists');const leveled=JSON.stringify(capture());resume();check(JSON.stringify(capture())===leveled&&BellflowerBarn.mapImage()?.nativeScene==='bellflower-barn-ruined','leveled barn reload retains ruined artwork');
 await chapterInteract('bellflowerBarnAftermath');check(quest.bellflowerBarnComplete&&BellflowerBarn.goal().includes('Most Bellflower agents escaped'),'original aftermath confirms most agents escaped');check(JSON.stringify({hp,uses,potions,mendUses,inventory})===resources,'barn sequence preserves barge injuries, spell uses, inventory and potions');check(save(true)&&readSave()?.quest.bellflowerBarnComplete,'Bellflower barn checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Bellflower barn checkpoint round trips');snapshot('chapter-fifty-four-complete');
 checkStaging(['bellflower-barn-elementals-rise'],['bellflower-barn-agents-flee','bellflower-barn-collapse','bellflower-barn-elementals-fade'],'original elemental rise, side-lane escape, collapse crossfade and fade rendered');check(errors.length===0,'no Bellflower barn bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Bellflower barn including 2.6 MB elemental atlas stays within memory budget');Native.log('CHAPTER FIFTY FOUR METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER FIFTY FOUR');
}

// Exercise the real native draw routes without advancing or saving campaign state.
function runJamalArtChecks() {
  check(COMBAT_IDLES.jamal.src==='jamal-lore-v3.png','JMal combat uses the current red-skinned armored character sheet');
  const previous={units,battle,clock,hp:hp.jamal,hadHp:Object.hasOwn(hp,'jamal')};
  try {
    Native.scope('world');box(0,0,640,480,'#0b1018');
    text(18,12,'J\'MAL - CURRENT WALKING AND PORTRAIT');
    for(const [row,dir]of ['up','down','left','right'].entries()){
      text(12,65+row*82,dir.toUpperCase());
      for(let frame=0;frame<4;frame++)sprite('jamal',120+frame*85,116+row*82,dir,frame*.1);
    }
    Native.blit('portraits',470,55,NATIVE_ART.partyRows.jamal*128,0,128,180);
    text(442,253,'WORLD NPC');drawChapterNPC({id:'jamal',x:512,y:300,dir:'down'});
    text(442,366,'FALLEN NPC');drawChapterNPC({id:'jamal',x:526,y:386,pose:'prone'});
    Native.snapshot('jamal-current-world-and-portrait');
    units=[0,1,2].map(()=>({id:'jamal',x:0,y:0,dir:'right',idleOffset:0}));
    battle={kind:'native_art_audit',enemies:[{id:'cultist',hp:10}],animation:null};hp.jamal=Number.isFinite(previous.hp)?Math.max(1,previous.hp):1;
    const paint=(title)=>{Native.scope('combat');Native.background('combat',0);text(18,20,title);};
    paint('J\'MAL - THREE CURRENT COMBAT IDLE POSES');
    for(let i=0;i<3;i++){clock=[.01,.53,1.57][i];drawCombatActor(units[i]);}
    Native.snapshot('jamal-current-combat-idle');
    paint('J\'MAL - CURRENT ATTACK WINDUP / STRIKE / RECOVERY');
    for(let i=0;i<3;i++){battle.animation={actor:units[i],target:battle.enemies[0],type:'attack',hit:true,start:performance.now()-[100,450,800][i],duration:1000};drawCombatActor(units[i]);}
    Native.snapshot('jamal-current-combat-attack');
    battle.animation=null;hp.jamal=0;paint('J\'MAL - CURRENT FALLEN COMBAT POSE');drawCombatActor(units[1]);
    Native.snapshot('jamal-current-combat-fallen');
  }finally{units=previous.units;battle=previous.battle;clock=previous.clock;if(previous.hadHp)hp.jamal=previous.hp;else delete hp.jamal;}
  check(units===previous.units&&battle===previous.battle&&clock===previous.clock&&hp.jamal===previous.hp&&Object.hasOwn(hp,'jamal')===previous.hadHp,'JMal visual audit preserves the campaign state');
}

async function runChapterFiftyFiveChecks(){
 check(quest.bellflowerBarnComplete&&!quest.sethicMansionComplete&&scene==='egorian_bellflower_barn','demolished barn checkpoint enters Crown sacrifice summons');
 await chapterInteract('sethicMansionOrders');check(quest.sethicMansionReached&&scene==='egorian_sethic_mansion'&&units.length===5&&!units.some(u=>u.id==='guapo'),'five companions enter mansion with Sethic to be taken alive');check(SethicMansion.npcs().filter(n=>n.id==='egorian_bodyguard'&&n.height===58).length===2,'two original mansion guards hold the hall');snapshot('sethic-mansion-hall');
 await chapterInteract('sethicMansionGuards');check(battle?.kind==='sethic_mansion_guards'&&battle.enemies.length===2&&battle.enemies.every(e=>e.id==='egorian_bodyguard'&&!e.resolve&&e.max===STATS.egorian_bodyguard.hp),'original two guards retain existing combat stats');await chapterFight('sethic_mansion_guards');check(quest.sethicMansionGuardsDown&&SethicMansion.npcs().length===0,'guards secured before cellar opens');
 await chapterInteract('sethicMansionCellar');check(quest.sethicMansionCellarEntered&&scene==='egorian_sethic_cellar'&&SethicMansion.npcs()[0]?.id==='bob'&&SethicMansion.npcs()[0].pose==='prone'&&SethicMansion.npcs()[0].height===45,'company finds original unresponsive Bob prone in cellar');snapshot('sethic-cellar-bob');
 check(save(true)&&readSave()?.quest.sethicMansionCellarEntered,'cellar rescue checkpoint persists');const cellar=JSON.stringify(capture());resume();check(JSON.stringify(capture())===cellar&&SethicMansion.target()?.id==='sethicMansionFindBob','cellar checkpoint resumes with Bob still awaiting rescue');
 await chapterInteract('sethicMansionFindBob');check(quest.sethicMansionBobFreed&&SethicMansion.npcs().length===0,'Bob freed from chains while source leaves him unresponsive');await chapterInteract('sethicMansionWait');check(quest.sethicMansionWaited&&scene==='egorian_sethic_mansion'&&SethicMansion.npcs()[0]?.id==='sethic'&&!SethicMansion.npcs()[0].pose,'Bob carried clear before paracount returns');snapshot('sethic-awaiting-capture');
 await chapterInteract('sethicMansionDuel');check(battle?.kind==='sethic_mansion_duel'&&battle.enemies.length===1&&battle.enemies[0].id==='sethic'&&battle.enemies[0].max===48&&battle.enemies[0].resolve===true,'Sethic duel uses forty-eight resolve and original trickster stats');
 await checkInitiative();for(let n=0;n<40&&battle&&(!capturedFrames.has('sethic-arcane-bolt-attempt')||!capturedFrames.has('sethic-hidden-dagger'));n++){await until(()=>!battle||!battle.busy,'Sethic guarded opening');if(!battle||(capturedFrames.has('sethic-arcane-bolt-attempt')&&capturedFrames.has('sethic-hidden-dagger')))break;await chooseAction('guard');}check(capturedFrames.has('sethic-arcane-bolt-attempt')&&capturedFrames.has('sethic-hidden-dagger'),'guarded opening preserves odd-round arcane and even-round dagger attacks');await chapterFight('sethic_mansion_duel');
 check(quest.sethicMansionSethicDown&&SethicMansion.npcs()[0].pose==='prone'&&!quest.sethicMansionBound,'Sethic falls alive with stabilization still pending');snapshot('sethic-subdued-alive');check(save(true)&&readSave()?.quest.sethicMansionSethicDown,'subdued Sethic checkpoint persists');const down=JSON.stringify(capture());resume();check(JSON.stringify(capture())===down&&SethicMansion.target()?.id==='sethicMansionBind','subdued checkpoint resumes before restraint');
 const before={jason:hp.jason,draymus:hp.draymus},other=JSON.stringify(CORE.filter(id=>!['jason','draymus'].includes(id)).map(id=>hp[id])),resources=JSON.stringify({uses,potions,mendUses,inventory});await chapterInteract('sethicMansionBind');check(quest.sethicMansionBound&&hp.jason===Math.max(1,before.jason)&&hp.draymus===Math.max(1,before.draymus),'Jason stabilizes and Draymus casts Feeblemind with source minimum-one recovery only');check(JSON.stringify(CORE.filter(id=>!['jason','draymus'].includes(id)).map(id=>hp[id]))===other&&JSON.stringify({uses,potions,mendUses,inventory})===resources,'restraint preserves other wounds spell uses supplies and equipment');
 await chapterInteract('sethicMansionPack');check(quest.sethicMansionComplete&&quest.sethicMansionBound&&quest.sethicMansionBobFreed&&scene==='egorian_sethic_mansion'&&units.length===5&&SethicMansion.goal()==='Sethic is alive and in custody. Bob has been freed.','Sethic secured alive for pilgrimage while Bob still needs help');
 check(save(true)&&readSave()?.quest.sethicMansionComplete,'Sethic mansion checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw&&units.length===5,'Sethic mansion custody checkpoint round trips');snapshot('chapter-fifty-five-complete');check(['sethic-crown-sacrifice-choice','sethic-paracount-returns','sethic-arcane-bolt-attempt','sethic-hidden-dagger','sethic-feeblemind-restraint'].every(n=>capturedFrames.has(n)),'original Crown choice return card trickster attacks and Feeblemind restraint rendered');check(errors.length===0,'no Sethic mansion bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Sethic mansion stays within memory budget');Native.log('CHAPTER FIFTY FIVE METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER FIFTY FIVE');
}

async function runChapterFiftySixChecks(){
 check(quest.sethicMansionComplete&&!quest.vyreWishComplete,'Sethic custody checkpoint enters El Guapo lead to Vyre');
 const resources=JSON.stringify({hp,uses,potions,mendUses,inventory});await chapterInteract('vyreWishDepart');
 check(quest.vyreWishReached&&scene==='vyre_wish_room'&&units.length===1&&units[0].id==='guapo','El Guapo alone reaches Manticce while the company guards Sethic');
 check(VyreWish.mapImage()?.nativeScene==='vyre_wish_room'&&VyreWish.npcs().some(n=>n.id==='manticce'&&n.height===59)&&VyreWish.npcs().find(n=>n.id==='bob').pose==='prone','original Manticce and unresponsive Bob appear in the meeting room');snapshot('vyre-manticce-meeting');
 await chapterInteract('vyreWishRequest');check(quest.vyreWishGranted&&!quest.vyreBobHealed&&VyreWish.target()?.id==='vyreWishUse','Manticce grants the Wish for Bob without inventing an item or charge');
 check(save(true),'granted Wish checkpoint saves');const granted=JSON.stringify(capture());resume();check(JSON.stringify(capture())===granted&&units.length===1&&units[0].id==='guapo'&&VyreWish.target()?.id==='vyreWishUse','granted Wish checkpoint restores solo El Guapo before casting');
 await chapterInteract('vyreWishUse');const bob=VyreWish.npcs().find(n=>n.id==='bob');check(quest.vyreBobHealed&&!quest.vyreWishComplete&&bob.pose===null&&bob.height===46&&bob.x===542&&bob.y===200,'original Wish brings Bob to his feet before conversation');snapshot('vyre-bob-recovered');
 check(save(true),'healed Bob checkpoint saves');const healed=JSON.stringify(capture());resume();check(JSON.stringify(capture())===healed&&VyreWish.target()?.id==='vyreWishHearBob','healed Bob checkpoint resumes before his first words');
 await chapterInteract('vyreWishHearBob');check(quest.vyreWishComplete&&VyreWish.goal()==='Bob Applewood has recovered.'&&units.length===1&&units[0].id==='guapo','Bob speaks to El Guapo and completes the source recovery');
 check(JSON.stringify({hp,uses,potions,mendUses,inventory})===resources,'Bob recovery changes no party health, spell uses, supplies or equipment');
 check(save(true)&&readSave()?.quest.vyreWishComplete,'Vyre Wish checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Vyre Wish checkpoint round trips');snapshot('chapter-fifty-six-complete');
 checkStaging(['vyre-wish-casting'],['vyre-bob-rising'],'original wish spark field and gradual Bob rise rendered');check(errors.length===0,'no Vyre Wish bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Vyre Wish stays within memory budget');Native.log('CHAPTER FIFTY SIX METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER FIFTY SIX');
}

async function runChapterFiftySevenChecks(){
 check(quest.vyreWishComplete&&!quest.barrowTrailComplete,'Vyre Wish checkpoint enters the Barrowood pilgrimage');const stock=potions,equipment=JSON.stringify(inventory);await chapterInteract('barrowDepart');
 check(quest.barrowRoadReached&&scene==='barrow_road'&&units.length===5&&!units.some(u=>u.id==='guapo'),'company rejoins for the five-member trail roster');check(CORE.every(id=>hp[id]===STATS[id].hp&&uses[id]===0)&&mendUses===2&&quest.mosswaterSpent===0&&quest.dragonHelmSpent===0&&potions===stock&&JSON.stringify(inventory)===equipment,'source full departure recovery resets health spells and gifts while preserving potions and equipment');snapshot('barrow-pilgrim-road');
 for(let i=1;i<=3;i++){await chapterInteract('barrowStone'+i);check(quest.barrowStones===i,'individual trail stone '+i+' marked');}check(BarrowTrail.target()?.id==='barrowScoutFight'&&BarrowTrail.npcs().length===3,'three Reclamation scouts block progress after the third stone');snapshot('barrow-three-blood-marks');await chapterInteract('barrowScoutFight');check(battle.enemies.length===3&&battle.enemies.every(e=>e.id==='kantaria_guard'),'original three-scout encounter');await chapterFight('barrow_scouts');check(quest.barrowScoutsDefeated&&quest.barrowStones===3,'scout victory reopens the fourth stone');
 for(let i=4;i<=6;i++){await chapterInteract('barrowStone'+i);check(quest.barrowStones===i,'individual trail stone '+i+' marked');}await chapterInteract('barrowEnterGrove');check(quest.barrowGroveReached&&scene==='barrow_grove','sixth stone opens the old grove');snapshot('barrow-old-grove');
 for(let i=7;i<=9;i++){await chapterInteract('barrowStone'+i);check(quest.barrowStones===i,'individual trail stone '+i+' marked');}check(BarrowTrail.target()?.id==='barrowGuardianFight'&&BarrowTrail.npcs().length===3,'two paladins and druid block progress after the ninth stone');check(save(true),'nine-stone checkpoint persists');const partial=JSON.stringify(capture());resume();check(JSON.stringify(capture())===partial&&BarrowTrail.target()?.id==='barrowGuardianFight','nine-stone checkpoint restores the guardian gate');snapshot('barrow-nine-stones-guardians');
 await chapterInteract('barrowGuardianFight');check(battle.enemies.length===3&&battle.enemies[0].id==='barrow_druid'&&battle.enemies[0].hp===32&&battle.enemies.slice(1).every(e=>e.id==='fastness_paladin'),'original druid and two Reclamation paladins');await checkInitiative();
 for(let n=0;n<20&&battle&&!['barrow-druid-thorn-volley','barrow-druid-oak-staff'].every(name=>capturedFrames.has(name));n++){await until(()=>!battle||!battle.busy,'druid phase guard turn');if(!battle)break;const actor=activeUnit();if(!actor){await pause();continue;}const low=units.map(u=>u.id).sort((a,b)=>hp[a]/STATS[a].hp-hp[b]/STATS[b].hp)[0],healing=hp[low]<STATS[low].hp*.5,action=healing&&actor.id==='jason'&&mendUses&&commands().some(r=>r[0]==='mend')?'mend':healing&&potions?'potion':'guard';await chooseAction(action,low);}
 check(['barrow-druid-thorn-volley','barrow-druid-oak-staff'].every(name=>capturedFrames.has(name)),'original druid odd-round thorn volley and even-round oak staff rendered through buttons');await chapterFight('barrow_guardians');check(quest.barrowGuardiansDefeated&&quest.barrowStones===9,'guardian victory reopens the tenth stone');
 for(let i=10;i<=13;i++){await chapterInteract('barrowStone'+i);check(quest.barrowStones===i,'individual trail stone '+i+' marked');}snapshot('barrow-thirteen-blood-marks');await chapterInteract('barrowFinalApproach');check(quest.barrowTrailComplete&&quest.barrowStones===13&&units.length===5,'thirteen marks complete the trail before the fourteenth-stone covenant');check(save(true)&&readSave()?.quest.barrowTrailComplete,'Barrowood trail checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Barrowood trail checkpoint round trips');snapshot('chapter-fifty-seven-complete');check(errors.length===0,'no Barrowood trail bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Barrowood trail stays within memory budget');Native.log('CHAPTER FIFTY SEVEN METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER FIFTY SEVEN');
}

async function fightCovenantChecks(){
 check(battle?.kind==='barrow_malix','original rogue Asmodean encounter');const encounter=battle;
 // The recovery tests can rejoin after the opening has already played.
 if(battle.reveal)await checkInitiative('covenant-malix');
 snapshot('covenant-malix-combat');
 for(let count=0;count<150&&battle;count++){
  await until(()=>!battle||!battle.busy,'Covenant combat turn');if(!battle)break;const actor=activeUnit();if(!actor){await pause();continue;}
  const lowest=units.filter(u=>u.id!=='jason').map(u=>u.id).sort((a,b)=>hp[a]/STATS[a].hp-hp[b]/STATS[b].hp)[0];
  let action=!unarmedWeapon(actor.id)&&uses[actor.id]<SPECIAL[actor.id].uses?'special':'attack';if(hp[lowest]<STATS[lowest].hp*.5&&potions)action='potion';
  const cleric=battle.enemies.findIndex(e=>e.id==='fastness_cleric'&&e.hp>0),target=cleric>=0?cleric:battle.enemies.findIndex(e=>e.hp>0);await chooseAction(action,lowest,target);
 }
 await chapterDismiss();check(!battle&&quest.covenantBattleWon&&encounter.covenantJasonKilled&&hp.jason===0,'original fatal opening and rogue defeat leave Jason dead');return encounter;
}
async function runChapterFiftyEightChecks(){
 check(quest.barrowTrailComplete&&quest.barrowStones===13&&!quest.covenantComplete,'thirteen marked stones checkpoint enters final clearing');
 await chapterInteract('covenantArrive');check(quest.covenantReached&&scene==='barrow_covenant'&&units.length===5&&!units.some(u=>u.id==='guapo'),'five companions reach the fourteenth stone');snapshot('covenant-fourteenth-stone');
 await chapterInteract('covenantParley');check(quest.covenantLoyal,'Jason stands with the Queen before confronting Malix');await chapterInteract('covenantBattle');
 check(battle.enemies.length===3&&battle.enemies[0].id==='luthon_malix'&&battle.enemies[0].max===36&&battle.enemies[0].resolve&&battle.enemies.slice(1).every(e=>e.id==='fastness_cleric'&&e.max===25),'original Malix resolve and two rogue clerics enter combat');await fightCovenantChecks();
 check(units.length===4&&!units.some(u=>u.id==='jason'||u.id==='guapo')&&BarrowCovenant.npcs().some(n=>n.id==='jason'&&n.pose==='prone'),'Jason lies at the stone outside the surviving party roster');snapshot('covenant-jason-fallen');
 check(save(true),'post-battle covenant checkpoint saves');const dead=JSON.stringify(capture());resume();check(JSON.stringify(capture())===dead&&hp.jason===0&&units.length===4&&BarrowCovenant.target()?.id==='covenantSacrifice','dead Jason checkpoint restores sacrifice gate and four survivors');
 const others=JSON.stringify(CORE.filter(id=>id!=='jason').map(id=>hp[id])),resources=JSON.stringify({uses,potions,mendUses,inventory});
 await chapterInteract('covenantSacrifice');check(quest.covenantSacrificeMade&&quest.barrowStones===14&&BarrowCovenant.npcs().some(n=>n.id==='gorthoklekk')&&BarrowCovenant.npcs().some(n=>n.id==='bob'),'source sacrifice marks final stone and opens gate for human Gorthoklekk and Bob');snapshot('covenant-gorthoklekk-human');
 check(save(true),'fourteenth-stone checkpoint saves');const offered=JSON.stringify(capture());resume();check(JSON.stringify(capture())===offered&&quest.barrowStones===14&&units.length===4,'sacrifice checkpoint retains fourteen marks and dead Jason');
 await chapterInteract('covenantFiend');check(quest.covenantTrueForm&&quest.covenantClaimed&&BarrowCovenant.npcs().some(n=>n.id==='gorthoklekk_fiend'&&n.height===111)&&!BarrowCovenant.npcs().some(n=>n.id==='sethic'),'pit fiend reveals himself and claims Sethic while Bob remains safe');snapshot('covenant-pit-fiend');
 await chapterInteract('covenantAudience');check(quest.covenantQueenArrived&&BarrowCovenant.npcs().some(n=>n.id==='abrogail')&&BarrowCovenant.npcs().some(n=>n.id==='contessa'),'Contessa and Queen arrive before ordering Jason raised');snapshot('covenant-royal-audience');
 await chapterInteract('covenantRaiseJason');check(quest.covenantJasonRaised&&hp.jason===Math.max(1,Math.ceil(STATS.jason.hp/2))&&units.length===5&&units.some(u=>u.id==='jason')&&!BarrowCovenant.npcs().some(n=>n.id==='jason'),'source Raise Dead returns Jason at half maximum health and rejoins formation without duplicates');
 await chapterInteract('covenantPromotion');check(quest.covenantComplete&&quest.barrowStones===14&&units.length===5&&!units.some(u=>u.id==='guapo'),'Queen names the five companions Bound Agents');
 check(JSON.stringify(CORE.filter(id=>id!=='jason').map(id=>hp[id]))===others&&JSON.stringify({uses,potions,mendUses,inventory})===resources,'rituals and narrative ring gift preserve other wounds and all equipment and supplies');
 check(save(true)&&readSave()?.quest.covenantComplete,'Barrowood covenant checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Barrowood covenant checkpoint round trips');snapshot('chapter-fifty-eight-complete');
 checkStaging(['covenant-fatal-spell-die','covenant-jason-fatal-spell','covenant-royal-portal'],['covenant-human-form-ritual','covenant-pit-fiend-reveal','covenant-jason-raised'],'original fatal opening, reveal, royal arrival and Raise Dead rendered');check(errors.length===0,'no Barrowood covenant bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Barrowood covenant stays within memory budget');Native.log('CHAPTER FIFTY EIGHT METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER FIFTY EIGHT');
}

async function runChapterFiftyNineChecks(){
 check(quest.covenantComplete&&!quest.menadorComplete,'renewed covenant checkpoint enters Corrine report');const resources=JSON.stringify({hp,uses,potions,mendUses,inventory,mosswaterSpent:quest.mosswaterSpent,dragonHelmSpent:quest.dragonHelmSpent}),guests=BarrowCovenant.npcs();check(Menador.npcs().length===guests.length+1&&Menador.npcs().some(n=>n.id==='corrine'&&n.height===58),'Corrine joins the original covenant clearing cast');
 await chapterInteract('menadorBrief');check(quest.menadorBriefed&&!quest.menadorReached&&Menador.target()?.id==='menadorDepart','Corrine reports Westcrown Kintargo and the Queen demand before departure');snapshot('menador-corrine-report');check(save(true),'Corrine report checkpoint persists');const brief=JSON.stringify(capture());resume();check(JSON.stringify(capture())===brief&&Menador.target()?.id==='menadorDepart','report checkpoint restores the departure gate');
 await chapterInteract('menadorDepart');check(quest.menadorReached&&scene==='menador_pass'&&units.length===5&&!units.some(u=>u.id==='guapo')&&Menador.npcs().length===0,'five companions travel the original empty mountain pass');check(Menador.points().map(p=>p.id).join(',')==='menadorMeeting,menadorKeep','meeting and optional keep overlook are both open');snapshot('menador-mountain-pass');await chapterInteract('menadorKeep');check(quest.menadorKeepSeen&&!quest.menadorComplete&&Menador.points().map(p=>p.id).join(',')==='menadorMeeting','optional overlook explains ruined Keep without completing the meeting');snapshot('menador-keep-overlook');check(save(true),'Menador overlook checkpoint persists');const pass=JSON.stringify(capture());resume();check(JSON.stringify(capture())===pass,'Menador overlook checkpoint round trips');
 await chapterInteract('menadorMeeting');check(quest.menadorComplete&&JSON.stringify({hp,uses,potions,mendUses,inventory,mosswaterSpent:quest.mosswaterSpent,dragonHelmSpent:quest.dragonHelmSpent})===resources,'dated meeting completes without inventing combat outcome recovery or resource changes');check(save(true)&&readSave()?.quest.menadorComplete,'Menador checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Menador checkpoint round trips');snapshot('chapter-fifty-nine-complete');check(['menador-childhood-illustration','menador-childhood-second-page','menador-meeting-date'].every(n=>capturedFrames.has(n)),'original illustrated childhood pages and unillustrated dated card rendered');check(errors.length===0,'no Menador bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Menador stays within memory budget');Native.log('CHAPTER FIFTY NINE METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER FIFTY NINE');
}

async function runChapterSixtyChecks(){
 check(quest.menadorComplete&&!quest.tathlumHuntComplete&&scene==='menador_pass','Menador checkpoint enters the Tathlum orders');await chapterInteract('tathlumReturn');check(scene==='tathlum_orders'&&quest.tathlumOrdersReached&&units.length===5&&!units.some(u=>u.id==='guapo'),'five companions return to original Egorian court for orders');await chapterInteract('tathlumReceiveOrders');check(quest.tathlumBriefed,'Lieutenant Colonel promotion and stronger Tathlum ingredient orders received');const stock=potions;
 await chapterInteract('tathlumDepartNidal');check(scene==='gheistano_road'&&quest.tathlumBorderReached&&CORE.every(id=>hp[id]===STATS[id].hp&&uses[id]===0)&&mendUses===2&&quest.mosswaterSpent===0&&quest.dragonHelmSpent===0&&potions===stock&&SPECIAL.jason.uses===0,'source departure fully recovers company and charges without adding potions or Jason powers');snapshot('tathlum-gheistano-patrol');
 await chapterInteract('tathlumSpotPatrol');check(quest.tathlumPatrolSpotted&&TathlumHunt.npcs().length===2,'two moving Nidalese patrol figures spotted before skirting the road');await chapterInteract('tathlumSkirtPatrol');check(quest.tathlumNidalReached&&scene==='nidal_hunt_village','company passes patrol under cover and reaches village');snapshot('tathlum-nidal-village');await chapterInteract('tathlumThrall');check(quest.tathlumThrallMade&&TathlumHunt.npcs().find(n=>n.id==='citizen-nidal-thrall').y===130,'original thrall is made and sent toward the giant trail');await chapterInteract('tathlumFollowThrall');snapshot('tathlum-last-giant-attack');await chapterInteract('tathlumExamineAttack');check(quest.tathlumAttackExamined,'Reese finds the uphill tracks at the actual attack site');await chapterInteract('tathlumTrack');check(scene==='nidal_giant_lair'&&quest.tathlumLairReached&&units.length===5&&TathlumHunt.npcs().length===1,'five companions reach cave before the bait draws giants out');
 await chapterInteract('tathlumBait');check(quest.tathlumBaitSet&&units.length===1&&units[0].id==='freya'&&TathlumHunt.npcs().length===3,'thrall draws three giants out and Freya takes them one at a time');snapshot('tathlum-three-giants');
 for(let i=1;i<=3;i++){check((quest.tathlumDuels??0)===i-1&&units.length===1&&units[0].id==='freya','solo Freya enters cave-giant duel '+i);const duelHealth=hp.freya;await chapterInteract('tathlumDuel');check(hp.freya===duelHealth,'source starts duel '+i+' without inter-duel recovery');check(battle?.kind==='tathlum_giant_duel'&&battle.enemies.length===1&&battle.enemies[0].max===13&&battle.enemies[0].name==='Cave Giant '+i,'original thirteen-HP cave giant '+i);if(i===1){await checkInitiative();for(let n=0;n<8&&battle&&!capturedFrames.has('tathlum-giant-club');n++){await until(()=>!battle||!battle.busy,'giant guarded opening');if(!battle||capturedFrames.has('tathlum-giant-club'))break;await chooseAction('guard');}check(capturedFrames.has('tathlum-giant-club'),'guarded opening renders giant club before a lucky Freya critical');}await chapterFight('tathlum_giant_duel');check(quest.tathlumDuels===i&&TathlumHunt.npcs().filter(n=>n.pose==='prone').length===i,'duel '+i+' increments numeric count and leaves exact fallen-giant poses');if(i<3)check(units.length===1&&units[0].id==='freya','Freya remains alone between duels');else check(units.length===5&&!units.some(u=>u.id==='guapo'),'five companions regroup after third duel');check(save(true),'duel '+i+' checkpoint persists');const partial=JSON.stringify(capture());resume();check(JSON.stringify(capture())===partial&&(i<3?units.length===1:units.length===5),'duel '+i+' checkpoint restores its source roster');snapshot('tathlum-duel-'+i+'-aftermath');}
 check(TathlumHunt.target()?.id==='tathlumRunes'&&Inventory.items(quest,potions).some(i=>i.id==='championship_belt'&&i.description.includes('120 ft.')),'third victory awakens original Cave Giant belt rune before hunt report');await chapterInteract('tathlumRunes');check(quest.tathlumHuntComplete&&quest.tathlumDuels===3,'three duels complete the cave-giant hunt');check(save(true)&&readSave()?.quest.tathlumHuntComplete,'Tathlum hunt checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw&&units.length===5,'Tathlum hunt checkpoint round trips with five companions');snapshot('chapter-sixty-complete');checkStaging(['tathlum-lieutenant-colonel','tathlum-giant-club'],['tathlum-thrall-bait-run','tathlum-giants-emerge'],'source promotion bait run emergence and giant attack rendered');check(errors.length===0,'no Tathlum hunt bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Tathlum hunt stays within memory budget');Native.log('CHAPTER SIXTY METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER SIXTY');
}

async function runChapterSixtyOneChecks(){
 check(quest.tathlumHuntComplete&&!quest.darkrainInsideSkull,'finished cave-giant hunt checkpoint enters Dark Rain');
 await chapterInteract('darkrainLeaveNidal');check(quest.darkrainReached&&scene==='darkrain_pass'&&units.length===5&&!units.some(u=>u.id==='guapo'),'five companions reach the rainy pass without El Guapo');check(DarkRain.npcs().length===1&&DarkRain.npcs()[0].id==='wight_mother'&&DarkRain.npcs()[0].height===67,'original Wight Mother blocks the pass');snapshot('darkrain-wight-mother');
 await chapterInteract('darkrainMeetMother');check(quest.darkrainPact&&DarkRain.target()?.id==='darkrainClimb','source promise earns passage through the undead host');await chapterInteract('darkrainClimb');check(quest.darkrainSlopeReached&&scene==='darkrain_skull_slope'&&units.length===5,'company climbs into the original snowy skull approach');snapshot('darkrain-skull-slope');
 const coldHealth=JSON.stringify(hp);await chapterInteract('darkrainCold');check(quest.darkrainColdSeen&&units.length===1&&units[0].id==='reese'&&JSON.stringify(hp)===coldHealth,'Reese takes the solo hunt without invented recovery');snapshot('darkrain-solo-reese');
 check(save(true),'solo Reese checkpoint persists');const solo=JSON.stringify(capture());resume();check(JSON.stringify(capture())===solo&&units.length===1&&units[0].id==='reese'&&DarkRain.target()?.id==='darkrainHunt','solo hunt checkpoint restores Reese before combat');
 await chapterInteract('darkrainHunt');check(battle?.kind==='darkrain_bear_hunt'&&battle.enemies.length===1&&battle.enemies[0].id==='darkrain_bear'&&battle.enemies[0].max===19&&battlePosition(battle.enemies[0]).height===104,'original nineteen-HP dire polar bear confronts solo Reese');const position=battle.returnPosition.slice();
 await checkInitiative();for(let turn=0;turn<8&&battle&&!capturedFrames.has('darkrain-bear-attack');turn++){await until(()=>!battle||!battle.busy,'dire bear guarded opening');if(!battle||capturedFrames.has('darkrain-bear-attack'))break;await chooseAction('guard');}check(capturedFrames.has('darkrain-bear-attack'),'guarded opening renders original dire-bear attack before a lucky Reese critical');await chapterFight('darkrain_bear_hunt');
 check(quest.darkrainBearWon&&units.length===5&&!units.some(u=>u.id==='guapo')&&units[0].x===position[0]&&units[0].y===position[1]&&DarkRain.npcs()[0].pose==='prone','five companions regroup at encounter position with the full bear carcass');snapshot('darkrain-bear-carcass');
 const resources=JSON.stringify({hp,uses,potions,mendUses,inventory});await chapterInteract('darkrainMakeClothing');check(quest.darkrainClothed&&Inventory.items(quest,potions).some(i=>i.id==='polar_bear_winter_clothing')&&Inventory.items(quest,potions).some(i=>i.id==='polar_bear_carcass'),'source winter clothing and retained carcass become available');
 check(DarkRain.points().map(p=>p.id).join(',')==='darkrainReadGiant,darkrainReadWights','both frozen-undead clues can be inspected');await chapterInteract('darkrainReadGiant');check(quest.darkrainGiantInspected&&!quest.darkrainWightsInspected&&DarkRain.goal()==='Inspect the frozen undead [1/2]','giant inspection leaves frozen wights pending');snapshot('darkrain-giant-ward');check(save(true),'partial undead inspection checkpoint persists');const clue=JSON.stringify(capture());resume();check(JSON.stringify(capture())===clue&&DarkRain.target()?.id==='darkrainReadWights'&&units.length===5,'partial clue checkpoint resumes with the second clue pending');
 await chapterInteract('darkrainReadWights');check(quest.darkrainWightsInspected&&DarkRain.target()?.id==='darkrainReadSkull','both clues precede Draymus ward explanation');snapshot('darkrain-frozen-wights');await chapterInteract('darkrainReadSkull');check(quest.darkrainSkullSeen&&DarkRain.target()?.id==='darkrainThroughSkull','source Halt Undead explanation opens the dragon jaws');snapshot('darkrain-skull-ward');
 await chapterInteract('darkrainThroughSkull');check(quest.darkrainInsideSkull&&!quest.darkrainComplete&&scene==='darkrain_skull_passage'&&units.length===5&&DarkRain.npcs().length===0,'company enters ward-lit jaws while the later Frost Giant crossing stays pending');check(JSON.stringify({hp,uses,potions,mendUses,inventory})===resources,'clothing clues and passage preserve battle health and supplies');
 check(save(true)&&readSave()?.quest.darkrainInsideSkull,'Dark Rain skull checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Dark Rain skull checkpoint round trips');snapshot('darkrain-inside-jaws');snapshot('chapter-sixty-one-complete');
 check(['darkrain-pass-arrival-card','darkrain-slope-arrival-card','darkrain-jaws-arrival-card','darkrain-bear-attack'].every(n=>capturedFrames.has(n)),'original travel cards and dire bear attack rendered');check(errors.length===0,'no Dark Rain bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Dark Rain stays within memory budget');Native.log('CHAPTER SIXTY ONE METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER SIXTY ONE');
}

async function runChapterSixtyTwoChecks(){
 check(quest.darkrainInsideSkull&&!quest.skadiComplete,'skull passage checkpoint enters Skadi territory');const resources=JSON.stringify({hp,uses,potions,mendUses,inventory});await chapterInteract('skadiCrossFromSkull');check(quest.darkrainComplete&&quest.skadiYardReached&&units.length===5,'crossing completes Dark Rain and retains five companions');snapshot('skadi-settlement');await chapterInteract('skadiScout');await chapterInteract('skadiCover');check(units.map(u=>u.id).join(',')==='freya,jamal,reese'&&SkadiParley.npcs().some(n=>n.id==='draymus'),'Draymus remains behind while original three-person approach begins');snapshot('skadi-yard-diversion');await pause();Port.tick(.35);snapshot('skadi-diversion-drift');check(save(true),'covered approach checkpoint persists');const covered=JSON.stringify(capture());resume();check(JSON.stringify(capture())===covered&&units.map(u=>u.id).join(',')==='freya,jamal,reese'&&SkadiParley.target()?.id==='skadiApproach','covered checkpoint restores three-person approach');await chapterInteract('skadiApproach');await chapterInteract('skadiParley');check(quest.skadiFeastReached&&scene==='frost_giant_hall'&&SkadiParley.npcs()[1].id==='skadi_guest_one','formal hearing opens with early feast guests');snapshot('skadi-early-feast');
 await chapterInteract('skadiArgument1',()=>0);check((quest.skadiArguments??0)===0&&SkadiParley.target()?.id==='skadiArgument1','weak first answer gives a hint without progress');for(const [i,answer]of [[1,1],[2,0],[3,2]]){await chapterInteract('skadiArgument'+i,()=>answer);check(quest.skadiArguments===i,'successful Skadi argument '+i+' saves count');check(save(true),'argument '+i+' checkpoint persists');const part=JSON.stringify(capture());resume();check(JSON.stringify(capture())===part,'argument '+i+' checkpoint round trips');if(i===2){check(SkadiParley.npcs()[1].id==='skadi_guest_one_late'&&SkadiParley.npcs()[2].id==='skadi_guest_two_late','guests change to original late-feast poses after two arguments');snapshot('skadi-late-feast');Port.tick(.35);snapshot('skadi-jamal-sway');}}
 check(!quest.skadiComplete&&SkadiParley.target()?.id==='skadiTerms','three arguments still require Skadi terms');await chapterInteract('skadiTerms');check(quest.skadiComplete&&!battle&&Inventory.items(quest,potions).filter(i=>i.id==='skadi_cultural_items').length===1,'Skadi grants passage and unspecified cultural items while remorhaz remains alive');check(JSON.stringify({hp,uses,potions,mendUses,inventory})===resources,'parley preserves health spell uses potions and equipped inventory');check(save(true)&&readSave()?.quest.skadiComplete,'Skadi parley checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Skadi parley checkpoint round trips');snapshot('chapter-sixty-two-complete');check(capturedFrames.has('skadi-persuasion-twenty'),'original persuasion result rendered');check(errors.length===0,'no Skadi parley bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Skadi parley stays within memory budget');Native.log('CHAPTER SIXTY TWO METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER SIXTY TWO');
}

async function runChapterSixtyThreeChecks(){
 check(quest.skadiComplete&&!quest.molthuneComplete&&scene==='frost_giant_hall','Skadi checkpoint enters Molthune descent');const resources=JSON.stringify({hp,uses,potions,mendUses,inventory});await chapterInteract('molthuneDepart');check(scene==='molthune_remorhaz_slope'&&quest.molthuneReached&&units.length===1&&units[0].id==='reese','Reese scouts original slope alone');snapshot('molthune-remorhaz-slope');
 await chapterInteract('molthuneScout');check(quest.molthuneScouted&&units.length===5&&!units.some(u=>u.id==='guapo')&&rollFx?.values[0]===2,'failed fixed scouting roll returns Reese to five companions without an injury mechanic');check(save(true),'scouted coffin checkpoint persists');const scouted=JSON.stringify(capture());resume();check(JSON.stringify(capture())===scouted&&units.length===5&&MolthuneCoffin.target()?.id==='molthuneBait','scouted checkpoint restores diversion gate');
 await chapterInteract('molthuneBait');check(quest.molthuneBaitSet&&!battle,'animated bear draws remorhaz away and leaves it alive');await chapterInteract('molthuneLift');check(quest.molthuneCoffinLifted&&Inventory.items(quest,potions).some(i=>i.id==='nidal_travel_coffin'),'original travel coffin becomes carried quest cargo');snapshot('molthune-coffin-carried');
 await chapterInteract('molthuneBreach');check(quest.molthuneBreach&&MolthuneCoffin.npcs().filter(n=>n.id==='molthune_wight').length===2&&MolthuneCoffin.npcs().some(n=>n.id==='pavel_unknown'&&n.x===456&&n.y===200),'ward breach opens both portals and woman reaches hut cover');check(!Inventory.items(quest,potions).some(i=>i.id==='nidal_travel_coffin'),'dropped coffin leaves carried quest inventory after breach');snapshot('molthune-woman-at-hut');check(save(true),'breached ward checkpoint persists');const breached=JSON.stringify(capture());resume();check(JSON.stringify(capture())===breached&&MolthuneCoffin.target()?.id==='molthuneEscape','breach checkpoint resumes full wights and woman cover without replaying animation');
 await chapterInteract('molthuneEscape');check(quest.molthuneFlightReady&&MolthuneCoffin.npcs().some(n=>n.id==='pavel_unknown'&&n.x===352&&n.y===355),'woman joins company at flight point');await chapterInteract('molthuneFlyOut');check(quest.molthuneEscaped&&scene==='molthune_waystation'&&units.length===5&&MolthuneCoffin.npcs()[0].id==='pavel_unknown','company flies clear with unknown woman and five playable companions');snapshot('molthune-mountain-wayside');
 await chapterInteract('molthuneMeetVioletta');check(quest.molthuneIntroduced&&MolthuneCoffin.npcs()[0].id==='violetta','source reveals Lady Violetta Pavel and her vampire diplomacy');await chapterInteract('molthunePapers');check(quest.molthuneComplete&&MolthuneCoffin.goal()==='Violetta is safe. She offers to help the company.','Violetta presents original papers and offers help');check(JSON.stringify({hp,uses,potions,mendUses,inventory})===resources,'source scout chase breach flight and blood offer change no health resources or equipment');check(save(true)&&readSave()?.quest.molthuneComplete,'Molthune coffin checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw&&units.length===5,'Molthune wayside checkpoint round trips');snapshot('chapter-sixty-three-complete');checkStaging(['molthune-failed-scout-roll','molthune-bear-diversion',reduce.matches?'molthune-breach-settled':'molthune-portals-opening'],['molthune-reese-retreat','molthune-wights-emerge','molthune-woman-escapes-coffin','molthune-company-flies'],'all original scouting diversion portal escape and flight beats rendered');check(errors.length===0,'no Molthune coffin bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Molthune coffin stays within memory budget');Native.log('CHAPTER SIXTY THREE METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER SIXTY THREE');
}

async function dinyarApproachSeam(){
 await walkNear('dinyarPostern');const p=point('dinyarPostern');for(let i=0;i<10&&!taskBusy&&!dialog&&Math.hypot(units[0].x-p.x,units[0].y-p.y)>32;i++){const u=units[0],directions=WALK_DIRECTIONS.map(([dx,dy],d)=>({d,x:u.x+dx,y:u.y+dy})).filter(v=>passable(v.x,v.y)).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));check(directions.length,'walkable approach to hidden seam');await key(directions[0].d);Port.tick(.2);}await chapterDismiss();check(quest.dinyarBeltHintSeen,'actual walking triggers the awakened belt within thirty-two pixels');
}
async function runChapterSixtyFourChecks(){
 check(quest.molthuneComplete&&!quest.westcrownDeployed,'Violetta wayside checkpoint enters the Dinyar split');const resources=JSON.stringify({hp,uses,potions,mendUses,inventory});snapshot('dinyar-two-missions');await chapterInteract('dinyarSplit');check(quest.nidalOperationSought&&scene==='nidal_arrival_court'&&units.length===1&&units[0].id==='draymus'&&DinyarRecon.npcs().map(n=>n.id).join(',')==='violetta,corrine','Draymus visits Nidal with Violetta and Corrine while scouts split off');snapshot('dinyar-solo-draymus');check(save(true),'Nidal physician consultation checkpoint persists');const nidal=JSON.stringify(capture());resume();check(JSON.stringify(capture())===nidal&&units[0].id==='draymus','solo Draymus checkpoint round trips');
 await chapterInteract('nidalConsult');check(quest.dinyarReached&&scene==='dinyar_ridge'&&units.map(u=>u.id).join(',')==='freya,jamal,reese,jason','Freya leads the original four-person Dinyar expedition');check(JSON.stringify({hp,uses,potions,mendUses,inventory})===resources,'split and consultation invent no healing or equipment changes');snapshot('dinyar-four-person-ridge');await chapterInteract('dinyarView');await dinyarApproachSeam();snapshot('dinyar-rune-seam-hint');await chapterInteract('dinyarPostern');await chapterInteract('dinyarPlan');check(quest.dinyarReconComplete&&!quest.dinyarPosternOpen,'source reconnaissance ends before opening the door');check(save(true),'planned postern checkpoint persists');const plan=JSON.stringify(capture());resume();check(JSON.stringify(capture())===plan&&DinyarRecon.target()?.id==='dinyarOpenPostern','planned postern checkpoint round trips');await chapterInteract('dinyarOpenPostern');snapshot('dinyar-postern-open');await chapterInteract('dinyarDescend');check(quest.dinyarLowerReached&&units.length===4&&DinyarRecon.npcs().length===2&&DinyarRecon.visibleCellDoors().length>0,'four companions enter original guard watch and rune darkvision');snapshot('dinyar-arched-darkvision');
 await chapterInteract('dinyarWatch');check(battle?.kind==='dinyar_watch'&&battle.enemies.map(e=>e.id).join(',')==='fastness_paladin,kantaria_guard'&&battle.enemies.every(e=>battlePosition(e).height===104),'original paladin and guard stand watch at source combat height');await chapterFight('dinyar_watch');check(quest.dinyarWatchCleared&&DinyarRecon.npcs().every(n=>n.pose==='prone'),'both original guards remain fallen after encounter');snapshot('dinyar-watch-fallen');await chapterInteract('dinyarCells');check(quest.dinyarCellsChecked&&DinyarRecon.target()?.id==='dinyarClimb','Godclaw cells checked before bridge climb');await chapterInteract('dinyarClimb');snapshot('dinyar-parnoneryx-standing');await chapterInteract('dinyarDragon');check(battle?.kind==='dinyar_parnoneryx'&&battle.enemies[0].max===86&&battlePosition(battle.enemies[0]).height===132,'source eighty-six-HP gold dragon holds the crossing');await checkInitiative();
 for(let turn=0;turn<14&&battle&&!capturedFrames.has('dinyar-dragon-fire-breath');turn++){await until(()=>!battle||!battle.busy,'dragon guarded opening');if(!battle||capturedFrames.has('dinyar-dragon-fire-breath'))break;const lowest=units.map(u=>u.id).sort((a,b)=>hp[a]/STATS[a].hp-hp[b]/STATS[b].hp)[0];await chooseAction(hp[lowest]<STATS[lowest].hp*.5&&potions?'potion':'guard',lowest);}check(capturedFrames.has('dinyar-dragon-fire-breath'),'announced round-two dragon fire renders before combat victory');await chapterFight('dinyar_parnoneryx');check(quest.dinyarDragonSlain&&!quest.dinyarCleared&&DinyarRecon.npcs()[0].id==='parnoneryx_fallen','original intact fallen dragon remains before trophy recovery');snapshot('dinyar-dragon-fallen-intact');check(save(true),'fallen dragon checkpoint persists');const dead=JSON.stringify(capture());resume();check(JSON.stringify(capture())===dead&&DinyarRecon.target()?.id==='dinyarTrophy','fallen dragon checkpoint restores trophy gate');await chapterInteract('dinyarTrophy');check(quest.dinyarCleared&&DinyarRecon.npcs()[0].id==='parnoneryx_head_recovered'&&Inventory.items(quest,potions).some(i=>i.id==='parnoneryx_head'),'head recovery swaps original corpse art and grants source quest cargo');snapshot('dinyar-head-recovered');
 const after=JSON.stringify({hp,uses,potions,mendUses,inventory});await chapterInteract('dinyarReturn');check(quest.westcrownOrdersReached&&scene==='egorian_westcrown_orders'&&units.length===1&&units[0].id==='freya','Freya alone answers the Crown after the Dinyar victory');await chapterInteract('westcrownCommission');check(quest.freyaFieldMarshal&&!quest.westcrownDeployed&&Inventory.items(quest,potions).some(i=>i.id==='westcrown_orders'),'source Field Marshal promotion precedes deployment');snapshot('dinyar-field-marshal');await chapterInteract('dinyarDispatch');check(quest.dinyarDispatchRead&&!quest.westcrownDeployed,'optional Scipio dispatch leaves resurrection unresolved');await chapterInteract('westcrownDeployment');check(quest.westcrownDeployed&&units.length===1&&units[0].id==='freya','Field Marshal Freya receives original Westcrown deployment');check(JSON.stringify({hp,uses,potions,mendUses,inventory})===after,'trophy return promotion dispatch and orders add no recovery');check(save(true)&&readSave()?.quest.westcrownDeployed,'Dinyar deployment checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'Dinyar deployment checkpoint round trips');snapshot('chapter-sixty-four-complete');checkStaging(['dinyar-belt-rune-roll','dinyar-dragon-fire-breath','dinyar-scipio-unresolved-dispatch','dinyar-westcrown-deployment'],['dinyar-three-travelers-depart','dinyar-postern-opening'],'source Dinyar animations dice fire and orders all rendered');check(errors.length===0,'no Dinyar bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'Dinyar stays within memory budget');Native.log('CHAPTER SIXTY FOUR METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER SIXTY FOUR');
}

async function runChapterSixtyFiveChecks(){
 check(quest.westcrownDeployed&&!quest.ilniusTempleComplete,'Westcrown deployment checkpoint enters St Ilnius expedition');await chapterInteract('ilniusCutaway');check(scene==='ilnius_forest'&&units.map(u=>u.id).join(',')==='jamal,jason,reese,draymus'&&IlniusFountain.npcs().some(n=>n.id==='bruce'),'original four-person expedition meets Bruce as an ally outside CORE');snapshot('ilnius-forest-rendezvous');await chapterInteract('ilniusMeetBruce');await chapterInteract('ilniusCross');snapshot('ilnius-fountain-water');await chapterInteract('ilniusWake');check(battle.enemies.length===5&&battle.enemies.every((e,i)=>e.id==='ilnius_archon_statue'&&e.hp===21&&e.shortName==='Statue '+(i+1)),'original five twenty-one-HP archon statues');const order=JSON.stringify(battle.order);globalThis.NativeIlniusOpeningHP=JSON.stringify(hp);await checkInitiative();await chapterDismiss();check(JSON.stringify(battle.order)===order,'Blink preserves revealed initiative order');await chapterFight('ilnius_archons');check(quest.ilniusStatuesCleared&&IlniusFountain.npcs().filter(n=>n.id==='ilnius_archon_statue'&&n.pose==='prone').length===5,'all five fallen statues persist at shrine');snapshot('ilnius-five-statues-fallen');await chapterInteract('ilniusWard');check(save(true),'inner entrance checkpoint persists');const ward=JSON.stringify(capture());resume();check(JSON.stringify(capture())===ward,'inner entrance checkpoint round trips');
 const stock=potions,equipment=JSON.stringify(inventory);await chapterInteract('ilniusEnterTemple');check(CORE.every(id=>hp[id]===STATS[id].hp&&uses[id]===0)&&mendUses===2&&quest.mosswaterSpent===0&&quest.dragonHelmSpent===0&&potions===stock&&JSON.stringify(inventory)===equipment,'source full temple-entry recovery preserves potions and equipment');snapshot('ilnius-inner-temple');await chapterInteract('ilniusPaladin');check(battle.enemies.length===1&&battle.enemies[0].id==='ilnius_sylvestra'&&battle.enemies[0].hp===70&&battle.enemies[0].resolve,'Sylvestra guards temple with original seventy resolve');await checkInitiative();for(let n=0;n<8&&battle&&!capturedFrames.has('ilnius-sylvestra-arrow');n++){await until(()=>!battle||!battle.busy,'Sylvestra guard turn');if(!battle)break;await chooseAction('guard');}await chapterFight('ilnius_paladin');check(quest.ilniusPaladinSlain&&hp.jamal>=1&&IlniusFountain.npcs()[0].pose==='prone','JMal delivers source finishing blow and remains on his feet');snapshot('ilnius-sylvestra-fallen');check(save(true),'paladin aftermath checkpoint persists');const fallen=JSON.stringify(capture());resume();check(JSON.stringify(capture())===fallen,'paladin aftermath checkpoint round trips');await chapterInteract('ilniusRite');check(quest.ilniusDefiled&&hp.jason>=1&&Inventory.items(quest,potions).some(i=>i.id==='parnoneryx_head'&&i.description.includes('Jason used')),'Jason lowers dragon head and defiles the basin');snapshot('ilnius-defiled-basin');await chapterInteract('ilniusLibrary');check(quest.ilniusTempleComplete,'ancient library remains the final component');check(save(true)&&readSave()?.quest.ilniusTempleComplete,'St Ilnius checkpoint persists');const raw=JSON.stringify(capture());resume();check(JSON.stringify(capture())===raw,'St Ilnius checkpoint round trips');snapshot('chapter-sixty-five-complete');check(['ilnius-bruce-before-blink','ilnius-bruce-blinking','ilnius-bruce-escaped','ilnius-sylvestra-arrow','ilnius-jamal-finishing-strike','ilnius-head-into-basin'].every(n=>capturedFrames.has(n)),'original Blink arrow finishing strike and basin rite phases rendered');check(errors.length===0,'no St Ilnius bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'St Ilnius stays within memory budget');Native.log('CHAPTER SIXTY FIVE METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER SIXTY FIVE');
}

async function walkNativePlanStop(id,label){
 const layout=ChapterMapPreview.layouts[id],start=layout.spawn,queue=[start],parents=new Map([[start.join(','),null]]),dirs=[[0,-16],[0,16],[-16,0],[16,0]],stop=layout.points.find(p=>p.label===label);let target;
 for(let i=0;i<queue.length;i++){const p=queue[i];if(Math.abs(p[0]-stop.x)+Math.abs(p[1]-stop.y)<=16){target=p;break;}for(let d=0;d<4;d++){const q=[p[0]+dirs[d][0],p[1]+dirs[d][1]],key=q.join(',');if(ChapterMapPreview.passable(layout,...q)&&!parents.has(key)){parents.set(key,{from:p,d});queue.push(q);}}}
 check(!!target,'reachable original planning stop '+label);const route=[];for(let p=target;parents.get(p.join(','));){const edge=parents.get(p.join(','));route.push(edge.d);p=edge.from;}for(const d of route.reverse())await key(d);
 check(ChapterMapPreview.nearbyStop()?.label===label,'controller reaches original planning stop '+label);
}
async function runChapterSixtySixChecks(){
 check(quest.ilniusTempleComplete&&!quest.guapoBanquetComplete,'St Ilnius checkpoint enters the recorded final section');const stock=JSON.stringify({hp,uses,potions,mendUses,inventory});
 await chapterInteract('barleybridgeCutaway');check(scene==='barleybridge_approach'&&units.length===1&&units[0].id==='guapo','ElGuapo scouts the approach alone');snapshot('barleybridge-solo-approach');
 await chapterInteract('barleybridgeBridge');await chapterInteract('barleybridgeGate');check(save(true),'partial river/gate checkpoint persists');const partial=JSON.stringify(capture());resume();check(JSON.stringify(capture())===partial&&BarleybridgeScout.target()?.id==='barleybridgeReport','partial scouting checkpoint resumes before report');
 await chapterInteract('barleybridgeReport');check(quest.barleybridgeScoutComplete&&!quest.barleybridgePlanReviewed,'source scouting report leaves future plan review pending');await chapterInteract('barleybridgePlan');check(quest.barleybridgePlanReviewed&&BarleybridgeScout.target()?.id==='guapoInvite','all three original Tathlum plan cards precede invitation');
 const planState=JSON.stringify(capture());await key(9);await key(4);check(overlay?.kind==='planning','SELECT current quest opens planning maps with A');await key(4);check(overlay?.kind==='planjournal','Tathlum journal remains readable');snapshot('campaign-tathlum-journal');await key(5);
 for(let i=0;i<NATIVE_ART.planningMaps.length;i++){
  while(overlay.index!==i+1)await key(1);await key(4);check(overlay?.kind==='planmap'&&overlay.id===NATIVE_ART.planningMaps[i].id,'original reference map '+NATIVE_ART.planningMaps[i].id);await key(6);snapshot('campaign-planning-'+i);await key(6);await key(5);
 }
 while(overlay.index!==1)await key(0);await key(4);await walkNativePlanStop('barleybridge-approach-v1','Trace the crossing');await key(4);check(overlay.id==='barleybridge-town-v1','reference passage reaches town without advancing campaign');snapshot('campaign-planning-crossing');await key(5);await key(5);await key(5);
 check(!overlay&&JSON.stringify(capture())===planState,'planning marker, paths and passages preserve campaign checkpoint state');
 await chapterInteract('guapoInvite');check(scene==='guapo_party_boat'&&partyRoster().join(',')==='guapo,freya,jamal,jason,draymus,reese'&&units.length===6&&new Set(units.map(u=>u.id)).size===6,'all six original companions reunite for banquet');snapshot('campaign-banquet-party');check(save(true),'pre-banquet checkpoint persists');
 await chapterInteract('guapoBanquet');check(quest.guapoBanquetComplete&&mode==='menu'&&!journey&&!dialog&&!taskBusy,'final cards finish and original title request opens native main menu');check(readSave()?.quest.guapoBanquetComplete,'final campaign flag is durably saved before main menu');snapshot('campaign-final-main-menu');
 check(JSON.stringify({hp,uses,potions,mendUses,inventory})===stock,'recorded epilogue invents no recovery or equipment');await key(4);check(mode==='game'&&quest.guapoBanquetComplete&&visiblePoints().length===0&&!nearPoint(),'Continue restores completed banquet without a future chapter placeholder');check(BarleybridgeScout.goal()==='To be continued… End of the recorded campaign.','source recorded-end goal is preserved');snapshot('chapter-sixty-six-complete');
 check(['campaign-final-outro','campaign-recorded-end'].every(n=>capturedFrames.has(n)),'both original final cards rendered');check(errors.length===0,'no final campaign bridge errors');const m=Native.metrics();check(m.jsBytes<16*1024*1024&&m.assetBytes+m.frameBytes<16*1024*1024,'final campaign and reference maps stay within memory budget');Native.log('CHAPTER SIXTY SIX METRICS '+JSON.stringify(m));Native.log('PASS COMPLETE NATIVE CHAPTER SIXTY SIX');
}

async function runChecks() {
 if(globalThis.NativeProfilePhase){await runNativeProfileChecks();TestDone=true;return;}
 if(globalThis.NativeParityUIAudit){await runNativeParityUIChecks();TestDone=true;return;}
 if(globalThis.NativeEffectsUIAudit){await runNativeEffectsUIChecks();TestDone=true;return;}
 if(globalThis.NativeStoryUIAudit){await runNativeStoryUIChecks();TestDone=true;return;}
  if(globalThis.NativeUIAudit){await runNativeUIPresentationChecks();TestDone=true;return;}
  runJamalArtChecks();
  // The default remains one uninterrupted campaign. ARM release checks can
  // also resume a previous chapter fixture and stop at a specific boundary.
  const chapters = [
    null, runOpeningChecks,
    runChapterTwoChecks, runChapterThreeChecks, runChapterFourChecks,
    runChapterFiveChecks, runChapterSixChecks, runChapterSevenChecks,
    runChapterEightChecks, runChapterNineChecks, runChapterTenChecks,
    runChapterElevenChecks, runChapterTwelveChecks, runChapterThirteenChecks,
    runChapterFourteenChecks, runChapterFifteenChecks, runChapterSixteenChecks,
    runChapterSeventeenChecks, runChapterEighteenChecks, runChapterNineteenChecks,
    runChapterTwentyChecks, runChapterTwentyOneChecks, runChapterTwentyTwoChecks,
    runChapterTwentyThreeChecks, runChapterTwentyFourChecks, runChapterTwentyFiveChecks,
    runChapterTwentySixChecks, runChapterTwentySevenChecks, runChapterTwentyEightChecks,
    runChapterTwentyNineChecks, runChapterThirtyChecks, runChapterThirtyOneChecks,
    runChapterThirtyTwoChecks, runChapterThirtyThreeChecks, runChapterThirtyFourChecks,
    runChapterThirtyFiveChecks, runChapterThirtySixChecks, runChapterThirtySevenChecks,
    runChapterThirtyEightChecks, runChapterThirtyNineChecks, runChapterFortyChecks,
    runChapterFortyOneChecks, runChapterFortyTwoChecks, runChapterFortyThreeChecks,
    runChapterFortyFourChecks, runChapterFortyFiveChecks, runChapterFortySixChecks,
    runChapterFortySevenChecks, runChapterFortyEightChecks, runChapterFortyNineChecks,
    runChapterFiftyChecks, runChapterFiftyOneChecks, runChapterFiftyTwoChecks,
    runChapterFiftyThreeChecks, runChapterFiftyFourChecks, runChapterFiftyFiveChecks,
    runChapterFiftySixChecks, runChapterFiftySevenChecks, runChapterFiftyEightChecks,
    runChapterFiftyNineChecks, runChapterSixtyChecks, runChapterSixtyOneChecks,
    runChapterSixtyTwoChecks, runChapterSixtyThreeChecks, runChapterSixtyFourChecks,
    runChapterSixtyFiveChecks, runChapterSixtySixChecks,
  ];
  const start = globalThis.NativeAuditStart ?? 1;
  const end = globalThis.NativeAuditEnd ?? chapters.length - 1;
  if (!Number.isInteger(start) || !Number.isInteger(end) ||
      start < 1 || end < start || end >= chapters.length)
    throw Error("Unsupported native audit chapter");
  if (start > 1) {
    let seed = 48271 + start;
    Math.random = () => {
      seed = seed * 16807 % 2147483647;
      return (seed - 1) / 2147483646;
    };
    resume();
  }
  for (let i = start; i <= end; i++) await chapters[i]();
  if (globalThis.NativeAuditEnd != null)
    Native.log("PASS ROUTE " + start + "-" + end);
  if (start > 1 || end < chapters.length - 1) {
    TestDone = true;
    return;
  }
  Port.startBoot();
  snapshot("boot-continue");
  await key(4);
  check(
    mode === "game" && quest.done,
    "boot A continues saved progress directly",
  );
  Port.startBoot();
  Port.press(5);
  Port.release(5);
  check(Native.metrics().quitRequests === 1, "boot B exits to Onion caller");
  Native.log("PASS NATIVE BOOT SELECTOR");
  TestDone = true;
}
async function runOpeningChecks() {
  Port.startBoot();
  snapshot("boot-new-game");
  await key(4);
  check(
    mode === "selection",
    "boot A opens character selection without a save",
  );
  await key(5);
  check(mode === "boot", "selection B returns to boot choice");
  mode = "title";
  bootSession = false;
  let seed = 48271;
  Math.random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  snapshot("title");
  await key(4);
  check(mode === "menu" && selection === 1, "title to main menu with New Game on a fresh card");
  await key(4);
  check(mode === "selection", "main menu to character selection");
  snapshot("selection");
  const initialLoads = Native.metrics().atlasLoads;
  const walkingBefore = initialLoads?.walking || 0;
  const partyFaces = NATIVE_ART.dialoguePortraits.freya.atlas;
  const faceLoadsBefore = initialLoads?.[partyFaces] || 0;
  await key(4);
  await until(() => !!dialog, "briefing");
  snapshot("briefing");
  await dismiss();
  check(quest.briefed, "source Corrine briefing completed");
  check(scene === "street", "opening starts in Kintargo");
  check(
    OPENING_ROSTER.length === units.length,
    "opening party contains five companions",
  );
  const original = { x: units[0].x, y: units[0].y };
  await key(8);
  await key(1);
  await key(4);
  check(!overlay, "pause save through A");
  await key(3);
  Port.tick(0.2);
  check(units[0].x !== original.x, "physical D-pad moves leader");
  await key(8);
  await key(1);
  await key(1);
  await key(4);
  check(
    units[0].x === original.x && units[0].y === original.y,
    "pause reload restores persistent position",
  );
  await key(6);
  check(overlay.kind === "inventory", "X opens inventory");
  snapshot("inventory");
  await key(5);
  await key(7);
  check(overlay.kind === "party", "Y opens party");
  await key(5);
  await key(9);
  check(overlay.kind === "details", "Select opens quest details");
  await key(5);
  await walkNear("silver");
  await key(4);
  await dismiss();
  check(
    scene === "tavern" && quest.entered,
    "Silver Star entered from source interaction",
  );
  snapshot("silver-star");
  await walkNear("barkeep");
  await key(4);
  await until(() => !!dialog, "shopkeeper");
  await key(4);
  await until(() => !!dialog?.choices, "shopkeeper choices");
  await selectDialogueResponse(1);
  await key(4);
  await dismiss();
  check(quest.stairsKnown, "ask about cellar branch");
  await walkNear("rope");
  await key(4);
  await key(4);
  await until(() => !!dialog?.choices, "rope choice");
  await selectDialogueResponse(0);
  await key(4);
  await dismiss();
  check(quest.ropeCut && !quest.bell, "bell rope cut without alarm");
  await walkNear("stairs");
  await key(4);
  await dismiss();
  check(scene === "temple", "hidden temple reached");
  snapshot("temple");
  const walkLoads = Native.metrics().atlasLoads;
  if (walkLoads)
    check(walkLoads.walking === walkingBefore + 1,
      "street, tavern and temple share the walking sheet across travel cards");
  if (walkLoads)
    check(walkLoads[partyFaces] === faceLoadsBefore + 1,
      "briefing and opening maps share the party portrait sheet");
  await walkNear("altar");
  await key(4);
  await dismiss();
  check(!!battle && battle.reveal, "encounter enters initiative reveal");
  check(quest.templeWound && hp.jamal === 0, "source scripted temple injury");
  check(battle.enemies.length === 2, "cut rope gives Viggo and one zealot");
  snapshot("initiative-rolling");
  await delay(1700, true);
  snapshot("initiative");
  await key(4);
  await until(() => battle && !battle.busy, "first turn");
  snapshot("combat");
  const beforePotions = potions,
    actor = activeUnit();
  await chooseAction("potion", "jamal");
  check(
    potions === beforePotions && hp.jamal === 0 && activeUnit().id === actor.id,
    "injured JMal cannot swallow potion or consume turn",
  );
  await key(9);
  snapshot("combat-details");
  await key(5);
  let turns = 0;
  while (battle && turns++ < 150) {
    await until(() => !battle || !battle.busy, "combat ready");
    if (!battle) break;
    const actor = activeUnit();
    if (!actor) {
      await pause();
      continue;
    }
    const lowest = OPENING_ROSTER.filter((id) => id !== "jamal").sort(
      (a, b) => hp[a] / STATS[a].hp - hp[b] / STATS[b].hp,
    )[0];
    const heal = hp[lowest] < STATS[lowest].hp * 0.48;
    if (heal && actor.id === "jason" && mendUses)
      await chooseAction("mend", lowest);
    else if (heal && potions) await chooseAction("potion", lowest);
    else
      await chooseAction(
        uses[actor.id] < SPECIAL[actor.id].uses ? "special" : "attack",
      );
    if (dialog && !battle) await dismiss();
  }
  await dismiss();
  check(!battle && quest.victory, "source combat resolves temple victory");
  check(hp.jamal === 0 && quest.templeWound, "injury persists after combat");
  snapshot("victory");
  if (walkLoads)
    check(Native.metrics().atlasLoads.walking === walkingBefore + 2,
      "combat releases the walking sheet and victory reloads it once");
  await walkNear("aftermath");
  await key(4);
  await dismiss();
  check(quest.scimitar, "original aftermath grants scimitar");
  await equipInventoryWeapon("scimitar");
  check(
    inventory.equipped.freya === "scimitar" && STATS.freya.dmg[1] === 6,
    "inventory equips scimitar with shared weapon rules",
  );
  await key(4);
  await dismiss();
  check(quest.planted, "original false evidence planted");
  await key(4);
  await dismiss();
  check(
    quest.done && quest.burned,
    "original escape, Nox payment and safehouse completed",
  );
  snapshot("aftermath");
  check(
    OPENING_ROSTER.every((id) => hp[id] === STATS[id].hp),
    "source safehouse rest restores party",
  );
  const s = readSave();
  check(s?.quest.done, "completed checkpoint reads from disk");
  check(
    !validateSave('{"format":"HV-MIYOO-CAMPAIGN"}'),
    "malformed checkpoint rejected",
  );
  const tampered = JSON.parse(JSON.stringify(s));
  tampered.quest.planted = false;
  check(
    !validateSave(JSON.stringify(tampered)),
    "inconsistent story checkpoint rejected",
  );
  const metrics = Native.metrics();
  check(
    metrics.jsBytes < 16 * 1024 * 1024,
    "JavaScript stays under 16 MiB cap",
  );
  check(
    metrics.assetBytes + metrics.frameBytes < 16 * 1024 * 1024,
    "SDL assets, audio and framebuffers stay under 16 MiB",
  );
  check(
    errors.length === 0,
    "no asynchronous bridge errors " + JSON.stringify(errors),
  );
  const audio = Native.audioStatus();
  check(
    audio.ready && audio.effectPlays > 9,
    "music device ready and gameplay sound effects dispatched",
  );
  Port.press(8);
  Port.release(8);
  snapshot("audio-status");
  const effectsBefore = Native.audioStatus().effectPlays;
  Port.press(6);
  Port.release(6);
  check(
    Native.audioStatus().effectPlays === effectsBefore + 1,
    "pause X queues test chime",
  );
  Port.press(5);
  Port.release(5);
  Native.log("METRICS " + JSON.stringify(metrics));
  check(
    capturedFrames.has("dice-rolling") && capturedFrames.has("dice-result"),
    "visible rolling and settled dice rendered",
  );
  check(
    capturedFrames.has("attack-windup") && capturedFrames.has("attack-impact"),
    "attack windup and impact frames rendered",
  );
  check(
    capturedFrames.has("journey-art"),
    "compact panel leaves transition artwork visible",
  );
  Native.log("PASS COMPLETE NATIVE OPENING");
}
runChecks().catch((e) => {
  Native.log(String(e)+(e.stack?'\n'+e.stack:''));
  errors.push(String(e));
  TestDone = true;
  Native.quit();
  globalThis.TestFailed = true;
});
