'use strict';
// The browser plays these same mono samples that the Miyoo build bakes into WAVs.
// Run the synthesizer only once per cue. It never touches the campaign RNG.
(()=>{
 const rate=22050;
 const opening=['title','selection','briefing','street','tavern','temple','silver-star-battle'];
 const themes={
  gate_watch:[40,43,47,42,40,38,43,47],
  church_watch:[40,47,52,55,52,48,47,43],
  escape_jail:[38,45,41,48,40,47,42,45],
  execution_square:[36,43,40,47,38,45,41,43],
  western_star:[48,55,60,59,55,52,50,55],
  remesiana:[50,57,60,62,57,55,53,57],
  longacre_square:[43,50,55,53,50,48,46,50,48,52,55,59,55,52,50,52],
  'combat-1':[45,45,52,48,47,47,50,43],
  'combat-2':[43,50,46,53,45,52,47,50],
  'combat-3':[40,47,43,50,42,49,45,52],
  'combat-judgment':[38,34,36,33,38,39,34,33],
  ambient:[
   45,48,52,47,45,43,40,43, 41,48,53,52,50,47,45,40,
   38,45,50,53,43,50,47,43, 45,52,48,47,43,40,43,47
  ],
  city:[
   40,47,52,43,50,55, 45,52,57,42,49,54,
   40,47,52,43,50,55, 48,55,60,47,54,59
  ],
  lantern:[40,36,38],
  covenant:[38,45,50,53,39,46,51,55,38,45,50,54,33,40,45,49],
  woodland:[45,52,55,59,57,52,50,47,45,52,60,59,55,52,47,43],
  cavern:[38,45,50,53,50,48,43,45,38,45,51,50,46,45,43,39],
  pass:[40,47,52,54,55,50,47,43,40,47,55,57,54,52,50,47],
  sanctuary:[50,57,62,60,53,57,60,55,48,55,60,57,50,53,57,52],
  guapo_party_boat:[
   50,57,62,55,59,62,52,59,64,57,61,64,54,57,62,55,59,62,57,61,64,50,57,62,
   43,50,55,45,52,57,50,57,62,47,54,59,43,50,55,45,52,57,50,57,62,45,52,57
  ]
 };
 const routes={
  // The watch pairs already used the same notes and samples.
  gate_watch:'gramel_gate',
  // El Guapo's toast starts at his reception and returns aboard the boat.
  guapo_party_boat:'senara_party',
  church_watch:'longacre_church',
  // Riley accompanies the party to the hospice between the two sermons.
  longacre_square:'rohalendi_hospice',
  city:'longacre_jail longacre_cells longacre_armory scarlet_manor_approach scarlet_manor execution_manor kantaria_streets kantaria_market kantaria_patrol_lane kantaria_guild kantaria_manor kantaria_council senara_fex_villa egorian_bridge egorian_square egorian_manor egorian_court egorian_forge egorian_inquiry egorian_hotel_barato egorian_tailor_street egorian_efisio_apartment egorian_efisio_street egorian_sting_hall egorian_judicial_records egorian_loan_strongroom egorian_nicolo_lane egorian_migos_hideaway egorian_bellflower_barn egorian_sethic_mansion pezzack_egorian tathlum_orders egorian_westcrown_orders',
  lantern:'egorian_lantern_lane egorian_guard_lane egorian_lower_lane egorian_fountain',
  covenant:'church_night egorian_discharge_square church_ruins burning_jail heist_aftermath egorian_excruciation arego_inferno_gate arego_malebolge_ledge egorian_pale_graveyard barrow_covenant',
  western_star:'rachikan_ruins western_star_pezzack western_star_corentyn ballerina_deck egorian_bellflower_barge hinji_shipyard senara_waterfront senara_patrolled_quay senara_locked_quay corentyn_quay longacre_north_docks smear_docks kantaria_docks kantaria_supply_wharf',
  remesiana:'remesiana_return remesiana_rival_market westcrown_quay',
  woodland:'fort_scout fort_assault fort_search fort_patrol whisperwood_trail whisperwood_road whisperwood_night_camp whisperwood_unicorn_glade arego_forest_approach barrow_grove ilnius_forest south_road_camp',
  cavern:'arego_prison_cells senara_daggers_hideout bathroom fungus_shelter supply_caves kantaria_mines lamashtu_grotto senara_sewers egorian_sethic_cellar nidal_giant_lair darkrain_skull_passage',
  pass:'dinyar_lower_works dinyar_bridge_ward menador_pass darkrain_pass darkrain_skull_slope frost_giant_yard molthune_remorhaz_slope dinyar_ridge',
  sanctuary:'church_entry church_hall church_sanctuary fastness_chapel egorian_temple ilnius_shrine ilnius_inner_temple'
 };
 const aliases=Object.fromEntries(Object.entries(routes).flatMap(([cue,places])=>places.split(' ').map(place=>[place,cue])));
 // Select by encounter, never by room. For instance, leave the chapel
 // skirmish on its normal rotation until Allamar takes the field.
 const battleThemes=Object.fromEntries([
  'church_allamar','court_lencia','disruption_angel','fastness_summit',
  'senara_graveyard_angel','arego_fex_rematch','barrow_malix','dinyar_parnoneryx','ilnius_archons'
 ].map(kind=>[kind,'combat-judgment']));
 const instruments={
  // attack and decay shapes, second through fifth harmonics. Short notes use a
  // steep fall, held voices keep their weight until the final release.
  pluck:[.008,4,.23,.11], reed:[.055,1.2,.11,.04], bell:[.004,5,.04,.16], bronze:[.002,.86,0,0],
  // Short bright wire attack for the court. A gentler odd-harmonic pipe
  // answers the toast above the ship's wash on small speakers.
  spinet:[.005,4.3,.53,.36,.21,.14], pipe:[.05,1.1,.035,.36,0,.15],
  horn:[.033,1.83,.91,.7,.43,.25], viol:[.095,.92,.57,.22,.19,.085],
  drum:[.002,6,.22,0], body:[.002,5,.32,.18], pad:[.19,.3,.13,.025],
  grain:[.002,6], wood:[.0008,6], surf:[.48,1.3], gust:[1.1,.8], air:[.035,2.1]
 };
 // Keep the angle-addition oscillator in its own loop. A first battle can
 // mix over a million pitched samples on the frame that starts its music.
 function steadyTone(data,index,frames,rise,fall,factor,level,delta,h2,h3,h4,h5){
  const count=data.length;
  const cos=Math.cos(delta),sin=Math.sin(delta);
  let x=0,y=1;
  for(let i=0;i<frames;i++){
   let wave=x+2*h2*x*y+h3*x*(3-4*x*x);
   if(h5){
    const square=x*x;
    wave+=4*h4*x*y*(1-2*square)+h5*x*(5+square*(16*square-20));
   }
   const next=x*cos+y*sin;
   y=y*cos-x*sin;
   x=next;
   data[index]+=wave*level*Math.min(1,i/rise,(frames-1-i)/fall);
   if(++index===count)index=0;
   level*=factor;
  }
 }
 function synth(notes,periodSamples){
  const count=periodSamples||Math.ceil(rate*Math.max(...notes.map(n=>n.when+n.duration)));
  return mix(new Float32Array(count),notes,!!periodSamples);
 }
 function mix(data,notes,loop){
  const count=data.length;
  for(const {type,midi,when,duration,gain,slide=0} of notes){
   const [attack,decay,h2,h3,h4,h5]=instruments[type];
   const frames=Math.round(duration*rate), rise=Math.min(frames/2,attack*rate);
   const fall=Math.min(frames/3,rate*(decay<2?.31:.03)), factor=Math.exp(-decay/frames);
   let level=gain, index=Math.round(when*rate)%count, phase=0;
   // A pickup before beat one starts in the tail of the previous bar.
   if(loop&&index<0)index+=count;
   let delta=2*Math.PI*440*2**((midi-69)/12)/rate;
   if(loop&&h2!==undefined&&!slide){
    steadyTone(data,index,frames,rise,fall,factor,level,delta,h2,h3,h4,h5);
    continue;
   }
   // Slides and effects keep their original phase trajectory and envelope.
   const sweep=delta*(2**(slide/12)-1)/frames;
   // Seed each gesture separately so an added note cannot change the others.
   let seed=0x1a54f5^index,fast=0,slow=0;
   const cutoff=type==='grain'||type==='wood'?.8:type==='air'?.32:type==='gust'?.05:.16;
   for(let i=0;i<frames;i++){
    let wave;
    if(h2===undefined){
     seed=(Math.imul(1664525,seed)+1013904223)>>>0;
     const sample=seed/2147483648-1;
     fast+=cutoff*(sample-fast);
     slow+=cutoff*.13*(sample-slow);
     wave=fast-slow;
     if(type==='wood'){
      wave=wave*1.45+.37*Math.sin(phase)+.24*Math.sin(phase*1.56);
      phase+=delta;
     }
    }else{
     const x=Math.sin(phase);
     wave=x+h2*Math.sin(phase*2)+h3*x*(3-4*x*x);
     if(h5)wave+=h4*Math.sin(phase*4)+h5*Math.sin(phase*5);
     phase+=delta;
     delta+=sweep;
    }
    // Wrap reverb and held notes over the downbeat, leaving the loop sample-exact.
    data[index]+=wave*level*Math.min(1,i/rise,(frames-1-i)/fall);
    if(++index===count)index=0;
    level*=factor;
   }
  }
  return data;
 }
 function score(name){
  name=aliases[name]||name;
  const fighting=name.startsWith('combat-'), boat=name==='guapo_party_boat';
  const city=name==='city',covenant=name==='covenant';
  const judgment=name==='combat-judgment';
  const step=judgment?.3:fighting?.32:boat?.46:city?.68:covenant?.94:.78;
  const motif=name==='title'?[45,52,57,55,52,50,48,52]:themes[name]||themes.ambient;
  const beats=judgment?64:fighting?32:motif.length;
  const notes=[];
  function play(type,midi,beat,length,gain,slide=0){
   notes.push({type,midi,when:beat*step,duration:length*step,gain,slide});
  }
  if(judgment){
   // The summons. A marching 3+3+2 under a call that stretches over the
   // bar lines. On the return, leave the pulse to a single low string
   // and let the pipe take the call against the flattened second.
   motif.forEach((root,bar)=>{
    const b=bar*8, stripped=bar===4||bar===5;
    const fifth=root+7,third=root+[3,4,4,4,3,4,4,4][bar];
    play('pad',fifth+12,b-.12,8.35,stripped?.082:.063);
    if(!stripped)for(const t of [1.53,4.54,7.01])play('viol',fifth,b+t,.88,.047);
    play('pad',third+12,b+.04,7.6,.051);
    for(const [t,p,g] of [[0,root,.145],[1.52,fifth,.066],[3,root+12,.113],[4.98,third+12,.065],[6,fifth,.104]]){
     play('pluck',p,b+t,1.91,g);
     if(!stripped&&g>.1){
      play('drum',t?48:44,b+t,1.6,t?.137:.176,-11);
      play('grain',0,b+t+.017,.41,t?.068:.097);
     }
    }
    if(!stripped){
     play('horn',root+12,b+.025,2.5,.065);
     play('spinet',fifth+12,b+3.03,1.43,.055);
     play('spinet',root+24,b+6.04,1.42,.049);
    }
   });
   for(const [b,p,d] of [
    [0,62,2.92],[3,64,.91],[4,65,1.69],[6,69,4.6],
    [11,67,1.1],[12,65,1.75],[14,62,3.64],
    [18,60,.81],[19,64,2.36],[22,67,2.2],[24,64,2.64],[27,61,3.68],
    [48,65,2.75],[51,62,1.62],[53,58,2.42],[56,57,2.54],[59,61,3.26]
   ]){
    play('horn',p,b,d,.069);
    play('reed',p,b+.26,d+.34,.037);
   }
   for(const [b,p,d] of [[9,53,2.4],[12,50,2.2],[16,55,3.16],[20,52,1.97],[24,57,4.24],[56,52,2.96],[60,57,3.65]])
    play('reed',p,b+.1,d,.103);
   for(const [b,p,d] of [
    [30,69,1.34],[31.46,72,.58],[32,74,3.46],[35.48,72,.5],[36,69,1.69],[38,65,2.11],
    [40,67,2.95],[43,70,1.2],[44.5,67,1.42],[46,63,1.74],[48,62,4.52],[54,60,2.1],[56,61,5.17]
   ])play('pipe',p,b,d,.081);
   for(const b of [0,32,40,48])play('bronze',b===40?63:62,b+.054,6.32,.066);
   for(const [b,p,d] of [[30,57,2.1],[32,53,4.6],[37,57,3.3],[40,58,4.01],[44,55,2.4],[47,58,1.17]])
    play('viol',p,b+.09,d,.062);
   for(const b of [46,47.48,54,55,55.51,60,61.5,62.03,62.5,63.04,63.56]){
    play('drum',56,b,.81,.096,-9);
    play('air',0,b,.51,.097);
   }
   return {step,periodSamples:Math.round(beats*step*rate),notes};
  }
  if(name==='church_watch'||name==='gate_watch'){
   // Both places keep the same eight bass notes as before. A slower
   // pipe line crosses the church bell. The gate moves in shorter steps.
   const church=name==='church_watch';
   const onset=church?[0,1,1.72,2.96,4.01,4.84,6,7.48]:[0,.63,1.88,2.64,4,5.35,6,6.78];
   motif.forEach((p,i)=>play('pluck',p,onset[i],i%2?1.87:2.39,i%2?.106:.139));
   if(church){
    play('pad',40,0,4.93,.094);
    play('pad',47,.12,4.47,.073);
    play('pad',48,4.08,3.37,.073);
    play('pad',43,4.24,3.71,.068);
    play('bell',71,.09,4.18,.044);
    play('bell',76,4.16,3.24,.042);
    for(const [p,t,d] of [[59,.61,1.92],[64,2.2,.91],[66,2.98,.48],[67,3.31,1.54],[64,4.66,1.43],[62,5.9,.93],[59,6.69,1.92]])
     play('pipe',p,t,d,.089);
   }else{
    play('pad',40,.03,4.8,.082);
    play('pad',47,.23,4.38,.062);
    play('pad',38,4.11,4.09,.081);
    play('pad',45,4.33,3.89,.065);
    for(const [p,t,d] of [[59,.2,1.16],[62,1.28,.69],[64,1.9,.78],[62,2.56,1.69],[59,4.19,1.18],[57,5.3,.83],[55,6.02,1.7],[59,7.58,.49]])
     play('reed',p,t,d,.089);
    for(const [p,t,d] of [[52,.31,1.38],[55,1.86,.94],[54,2.64,1.83],[50,5.28,.89],[47,6.3,1.88]])
     play('horn',p,t,d,.027);
    for(const [p,t] of [[64,.92],[66,3.47],[62,5.07],[59,7.41]])play('spinet',p,t,1.56,.033);
   }
   return {step,periodSamples:Math.round(beats*step*rate),notes};
  }
  if(['longacre_square','escape_jail','execution_square'].includes(name)){
   // The helm exhibited at the sermon returns at the execution. Sound
   // the same four notes a fifth lower there, now on a low horn. At
   // the empty cell the phrase breaks off before the leap.
   const town=name==='longacre_square',alarm=name==='escape_jail';
   for(let i=0;i<beats;i++){
    play('pluck',motif[i],i,2.18,i%2?.105:.139);
    if(i%2===0){
     play('pad',motif[i],i,2.65,.074);
     play('pad',motif[i]+7,i+.12,2.5,.048);
    }
   }
   const call=[[0,.23,.88],[2,1.08,.27],[3,1.35,.71],[7,2.03,1.54]];
   for(const [p,t,d] of call){
    if(town)play('pipe',67+p,t,d,p===7?.062:.073);
    else if(alarm){
     if(p<7)play('reed',62+p,t*.83,d*.83,.088);
    }else play('horn',60+p,t,d,.066);
   }
   if(town){
    for(const [p,t,d] of [[72,3.39,.39],[70,3.77,.91],[67,4.61,.83],[65,5.48,.41],[62,6.02,1.62]])
     play('pipe',p,t,d,.073);
    for(const [p,t] of [[62,.62],[58,1.54],[58,2.69],[60,3.12],[57,4.51],[55,5.05],[60,6.73],[57,7.44]])
     play('spinet',p,t,1.23,.045);
    play('bell',74,.04,3.21,.048);
    play('bell',65,4.07,2.62,.043);
    // Let the hospice's original C-major bass answer the square's G minor.
    for(const [p,t,d] of [[60,8.43,1.61],[59,10.24,.89],[55,11.13,1.19],[57,12.28,1.32],[55,13.72,1.86]])
     play('reed',p,t,d,.086);
    for(const [p,t] of [[67,8.53],[64,9.54],[62,10.02],[67,11.58],[64,13.12],[60,13.63],[62,14.56],[57,15.53]])
     play('spinet',p,t,1.53,.044);
    play('bell',72,9.03,3.5,.049);
    play('bell',67,12.56,2.76,.035);
   }else if(alarm){
    for(const [p,t,d] of [[60,2.86,.82],[62,3.66,.37],[59,4.12,1.66],[57,5.77,.65],[54,6.49,1.06]])
     play('reed',p,t,d,.089);
    for(const [p,t] of [[69,.59],[69,1.51],[72,1.76],[65,2.68],[60,3.62],[67,4.5],[71,5.31],[67,5.6],[64,6.67],[61,7.49]])
     play('spinet',p,t,1.31,.054);
    for(const [p,t] of [[74,.08],[69,2.12],[71,4.08]])play('bell',p,t,2.8,.051);
    for(const i of [0,1.5,2,3.5,4,5.5,6,7.5]){
     play('drum',50,i,.64,i%2?.058:.084,-10);
     play('body',60,i,.39,.036,-4);
    }
   }else{
    for(const [p,t,d] of [[65,3.36,.39],[64,3.78,.94],[62,4.61,1.28],[60,5.94,.62],[55,6.6,1.16]])
     play('horn',p,t,d,.059);
    for(const [p,t] of [[72,.04],[64,2.04],[69,4.04],[65,6.04]])play('bell',p,t,2.18,.055);
    for(const [p,t] of [[55,.48],[51,1.59],[55,2.82],[50,4.51],[57,5.57],[55,7.21]])
     play('reed',p,t,1.73,.056);
    for(let i=0;i<8;i+=2){
     play('drum',48,i,.83,.098,-10);
     play('drum',45,i+.71,.62,.06,-6);
     play('body',50,i,.8,.057,-7);
     if(i%4===0)play('air',0,i+.69,.39,.017);
    }
   }
   return {step,periodSamples:Math.round(beats*step*rate),notes};
  }
  if(name==='combat-2'){
   // Keep the opening eight bass notes. The B natural leads into C minor.
   const bass=[...motif,48,55,51,null,44,51,41,48,39,46,41,48,43,50,45,null,38,45,48,42,43,null,38,45];
   for(const [i,p] of bass.entries()){
    if(p===null)continue;
    const pickup=i===9||i===13||i===17||i===27||i===31;
    play('pluck',p,pickup ? i+.5 : i,pickup ? 1.02 : i%4 ? 1.64 : 2.54,i%4 ? .135 : .16);
   }
   // Slightly detuned brass gives the reed a sharper attack.
   for(const [p,i,d] of [[55,0,1.08],[62,1,1.53],[62,2.5,.48],[65,3,1.17],[64,4,1.58],[60,5.5,.58],[59,6,1.9],
                         [60,8,1.11],[55,9,1.44],[58,10.5,.58],[60,11,.95],[56,12,1.56],[55,13.5,.52],[53,14,1.95],
                         [51,16,1.62],[53,18,1.6],[55,20,2.73],[57,23,.92],[54,24,1.36],[57,25.5,1.13],[60,27,.94],
                         [58,28,1.39],[55,29.5,.57],[54,30,1.89]]){
    play('reed',p,i,d+.14,.084);
    play('horn',p-.06,i+.011,d,.070);
   }
   for(const [i,p,d] of [[0,50,4.2],[4,52,2.1],[6,50,2],[8,55,4.1],[12,51,2.1],[14,48,2.1],
                         [16,46,4.1],[20,50,2.3],[22,51,2.2],[24,45,4.2],[28,50,2.1],[30,45,2.1]])
    play('pad',p,i,d,.083);
   // Lift the answer into the treble. The final F sharp resolves into G.
   for(const [p,i] of [[62,1.08],[58,1.58],[55,4.12],[62,6.64],[59,7.44],[60,9.07],[63,9.54],[56,12.1],[60,14.14],
                       [62,15],[63,15.5],[67,16.02],[65,17.52],[63,18.01],[60,19.03],[62,19.56],[67,20.08],[70,21.52],[69,22.03],[67,23.02],
                       [66,24],[69,25],[66,26.6],[62,27.02],[67,28],[62,29.03],[60,29.51],[57,30.08],[62,31],[66,31.5]])
    play('spinet',p,i,1.56,i<15?.05:.071);
   for(const [p,i] of [[67,16],[60,19],[67,20],[69,22],[66,24],[67,28]])play('bell',p,i+.05,2.37,.029);
   for(const i of [0,3,4,7.5,8,11,12,16,19,20,23,24,27.5,28,30.5])play('drum',52,i,.88,.144,-16);
   for(const i of [2,6,10,14,18,22,26,30]){
    play('body',57,i,.6,.092,-8);
    play('grain',0,i,.39,.041);
    play('air',0,i,.49,.069);
   }
   for(const i of [7.5,11.5,14.5,15,15.5,23.5,27.5,30.5,31,31.5])
    play('body',53,i,.51,.074,-8);
   return {step,periodSamples:Math.round(beats*step*rate),notes};
  }
  if(name==='combat-3'){
   // Keep the original E Dorian bass for the first bar. The next three
   // turn through G, A and D to a B dominant with space for the pickup.
   const bass=[...motif,43,50,47,50,47,54,45,47,40,47,40,43,45,52,42,45,38,45,50,45,47,42,47];
   for(const [i,p] of bass.entries()){
    const pickup=i===11||i===19||i===23||i===27;
    const length=pickup ? .95 : i%4 ? 1.74 : 2.43;
    play('pluck',p,pickup ? i+.5 : i,length,i%4 ? .15 : .179);
    if(i%4===0){
     play('drum',p+7,i,.76,.159,-18);
     play('pad',p+7,i+.04,4.15,.066);
    }
   }
   for(let i=2;i<beats;i+=4){
    play('body',57,i,.52,.095,-8);
    play('wood',63,i,.25,.029,-3);
    play('air',0,i,.39,.051);
    play('grain',0,i,.4,.041);
   }
   for(const i of [3.5,7.5,13,15,19.5,23.5,29,30.5])play('body',51,i,.57,.085,-8);
   for(const i of [1.5,5.5,9.5,11.5,15,17.5,21.5,25.5,27.5,29.5])play('air',0,i,.25,.041);
   // A pipe call, then the reed answers over a lower pipe harmony.
   for(const [p,i,d] of [[64,0,2.43],[67,2.5,.64],[66,3,.94],[59,4,1.66],[61,5.5,.65],[62,6,1.43],
                         [64,8,2],[67,10.25,.81],[69,11,.91],[71,12,1.63],[69,13.75,.8],[66,14.5,.92],[63,15.5,.66]])
    play('pipe',p,i,d,.088);
   for(const [p,i,d] of [[64,16,1.87],[66,17.75,.8],[67,18.5,1.41],[64,20,1.74],[69,21.75,1.01],[64,22.7,.78],[61,23.46,.68],
                         [62,24,1.64],[66,25.75,.74],[64,26.5,1.08],[63,27.75,2.9],[59,31,.82]])
    play('reed',p,i,d,.126);
   for(const [p,i] of [[59,.04],[55,1.5],[57,4.5],[54,6.5],[59,8.03],[62,9.5],[59,12.03],[54,13.5],
                       [59,16.04],[55,17.5],[57,20.04],[54,22.5],[57,24.04],[54,26.5],[59,28.04],[54,29.5]])
    play('spinet',p,i,1.55,.054);
   for(const [p,i] of [[59,18.5],[57,20],[61,21.75],[57,24],[62,25.75],[54,27.75]])
    play('pipe',p,i,1.51,.057);
   return {step,periodSamples:Math.round(beats*step*rate),notes};
  }
  if(fighting){
   // The first march keeps its low A and rising reed. The answering bass
   // moves through F and G before a short G sharp leads back into A.
   const bass=[...motif,41,48,45,41,43,50,47,50,45,52,48,52,43,50,47,43,41,48,45,48,40,47,52,44];
   for(const [i,p] of bass.entries()){
    const pickup=i===11||i===15||i===23||i===31;
    play('pluck',p,pickup ? i+.5 : i,pickup ? 1.04 : 2.17,i%4 ? .17 : .19);
    if(i%2===0)play('bell',p+12,i+.03,1.1,.075);
    if(i<8||i%2===0)play('drum',p+7,i,.64,i%4?.09:.18,-18);
    if(i%4===2)play('grain',0,i,.37,.061);
    if(i%2===0&&i<30)play('air',0,i+.54,.22,.044);
   }
   // The low horn plays between the downbeats. Leave the upper register to the reed.
   play('reed',52,0,6,.094);
   for(const [p,t,d] of [[57,1.5,.78],[60,3.5,.98],[59,5.5,.82],[62,6.5,.98],[59,7.5,.57],
                         [60,8,1.64],[57,10,1.48],[53,11.5,.73],[55,12,1.38],[59,13.5,.82],[62,14.5,1.19]])
    play('horn',p,t,d,.069);
   for(const [i,p] of [69,76,71,74,69,76,71].entries())play('reed',p,16.5+i*2,1.7,.087);
   for(const [p,i] of [[52,16],[50,20],[48,24],[47,28]])play('reed',p,i,3.58,.083);
   for(const t of [15,15.5,27,29.5,31])play('body',52,t,.55,.097,-8);
   return {step,periodSamples:Math.round(beats*step*rate),notes};
  }
  if(name==='lantern'){
   // The city spinet continues quietly under the leads and threats in Egorian.
   motif.forEach((p,bar)=>{
    const i=bar*4;
    play('pad',p,i,4.5,.105);
    play('pad',p+7,i+.13,4.3,.085);
    play('spinet',p+12,i+.22,2.2,.073);
    play('pluck',p,i,2.7,.094);
   });
   for(const [p,i,d] of [[59,.65,2.6],[55,3,1.6],[54,5,1.8],[55,6.55,1.9],[57,8.7,2],[54,10.5,1.9]])
    play('reed',p,i,d,.09);
   play('spinet',67,5.62,2.8,.046);
   play('spinet',69,9.3,2.1,.04);
   play('bell',71,1.64,3.1,.052);
   play('bell',67,7.32,3,.058);
   play('wood',53,2.61,.19,.017,-2);
   play('wood',55,3.2,.15,.013,-3);
   play('gust',0,6.1,6.3,.085);
   return {step,periodSamples:Math.round(motif.length*4*step*rate),notes};
  }
  if(name==='cavern'){
   // The pipe calls over the familiar bass. A lower reed answers after the rest.
   for(let t=0;t<beats;t+=4){
    play('pad',motif[t],t,4.6,.082);
    play('pad',motif[t]+7,t+.15,4.25,.064);
   }
   const times=[0,1,2,3,4,5.33,6,7.5,8,9,10,11.5,12,13,14,15.33];
   motif.forEach((p,j)=>play('pluck',p,times[j],2.5,j%4?.105:.132));
   for(const [p,t,d] of [[57,.76,1.44],[62,2,2.68],[60,5.17,1.22],[58,6.05,1.04],[57,7,1.78],
                         [63,9.81,1.29],[62,11,2.46],[58,13.27,1.34],[55,14.43,1.67]])
    play(t<9?'pipe':'reed',p,t,d,t<9?.062:.081);
   // Each drop has a softer, slightly flat reflection. Let the last one cross the downbeat.
   for(const [p,i] of [[74,1.51],[65,4.21],[62,4.82],[70,8.66],[67,14.64]]){
    play('bell',p,i,2.44,.042);
    play('pipe',p-.03,i+.41,1.83,.016);
   }
   return {step,periodSamples:Math.round(beats*step*rate),notes};
  }
  for(let i=0;i<beats;i++){
   const pitch=motif[i%motif.length];
   if(city){
    // An uneven six-beat court procession. A low answer follows the bell.
    play('spinet',pitch,i,i%3?1.7:2.6,i%3?.093:.139);
    if(i%3===0){
     play('pad',pitch+7,i+.04,3.45,.073);
     play('pad',pitch,i,3.5,.078);
     if(i%6===0)play('wood',55,i+.78,.14,.025,-2);
    }
    if(i%6===0)play('bell',pitch+24,i+.06,3.7,.072);
    if(i%6===4)play('spinet',pitch+12,i+.48,.94,.058);
    continue;
   }
   if(covenant){
    // The pedal rises a semitone, then resolves to a major third.
    if(i%4===0){
     play('pad',pitch,i,4.45,.106);
     play('pad',pitch+7.04,i+.19,4.1,.078);
     play('bell',pitch+24,i+.1,5.1,.081);
     play('pluck',pitch,i,2.5,.088);
    }else if(i%4===2)play('pluck',pitch+7,i+.16,1.9,.064);
    continue;
   }
   if(name==='ambient'&&i>=8){
    if(i<16||i%2===0||i===27)play('pluck',pitch,i,2.3,i%2?.097:.139);
    if(i===10||i===21||i===26)play('bell',pitch+12,i+.03,2.6,.064);
    continue;
   }
   play('pluck',pitch,i,boat?1.7:2.3,.144);
   if(i%2===0&&!boat)play('bell',pitch+12,i+.03,1.1,.08);
  }
  if(!boat&&!city&&!covenant)for(let i=0;i<beats;i+=4){
   play('pad',motif[i],i,4.6,.082);
   play('pad',motif[i]+7,i+.14,4.1,.064);
  }
  if(city){
   for(const [p,i,d] of [[59,1.5,1.4],[62,3,2.6],[60,6,1.7],[59,8,1.1],[54,9,2.7],
                         [55,12,2.7],[59,15,1.5],[57,16.5,1.4],[55,18,2.3],[54,21,1.8],[51,23,.9]])
    play('reed',p,i,d,.077);
   // The court clock chimes an answer, then two short steps approach.
   for(const [p,t] of [[71,4.91],[72,6.14],[67,15.59],[66,17.36],[64,18.04]]){
    play('bronze',p,t,3.17,.042);
    play('bell',p+12,t+.37,1.86,.018);
   }
   for(const [p,t,d] of [[55,11.84,2.9],[54,14.97,1.52],[52,16.63,2.28],[47,20.87,2.66]])
    play('viol',p,t,d,.048);
   for(const t of [8.48,9.32,20.1,20.93]){
    play('wood',48,t,.18,.026);
    play('air',0,t-.048,.22,.023);
   }
  }
  if(covenant){
   for(const [p,i,d] of [[53,.8,2.4],[52,3,1.2],[51,4.4,2.6],[46,7,1.3],
                         [50,8,2],[54,10,1.5],[57,11.6,2.4],[52,14,1.7]])play('reed',p,i,d,.094);
   play('gust',0,4,5.5,.07);
   play('gust',0,12,4.9,.064);
  }
  if(boat){
   // A little three-beat toast in D, with the ship's wash underneath.
   [69,66,67,71,69,67,64,67,71,73,71,69,66,69,74,71,69,67,69,73,76,74].forEach((p,i)=>{
    play('reed',p,i,i===21?2.8:i%3?1:1.3,.124);
    if(i%3===0)play('bell',p+12,i+.07,1.3,.036);
   });
   // A lower reply from the other end of the table. Give the last bar to the sea.
   for(const [p,i,d] of [[59,24,1.8],[62,26,.9],[61,27,1.8],[64,29,.9],[66,30,2.4],
                         [64,32,.9],[62,33,2.6],[67,36,1.5],[66,37.5,.55],[62,38,.85],
                         [64,39,1.4],[61,40.5,1.4],[62,42,2.9]])play('pipe',p,i,d,.119);
   for(const i of [24,30,36,42])play('air',0,i,.25,.019);
   for(const [p,i] of [[71,25],[73,28],[74,31],[69,35],[71,37],[73,41],[74,42]])play('bell',p,i,2.3,.056);
   for(let i=0;i<beats;i+=3)play('pad',motif[i],i,3.25,.09);
  }
  if(boat||name==='western_star'){
   for(let i=0;i<beats;i+=4)play('surf',0,i+.2,3.7,boat?.043:.064);
   if(!boat)[67,72,71,67,64,62].forEach((p,i)=>play('reed',p,[.5,2,3.5,4.5,6,7][i],1.35,.072));
  }
  if(name==='western_star'){
   // Let the familiar first eight beats finish before a lower pipe answers.
   for(const [p,i] of [[45,8],[43,12]]){
    play('pad',p,i,4.45,.089);
    play('pad',p+7,i+.14,4.1,.071);
    play('surf',0,i+.25,4.1,.074);
   }
   for(const [p,i] of [[45,8],[52,9],[60,10.5],[52,11],[43,12],[50,13.5],[55,15]])
    play('pluck',p,i,2.3,i%1 ? .089 : .129);
   for(const [p,i,d] of [[60,8.5,1.1],[64,9.5,1.8],[62,11.3,1.2],[59,12.5,1.4],[55,14,1.7]])
    play('pipe',p,i,d,.082);
   play('bell',72,8.08,4.1,.054);
   play('bell',74,13.53,2.2,.038);
   play('wood',52,11.6,.15,.012,-2);
   return {step,periodSamples:Math.round(2*beats*step*rate),notes};
  }
  if(name==='remesiana'){
   // Keep the eight-beat landing. A pipe answers from the quay, then a
   // lower reed settles under the market dialogue before the return to D.
   for(const [p,i] of [[41,8],[48,12],[43,16],[45,20]]){
    play('pad',p,i,4.6,.093);
    play('pad',p+7,i+.14,4.1,.071);
   }
   for(const [p,i] of [[41,8],[48,9.5],[53,10],[57,11.5],[48,12],[55,13.5],
                       [52,15],[43,16],[50,17.5],[58,18.5],[45,20],[52,21.5],[57,23]])
    play(i%1?'spinet':'pluck',p,i,2.4,i%4?.092:.126);
   for(const [p,i,d] of [[65,8.5,2.1],[64,10.6,1.3],[62,12,1.4],[60,13.5,2.5],
                         [58,16.3,1.7],[57,18.2,1.2],[55,19.4,1.3],[52,21,2.4]])
    play(i<16?'pipe':'reed',p,i,d,i<16?.077:.091);
   play('bell',72,9.52,3.7,.052);
   play('bell',67,13.54,3.4,.043);
   play('bell',74,17.57,4.4,.042);
   play('bell',74,18.68,4.2,.023);
   for(const [i,g] of [[.15,.048],[4.2,.062],[7.9,.038],[11.8,.055],[16.7,.059],[20.1,.048]])
    play('surf',0,i,4.4,g);
   play('wood',50,6.23,.23,.017);
   play('wood',54,6.46,.18,.012);
   play('wood',53,17.07,.21,.015);
   play('gust',0,18.5,5.6,.077);
   return {step,periodSamples:Math.round(3*beats*step*rate),notes};
  }
  if(name==='ambient'){
   for(const [pitch,i] of [[64,.6],[67,2.2],[64,3.3],[60,4.7],[59,6],[55,7]])play('reed',pitch,i,1.4,.073);
   for(const [p,i,d] of [[60,9,2.1],[62,11,1.3],[59,12.4,1.5],[57,14,2.3],[53,17,2.3],
                         [52,19,1.5],[50,21,2.5],[52,24,3.1],[55,27.5,1.9],[52,30,1.3]])
    play('reed',p,i,d,.084);
   // A little air around the rests, and a quiet bowed answer in the
   // second half. Keep the opening clear for footsteps and dialogue.
   for(const t of [6.03,18.12,28.7])play('gust',0,t,5.9,.049);
   for(const [p,t,d] of [[65,16.14,1.78],[64,17.96,1.19],[62,19.42,2.9],[60,22.47,1.13],
                         [59,24.77,2.2],[57,27.58,1.79],[56,29.47,2.1]]){
    play('viol',p,t,d,.045);
    play('pad',p-.035,t+.24,d+.51,.022);
   }
   for(const [p,t] of [[76,10.46],[74,11.14],[71,13.76],[67,23.47],[64,25.51]])play('bell',p,t,2.07,.029);
  }
  if(name==='woodland'){
   for(const start of [2.6,9.5,10.2])for(let i=0;i<3;i++)play('bell',97+i,start+i*.1,.09,.013,-1);
   for(let i=0;i<beats;i+=4)play('surf',0,i,4.5,.032);
   // Leaves stir across the clearing. One high call from beyond the trees.
   play('gust',0,3.48,5.51,.076);
   for(const t of [3.61,3.78,4.02,4.51,4.64,4.88,5.07])play('air',0,t,.28,.028);
   for(const [p,t,d] of [[89,6.32,.18],[93,6.56,.15],[95,6.82,.27]])play('reed',p,t,d,.022,-4);
   for(const [p,t,d] of [[64,.2,2.87],[62,3.44,1.35],[59,4.96,2.24],[60,8.48,1.32],[64,10,2.91],[59,13.23,2.44]])
    play('pipe',p,t,d,.052);
  }
  if(name==='pass'){
   for(const start of [0,5,11])play('gust',0,start,5.6,.108);
   // A lookout's call and its distant, slightly flat echo.
   for(const [p,t,d] of [[59,1.76,1.7],[62,3.6,.65],[64,4.41,2.1],[62,9.44,1.68],[59,11.29,2.09]]){
    play('horn',p,t,d,.046);
    play('reed',p-.08,t+1.61,d+.39,.028);
   }
  }
  if(name==='sanctuary'){
   for(let i=0;i<beats;i+=4)play('bell',motif[i]+24,i+.4,5,.084);
   // Two choir stalls answer one another under the existing chimes.
   for(const [p,t,d] of [[62,.12,3.4],[60,3.97,1.66],[57,5.87,2.24],[55,8.1,2.94],[60,11.02,1.25],[57,12.51,3.36]]){
    play('viol',p,t,d,.045);
    play('pad',p+7,t+.39,d,.037);
   }
   play('bronze',50,.27,6.54,.052);
   play('bronze',48,8.05,5.91,.043);
  }
  return {step,periodSamples:Math.round(beats*step*rate),notes};
 }
 function effectPlan(kind){
  const notes=[];
  function play(type,midi,when,duration,gain,slide=0){notes.push({type,midi,when,duration,gain,slide});}
  switch(kind){
   case 'dice':
    [84,77,88,79].forEach((pitch,i)=>play('wood',pitch,[0,.054,.126,.216][i],.06,.151-i*.015));
    break;
   case 'dice-short':
    // Land both taps before reduced motion reveals the result at 80 ms.
    play('wood',84,0,.035,.135);
    play('wood',77,.035,.037,.105);
    break;
   case 'dice-pool':
    // Lower knocks for damage and healing, with a last bounce before Quick dice settles.
    play('wood',75,0,.062,.117);
    play('wood',67,.041,.074,.099);
    play('wood',62,.169,.072,.089);
    play('body',57,.003,.125,.092,-5);
    play('body',62,.041,.128,.063,-4);
    play('pluck',71,.171,.089,.057,-5);
    break;
   case 'dice-result':
    play('body',57,0,.118,.176,-13);
    play('bell',74,.019,.18,.071);
    break;
   case 'hit':
    play('grain',0,0,.09,.24);
    play('body',66,0,.155,.235,-21);
    play('bell',91,.008,.2,.066,-2);
    play('drum',49,.03,.187,.17,-15);
    break;

   case 'sweep-hit':
    // A rasp across the edge, then a short falling ring.
    play('grain',0,0,.073,.216);
    play('body',64,0,.153,.189,-20);
    play('bell',93,.004,.191,.069,-5);
    play('air',0,0,.175,.171);
    play('grain',0,.027,.126,.141);
    play('spinet',86,.021,.14,.047,-9);
    play('drum',50,.016,.17,.121,-15);
    play('bell',98,.025,.178,.032,-7);
    break;
   case 'point-hit':
    // A bright contact with a tight second tick.
    play('grain',0,0,.064,.212);
    play('body',71,0,.124,.199,-17);
    play('bell',97,.002,.125,.069,-1);
    play('bell',90,.006,.122,.059,-2);
    play('bell',107,.012,.102,.042,-1);
    play('drum',55,.011,.139,.152,-12);
    play('wood',80,.019,.052,.141);
    play('grain',0,.027,.057,.117);
    break;
   case 'hammer-hit':
    // A dry crack over a deeper knock. Keep some midrange on a small speaker.
    play('wood',58,0,.078,.154);
    play('body',59,0,.173,.196,-14);
    play('body',74,.003,.091,.103,-13);
    play('drum',50,.017,.185,.188,-14);
    play('grain',0,.014,.101,.161);
    play('bell',77,.005,.162,.045,-3);
    play('wood',57,.043,.096,.106);
    play('body',66,.040,.156,.11,-18);
    play('bell',85,.041,.171,.043,-1);
    break;
   case 'cloud':
    // The cloud spreads from the front rank, holds, then thins out.
    play('surf',0,.009,.306,.151);
    play('air',0,.008,.212,.09);
    play('gust',0,.022,.514,.306);
    play('surf',0,.105,.403,.173);
    play('air',0,.155,.349,.117);
    play('gust',0,.224,.359,.102);
    play('pad',50,.012,.432,.055,-2);
    play('pad',55,.06,.377,.054,-.8);
    play('reed',60,.035,.385,.033,-1.5);
    play('pad',64,.073,.404,.031,.8);
    play('air',0,.276,.202,.093);
    for(const [t,g] of [[.061,.049],[.11,.056],[.176,.076],[.274,.088],[.337,.06],[.414,.029]])
     play('air',0,t,.156,g);
    break;
   case 'chain':
    // The leader leaves Fex at .17 of the cast, then jumps at .47.
    // Keep both clear of the separate impact at .62.
    play('reed',58,.001,.149,.065,5);
    play('air',0,.005,.123,.121);
    play('bell',79,.014,.134,.062,-9);
    for(const [t,g] of [[.021,.082],[.048,.101],[.083,.064],[.105,.17],[.112,.137],[.134,.085],
                       [.158,.113],[.191,.077],[.222,.095],[.239,.086],[.263,.134],
                       [.283,.171],[.293,.104],[.314,.154],[.328,.097]]){
     play('grain',0,t,.035,g);
     play('spinet',94,t,.027,g*.28,-24);
    }
    play('spinet',79,.104,.178,.079,-16);
    play('air',0,.101,.226,.149);
    play('bell',92,.103,.164,.048,-21);
    play('body',72,.282,.082,.124,-21);
    play('spinet',93,.283,.076,.098,-26);
    play('bell',92,.295,.066,.063,-18);
    break;
   case 'bolt':
    // A brief charge, then a crackle at the first visible arc. Clear the
    // contact frame so the impact or miss can speak for itself.
    play('reed',50,.013,.236,.088,12);
    play('air',0,.044,.244,.142);
    play('bell',74,.065,.168,.063,8);
    for(const [at,level] of [[.157,.13],[.174,.086],[.216,.082],[.26,.047]])play('grain',0,at,.048,level);
    play('body',65,.165,.177,.11,-12);
    play('bell',86,.17,.188,.061,-9);
    play('air',0,.177,.187,.176);
    break;

   case 'crossbow':
    // Bo's bolt leaves at 28% of a 600 ms action, earlier than an arrow.
    play('wood',57,.067,.068,.082);
    play('pluck',67,.168,.129,.136,-9);
    play('pluck',74,.173,.104,.064,-5);
    play('grain',0,.167,.068,.142);
    play('air',0,.179,.153,.202);
    break;
   case 'timbers':
    // Keep the existing timber break behind the elementals, at the distance of the barn.
    return effectPlan('splinter').map(note=>({...note,gain:note.gain*.79}));
   case 'splinter':
    // A hollow knock as the latch goes, a crack, then boards hitting stone.
    play('wood',54,0,.126,.045);
    play('body',60,.001,.174,.107,-3);
    play('body',67,.006,.126,.084,-2);
    play('drum',47,.012,.373,.141,-9);
    play('air',0,.024,.21,.112);
    play('grain',0,.046,.187,.086);
    for(const [p,t,g] of [
     [69,.036,.064],[77,.043,.077],[54,.052,.071],[74,.063,.082],
     [72,.071,.044],[73,.093,.079],[64,.118,.058],[57,.139,.046]
    ]){
     play('wood',p,t,.085,g);
    }
    play('body',57,.181,.189,.066,-3);
    play('body',69,.184,.092,.042,-4);
    play('wood',58,.186,.138,.074);
    play('wood',61,.217,.104,.043);
    play('body',63,.314,.148,.055,-2);
    play('wood',55,.318,.109,.044);
    play('wood',65,.38,.097,.026);
    break;
   case 'glass':
    // The iron frame buckles. Brittle shards scatter on stone.
    play('wood',55,0,.102,.079);
    play('body',55,.004,.263,.126,-13);
    play('grain',0,.003,.213,.126);
    play('air',0,.006,.298,.199);
    play('bell',72,.014,.297,.079,-7);
    for(const [at,level] of [
     [.012,.034],[.034,.036],[.065,.026],[.092,.028],[.137,.022],[.181,.031],
     [.206,.018],[.245,.016],[.286,.02],[.357,.012],[.394,.014],[.47,.009]
    ]){
     const pitch=88+(at*160)%13;
     play('bell',pitch,at,.159,level,.3);
     play('bell',pitch+6.13,at+.002,.132,level*.8,-.24);
     play('bell',pitch+10.2,at+.003,.104,level*.63,1);
     play('grain',0,at,.115,level*2.15);
    }
    break;
   case 'gate-draw':
    // A narrowing ring over Arego's ash. Leave the last part of the
    // dissolve quiet until the gate actually shuts.
    play('surf',0,0,.65,.19);
    play('air',0,.227,.39,.113);
    play('pad',50,.004,.62,.081,-1);
    for(const [p,t] of [[86,.034],[81,.102],[77,.175],[74,.228],[69,.307],[65,.385],[62,.442]]){
     play('bell',p,t,.21,.047);
     play('reed',p-12,t+.018,.19,.036,-.4);
    }
    break;
   case 'gate-seal':
    play('grain',0,0,.055,.071);
    play('air',0,.012,.185,.155);
    play('drum',50,.004,.312,.106,-12);
    play('body',62,.018,.197,.108,-5);
    play('bell',86,.009,.278,.054,-1);
    play('bell',98,.026,.19,.022);
    play('wood',62,.068,.07,.072);
    play('bell',81,.073,.33,.045);
    play('bell',86,.133,.3,.035);
    break;
   case 'fold':
   case 'recall':{
    // Corrine departs in a rising fifth. Jason's barge recall takes a
    // slower, lower turn as the party's light reaches its brightest.
    const recall=kind==='recall',step=recall?.061:.039;
    const pitches=recall?[60,67,72,79,83,86,83,79]:[62,69,74,81,86,88,93,98];
    play('surf',0,.006,recall?.642:.527,.139);
    play('reed',pitches[0],.057,recall?.54:.443,.067,1);
    play('air',0,recall?.353:.207,.232,.103);
    pitches.forEach((p,i)=>{
     const t=.044+step*i;
     play('bell',p,t,.205,.069);
     play('bell',p-12,t+.096,.109,.028);
    });
    break;
   }
   case 'ripple':
    // A low wash and short, rising pockets of air as the current closes over.
    play('surf',0,0,.209,.193);
    play('air',0,.011,.162,.075);
    play('surf',0,.08,.39,.125);
    play('air',0,.216,.15,.05);
    play('body',57,0,.179,.059,-4);
    for(const [i,at] of [0,.008,.019,.033,.049,.067,.078,.084,.105,.137,.14,.151,
                          .21,.22,.229,.247,.263,.277,.314,.327,.364,.386].entries()){
     const p=61+(i*11)%21,g=.064-i*.0015;
     play('bell',p,at,.047,g,6+i%8);
     play('surf',0,at,.044,g);
    }
    break;
   case 'splash':
    // A short slosh against porcelain, then two drops at different pitches.
    play('surf',0,.055,.176,.116);
    play('air',0,.072,.155,.039);
    play('body',51,.072,.152,.083,-5);
    for(const [p,t] of [[71,.09],[68,.105],[74,.13],[75,.175],[69,.19]])play('bell',p,t,.032,.027,7);
    play('bell',87,.122,.2,.017);
    for(const [p,t,g] of [[72,.281,.065],[83,.503,.045]]){
     play('bell',p,t,.027,g,11);
     play('reed',p-6,t+.002,.03,g*.67,5);
     play('surf',0,t+.002,.049,g);
     play('bell',p+9,t+.012,.092,g*.25,1);
    }
    break;
   case 'growl':
    // A low voice tilts up and down under a single, longer breath.
    play('gust',0,0,.542,.177);
    play('surf',0,.096,.548,.107);
    play('air',0,.081,.366,.078);
    play('air',0,.272,.405,.078);
    for(const [t,p,g,s] of [[.065,36,.026,11],[.116,42,.056,3],[.156,47,.054,1],[.192,48,.064,-4],[.231,44,.055,4],[.269,48,.048,-8],[.31,45,.035,-10],[.388,41,.025,-11]]){
     play('horn',p,t,.222,g,s);
     play('horn',p+12.25,t+.006,.161,g*.43,s-4);
     play('reed',p+19.6,t+.015,.185,g*.41,s-6);
    }
    for(const [t,p,v] of [[.126,54,.048],[.153,60,.06],[.184,57,.082],[.203,59,.092],[.239,62,.085],[.259,64,.055],[.297,59,.088],[.32,55,.08],[.357,53,.06],[.382,51,.048]]){
     play('body',p,t,.07,v,-4);
     play('air',0,t,.057,v*.71);
    }
    break;
   case 'spines':
    // The three quills leave the tail just as the volley comes into view.
    play('air',0,.091,.164,.094);
    for(const [t,v,p] of [[.14,.105,75],[.184,.1,79],[.229,.092,71]]){
     play('wood',p-5,t,.034,v*.88);
     play('spinet',p+6,t+.001,.056,v*.74,-16);
     play('body',p-6,t+.004,.06,v*.46,-14);
     play('air',0,t+.006,.088,v*.66);
    }
    break;
   case 'swing':
    play('wood',52,.067,.068,.083,-4);
    play('air',0,.135,.161,.153);
    play('reed',73,.119,.148,.028,-8);
    play('bell',89,.071,.154,.047,-3);
    break;
   case 'flourish':
    // Two distinct swishes, neither with the edge of a hit.
    for(const [t,p,g] of [[.012,82,.109],[.131,89,.165]]){
     play('air',0,t,.154,g);
     play('bell',p,t+.023,.129,g*.26,-7);
     play('grain',0,t+.071,.051,g*.32);
    }
    break;
   case 'rush':
    // Plant the front foot before putting weight behind a charge or maul.
    play('wood',51,.011,.081,.074);
    play('body',56,.018,.13,.094,-7);
    play('air',0,.111,.228,.188);
    play('reed',60,.136,.176,.049,-8);
    play('gust',0,.061,.257,.227);
    break;
   case 'miss-tail':
    play('air',0,0,.177,.153);
    play('reed',86,0,.137,.042,-8);
    play('reed',74,.012,.141,.024,-7);
    break;
   case 'bow':
   case 'bow-short':{
    // The drawn string releases at 38% of the animation. Keep the sound
    // inside the flight so contact can have its own sharp hit or fading tail.
    const long=kind==='bow',release=long?.276:.222;
    play('wood',60,.045,.056,.066);
    play('air',0,.053,.201,.108);
    play('pluck',72,release,long?.182:.136,.135,-8);
    play('pluck',79,release+.005,.119,.072,-4);
    play('grain',0,release-.001,.061,.147);
    play('air',0,release+.012,long?.159:.125,.203);
    break;
   }
   case 'miss':
    play('air',0,0,.207,.24);
    play('reed',68,0,.192,.055,-16);
    break;
   case 'pin':
    // The shaft catches beside Cimri. A dry knock and a short quiver, no damage.
    play('wood',55,0,.052,.175);
    play('body',57,.001,.086,.138,-4);
    play('wood',72,.011,.036,.095);
    play('pluck',82,.01,.13,.078,-12);
    play('wood',79,.039,.047,.085);
    play('wood',84,.068,.03,.046);
    break;
   case 'heal':
    // Infernal Mending. A dark third opens into the same fifth as the potion.
    [60,63,67,72].forEach((pitch,i)=>play('bell',pitch,i*.079,.203,.114));
    play('reed',48,0,.402,.092);
    play('reed',55,.072,.357,.064);
    play('air',0,.234,.202,.108);
    break;
   case 'potion':
    // Stopper, glass lip and three gulps, each pitched a little higher.
    play('wood',70,0,.065,.103);
    play('body',70,.014,.107,.119,11);
    play('bell',93,.039,.19,.076,-.2);
    for(const [p,t] of [[59,.098],[67,.189],[71,.27]]){
     play('surf',0,t,.124,.178);
     play('body',p,t,.096,.139,18);
     play('bell',p+12,t+.017,.102,.055,9);
    }
    break;
   case 'grace':
    play('bell',79,0,.27,.121);
    play('bell',84,.019,.253,.087);
    play('pipe',67,.009,.251,.07);
    play('air',0,.002,.16,.152);
    break;
   case 'hallow':
    // A single rising breath for channels, purges and angelic flame.
    play('air',0,.005,.343,.185);
    for(const [p,t] of [[62,0],[69,.067],[74,.125],[81,.21]]){
     play('pipe',p,t,.357-t,.061);
     play('bell',p+12,t,.15,.052);
    }
    break;
   case 'banish':
    // A bronze strike. Rising overtones fade into the empty space.
    play('bronze',62,0,.313,.128);
    play('bell',69,.002,.288,.105);
    play('air',0,.011,.293,.219);
    play('grain',0,0,.08,.128);
    play('bell',88,.033,.276,.058,11);
    play('bell',79,.047,.235,.059,15);
    break;
   case 'glitter':
    // Irregular little clusters spread outward from the first fifth.
    play('air',0,0,.3,.136);
    for(const [i,t] of [0,.01,.023,.035,.058,.07,.091,.1,.131,.161,.17,.213,.228].entries()){
     const p=[86,93,98,105,90,100,95][i%7];
     play('bell',p,t,.098,.083-i*.002,1.2);
     play('grain',0,t,.037,.059);
    }
    break;
   case 'bind':
    // Three thick coils close in succession, ending in the rattle of iron.
    play('gust',0,0,.32,.48);
    for(const [p,t] of [[53,0],[50,.069],[47,.137]]){
     play('body',p,t,.179,.154,-9);
     play('wood',p+3,t,.101,.125);
     play('reed',p+12,t,.15,.057,2);
    }
    play('grain',0,.18,.083,.142);
    play('bell',87,.19,.125,.089,-3);
    play('wood',80,.209,.081,.084);
    break;
   case 'dominate':
   case 'confuse':{
    // Fex pins a wavering minor second in place. The accuser pulls it apart.
    const split=kind==='confuse';
    play('air',0,.012,.231,.139);
    play('reed',split?67:57,0,.246,.098,split?9:-5);
    play('reed',split?68:58,.027,.217,.082,split?-8:-6);
    for(const [i,t] of [0,.067,.124,.169,.202].entries()){
     play('bell',split?[88,74,89,75,90][i]:83-i*2,t,.059,.081,split?i%2?-5:5:-3);
    }
    break;
   }
   case 'brace':
    // Two catches close over a muted ring. Also used on guarded contact.
    play('wood',67,0,.084,.116);
    play('body',57,.002,.163,.135,-6);
    play('grain',0,.047,.09,.177);
    play('body',65,.045,.116,.131,-11);
    play('bell',83,.046,.139,.075);
    play('bell',90.2,.051,.12,.054);
    break;
   case 'maul-hit':
    play('body',63,0,.175,.205,-18);
    play('drum',46,.02,.18,.181,-9);
    for(const t of [0,.028,.051]){
     play('grain',0,t,.101,.174);
     play('wood',55,t+.005,.085,.101);
     play('air',0,t,.153,.149);
    }
    break;
   case 'smoke':
    play('wood',72,0,.05,.102);
    play('body',59,0,.15,.196,-21);
    play('grain',0,0,.128,.172);
    play('air',0,.007,.24,.211);
    play('surf',0,.01,.262,.218);
    break;
   case 'heave':
    // Loose stone rolls over two low impacts as the elementals rise.
    play('gust',0,0,.65,.36);
    play('surf',0,.068,.485,.13);
    for(const [t,p,g] of [[.007,46,.14],[.053,42,.083],[.146,44,.09],[.25,41,.136],[.31,46,.123],[.406,40,.074]]){
     play('drum',p,t,.222,g,-19);
     play('body',p+12,t+.002,.153,g*.79,-12);
    }
    for(const [t,p,g] of [[.018,59,.059],[.049,54,.048],[.097,51,.037],[.162,54,.046],[.214,62,.042],[.246,49,.037],
                          [.289,59,.066],[.324,52,.05],[.387,46,.05],[.418,59,.054],[.479,56,.045],[.53,50,.03]]){
     play('wood',p,t,.068,g);
     play('body',p+4,t+.004,.1,g,-7);
    }
    break;
   case 'breath':
    // Air builds into the jet as the banner and windows catch.
    play('gust',0,0,.546,.51);
    play('surf',0,.013,.493,.33);
    play('body',53,.113,.279,.116,-16);
    play('drum',46,.127,.392,.123,-11);
    play('air',0,.109,.356,.172);
    play('air',0,.175,.288,.118);
    for(const [t,g] of [[.184,.063],[.231,.055],[.255,.062],[.315,.045],[.353,.05],[.394,.041],[.427,.025]]){
     play('grain',0,t,.044,g);
     play('wood',65,t+.011,.045,g*.4);
    }
    break;
   case 'fire':
    play('air',0,0,.45,.255);
    play('body',51,.023,.34,.167,-16);
    for(let i=0;i<5;i++)play('grain',0,.08+i*.051,.047,.092-i*.009);
    // Heat rises at the palm, then jets outward on the 35% release.
    play('reed',57,.058,.296,.066,9);
    play('air',0,.263,.196,.289);
    play('body',73,.274,.168,.138,-13);
    play('grain',0,.273,.107,.151);
    break;
   case 'kindle':
    // A shorter, rougher inhalation for the dragon's 600 ms attack.
    play('gust',0,0,.36,.46);
    play('surf',0,0,.33,.24);
    play('horn',42,0,.287,.059,7);
    play('reed',54,.031,.197,.072,9);
    play('air',0,.174,.178,.248);
    play('body',58,.205,.152,.119,-13);
    break;
   case 'flare-hit':
   case 'inferno-hit':{
    // A bright crack over the front of a lower rolling flame. Maximized
    // fire and the dragon's breath leave a second, slower pressure wave.
    const full=kind==='inferno-hit';
    play('grain',0,0,.12,.194);
    play('body',66,0,.17,.194,-24);
    play('drum',51,.018,.201,.187,-13);
    play('air',0,0,.222,.261);
    play('surf',0,.005,.239,.239);
    for(const t of [.021,.038,.072,.103,.115,.158,.176])
     play('grain',0,t,.049,.092);
    if(full){
     play('body',71,.079,.219,.153,-27);
     play('drum',43,.087,.248,.187,-10);
     play('horn',53,.103,.222,.063,-10);
     play('air',0,.097,.235,.259);
     play('grain',0,.113,.144,.184);
     play('grain',0,.226,.087,.094);
    }
    break;
   }
   case 'chill':
    // Breath condenses into two glassy strands at the fingertips.
    play('air',0,.002,.429,.194);
    play('reed',67,0,.367,.081,-4);
    play('reed',79,.068,.295,.045,-3);
    for(const [p,t] of [[91,.026],[86,.072],[79,.161],[86,.211],[98,.273]]){
     play('bell',p,t,.169,.069,-1);
    }
    play('air',0,.276,.184,.196);
    play('pipe',75,.278,.175,.071,-12);
    break;
   case 'frost-hit':
    play('body',66,0,.142,.153,-14);
    play('wood',87,0,.06,.142);
    play('air',0,.013,.217,.163);
    for(const [p,t] of [[91,0],[98,.007],[85,.025],[102,.048],[95,.061],[88,.116]]){
     play('bell',p,t,.139,.074,-.3);
     play('grain',0,t,.063,.108);
    }
    break;
   case 'spark-hit':
    play('body',73,.001,.151,.142,-24);
    play('drum',54,.014,.174,.165,-21);
    for(const [i,t] of [0,.014,.023,.068,.076,.12,.14].entries()){
     play('grain',0,t,.064,.155-i*.009);
     play('spinet',89+i,t,.063,.059-i*.004,-30);
    }
    break;

   case 'basin':
    // Water closes over the offering. A fifth from the sanctuary bells
    // bends apart above the receding wash.
    play('surf',0,0,.153,.174);
    play('body',54,.012,.14,.074,-7);
    for(const [pitch,t] of [[58,.006],[64,.029],[68,.05],[71,.079],[66,.11],[72,.136],[77,.212],[69,.313]]){
     play('bell',pitch,t,.04,.071,7);
     play('surf',0,t,.057,.076);
    }
    play('bell',74,.127,.51,.079,-.4);
    play('bell',81,.133,.462,.041,-1.5);
    play('bell',86,.149,.435,.048,-.3);
    play('reed',62,.106,.506,.07,-1.2);
    play('pad',51,.086,.49,.067,-1);
    break;

   case 'coffin':
    // A muffled wooden box in snow, followed by the small metal fitting.
    play('gust',0,.002,.381,.297);
    play('surf',0,0,.31,.149);
    play('air',0,.009,.171,.053);
    play('air',0,.072,.244,.053);
    play('body',54,0,.196,.123,-6);
    play('drum',45,.006,.23,.124,-7);
    play('wood',53,.006,.121,.052);
    play('body',63,.015,.104,.061,-3);
    play('body',56,.05,.122,.056,-5);
    play('wood',60,.06,.084,.037);
    play('wood',75,.138,.052,.034);
    play('bell',93.2,.138,.144,.029,-.5);
    play('bell',102,.142,.13,.018,-.4);
    play('bell',89.1,.148,.1,.017,-.6);
    break;
   case 'embers':
    // The flaring wood dies away before the smaller fire starts at 180 ms.
    play('gust',0,0,.176,.18);
    play('surf',0,.019,.151,.072);
    play('air',0,.024,.141,.033);
    play('gust',0,.18,.494,.213);
    play('surf',0,.185,.441,.088);
    play('air',0,.193,.36,.024);
    for(const [t,g] of [
     [.026,.032],[.079,.087],[.086,.032],[.118,.022],[.204,.032],[.24,.024],[.286,.106],
     [.293,.055],[.323,.029],[.429,.051],[.458,.029],[.528,.043],[.577,.025]
    ]){
     play('grain',0,t,.021,g*1.14);
     play('air',0,t+.001,.044,g*.55);
    }
    play('wood',74,.08,.022,.041);
    play('wood',66,.287,.037,.058);
    play('drum',62,.287,.065,.04,-22);
    play('wood',76,.43,.021,.03);
    play('wood',70,.529,.022,.034);
    break;
   case 'leaves':
    // The rustle crests as the battle fades. Taper the tiny leaf sounds
    // before the last gust falls away.
    play('gust',0,0,.549,.52);
    play('gust',0,.003,.665,.233);
    play('surf',0,.044,.548,.152);
    play('air',0,.105,.178,.06);
    play('air',0,.236,.127,.064);
    play('air',0,.305,.196,.047);
    play('air',0,.412,.151,.018);
    for(const [t,v] of [[.121,.046],[.123,.053],[.149,.035],[.16,.02],[.171,.043],[.179,.041],
                        [.22,.035],[.259,.032],[.265,.059],[.287,.054],[.325,.022],[.342,.035],
                        [.38,.05],[.392,.032],[.40,.041],[.426,.023],[.442,.014],[.451,.013],
                        [.469,.017],[.482,.012],[.506,.005],[.527,.003]]){
     play('grain',0,t,.014,v);
    }
    play('reed',70,.147,.369,.017,-.88);
    play('reed',82,.196,.278,.006,-1.1);
    break;
   case 'shock':
    // A bright wire discharges twice, shedding a trail of smaller sparks.
    // Leave room for the distinct hit or miss that follows.
    play('spinet',87,.002,.102,.066,-25);
    play('bell',96,.004,.146,.053,-28);
    play('air',0,.001,.209,.139);
    play('reed',67,.005,.239,.054,2.5);
    for(const [t,g] of [[.006,.19],[.016,.123],[.045,.098],[.083,.185],[.092,.15],[.123,.078],
                       [.15,.131],[.186,.076],[.23,.213],[.24,.164],[.251,.101],[.273,.147],
                       [.283,.1],[.3,.145],[.317,.084],[.345,.079],[.353,.069],[.392,.049]]){
     play('grain',0,t,.037,g);
     play('spinet',94,t,.029,g*.32,-24);
    }
    play('body',68,.228,.171,.113,-19);
    play('spinet',83,.229,.193,.069,-24);
    play('bell',97,.232,.159,.053,-24);
    play('air',0,.227,.226,.146);
    break;
   case 'spell':
    [64,67,55].forEach((pitch,i)=>play('reed',pitch,i*.05,.285,.092,7));
    play('bell',83,.075,.37,.1,-12);
    break;
   case 'back':
    // Invert the menu fifth and let it fall away before the next choice.
    play('pluck',74,0,.086,.057);
    play('pluck',67,.036,.123,.069);
    break;
   case 'alarm':
    // A short rope pull under the dialogue chime. Let the clapper strike
    // below the floor, with two close partials beating as the bell fades.
    play('body',48,.055,.132,.052,-8);
    play('wood',67,.055,.066,.041);
    for(const [p,d,g] of [[52,.505,.062],[64.17,.462,.049],[67.36,.46,.044],[71.12,.417,.032],
                          [76,.505,.086],[76.15,.481,.037],[80.88,.363,.061],[84.56,.3,.036],
                          [88.4,.261,.04],[92.8,.19,.036]])
     play('bronze',p,.166,d,g);
    play('wood',81,.163,.082,.064);
    play('body',59,.165,.081,.071,-8);
    play('bell',96,.164,.142,.047);
    break;
   case 'saved':
    // A soft stamp, then two open strings and a bell over the upper note.
    play('wood',55,0,.074,.049);
    play('body',47,0,.116,.068,-5);
    play('spinet',62,.032,.292,.079);
    play('pluck',69,.117,.298,.089);
    play('bell',74,.203,.347,.096);
    play('bell',81,.213,.248,.026);
    play('reed',62,.168,.268,.049);
    break;
   case 'page':
    // Brush a muted string. Keep the rising two-note chime for a decision.
    play('air',0,.004,.069,.042);
    play('wood',67,.005,.024,.011);
    play('body',55,0,.093,.045,-3);
    play('spinet',67,.002,.096,.038,-1.5);
    play('bell',74,.014,.068,.023);
    break;
   case 'confirm':
    play('bell',67,0,.127,.105);
    play('bell',74,.045,.14,.096);
    break;
   default:play('pluck',60,0,.163,.12);
  }
  return notes;
 }
 if(typeof module!=='undefined'&&module.exports){
  module.exports={opening,rate,themes,aliases,battleThemes,score,effectPlan,synth};
  return;
 }
 window.MUSIC_TRACKS=Object.fromEntries(opening.map(cue=>[cue,'art-test/music/'+cue+'.ogg']));
 window.GameAudio=(()=>{
 const key='hells-bubbies-audio-v1',settings={version:2,music:null,effects:null,muted:false};
 let context=null,effectsGain,mode='',variant=0,lastBattle=null,lastEffect='',failedCue='';
 let current=null,outgoing=null,started=0,field=null;
 const cache=new Map(),sounds=new Map();
 try{
  const saved=JSON.parse(localStorage.getItem(key)||'null');
  if(saved&&typeof saved.muted==='boolean'){
   settings.muted=saved.muted;
   for(const [field,legacyDefault] of [['music',25],['effects',45]]){
    const value=saved[field];
    if(Number.isInteger(value)&&value>=0&&value<=100&&(saved.version===2||value!==legacyDefault))settings[field]=value;
   }
  }
 }catch{}
 function currentCue(){
  if(typeof battle!=='undefined'&&battle)return battle.kind==='temple'?'silver-star-battle':'combat';
  if(typeof introOpen!=='undefined'&&introOpen)return $('intro').hidden?'title':'selection';
  if(typeof briefingOpen!=='undefined'&&briefingOpen)return 'briefing';
  return typeof scene==='undefined'?'title':scene;
 }
 function volume(field){return settings[field]??(field==='effects'?100:opening.includes(currentCue())?25:50);}
 function effectiveSettings(){return {music:volume('music'),effects:volume('effects'),muted:settings.muted};}
 function gains(){
  if(!context)return;
  const {music,effects,muted}=effectiveSettings();
  effectsGain.gain.setTargetAtTime(muted?0:effects/100,context.currentTime,.025);
  for(const voice of [current,outgoing])if(voice){
   if(settings.music!==null)voice.music=music;
   setLevel(voice,voice.level);
  }
 }
 function unlock(){
  if(!context){
   const Constructor=window.AudioContext||window.webkitAudioContext;
   if(!Constructor)return;
   context=new Constructor();
   effectsGain=context.createGain();
   effectsGain.connect(context.destination);
   effectsGain.gain.value=settings.muted?0:volume('effects')/100;
  }
  if(context.state==='suspended')context.resume().catch(()=>{});
 }
 function buffer(samples){
  const audio=context.createBuffer(1,samples.length,rate);
  audio.getChannelData(0).set(samples);
  return audio;
 }
 function effect(kind){
  if(!context||context.state!=='running'||document.hidden||settings.muted||volume('effects')===0)return;
  lastEffect=kind;
  // The low campfire enters after the flare at the jail windows.
  const camp=kind==='camp-embers';
  if(camp)kind='embers';
  if(!sounds.has(kind))sounds.set(kind,buffer(synth(effectPlan(kind))));
  const source=context.createBufferSource();
  source.buffer=sounds.get(kind);
  source.connect(effectsGain);
  source.onended=()=>source.disconnect();
  if(camp)source.start(0,.18);
  else source.start();
 }
 function stop(voice){
  if(!voice)return;
  if(voice.file)voice.file.pause();
  else{
   // A second scene change can interrupt a fade well above silence.
   // Let the audio clock release the old voice even if frames stall.
   const {source,gain}=voice,now=context.currentTime;
   gain.gain.setTargetAtTime(0,now,.002);
   source.onended=()=>{source.disconnect();gain.disconnect();};
   source.stop(now+.016);
  }
 }
 function setLevel(voice,level){
  voice.level=level;
  // Audio elements also work under file:// where Web Audio media-node CORS
  // restrictions can otherwise leave the entire opening silent.
  const value=settings.muted?0:level*voice.music/100;
  if(voice.file)voice.file.volume=value;
  else voice.gain.gain.setTargetAtTime(value,context.currentTime,.01);
 }
 function playFile(voice){
  const attempt=++voice.attempt;
  voice.file.play().catch(()=>{
   if(current!==voice||attempt!==voice.attempt||document.hidden)return;
   failedCue=voice.cue;
   stop(voice);
   current=null;
  });
 }
 function start(cue,path){
  // The next duel can start while the field is still fading in. Retire
  // that quiet voice and let the audible march carry the new transition.
  const combat=cue.startsWith('combat-');
  if(combat&&outgoing?.cue.startsWith('combat-')&&current?.source&&outgoing.level>current.level)stop(current);
  else{
   stop(outgoing);
   outgoing=current;
  }
  if(outgoing)outgoing.from=outgoing.level;
  if(path){
   field=null;
   const file=new Audio(path);
   current={cue,file,level:0,music:volume('music'),attempt:0};
   file.loop=true;
   file.volume=0;
   playFile(current);
  }else{
   // Keep the current field in the two-entry cache when fights rotate.
   let audio=cache.get(cue);
   if(audio)cache.delete(cue);
   else{
    const plan=score(cue);
    if(cache.size===2)cache.delete(cache.keys().next().value);
    // Mix straight into the new zeroed channel, avoiding a second full loop.
    audio=context.createBuffer(1,plan.periodSamples,rate);
    mix(audio.getChannelData(0),plan.notes,true);
   }
   cache.set(cue,audio);
   const source=context.createBufferSource(),gain=context.createGain();
   source.buffer=audio;
   source.loop=true;
   gain.gain.value=0;
   source.connect(gain);
   gain.connect(context.destination);
   // Resume the field after its outgoing 4096-sample fade. Only keep a
   // cue and cursor so an interrupted battle cannot pin a decoded buffer.
   let offset=0;
   if(combat){
    // The field cursor belongs to the scene we just left, even if its voice was quieter.
    if(current?.source&&!opening.includes(current.cue)&&!current.cue.startsWith('combat-')){
     const elapsed=Math.round((context.currentTime-started)*rate);
     field={cue:current.cue,frame:(current.offset+elapsed+4096)%current.source.buffer.length};
    }
   }else{
    if(field?.cue===cue)offset=field.frame;
    field=null;
   }
   current={cue,source,gain,offset,level:0,music:volume('music')};
   source.start(0,offset/rate);
  }
  started=context.currentTime;
 }
 function tick(){
  if(!context||context.state!=='running'||document.hidden)return;
  const next=currentCue();
  if(next==='combat'&&battle!==lastBattle){variant=(variant+1)%3;lastBattle=battle;}
  if(next!==mode){mode=next;failedCue='';}
  let selected=mode==='combat'?battleThemes[battle.kind]||'combat-'+(variant+1):mode;
  // Between the loan and the Pale, both trips to the salon continue the city phrase.
  if(next==='egorian_feud_salon'&&typeof quest!=='undefined'&&quest?.sethicFinanceComplete&&!quest.paleBallComplete)selected='city';
  if(next==='vyre_wish_room'&&window.VyreWish?.wishStarted?.())selected='sanctuary';
  // Keep the Covenant theme from the first plan card through El Guapo's invitation.
  if(next==='barleybridge_approach'&&typeof quest!=='undefined'&&quest?.barleybridgeScoutComplete){
   const reviewing=typeof journeyOpen!=='undefined'&&journeyOpen;
   if(reviewing||quest.barleybridgePlanReviewed)selected='covenant';
  }
  if(next==='menador_pass'&&window.Menador?.twinsStory?.())selected='remesiana';
  const path=failedCue!==selected&&window.MUSIC_TRACKS?.[selected];
  let cue=path?selected:aliases[selected]||selected;
  if(!path&&!themes[cue]&&cue!=='title')cue=cue==='silver-star-battle'?'combat-1':'ambient';
  // Let the battle fade out under the Chronicle. Keep the field cursor
  // until the line closes. The leaves play through the usual effects gain.
  if(next==='senara_graveyard'&&window.SenaraGraveyard?.hush?.()){
   if(current){
    stop(outgoing);
    outgoing=current;
    outgoing.from=current.level;
    current=null;
    started=context.currentTime;
   }
  }else if(!current||current.cue!==cue||!!current.file!==!!path)start(cue,path);
  if(current&&current.music!==volume('music')){
   current.music=volume('music');
   setLevel(current,current.level);
  }
  const fade=Math.min(1,(context.currentTime-started)*rate/4096);
  if(current&&current.level!==fade)setLevel(current,fade);
  if(outgoing){
   setLevel(outgoing,outgoing.from*(1-fade));
   if(fade===1){stop(outgoing);outgoing=null;}
  }
 }
 // These three controls share one record. Retrying any of them saves all three.
 const unsaved=new Set();
 function change(field){
  if(field==='muted')settings.muted=!settings.muted;
  else if(['music','effects'].includes(field))settings[field]=[0,25,50,75,100].find(n=>n>volume(field))??0;
  try{localStorage.setItem(key,JSON.stringify(settings));unsaved.clear();}
  catch{unsaved.add(field);}
  gains();
  return effectiveSettings();
 }
 function install(){
  for(const event of ['pointerdown','keydown'])document.addEventListener(event,e=>{
   if(e.isTrusted&&!document.hidden){unlock();tick();}
  },{capture:true});
  document.addEventListener('visibilitychange',()=>{
   if(document.hidden){
    context?.suspend().catch(()=>{});
    current?.file?.pause();
    stop(outgoing);
    outgoing=null;
   }else if(context){
    context.resume().catch(()=>{});
    if(current?.file)playFile(current);
   }
  });
 }
 function status(){
  return {ready:!!context,mode,variant,unsaved:[...unsaved],fileCue:current?.file?current.cue:'',failedCue,lastEffect,
   playing:!!current&&(current.file?!current.file.paused:context.state==='running')};
 }
 return {install,tick,effect,change,settings:effectiveSettings,status};
 })();
})();
