"use strict";
const fs = require("node:fs"),
  path = require("node:path"),
  vm = require("node:vm"),
  crypto = require("node:crypto"),
  acorn = require("acorn");
const root = path.resolve(__dirname, "../.."),
  out = path.join(__dirname, "build");
fs.mkdirSync(out, { recursive: true });
const source = fs.readFileSync(
  path.join(root, "art-test/chapter-engine.js"),
  "utf8",
);
const ast = acorn.parse(source, { ecmaVersion: "latest" }),
  slice = (n) => source.slice(n.start, n.end);
const vars = new Map(),
  funcs = new Map();
for (const n of ast.body) {
  if (n.type === "VariableDeclaration")
    for (const d of n.declarations)
      if (d.id.type === "Identifier") vars.set(d.id.name, d);
  if (n.type === "FunctionDeclaration") funcs.set(n.id.name, n);
}
const constants = [
  "SCREEN",
  "OPENING_ROSTER",
  "CORE",
  "NAMES",
  "STATS",
  "SPECIAL",
  "WEAPONS",
  "ATTACKS",
  "SKILL_TEXT",
  "scenes",
  "lines",
  "BIOS",
  "JOURNEYS",
  "JOURNEY_ART",
  "CITIZEN_FRAMES",
  "FIELD_SPEAKERS",
  "LAMPLIGHT",
  "TITLE_SPARKS",
  "PIER_ROWS",
  "speakerMarker",
  "fieldTurns",
  "lineTurns",
  "snowTracks", "heardFire",
  "fieldAid",
  "signed",
  "rollSummary",
];
const functions = [
  "deliverOpeningMission",
  "finishTempleEscape",
  "templeStoryStrike",
  "encounter",
  "startBattle",
  "battlefieldHeight",
  "battleTint",
  "partyPortraitId",
  "planEnemyRound",
  "activeUnit",
  "livingEnemy",
  "hitTarget",
  "combatAC",
  "sneakCue",
  "smokeDuration",
  "commandSummary",
  "commandCardSummary",
  "combatTargetInfo",
  "combatFooting", "defenseMark",
  "fallenCombatSlot",
  "snowStep", "fireStep",
  "winterField",
  "harborReflections",
  "remesianaTide",
  "fieldHearth",
  "titleFire",
  "walkingShadow",
  "walkingGlints",
  "showFieldMarker",
  "faceFieldSpeaker",
  "faceDialogueSpeaker",
  "turnListeners",
  "listeningPose",
  "templeListener",
  "shopkeeperCel", "shopkeeperListeners",
  "fieldPeople",
  "fieldMarkerPosition", "fieldDetour",
  "walkingFormation",
  "pierDeckX",
  "spellSchool", "spellBloom", "spellPalette", "spellLight", "spellCrown", "drawSpellArt",
  "impactPixels",
  "fieldAidVisible",
  "potionRefusal",
  "initiativeOpening",
  "chooseHealingAlly",
  "suggestedHealingAlly",
  "commandRecipient",
  "combatFocus",
  "unarmedWeapon",
  "combatOutcome",
  "performActionImpl",
  "finishBellflowerBoarding",
  "advanceInitiative",
  "enemyStrike",
  "canRally", "rallyParty", "defeatOptions",
  "initiativeDefeat",
  "damage",
  "storyRoll",
  "animateAction",
  "actionPose",
  "sideOnEnemy",
  "fallenLanding",
  "physicalStyle",
  "physicalAction",
  "reeseAim",
  "pezzackFrame",
  "cimriPose",
  "patrolPose",
  "paladinFrame",
  "paladinLayer",
  "advance",
  "townsfolk", "updateCitizens", "citizenFooting", "citizenLine", "storyPointAvailable",
];
const modules = ["inventory.js", "initiative.js", "enemy-tactics.js", "progression.js", "quest-guide.js"];
let code = "// GENERATED from browser sources. Rebuild with generate.cjs.\n";
code += "\n"+fs.readFileSync(path.join(root,"art-test/questgiver-models.js"),"utf8")+"\n";
code += modules
  .map((f) => fs.readFileSync(path.join(root, "art-test", f), "utf8"))
  .join("\n");
code +=
  "\n" +
  constants
    .map((name) => {
      if (!vars.has(name)) throw Error("Missing " + name);
      return "const " + slice(vars.get(name)) + ";";
    })
    .join("\n");
code +=
  "\n" +
  functions
    .map((name) => {
      if (!funcs.has(name)) throw Error("Missing " + name);
      return slice(funcs.get(name));
    })
    .join("\n");
// Select the original opening interaction statements by their literal p.id guard.
const interact = funcs.get("interact"),
  runCall = interact.body.body.find(
    (n) =>
      n.type === "ExpressionStatement" && n.expression.callee?.name === "run",
  );
const allowed = [
  "silver",
  "outside",
  "upstairs",
  "guard",
  "ship",
  "barkeep",
  "rope",
  "stairs",
  "altar",
  "aftermath",
];
const branches = runCall.expression.arguments[0].body.body.filter(
  (n) =>
    n.type === "IfStatement" &&
    n.test.type === "BinaryExpression" &&
    n.test.left.type === "MemberExpression" &&
    n.test.left.object.name === "p" &&
    n.test.left.property.name === "id" &&
    allowed.includes(n.test.right.value),
);
if (branches.length !== allowed.length)
  throw Error("Opening interaction layout changed; review the native bridge.");
code +=
  "\nasync function openingInteraction(p){\n" +
  branches.map(slice).join("\n") +
  "\n}\n";
