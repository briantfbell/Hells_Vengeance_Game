/* Actual native file I/O in an isolated RAM directory; never packaged. */
async function runNativeProfileChecks(){
 const phase=globalThis.NativeProfilePhase,base=Native.readSave(0);
 if(phase==='boot'){
  const backup=Native.readSave(1);
  check(!validateSave(base)&&validateSave(backup),'launcher fixture has only a usable backup');
  Port.startBoot();await pause();
  const paint=Native.text,lines=[];
  Native.text=(...args)=>{lines.push(args[2]);return paint(...args);};
  try{snapshot('launcher-backup');}finally{Native.text=paint;}
  check(mode==='boot'&&lines.includes("Backup Ch 42  Egorian - The Crown's Debrief")&&!noticeText(),'launcher offers the backup before A');
  await key(4);
  check(mode==='game'&&scene==='egorian_sting_hall'&&noticeText()==='Recovered backup checkpoint','launcher reports recovery on actual resume');
  snapshot('launcher-resume');
  check(Native.readSave(0)===base&&Native.readSave(1)===backup&&!errors.length,'launcher preserves both checkpoint files');
  return;
 }
 check(validateSave(base),'profile original campaign checkpoint remains valid');
 const prefA=JSON.stringify({version:1,music:75,effects:25,reduced:true}),prefB=JSON.stringify({version:1,music:100,effects:50,reduced:false});
 if(phase==='write'){
  const previousBackup=Native.readSave(1);resume();
  check(Native.readPrevious()==='', 'profile previous campaign starts independent and empty');
  for(const value of [0,'path',null,{}]){let rejected=false;try{Native.readPrevious(value);}catch{rejected=true;}check(rejected,'profile previous read rejects unexpected arguments '+String(value));}
  for(const value of [0,5,-1,1.5,'1',null,{},Infinity]){
   let read=false,write=false;try{Native.readSlot(value);}catch{read=true;}try{Native.writeSlot(value,base);}catch{write=true;}
   check(read&&write,'profile slot ordinal rejects '+String(value));
  }
  for(let slot=1;slot<=4;slot++)check(Native.readSlot(slot)===''&&Native.writeSlot(slot,base)&&Native.readSlot(slot)===base,'profile isolated slot '+slot+' persists exact checkpoint');
  const other=JSON.parse(base);other.lead=other.lead==='freya'?'jason':'freya';const alternate=JSON.stringify(other);
  check(validateSave(alternate)&&Native.writeSlot(1,alternate)&&Native.readSlot(1)===alternate,'profile second slot generation is source-valid');
  check(Native.writePrevious(base)&&Native.writePrevious(alternate)&&Native.readPrevious()===alternate,'profile previous campaign keeps an independent second valid generation');
  for(const raw of ['bad','{}',base+'\0junk',' '.repeat(65537)+base])check(!Native.writePrevious(raw)&&Native.readPrevious()===alternate,'profile invalid previous campaign write preserves its valid generation');
  check(!Native.writePrevious(base,'extra'),'profile previous campaign rejects extra write arguments');
  for(const raw of ['bad','{}',base+'\0junk',' '.repeat(65537)+base])check(!Native.writeSlot(1,raw)&&Native.readSlot(1)===alternate,'profile invalid slot write preserves its valid generation');
  check(Native.readSave(0)===base&&Native.readSave(1)===previousBackup,'profile manual slots never modify active checkpoint or backup');
  check(Native.writePreferences(prefA)&&Native.writePreferences(prefB)&&Native.readPreferences()===prefB,'profile strict preferences persist their second generation');
  for(const raw of ['{}',prefA+'\0junk',' '.repeat(4097)+prefA,JSON.stringify({version:1,music:13,effects:100,reduced:false}),JSON.stringify({version:1,music:50,effects:100,reduced:false,extra:true})])
   check(!Native.writePreferences(raw)&&Native.readPreferences()===prefB,'profile invalid preferences cannot replace valid data');
  for(const level of [0,25,50,75,100]){Native.effectsVolume(level);check(Native.audioStatus().effectsPercent===level,'profile native effects level '+level);}
  for(const value of [-25,26,125,Infinity,'25']){let rejected=false;try{Native.effectsVolume(value);}catch{rejected=true;}check(rejected,'profile effects rejects '+String(value));}
  Native.effectsVolume(100);
  Native.log('PASS NATIVE PROFILE WRITE AND ISOLATION');
 }else if(phase==='recover'){
  check(Native.readSlot(1)===base,'profile fresh process restores original valid slot backup');
  for(let slot=2;slot<=4;slot++)check(Native.readSlot(slot)===base,'profile other slot survives independent corruption '+slot);
  check(Native.readPreferences()===prefA,'profile fresh process restores valid preferences backup');
  check(Native.readPrevious()===base,'profile fresh process restores independent previous campaign backup');
  const prefs=NativeStorageMenu.preferences(),audio=Native.audioStatus();
  check(prefs.music===75&&prefs.effects===25&&prefs.reduced===true&&musicPercent===75&&reduce.matches&&audio.musicPercent===75&&audio.effectsPercent===25,'profile recovered preferences apply on fresh launch');
  const other=JSON.parse(base);other.lead=other.lead==='freya'?'jason':'freya';
  check(Native.writeSlot(1,JSON.stringify(other))&&Native.writePreferences(prefB),'profile replacement skips corrupt primary and retains recovery generation');
  check(Native.writePrevious(JSON.stringify(other)),'profile previous replacement skips corrupt primary and retains its valid backup');
  check(Native.readSave(0)===base,'profile recovery never replaces active checkpoint');
  Native.log('PASS NATIVE PROFILE FRESH BACKUP RECOVERY');
 }else if(phase==='corrupt'){
  check(Native.readSlot(1)===''&&Native.readPreferences()==='','profile rejects corrupt primary and corrupt backups');
  check(Native.readPrevious()==='','profile rejects corrupt previous campaign primary and backup');
  check(musicPercent===50&&!reduce.matches&&Native.audioStatus().effectsPercent===100,'profile corrupt preferences use honest defaults');
  check(Native.readSlot(2)===base&&Native.readSave(0)===base,'profile corruption remains isolated from current checkpoint and other slots');
  Native.log('PASS NATIVE PROFILE CORRUPTION DEFAULTS');
  check(Native.writePreferences(JSON.stringify({version:1,music:0,effects:0,reduced:false})),'profile quiet preferences persist after corrupt-default recovery');
 }else if(phase==='quiet'){
  check(musicPercent===0&&Native.audioStatus().musicPercent===0&&Native.audioStatus().effectsPercent===0&&!reduce.matches,'profile saved silent gains are applied at fresh launch');
  check(Native.readSave(0)===base&&Native.readSlot(2)===base,'profile quiet restart preserves campaign and manual slots');
  Native.log('PASS NATIVE PROFILE QUIET PREFERENCES RESTART');
 }else throw Error('Unknown native profile phase');
 check(errors.length===0,'profile tests have no runtime or bridge errors');
 Native.log('PROFILE METRICS '+JSON.stringify(Native.metrics()));
}
