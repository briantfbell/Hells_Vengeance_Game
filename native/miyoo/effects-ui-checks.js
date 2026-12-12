/* Actual Chapter Six/Seven inputs from the retained Chapter Five checkpoint. */
async function runNativeEffectsUIChecks(){
 const previousRandom=Math.random,previousSnapshot=Native.snapshot,previousPause=pause,previousChoose=chooseAction,previousInteract=chapterInteract;
 let seed=48271,captures=0,smokeActions=0,smokeConsumed=false;
 const names=new Set(),phases=new Set();
 Math.random=()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646;};
 Native.snapshot=name=>{const unique=name.startsWith('effects-ui-')?name:'effects-ui-'+name;check(!names.has(unique),'effects UI snapshot is unique '+unique);names.add(unique);captures++;previousSnapshot(unique);};
 function sample(name){const before=JSON.stringify(capture());Port.render();check(JSON.stringify(capture())===before,'effects UI rendering preserves all checkpoint fields');Native.snapshot(name);}
 function samplePhases(){
  const stage=ChurchArc.nativeStage(),breach=stage.breachBeat;
  if(breach?.epoch===epoch&&['grease','fire'].includes(breach.kind)){
   const p=(performance.now()-breach.start)/stage.breachDuration;
   for(const [i,at]of [.12,.35,.64,.88].entries()){const key='church-'+breach.kind+'-'+i;if(p>=at&&p<1&&!phases.has(key)){phases.add(key);sample('effects-ui-'+key);}}
  }
  const action=battle?.animation;
  if(action?.type==='smoke'||action?.type==='special'&&action.actor.id==='jason'&&action.hit){
   const label=action.type==='smoke'?'smoke':'jason-fire',p=actionPhase(action);
   for(const [i,at]of [.1,.3,.56,.8,.94].entries()){const key=label+'-'+i;if(p>=at&&p<1&&!phases.has(key)){phases.add(key);sample('effects-ui-'+key);}}
  }
 }
 pause=async()=>{await previousPause();samplePhases();};
 chooseAction=async(action,ally,enemy=null)=>{
  const actor=activeUnit();
  const smoke=smokeActions===0&&actor?.id==='jamal'&&!quest.smokeUsed&&commands().some(row=>row[0]==='smoke');
  if(smoke){action='smoke';smokeActions++;}
  if(battle?.kind==='church_entry'&&!names.has('effects-ui-entry-ground'))sample('effects-ui-entry-ground');
  await previousChoose(action,ally,enemy);
  if(smoke){check(quest.smokeUsed,'effects UI actual smoke command consumes the original resource');smokeConsumed=true;}
 };
 chapterInteract=async(id,pick)=>{
  await previousInteract(id,pick);
  if(id==='churchArcRoad'){
   check(scene==='church_night'&&!quest.bodiesMissing,'effects UI reaches both source coffins before the missing-remains report');sample('effects-ui-coffins');
   for(let i=0;i<5;i++)await key(0);
   check(units[0].x===328&&units[0].y===232,'effects UI walks over the right decorative coffin without a new collider');sample('effects-ui-coffins-right');
   for(let i=0;i<2;i++)await key(2);
   check(units[0].x===296&&units[0].y===232,'effects UI walks over the left decorative coffin without a new collider');sample('effects-ui-coffins-left');
  }
  if(id==='missingRemains')check(quest.bodiesMissing,'effects UI original report hides the displayed heads');
 };
 try{
  resume();check(quest.chapter5Complete&&!quest.chapter6&&!quest.smokeUsed,'effects UI starts at the actual Chapter Five checkpoint');
  await runChapterSixChecks();
  check(quest.executionResolved&&quest.boExecuted&&!quest.bodiesMissing&&scene==='execution_square','effects UI source angel-knight defeat precedes both displayed heads');
  sample('effects-ui-stage-heads');
  await runChapterSevenChecks();
  check(smokeActions===1&&smokeConsumed,'effects UI throws the actual smoke bomb once through its normal command');
  check(['church-grease','church-fire'].every(kind=>[0,1,2,3].every(i=>phases.has(kind+'-'+i))),'effects UI captures four actual grease and flame phases');
  check(['smoke','jason-fire'].every(kind=>[0,1,2,3,4].every(i=>phases.has(kind+'-'+i))),'effects UI captures five actual smoke and combat-flame phases');
  check(quest.chapter7Complete&&!quest.chapter8,'effects UI completes the original church chapter without advancing the next section');
  check(save(true)&&readSave()?.quest.chapter7Complete,'effects UI stores a real Chapter Seven checkpoint');
  const completed=JSON.stringify(capture());resume();check(JSON.stringify(capture())===completed,'effects UI final checkpoint restores exactly');
  sample('effects-ui-complete');check(errors.length===0,'effects UI has no runtime or bridge errors');
  const metrics=Native.metrics();check(metrics.jsBytes<16*1024*1024&&metrics.assetBytes+metrics.frameBytes<16*1024*1024,'effects UI stays within native memory limits');
  Native.log('EFFECTS UI METRICS '+JSON.stringify(metrics));Native.log('PASS NATIVE EFFECTS UI PRESENTATION '+captures+' effects-ui-prefixed captures');
 }finally{Math.random=previousRandom;Native.snapshot=previousSnapshot;pause=previousPause;chooseAction=previousChoose;chapterInteract=previousInteract;}
}