// Keep the prior complete campaign intact until extraction has finished.
const sandbox = { window: {}, structuredClone };
sandbox.window = sandbox;
vm.createContext(sandbox);
for (const f of [
  "sprite-frames.js",
  "combat-art-frames.js",
  "combat-idles.js",
  // Apply the current character sheet after the base idle catalogue, as the browser does.
  "jamal-frames-v3.js",
  "chapter-npcs.js",
  "questgiver-models.js",
])
  vm.runInContext(
    fs.readFileSync(path.join(root, "art-test", f), "utf8"),
    sandbox,
  );
vm.runInContext(
  constants.map((name) => "const " + slice(vars.get(name)) + ";").join("\n") +
    ";globalThis.data={scenes,roster:OPENING_ROSTER};",
  sandbox,
);
const assets = {
  maps: {
    title: "title-card.png",
    briefing: "kintargo-briefing-v1.png",
    safehouse: "transition-kintargo-safehouse-v1.png",
    combat: "combat-void-v2.png",
    ...Object.fromEntries(
      Object.entries(sandbox.data.scenes).map(([id, s]) => [id, s.image]),
    ),
  },
  walking: [],
  portraits: [],
  combat: [],
  briefing: [],
  actions: [],
  effects: [],
  dice: [],
};
for (const [row, id] of sandbox.data.roster.entries()) {
  const m = sandbox.PARTY_FRAMES[id];
  for (let dir = 0; dir < 4; dir++)
    for (let col = 0; col < 4; col++) {
      const facing = dir === 0 ? 2 : dir === 1 ? 0 : 1;
      const f =
        col === 3 ? m.oppositeStep.frames[facing] : m.frames[facing * 3 + col];
      assets.walking.push({
        src: col === 3 ? m.oppositeStep.src : m.src || id + "-sheet.png",
        ...f,
        basis: f.scaleBasis || m.maxHeight,
        dx: (dir * 4 + col) * 64,
        dy: row * 64,
        size: 64,
        height: 55,
        flip: (dir === 2) !== !!f.flipX,
      });
    }
  assets.portraits.push({
    src: m.src || id + "-sheet.png",
    ...m.frames[0],
    basis: m.maxHeight,
    dx: row * 128,
    dy: 0,
    size: 128,
    height: 170,
  });
}
for (const [row, id] of [
  ...sandbox.data.roster,
  "viggo",
  "cultist",
].entries()) {
  const m =
    id === "corrine" ? sandbox.QUESTGIVER_MODELS[id] : sandbox.COMBAT_IDLES[id];
  for (let col = 0; col < 3; col++)
    assets.combat.push({
      src: m.src,
      ...m.frames[col],
      basis: m.maxHeight || m.frames[col].h,
      dx: col * 128,
      dy: row * 128,
      size: 128,
      height: 110,
    });
}
// Briefing facings are poses, not animation frames. Match the browser staging.
const corrine = sandbox.QUESTGIVER_MODELS.corrine;
assets.briefing.push({
  src: corrine.src,
  ...corrine.frames[1],
  basis: corrine.frames[1].h,
  dx: 0,
  dy: 0,
  size: 128,
  height: 155,
});
for (const [i, id] of ["freya", "jason"].entries()) {
  const m = sandbox.PARTY_FRAMES[id];
  assets.briefing.push({
    src: m.src || id + "-sheet.png",
    ...m.frames[3],
    basis: m.maxHeight,
    dx: (i + 1) * 128,
    dy: 0,
    size: 128,
    height: 150,
    flip: true,
  });
}
// A few extended attack frames exceed the old fixed grid. Fit their
// horizontal spans and retain their body origins when blitting the atlas.
const actionOffsets = {};
const actionSources = [
  ["attack-freya-v1.png", 0],
  ["jamal-lore-v3.png", 4],
  ["attack-party-v1.png", 1],
  ["attack-party-v1.png", 2],
  ["attack-party-v1.png", 3],
  ["attack-freya-v1.png", 1],
  ["cast-party-v1.png", 0],
  ["cast-party-v1.png", 1],
];
for (const [row, [src, index]] of actionSources.entries()) {
  const m = sandbox.COMBAT_ART_FRAMES[src][index];
  for (const [col, f] of m.frames.entries()) {
    const fit = {};
    if (col === 1 && (src === "attack-party-v1.png" || src === "attack-freya-v1.png")) {
      const scale = 110 / m.maxHeight;
      const width = Math.min(126, Math.round(f.w * scale));
      const x = Math.round(64 - (f.anchorX - f.x) * scale);
      const left = Math.max(1, Math.min(x, 127 - width));
      fit.targetWidth = width;
      fit.anchorX = f.x + (64 - left) / scale;
      if (left !== x) actionOffsets[row] = x - left;
    }
    assets.actions.push({
      src,
      ...f,
      ...fit,
      basis: m.maxHeight,
      anchorBottom: true,
      dx: col * 128,
      dy: row * 128,
      size: 128,
      height: 110,
    });
  }
}
for (const [row, m] of sandbox.COMBAT_ART_FRAMES[
  "spell-effects-v1.png"
].entries())
  for (const [col, f] of m.frames.entries())
    assets.effects.push({
      src: "spell-effects-v1.png",
      ...f,
      basis: 256,
      centered: true,
      dx: col * 128,
      dy: row * 128,
      size: 128,
      height: 120,
    });
// Parse the browser's approved dice crops rather than maintaining a second set.
const polishSource = fs.readFileSync(
    path.join(root, "art-test/presentation-polish.js"),
    "utf8",
  ),
  polishAst = acorn.parse(polishSource, { ecmaVersion: "latest" });
