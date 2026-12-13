"use strict";
const fs = require("node:fs"),
  vm = require("node:vm"),
  path = require("node:path");
// Expose logical sprite coordinates to the geometry and lighting checks.
// Only the host-side inspection tools ever expand a field sheet in memory.
function atlasBitmap(name) {
  const bmp=fs.readFileSync(path.join(__dirname,'dist/App/HellsVengeance/assets',name+'.bmp'));
  const crop=require('./build/assets.json').fieldCrops[name];
  if(!crop)return bmp;
  const [left,top,w,h]=crop;
  const width=bmp.readInt32LE(18),height=bmp.readInt32LE(22);
  const pitch=Math.ceil(width*3/4)*4,base=bmp.readUInt32LE(10);
  if(width%w||height%h||height<1||width<1||bmp.readUInt16LE(28)!==24||bmp.readUInt32LE(30)!==0)
    throw Error('Invalid packed field bitmap '+name);
  const cols=width/w,rows=height/h;
  const grid=Buffer.alloc(base+cols*rows*64*64*3);
  bmp.copy(grid,0,0,base);
  grid.writeUInt32LE(grid.length,2);
  grid.writeInt32LE(cols*64,18);
  grid.writeInt32LE(rows*64,22);
  grid.writeUInt32LE(grid.length-base,34);
  grid.fill(Buffer.from([255,0,255]),base);
  for(let y=0;y<height;y++)for(let col=0;col<cols;col++){
    const destY=Math.floor(y/h)*64+top+y%h;
    const start=base+pitch*(height-1-y)+3*col*w;
    bmp.copy(grid,base+3*((rows*64-1-destY)*cols*64+col*64+left),start,start+3*w);
  }
  return grid;
}
function createSession(initial = {}) {
  let primary = initial.primary || "",
    backup = initial.backup || "",
    quitRequests = 0,
    preferences = initial.preferences || "",
    preferencesBackup = initial.preferencesBackup || "",
    quickDice = initial.quickDice || "",
    quickDiceBackup = initial.quickDiceBackup || "",
    previous = initial.previous || "",
    previousBackup = initial.previousBackup || "",
    logs = [],
    music = [],
    drawing = [],
    soundEffects = [],
    audioState = {
      ready: true,
      musicMuted: false,
      musicPercent: 50,
      effectsPercent: 100,
      driver: "dummy",
      cue: "title",
      error: "",
      callbacks: 1,
      effectPlays: 0,
    };
  const batteryState={available:false,percent:null,charging:null,...initial.battery};
  const slots={...initial.slots},slotBackups={...initial.slotBackups};
  function ordinal(n){if(typeof n!=='number'||!Number.isInteger(n)||n<1||n>4)throw new RangeError('Save slot must be 1..4');return n;}
  function validProfile(raw,prefs=false){return typeof raw==='string'&&!raw.includes('\0')&&Buffer.byteLength(raw,'utf8')<=(prefs?4096:65536)&&vm.runInContext(prefs?'validatePreferences':'validateSave',context)(raw);}

  function rotateProfile(current,backup,next,prefs=false){
    return validProfile(current,prefs) && (current!==next || !validProfile(backup,prefs));
  }
  const Native = {
    box(...args) {
      drawing.push({ op: "box", args });
    },
    text(...args) {
      drawing.push({ op: "text", args });
    },
    crop(...args){drawing.push({op:"crop",args});},
    ocean(...args){drawing.push({op:"ocean",args});},
    mapLights(...args){drawing.push({op:"mapLights",args});},
    radial(...args){drawing.push({op:"radial",args});},
    line(...args) {
      drawing.push({ op: "line", args });
    },
    fieldMap(...args) { drawing.push({op:"fieldMap",args});return true; },
    background(...args) {
      drawing.push({ op: "background", args });
    },
    scope() {
      drawing = [];
    },
    spriteBounds(name,row,cell,frames){
      if(arguments.length!==4||typeof name!=='string')throw TypeError('Sprite bounds require atlas,row,cell,frames');
      if(!Number.isInteger(row)||row<0||!Number.isInteger(cell)||cell<1||cell>512||!Number.isInteger(frames)||frames<1||frames>16)throw RangeError('Sprite bounds range');
      const b=atlasBitmap(name),offset=b.readUInt32LE(10),width=b.readInt32LE(18),signedHeight=b.readInt32LE(22),height=Math.abs(signedHeight),bits=b.readUInt16LE(28),stride=Math.ceil(width*bits/32)*4;
      if((cell!==64&&require('./build/assets.json').fieldCrops[name])||row>=Math.floor(height/cell)||frames>Math.floor(width/cell))throw RangeError('Sprite bounds outside atlas');
      if(![24,32].includes(bits)||b.readUInt32LE(30)!==0)throw Error('Unsupported sprite BMP');
      const result={left:cell,right:0,top:cell,bottom:0,rows:[]};
      for(let y=0;y<cell;y++){let low=cell,high=-1;const py=row*cell+y,base=offset+(signedHeight<0?py:height-1-py)*stride;
        for(let frame=0;frame<frames;frame++)for(let x=0;x<cell;x++){const pixel=base+(frame*cell+x)*(bits/8);if(b[pixel]===255&&b[pixel+1]===0&&b[pixel+2]===255)continue;low=Math.min(low,x);high=Math.max(high,x);}
        result.rows.push(low,high);if(high>=low){result.left=Math.min(result.left,low);result.right=Math.max(result.right,high+1);result.top=Math.min(result.top,y);result.bottom=Math.max(result.bottom,y+1);}
      }return result;
    },
    blit(...args) {
      drawing.push({ op: "blit", args });
    },
    snapshot(name) {if(typeof name!=="string"||!/^[a-z0-9-]+$/.test(name))throw Error("Snapshot name");},
    mute(value) {
      audioState.musicMuted = value;
    },
    volume(value){if(![0,25,50,75,100].includes(value))throw RangeError('Music level');audioState.musicPercent=value;audioState.musicMuted=value===0;},
    batteryStatus:()=>({...batteryState}),
    effect(kind) {
      if (!audioState.ready) return false;
      soundEffects.push(kind);
      audioState.effectPlays++;
      return true;
    },
    audioStatus: () => ({ ...audioState }),
    audioTest() {
      if (!audioState.ready) return false;
      return Native.effect("confirm");
    },
    music(cue) {
      music.push(cue);
    },
    log(s) {
      logs.push(s);
    },
    quit() {
      quitRequests++;
    },
    readSave(n) {
      return n ? backup : primary;
    },
    readSlot(n){ordinal(n);return validProfile(slots[n])?slots[n]:validProfile(slotBackups[n])?slotBackups[n]:'';},
    writeSlot(n,raw){ordinal(n);if(!validProfile(raw))return false;if(rotateProfile(slots[n],slotBackups[n],raw))slotBackups[n]=slots[n];slots[n]=raw;return true;},
    readPrevious(...args){if(args.length)throw TypeError('Previous campaign read takes no arguments');return validProfile(previous)?previous:validProfile(previousBackup)?previousBackup:'';},
    writePrevious(raw,...args){if(args.length||!validProfile(raw))return false;if(rotateProfile(previous,previousBackup,raw))previousBackup=previous;previous=raw;return true;},
    readQuickDice(){
      if(arguments.length)throw TypeError('Quick dice read takes no arguments');
      return (quickDice==='true'||quickDice==='false'?quickDice:quickDiceBackup)==='true';
    },
    writeQuickDice(value){
      if(arguments.length!==1||typeof value!=='boolean')return false;
      if(['true','false'].includes(quickDice)&&(quickDice!==String(value)||!['true','false'].includes(quickDiceBackup)))quickDiceBackup=quickDice;
      quickDice=String(value);
      return true;
    },
    readPreferences(){return validProfile(preferences,true)?preferences:validProfile(preferencesBackup,true)?preferencesBackup:'';},
    writePreferences(raw){if(!validProfile(raw,true))return false;if(rotateProfile(preferences,preferencesBackup,raw,true))preferencesBackup=preferences;preferences=raw;return true;},
    effectsVolume(value){if(![0,25,50,75,100].includes(value))throw RangeError('Effects level');audioState.effectsPercent=value;},
    writeSave(s) {
      if (!validProfile(s)) return false;
      if (rotateProfile(primary,backup,s))
        backup = primary;
      primary = s;
      return true;
    },
    metrics() {
      return { jsBytes: 0, assetBytes: 0, frameBytes: 0, quitRequests };
    },
  };
  const context = vm.createContext({ Native, console });
  for (const file of ["runtime.js", "build/campaign.js", "render.js", "dice-presentation.js", "quest-marker.js", "ambient-presentation.js", "smoke-effects.js", "spell-effects.js", "combat-interface.js", "player-interface.js", "art-parity.js", "journey-presentation.js", "storage-interface.js"])
    vm.runInContext(
      fs.readFileSync(path.join(__dirname, file), "utf8"),
      context,
      { filename: file },
    );
  vm.runInContext("NativeStorageMenu.init()",context);
  const checks = fs.readFileSync(path.join(__dirname, "checks.js"), "utf8");
  vm.runInContext(
    checks.slice(0, checks.lastIndexOf("\nrunChecks().catch")),
    context,
    { filename: "checks.js" },
  );
  return {
    context,
    logs,
    music,
    soundEffects,
    audioState,
    batteryState,
    drawing: () => drawing,
    evaluate: (code) => vm.runInContext(code, context),
    files: () => ({ primary, backup,slots:{...slots},slotBackups:{...slotBackups},preferences,preferencesBackup,quickDice,quickDiceBackup,previous,previousBackup }),
    quitRequests: () => quitRequests,
    setFiles: (a, b) => {
      primary = a;
      backup = b;
    },
    async run(code) {
      let done = false,
        result,
        error;
      Promise.resolve(vm.runInContext(code, context)).then(
        (v) => {
          result = v;
          done = true;
        },
        (e) => {
          error = e;
          done = true;
        },
      );
      // A complete recorded campaign now includes more than sixty source modules.
      for (let i = 0; i < 240000 && !done; i++) {
        vm.runInContext("Port.tick(1/30)", context);
        await new Promise((r) => setImmediate(r));
      }
      if (error) throw error;
      if (!done)
        throw Error(
          "Native scenario did not finish: " + logs.slice(-3).join("\n"),
        );
      return result;
    },
  };
}
module.exports = { createSession, atlasBitmap };
if (require.main === module)
  (async () => {
    const app = createSession();
    try {
      await app.run("runChecks()");
      fs.writeFileSync(
        path.join(__dirname, "build/test-checkpoint.json"),
        app.files().primary,
      );
      console.log(app.logs.join("\n"));
    } catch (e) {
      console.error(app.logs.slice(-6).join("\n"));
      console.error(e);
      process.exitCode = 1;
    }
  })();