let diceNode;
function walk(n) {
  if (!n || typeof n !== "object") return;
  if (n.type === "VariableDeclarator" && n.id.name === "diceFrames")
    diceNode = n.init;
  for (const v of Object.values(n))
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") walk(v);
}
walk(polishAst);
if (!diceNode) throw Error("Missing browser dice frame metadata");
const diceFrames = vm.runInNewContext(
  polishSource.slice(diceNode.start, diceNode.end),
);
for (const [i, f] of diceFrames.entries()) {
  const basis = Math.max(f.w, f.h);
  assets.dice.push({
    src: "dice-atlas-v1.png",
    ...f,
    basis,
    centered: true,
    dx: i * 64,
    dy: 0,
    size: 64,
    height: 60,
  });
  assets.dice.push({
    src: "dice-atlas-v1.png",
    ...f,
    basis,
    centered: true,
    dx: i * 64,
    dy: 64,
    size: 32,
    height: 30,
    cellHeight: 32,
  });
}
// Bake the same independent poses as the desktop game into existing cells.
// Combat uses a common foot baseline. Scripted scenes center on the ground.
for (const key of ["FALLEN_COMPANY", "FALLEN_DEFENDERS", "FALLEN_WILDS", "FALLEN_SANCTUARY", "FALLEN_GLADE", "FALLEN_ADVERSARIES", "FALLEN_PATROL", "FALLEN_CROSSINGS", "FALLEN_SHRINE", "FALLEN_ARMORY", "SUBDUED", "FALLEN_ROAD", "FALLEN_WARDENS", "FALLEN_TWINS", "GRAY_MEN_RETREAT", "WHISPERWOOD_WEBS", "ANGEL_KNIGHT_BRACED", "FALLEN_FIELD", "FALLEN_ENCOUNTERS"]) {
  vm.runInContext("const " + slice(vars.get(key)) + ";", sandbox);
}
vm.runInContext(slice(funcs.get("fallenPose")), sandbox);
vm.runInContext(slice(funcs.get("stitch"))+"\n"+slice(funcs.get("pezzackPoses"))+"\n"+slice(funcs.get("cimriPoses")),sandbox);
vm.runInContext(slice(funcs.get("rhonaPoses")),sandbox);
vm.runInContext(slice(funcs.get("paleLootPoses")),sandbox);
vm.runInContext(slice(funcs.get("paleShowPoses")),sandbox);
vm.runInContext(slice(funcs.get("paleApplause")),sandbox);
vm.runInContext(slice(funcs.get("cimriRescueTrim")),sandbox);
sandbox.storyCell=function(stitches,slot,rows,left){
 for(const [x,y,w,colour] of rows){
  const px=32+(left?-x-w:x),py=64+y;
  if(px<0||px+w>64||py<0||py>=64)throw Error('Story pose outside cell');
  stitches.push([slot%4*64+px,Math.floor(slot/4)*64+py,w,colour]);
 }
};
sandbox.fallenCell = function(id, dx, dy, size, combat = false, slot = 0, collected = false, scripted = false) {
  // The packer scales by height / basis. Fit horizontal silhouettes by width.
  const {src,x,y,w,h,width} = sandbox.fallenPose(id, combat, slot, collected, scripted);
  if(width>size)throw Error("Fallen pose too wide for atlas: "+id);
  return {src,x,y,w,h,basis:w,height:width,dx,dy,size,centered:!combat};
};
const fallenEncounters = vm.runInContext("FALLEN_ENCOUNTERS",sandbox);
sandbox.fieldOnly = vm.runInContext("FALLEN_FIELD",sandbox);
// Share two three-column combat rows across chapters. The field sprites
// still occupy each chapter's original packed world cells.
const adversaries = Object.keys(vm.runInContext("FALLEN_ADVERSARIES.frames",sandbox));
const adversaryAtlas = {
  name: "fallen-adversaries", w: 384, h: 128*Math.ceil(adversaries.length/3), cellHeight: 128,
  entries: adversaries.map((id,i)=>({
    ...sandbox.fallenCell(id,i%3*128,Math.floor(i/3)*128,128,true), centered:true
  }))
};
sandbox.fallenAdversary = function(id,model) {
  const i=adversaries.indexOf(id);
  if(i<0)return false;
  Object.assign(model,{
    proneAtlas:adversaryAtlas.name, proneCell:128, proneRow:Math.floor(i/3), proneCol:i%3
  });
  return true;
};
// Append tightly packed variants to the existing chapter atlas. Combat labels
// measure one three-cell row. The retreat only needs the fourth horn target.
sandbox.fallenRows = function(id,model,atlas,combat=false,scripted=false) {
  const group=fallenEncounters[id]||(!combat&&sandbox.fieldOnly[id]);
  if(!group)return false;
  if(combat&&sandbox.fallenAdversary(id,model))return true;
  // The four bodyguards share the same row as three standing frames.
  // Smaller subcells let all four fit without growing the sheet.
  const size=id==='egorian_bodyguard'?64:atlas.cellHeight,cols=atlas.w/size;
  if(size!==atlas.cellHeight)model.proneCell=size;
  const count=scripted?1:combat?Math.min(cols,group.poses.length):group.poses?.length||1;
  const stages=group.collected&&(!combat||scripted)?2:1;
  model.proneRow=atlas.h/size;
  model.proneCount=count;
  if(combat&&group.proneLift)model.proneLift=group.proneLift;
  if(!combat){
    model.proneColumns=cols;
    if(group.offsets)model.proneOffsets=group.offsets;
    if(group.dy)model.proneShiftY=group.dy;
  }
  for(let i=0;i<count*stages;i++){
    const dx=i%cols*size,dy=atlas.h+Math.floor(i/cols)*size;
    const cell=sandbox.fallenCell(id,dx,dy,size,combat,scripted?2:i%count,i>=count,scripted);
    cell.centered=true;
    if(size!==atlas.cellHeight)cell.cellHeight=size;
    if(!combat&&i===group.mirror)cell.flip=true;
    atlas.entries.push(cell);
  }
  atlas.h+=Math.ceil(count*stages/cols)*atlas.cellHeight;
  return true;
};
// A static FUTURE frame and its world poses need just one column.
sandbox.fallenNpc = function(id,name,height) {
  const n=sandbox.FUTURE_NPCS[id],f=n.frame,targetWidth=Math.round(height*f.w/f.h);
  const cell=16*Math.ceil((Math.max(height,targetWidth,fallenEncounters[id].world)+2)/16);
  const standing={src:n.source,...f,anchorX:f.x+f.w/2,basis:f.h,dx:0,dy:0,size:cell,height,targetWidth};
  const atlas={name,w:cell,h:cell,cellHeight:cell,entries:[standing]};
  const model={atlas:name,row:0,cell,cycle:[0],frames:1,sourceHeight:height};
  sandbox.fallenRows(id,model,atlas);
  assets.extraAtlases.push(atlas);
  return model;
};
for (const [i,id] of sandbox.data.roster.entries()) {
  assets.combat.push(sandbox.fallenCell(id,(i%3)*128,(7+Math.floor(i/3))*128,128,true));
}
// The last cell of the second row was unused.
assets.combat.push(sandbox.fallenCell("viggo",256,1024,128,true));
const nativeArt = {
  actionOffsets,
  walkCycles: Object.fromEntries(
    sandbox.data.roster.map((id) => [id, sandbox.PARTY_FRAMES[id].walkCycle]),
  ),
  idleCycles: Object.fromEntries(
    [...sandbox.data.roster, "viggo", "cultist"].map((id) => [
      id,
      sandbox.COMBAT_IDLES[id].cycle,
    ]),
  ),
  diceSides: [4, 6, 8, 10, 20],
};
code += require("./chapter-assets.cjs").extend(root,sandbox,assets,nativeArt);
assets.extraAtlases.push(adversaryAtlas);
// Two 11 × 10 status marks doubled for the handheld HP row.
vm.runInContext(slice(funcs.get("defensePixels")),sandbox);
const defenseStitches=[];
for(const [slot,key] of ["guard","phase"].entries()){
 for(const [x,y,width,ink] of sandbox.defensePixels(key)){
  if(x<0||x+width>11||y<0||y>=10)throw Error("Defense mark outside its cell");
  for(let j=0;j<2;j++)defenseStitches.push([slot*22+x*2,y*2+j,width*2,ink]);
 }
}
assets.extraAtlases.push({name:"defense-combat-marks",w:44,h:20,cellHeight:20,entries:[],stitches:defenseStitches});
code += require("./later-assets.cjs").extend(root,sandbox,assets,nativeArt);
// Mirror Jason's windup and release. Recovery uses his equipped weapon.
assets.extraAtlases.push({name:"jason-combat-cast-left",w:256,h:128,cellHeight:128,
  entries:assets.actions.filter(e=>e.dy===6*128&&e.dx<256).map(e=>({...e,dy:0,flip:true}))});
// Draymus only turns the open-hand release. The other two frames retain
// the dagger on the same side as his ready pose.
assets.extraAtlases.push({name:"draymus-combat-cast-left",w:128,h:128,cellHeight:128,
  entries:assets.actions.filter(e=>e.dy===7*128&&e.dx===128).map(e=>({...e,dx:0,dy:0,flip:true}))});
code += require("./last-stand-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./political-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./church-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./armory-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./fort-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./court-assets.cjs").extend(root,sandbox,assets,nativeArt);
vm.runInContext(slice(funcs.get('paladinStamps'))+'\n'+slice(funcs.get('paladinLayer')),sandbox);
const reclamation=[];
for(const [row,height] of [110,104].entries()){
 const unit=height/110,px=n=>Math.round(n*unit);
 sandbox.paladinStamps().forEach((runs,i)=>{
  const layer=sandbox.paladinLayer(i);
  for(const [x,y,w,ink] of runs){
   const col=px(x)-px(layer.x),line=px(y)-px(layer.y),width=px(x+w)-px(x);
   if(!width||px(y+1)===px(y))continue;
   if(col<0||col+width>layer.w||line<0||line>=68)throw Error('Paladin gesture exceeds its cell');
   reclamation.push([layer.sx+col,row*68+line,width,ink]);
  }
 });
}
assets.extraAtlases.push({name:'reclamation-combat-poses',w:100,h:136,cellHeight:68,entries:[],stitches:reclamation});
vm.runInContext(slice(funcs.get("shopkeeperPoses")),sandbox);
const shopInk=[];
sandbox.shopkeeperPoses().forEach((runs,i)=>{
 for(const [x,y,w,ink] of runs){
  if(x< -12||x+w>24||y< -56||y>=0)throw Error('Shopkeeper pose exceeds its cell');
  shopInk.push([i*36+12+x,56+y,w,ink]);
 }
});
assets.extraAtlases.push({name:'silver-star-shopkeeper',w:144,h:56,cellHeight:56,entries:[],stitches:shopInk});
vm.runInContext(slice(funcs.get("templeWoundPoses")),sandbox);
const templeInk=[];
sandbox.templeWoundPoses().forEach((runs,i)=>{
 for(const [x,y,w,ink] of runs){
  if(x< -32||x+w>32||y< -32||y>=0)throw Error('Temple pose exceeds its cell');
  templeInk.push([i*64+32+x,32+y,w,ink]);
 }
});
assets.extraAtlases.push({name:'temple-reply',w:256,h:32,cellHeight:32,entries:[],stitches:templeInk});
vm.runInContext(slice(funcs.get("patrolSleeve")),sandbox);
const sleeve=sandbox.patrolSleeve().map(([x,y,width,ink])=>{
 const col=52+x,row=63+y;
 if(col<0||col+width>40||row<0||row>=44)throw Error('Patrol cuff exceeds its cell');
 return [col,row,width,ink];
});
assets.extraAtlases.push({name:'patrol-sleeve',w:40,h:44,cellHeight:44,entries:[],stitches:sleeve});
code += require("./kantaria-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./disruption-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./covert-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./supply-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./fastness-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./aftermath-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./south-road-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./egorian-arrival-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./egorian-night-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./egorian-trial-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./egorian-mort-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./egorian-execution-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./senara-arrival-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./senara-cover-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./senara-daggers-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./senara-citadel-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./whisperwood-camp-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./whisperwood-glade-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./senara-wagon-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./senara-graveyard-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./fort-arego-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./inferno-gate-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./arego-ambush-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./arego-return-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./arego-exit-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./egorian-discharge-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./egorian-fountain-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./remesiana-market-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./hinji-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./westcrown-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./efisio-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./egorian-sting-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./egorian-feud-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./sethic-farm-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./sethic-ledgers-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./nicolo-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./pale-ball-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./belde-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./hinji-tavern-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./ballerina-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./rachikan-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./pezzack-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./bellflower-barge-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./bellflower-barn-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./sethic-mansion-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./vyre-wish-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./barrow-trail-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./barrow-covenant-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./menador-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./tathlum-hunt-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./darkrain-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./skadi-parley-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./molthune-coffin-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./dinyar-recon-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./ilnius-fountain-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./barleybridge-scout-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./execution-pikes-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./dialogue-parity.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./parity-assets.cjs").extend(root,sandbox,assets,nativeArt);
code += require("./dialogue-portraits.cjs").extend(root,sandbox,assets,nativeArt);
// Each family has its own strip under the corresponding chapter atlas.
// Build from the desktop folds, charging only for occupied cells.
const trimSource=["armoryTrim","pirateTrim","costumeTrims"].map(k=>slice(funcs.get(k))).join("\n");
const families=vm.runInContext(trimSource+"\ncostumeTrims()",sandbox);
nativeArt.trims={};
for(const [scene,{id,turn,slots,world,minHeight=0}] of Object.entries(families)){
  const model=(world?nativeArt.npcs:nativeArt.enemies)[id];
  const atlas=assets.extraAtlases.find(a=>a.name===model.atlas);
  // The Armory's third profile needs a matching pouch side during the glance.
  const cell=model.cell||128;
  if(turn!==undefined)atlas.entries.find(e=>e.dy===model.row*cell&&e.dx===turn*cell).flip=true;
  const size=world?16:32,sy=atlas.h;
  let sx=0;
  atlas.h+=minHeight;
  atlas.stitches??=[];
  const stamps=slots.map(poses=>poses&&poses.map(runs=>{
    if(!runs)return null;
    const x=Math.min(...runs.map(r=>r[0])),y=Math.min(...runs.map(r=>r[1]));
    for(const [a,b,w,colour] of runs){
      if(a-x+w>size||b-y>=size||sx+size>atlas.w)throw Error(scene+" costume exceeds stamp cell");
      atlas.stitches.push([sx+a-x,sy+b-y,w,colour]);
      atlas.h=Math.max(atlas.h,sy+b-y+1);
    }
    const stamp={x,y,sx};
    sx+=size;
    return stamp;
  }));
  nativeArt.trims[scene]={id,atlas:atlas.name,w:size,h:atlas.h-sy,sy,slots:stamps};
}
// A mirrored pair and a single opponent fit each measured three-cell row.
// Keep the Court escape, the Archon's retreat and Oppian's stagger on their feet.
const defenderAtlas={name:"fallen-defenders",w:288,h:288,cellHeight:96,entries:[]};
const defenderRows=[["kantaria_guard","fastness_mage"],["fastness_paladin","fastness_warpriest"],["fastness_cleric","lencia"]];
for (const [row,[rank,single]] of defenderRows.entries()) {
  for (const [col,id] of [rank,rank,single].entries()) {
    const pose=sandbox.fallenPose(id,true);
    defenderAtlas.entries.push({...sandbox.fallenCell(id,col*96,row*96,96,true),centered:true,flip:col===1});
    if(col===1)continue;
    const down={proneAtlas:defenderAtlas.name,proneCell:96,proneRow:row,
      proneLift:Math.round(pose.height/2)+1,...(col?{proneCol:col}:{proneCount:2})};
    if (id==="lencia") {
      (nativeArt.enemyKinds.fastness_gallery??={}).lencia={...nativeArt.enemies.lencia,...down};
    } else {
      Object.assign(nativeArt.enemies[id],down);
      if(id==="kantaria_guard")for(const kind of ["church_entry","church_sanctuary"]){
        (nativeArt.enemyKinds[kind]??={}).church_acolyte={...nativeArt.enemies.church_acolyte,...down};
      }
      const watch=nativeArt.enemyKinds.dinyar_watch[id];
      if (watch)Object.assign(watch,down);
    }
  }
}
assets.extraAtlases.push(defenderAtlas);
// Align the feet within each combat row. A raised knee changes the
// silhouette's height without changing the point where it meets the floor.
const ranks={name:"fallen-ranks",w:288,h:384,cellHeight:96,entries:[]};
const defenderOpacity=vm.runInContext("FALLEN_DEFENDERS.opacity",sandbox);
function rankPoses(id,row,col,count=1,atlas=ranks){
  const size=atlas.cellHeight;
  for(let i=0;i<count;i++)atlas.entries.push(sandbox.fallenCell(id,(col+i)*size,row*size,size,true,i));
  const down={proneAtlas:atlas.name,proneCell:size,proneRow:row,proneLift:size/2,
    ...(count===1?{proneCol:col}:{proneCount:count})};
  if(defenderOpacity[id]!==undefined)down.proneAlpha=Math.round(defenderOpacity[id]*255);
  // Fex's first ambush is scripted. Only the cellblock and rematch use these poses.
  if(id==="arego_bearded_devil"){
    for(const kind of ["arego_cell_devils","arego_fex_rematch"]){
      (nativeArt.enemyKinds[kind]??={})[id]={...nativeArt.enemies[id],...down};
    }
    return;
  }
  Object.assign(nativeArt.enemies[id],down);
  if(id==="heist_ranger")Object.assign(nativeArt.enemies.court_ranger,down);
}
// The rioters have a single standing frame each. Replace only duplicates
// in those rows so the braced knight and both rioters cost no extra cells.
const square=assets.extraAtlases.find(a=>a.name==="chapter-6-combat");
for(const [id,owner,col] of [["rioter1","rioter1",1],["rioter2","rioter2",1],["false_knight","rioter2",2]]){
  const actor=nativeArt.enemies[owner],row=actor.row,size=square.cellHeight;
  const cell=square.entries.findIndex(e=>e.dy===row*size&&e.dx===col*size);
  if(cell<0||actor.attackFrames||nativeArt.idleCycles[owner].some(f=>f!==0))throw Error("Review rioter poses for "+owner);
  square.entries[cell]=sandbox.fallenCell(id,col*size,row*size,size,true);
  Object.assign(nativeArt.enemies[id],{proneCell:size,proneRow:row,proneCol:col,
    proneLift:size/2,proneAlpha:Math.round(defenderOpacity[id]*255)});
}
// Bob appears only on the field in camp. Senara already has his combat row.
// Reuse the space in the camp atlas for the two spiders and the ettercap.
const webs=assets.extraAtlases.find(a=>a.name===nativeArt.enemies.whisper_spider.atlas);
const webRow=webs.h/webs.cellHeight;
rankPoses("whisper_spider",webRow,0,2,webs);
rankPoses("whisper_ettercap",webRow,2,1,webs);
webs.h+=webs.cellHeight;
rankPoses("gray_man",0,0,3,assets.extraAtlases.find(a=>a.name==="chapter-46-combat-nicolo-support"));
rankPoses("heist_ranger",0,0,3);
rankPoses("lamashtu_sentry",1,0,2);
rankPoses("lamashtu_adept",1,2);
rankPoses("egorian_bodyguard",2,0,2);
rankPoses("efisio",2,2);
rankPoses("armory_dent",3,0);
rankPoses("armory_bo",3,1);
rankPoses("court_rhona",3,2);
// The last row reuses the three matching rest poses from the field.
const subdued={name:"subdued",w:288,h:288,cellHeight:96,entries:[]};
const survivors=["deputy1","deputy2","deputy3","deputy4","jonas","jalila","bolgart","ovinnik","sethic"];
for(const [i,id] of survivors.entries())rankPoses(id,Math.floor(i/3),i%3,1,subdued);
// Keep the four dismounted knights in one compact row. The pirate captain
// shares the last cell of the guards' row with the same crop used on deck.
const knights={name:"fallen-knights",w:288,h:72,cellHeight:72,entries:[]};
rankPoses("south_road_knight",0,0,4,knights);
const foes={name:"fallen-foes",w:288,h:192,cellHeight:96,entries:[]};
rankPoses("western_star_boarder",0,0,3,foes);
rankPoses("arego_bearded_devil",1,0,2,foes);
rankPoses("western_star_captain",1,2,1,foes);
const wardens={name:"fallen-wardens",w:288,h:96,cellHeight:96,entries:[]};
rankPoses("angel_bro",0,0,1,wardens);
rankPoses("fastness_archon",0,1,1,wardens);
rankPoses("barrow_druid",0,2,1,wardens);
// Only the two church encounters use these poses. Let the same selector
// as the desktop distinguish Lacall's retreat from his final fall.
vm.runInContext(slice(funcs.get("fallenCombatId")),sandbox);
const twins={name:"chapter-7-combat-twins",w:288,h:96,cellHeight:96,entries:[]};
for(const [col,[kind,id]] of [["church_hall","twin1"],["church_hall","twin2"],["church_sanctuary","twin2"]].entries()){
  const key=sandbox.fallenCombatId(id,kind);
  twins.entries.push(sandbox.fallenCell(key,col*96,0,96,true));
  (nativeArt.enemyKinds[kind]??={})[id]={...nativeArt.enemies[id],
    proneAtlas:twins.name,proneCell:96,proneRow:0,proneLift:48,proneCol:col,
    proneAlpha:Math.round((defenderOpacity[key]??2/3)*255)};
}
assets.extraAtlases.push(ranks,subdued,knights,foes,wardens,twins);
// Eight visible inventory rows and the item view share this 36 KiB sheet.
assets.extraAtlases.push({name:"inventory-icons",w:384,h:24,cellHeight:24,entries:[
  {src:"inventory-icons.png",x:0,y:0,w:384,h:24,size:384,dx:0,dy:0,centered:true,height:24,basis:24}
]});
// One small selection-only atlas keeps the hall and five face crops resident together.
const leadFaces=assets.portraits.map(({src,x,y,w,h},i)=>{
  const side=Math.min(w,Math.round(h*.32));
  return {src,x:x+Math.round((w-side)/2),y,w:side,h:side,basis:side,height:64,
    size:64,cellHeight:64,centered:true,dx:(i%3)*64,dy:256+Math.floor(i/3)*64};
});
assets.extraAtlases.push({name:"lead-hall",w:192,h:384,cellHeight:256,entries:[
  {src:"lead-hall.png",x:0,y:0,w:192,h:256,size:192,dx:0,dy:0,centered:true,height:256,basis:256},
  ...leadFaces
]});
code += require("./native-water.cjs").extend(root,sandbox,assets,nativeArt);
code += "\n"+slice(funcs.get("travel")).replace("function travel(","function sourceTravel(")+"\n";
const journeyArt=vm.runInContext("JOURNEY_ART",sandbox);for(const [sceneId,src]of Object.entries(journeyArt)){if(!assets.maps[sceneId])continue;const key="journey-"+sceneId;assets.maps[key]=src;nativeArt.journeyMaps[src]=key;}

nativeArt.musicCues=["title","selection","briefing","street","tavern","temple","silver-star-battle",...require("./generate-score.cjs").generate(root,path.join(__dirname,"dist/App/HellsVengeance/assets"),out)];
nativeArt.musicAliases=require("./generate-score.cjs").aliases(root);
nativeArt.battleThemes=require("./generate-score.cjs").battleThemes(root);
const fieldLayouts=require("../../art-test/field-light.js").FieldLight.layouts;
assets.fieldLighting=Object.keys(fieldLayouts);
nativeArt.foregroundWalls=Object.fromEntries(
 Object.entries(fieldLayouts).filter(([,data])=>data.front).map(([name,data])=>[name,data.front])
);
for(const id of assets.fieldLighting){
 const layer=assets.mapLayers[id];
 if(!assets.maps[id]||layer?.background?.type!=='solid'||layer.openGatePatch||layer.waterChannels)
  throw Error('Field lighting requires a static floor: '+id);
}
// This table is pure data. The JSON parser avoids compiling an expression
// for every cell and still constructs the same table at campaign startup.
code += "\nconst NATIVE_ART=JSON.parse(" + JSON.stringify(JSON.stringify(nativeArt)) + ");\n";
const campaignTemp=path.join(out,"campaign.js.tmp");
fs.writeFileSync(campaignTemp,code);
fs.renameSync(campaignTemp,path.join(out,"campaign.js"));
const guard = fs.readFileSync(path.join(root, "art-test/dottari.png"));
assets.walking.push({
  src: "dottari.png",
  x: 0,
  y: 0,
  w: guard.readUInt32BE(16),
  h: guard.readUInt32BE(20),
  basis: guard.readUInt32BE(20),
  dx: 0,
  dy: 320,
  size: 64,
  height: 55,
});
for (const [col, id] of ["cultist", "viggo"].entries())
  assets.walking.push({
    src: "chapter-npcs.png",
    ...sandbox.CHAPTER_NPCS[id],
    basis: sandbox.CHAPTER_NPCS[id].h,
    dx: (col + 1) * 64,
    dy: 320,
    size: 64,
    height: 55,
  });
// Keep the logical 64 px grid used by the story and canvas. Each rectangle
// is the union of the visible pixels in all cells on one field sheet.
// The baker rejects any artwork that extends past these margins.
assets.fieldCrops={
  walking:[10,8,44,55],
  "citizen-world":[20,20,24,43],
  "chapter-20-plate-walking":[14,8,36,55],
  "chapter-36-jason-world":[6,4,52,55],
};
fs.writeFileSync(
  path.join(out, "assets.json"),
  JSON.stringify(assets, null, 2),
);
const atlasNames=["walking","portraits","combatants","briefing-cast","actions","effects","dice",...assets.extraAtlases.map(a=>a.name)];
// Some combat rows have legacy filenames. Use the registered actor assets
// before falling back to the conventional -combat- marker for support art.
const combatAtlases = new Set(["combatants","actions","effects","reese-left-actions","patrol-sleeve"]);
for (const model of Object.values(nativeArt.enemies)) {
  if (model.atlas) combatAtlases.add(model.atlas);
  if (model.proneAtlas) combatAtlases.add(model.proneAtlas);
}
const scopeFlags = atlasNames.map(name=>{
  // These small party sheets follow the walking roster between maps.
  // Load on first use and drop the whole set on entering combat or title.
  if (["walking","chapter-20-plate-walking","chapter-36-jason-world"].includes(name))
    return "ATLAS_WORLD|ATLAS_CARD|ATLAS_SHARED";
  if (name===nativeArt.dialoguePortraits.freya.atlas)
    return "ATLAS_WORLD|ATLAS_CARD|ATLAS_BRIEFING|ATLAS_DIALOGUE|ATLAS_SHARED";
  if (name==="portraits" || name==="lead-hall") return "ATLAS_SELECTION";
  if (name==="briefing-cast") return "ATLAS_BRIEFING";
  if (name==="inventory-icons") return "ATLAS_WORLD|ATLAS_COMBAT|ATLAS_CARD|ATLAS_BRIEFING";
  if (name==="dice") return "ATLAS_BRIEFING|ATLAS_WORLD|ATLAS_COMBAT";
  if (nativeArt.dialoguePortraitInfo.pages.includes(name)) return "ATLAS_DIALOGUE";
  if (combatAtlases.has(name) || /(?:^|-)combat(?:-|$)/.test(name)) return "ATLAS_COMBAT";
  return "ATLAS_WORLD";
});
// Package exactly the generated assets. Development builds may still have
// unrelated BMPs from older atlas recipes in their working directory.
const installAssets=[
  ...[...atlasNames,...Object.keys(assets.maps),"font"].map(name=>name+".bmp"),
  ...[...Object.keys(assets.nativeWaterMasks),...Object.keys(assets.nativeLightMasks)].map(name=>name+".bin"),
  ...nativeArt.musicCues.map(name=>name+".wav"),
  ...require("./generate-audio.cjs").kinds.map(name=>"sfx/"+name+".wav")
].sort();
if(new Set(installAssets.map(name=>name.toLowerCase())).size!==installAssets.length)
  throw Error("Duplicate case-insensitive asset names");
const harbor=require("../../art-test/loading-harbor.js").LoadingHarbor;
const harborFrame=harbor.frame(0);
const harborRows=Array.from({length:harbor.height},(_,i)=>harborFrame.subarray(i*harbor.width,(i+1)*harbor.width).join(","));
fs.writeFileSync(path.join(out,"asset-manifest.h"),
  "enum { HARBOR_WIDTH="+harbor.width+", HARBOR_HEIGHT="+harbor.height+", HARBOR_COLORS="+harbor.colors.length+" };\n"+
  "static const unsigned int harbor_colors[]={"+harbor.colors.join(",")+"};\n"+
  "static const unsigned char harbor_pixels[]={\n"+harborRows.join(",\n")+"};\n"+
  "enum { ATLAS_COUNT="+atlasNames.length+", SCENE_COUNT="+Object.keys(assets.maps).length+" };\n"+
  "static const char *atlas_names[]={"+atlasNames.map(JSON.stringify).join(",")+"};\n"+
  "enum { ATLAS_WORLD=1, ATLAS_COMBAT=2, ATLAS_SELECTION=4, ATLAS_BRIEFING=8, ATLAS_DIALOGUE=16, ATLAS_CARD=32, ATLAS_SHARED=64 };\n"+
  "static const unsigned char field_crops[ATLAS_COUNT][4]={"+
    atlasNames.map(name=>"{"+(assets.fieldCrops[name]||[0]).join(",")+"}").join(",")+"};\n"+
  "static const unsigned char atlas_scopes[]={"+scopeFlags.join(",")+"};\n"+
  "static const unsigned char ocean_rows[][5]={"+assets.oceanRows.map(row=>"{"+row.join(",")+"}").join(",")+"};\n"+
  "static const char *scene_names[]={"+Object.keys(assets.maps).map(JSON.stringify).join(",")+"};\n");
const inputs = [
  "chapter-engine.js",
  "chapter-npcs.js",
  "sprite-clean-rects.js",
  ...modules,
  "sprite-frames.js",
  "jamal-frames-v3.js",
  "combat-idles.js",
  "combat-art-frames.js",
  "questgiver-models.js",
  "presentation-polish.js",
  "game-audio.js",
  "barleybridge-scout.js",
  "chapter-map-preview.js",
  "handheld-ui.js",
  "ilnius-fountain.js",
  "dinyar-recon.js",
  "molthune-coffin.js",
  "skadi-parley.js",
  "darkrain.js",
  "tathlum-hunt.js",
  "menador.js",
  "barrow-covenant.js",
  "barrow-trail.js",
  "vyre-wish.js",
  "sethic-mansion.js",
  "bellflower-barn.js",
  "bellflower-barge.js",
  "pezzack.js",
  "ballerina.js",
  "hinji-tavern.js",
  "belde.js",
  "pale-ball.js",
  "nicolo-arc.js",
  "sethic-ledgers.js",
  "sethic-farm.js",
  "egorian-feud.js",
  "egorian-sting.js",
  "efisio-arc.js",
  "westcrown.js",
  "hinji.js",
  "remesiana-market.js",
  "egorian-fountain.js",
  "egorian-discharge.js",
  "arego-exit.js",
  "arego-return.js",
  "arego-ambush.js",
  "inferno-gate.js",
  "fort-arego.js",
  "senara-graveyard.js",
  "senara-wagon.js",
  "scene-layers.js",
  "whisperwood-glade.js",
  "whisperwood-camp.js",
  "senara-citadel.js",
  "senara-daggers.js",
  "senara-cover.js",
  "senara-arrival.js",
  "egorian-excruciation.js",
  "egorian-mort.js",
  "egorian-trial.js",
  "egorian-night.js",
  "egorian-arrival.js",
  "south-road.js",
  "kantaria-aftermath.js",
  "valor-fastness.js", "field-light.js", "loading-harbor.js",
  "kantaria-supply.js", "kantaria-supply-cast.js",
  "kantaria-covert.js", "kantaria-covert-cast.js",
  "kantaria-disruption.js", "kantaria-ops-cast.js",
  "kantaria-opening.js", "kantaria-cast.js",
  "court-of-spears.js", "court-cast.js",
  "fort-estazano.js", "fort-cast.js",
  "armory-jail-chapter.js", "armory-cast.js",
  "church-assault.js", "church-cast.js",
  "political-movement.js",
  "last-stand-chapter.js", "debts-rumors-chapter.js", "movement-frames.js",
  "next-arc.js", "extra-citizen-frames.js",
  "next-chapter.js", "rachikan.js", "next-npcs.js", "future-npcs.js", "lore-cast.js", "map-layers.js",
];
fs.writeFileSync(
  path.join(out, "provenance.json"),
  JSON.stringify(
    {
      generator: 2,
      installAssets,
      desktopCoverage: require("./desktop-coverage.cjs").create(root),
      inputs: Object.fromEntries(
        inputs.map((f) => [
          "art-test/" + f,
          crypto
            .createHash("sha256")
            .update(fs.readFileSync(path.join(root, "art-test", f)))
            .digest("hex"),
        ]),
      ),
      functions,
      constants,
      interactions: allowed,
    },
    null,
    2,
  ),
);
require("./generate-audio.cjs").generateAudio(
  root,
  path.join(__dirname, "dist/App/HellsVengeance/assets/sfx"),
  path.join(out, "audio-plans.json"),
);
console.log(
  "Extracted original opening and combat:",
  code.length,
  "bytes; baked browser sound effects",
);
