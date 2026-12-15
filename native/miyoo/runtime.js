/* Native presentation and lifecycle. Story and combat functions come from campaign.js. */
"use strict";
globalThis.window = globalThis;
globalThis.structuredClone = (v) => JSON.parse(JSON.stringify(v));
const T = 16,
  COLS = 40,
  ROWS = 25,
  INTERACTION_RADIUS = 56,
  reduce = { matches: false };
const keys = new Set(),
  CANCEL = Symbol("cancel");
let scene = "street",
  lead = "freya",
  units = [],
  path = [],
  quest = {},
  hp = {},
  uses = {},
  inventory,
  progression,
  potions = 2,
  mendUses = 2,
  battle = null,
  epoch = 0;
let briefingOpen = false,
  taskBusy = false,
  dialogOpen = false,
  introOpen = false,
  journeyOpen = false;
let mode = "title",
  selection = 0,
  overlay = null,
  dialog = null,
  journey = null,
  notice = "",
  noticeUntil = 0,
  checkpointError = "",
  pendingFinalMenu = null,
  clock = 0,
  wallClock = 0,
  held = 0,
  muted = false,
  musicPercent = 50;
let trail = [];
let bootSession = false,
  bootCheckpointAvailable = false,
  bootCheckpointHint = "";
let pending = [],
  lastSave = "",
  savedAtDocks = false,
  retryReadBlocked = false,
  lastLog = "",
  diceLine = "",
  rollFx = null,
  floatingTexts = [],
  errors = [];
const performance = { now: () => clock * 1000 };
const TEXT_PAGE_LINES = 3;
const buttonNames = [
  "up",
  "down",
  "left",
  "right",
  "a",
  "b",
  "x",
  "y",
  "start",
  "select",
  "menu",
];
const citizenCache=new Map();
for(const module of ["LastStand","DebtsRumors","PoliticalMovement"])window[module]={goal:()=>null};
const uiNodes = new Map();
// Only visual hooks referenced by extracted combat functions are bridged.
const $ = (id) => {
  if (!uiNodes.has(id))
    uiNodes.set(id, {
      options: id === "character" ? CORE.map(value=>({value,disabled:false})) : [],
      hidden: true,
      disabled: false,
      classList: { remove() {}, add() {} },
      replaceChildren() {},
      focus() {},
    });
  return uiNodes.get(id);
};
const canvas = { focus() {} };
const GameAudio = { effect: (kind) => Native.effect(kind) },
  Handheld = { isOpen: () => !!overlay, time: t => t, quickDice: () => window.NativeStorageMenu?.quickDice?.() };
window.ArmoryArc = { resolvePorchFlight() {},roster:()=>null,goal:()=>null,points:()=>null,npcs:()=>null,target:()=>null };
function showCombatMessage(s) {
  lastLog = s;
  window.NativeCombatUI?.record(s);
}
function log(s) {
  lastLog = s;
  window.NativeCombatUI?.record(s);
}
// Called directly by the shared action animation for support attacks
// with no preceding roll. Never truncate the first 400 ms of a result.
function retireCombatResults(hold = 0) {
  for (const f of floatingTexts)
    f.until = Math.min(f.until, Math.max(f.start + .4, clock + hold));
}
function flash(target, value, color = "#f0d5a0") {
  target.flash = 0.18;
  floatingTexts.push({
    target,
    // A support hit or heal can follow a miss before its text expires.
    second: floatingTexts.some(f => f.target === target && !f.second),
    value: String(value),
    color,
    start: clock,
    until: clock + 0.85,
  });
}
// The native renderer stages actors in arena coordinates. Keep that
// presentation separate from the native world grid and its follower trail.
let nativeBattleFormation = null, nativeBattleMotionInstalled = false;
function restoreNativeBattleFormation() {
  const state = nativeBattleFormation;
  if (!state || battle) return false;
  nativeBattleFormation = null;
  // An explicit source scene/formation change owns its new placement.
  if (state.epoch !== epoch || state.scene !== scene || state.trail !== trail) return false;
  let restored = false;
  for (const pose of state.members) {
    if (!units.includes(pose.unit)) continue;
    Object.assign(pose.unit, {x: pose.x, y: pose.y, dir: pose.dir, anim: pose.anim, step: null});
    restored = true;
  }
  if (restored) { path = []; held = 0; keys.clear(); }
  return restored;
}
function installNativeBattleMotion() {
  if (nativeBattleMotionInstalled) return;
  const sourceStartBattle = startBattle;
  startBattle = function (...args) {
    if (!battle || !nativeBattleFormation || nativeBattleFormation.epoch !== epoch ||
        nativeBattleFormation.scene !== scene || nativeBattleFormation.trail !== trail) {
      nativeBattleFormation = {epoch, scene, trail, members: units.map(unit => ({
        unit, x: unit.step?.sx ?? unit.x, y: unit.step?.sy ?? unit.y,
        dir: unit.dir, anim: unit.anim,
      }))};
    }
    // Preserve the native arena anchors without moving desktop world actors.
    const places = [[312,280],[264,296],[360,296],[280,328],[344,328],[392,328]];
    units.forEach((u,i) => {
      [u.x,u.y] = places[i];
      u.dir = "up";
      u.step = null;
    });
    return sourceStartBattle(...args);
  };
  nativeBattleMotionInstalled = true;
}
function paintParty() { restoreNativeBattleFormation(); }

function noticeText() {
  const receipt = overlay?.receipt;
  return checkpointError || (wallClock < noticeUntil ? notice : "") ||
    (receipt && wallClock < receipt.until ? receipt.text : "");
}
function setCheckpointError(message = "Save failed. Check free space and launch.log.") {
  checkpointError = message;
  notice = message;
  noticeUntil = Infinity;
}
function clearCheckpointError() {
  const previous = checkpointError;
  checkpointError = "";
  if (noticeUntil === Infinity && (notice === previous || notice === "Save failed. Check free space and launch.log.")) {
    notice = "";
    noticeUntil = 0;
  }
}
async function parchment(pages){for(const [title,body] of pages)await say(title,body);}
function campaignNPCs(){return nativeStoryValue("npcs")||DisruptionArc.npcs()||KantariaArc.npcs()||CourtArc.npcs()||FortArc.npcs()|| ArmoryArc.npcs()|| ChurchArc.npcs()|| PoliticalMovement.npcs?.()|| window.DebtsRumors?.npcs?.()||window.LastStand?.npcs?.()||(quest.chapter3?NextArc.npcs():NextChapter.npcs());}
function updateObjective() { const goal=nativeStoryValue("goal")||DisruptionArc.goal()||KantariaArc.goal()||CourtArc.goal()||FortArc.goal()||ArmoryArc.goal()||ChurchArc.goal()||PoliticalMovement.goal()||DebtsRumors.goal()||LastStand.goal();if(goal){$("objective").textContent=goal;return;} if(window.NextArc?.objective())return; if(window.NextChapter) NextChapter.objective(); }
function point(id) { return scenes[scene].points.find(p=>p.id===id); }
function soloParty(){return ChurchArc.soloFlank()|| PoliticalMovement.soloWatch?.()|| (scene==="tannery"&&!quest.scouted)||(scene==="bathroom"&&!quest.bathStarted);}
function partyRoster(){return window.NextChapter?.rosterOverride()||nativeStoryValue("roster")||DisruptionArc.roster()||KantariaArc.roster()||CourtArc.roster()||FortArc.roster()||ArmoryArc.roster()||(soloParty()?["jamal"]:(quest.activeRoster||OPENING_ROSTER));}
function syncRoster(){NextChapter.syncRoster();}
async function awardSermonMilestone(){
 if(progression.milestones.includes(Progression.milestone))return false;
 progression.milestones.push(Progression.milestone);for(const id of Progression.members)progression.levels[id]=2;applyProgression();for(const id of Progression.members){hp[id]=STATS[id].hp;uses[id]=0;}mendUses=2;
 await say("Level 2",Progression.members.map(id=>NAMES[id]+": HP "+originalStats[id].hp+" > "+STATS[id].hp+", hit +"+STATS[id].atk+", "+SPECIAL[id].uses+" skill uses").join(". "));return true;
}
function applyProgression(){for(const id of CORE){STATS[id]=Inventory.stats(Progression.stats(originalStats[id],id,progression.levels[id]),inventory,id,quest);SPECIAL[id]=Inventory.skill(Progression.skill(originalSpecial[id],progression.levels[id],id),id,quest);if(["freya","jamal","reese"].includes(id))SPECIAL[id].dmg[1]=STATS[id].dmg[1];WEAPONS[id]=Inventory.weapon(inventory,id).name;ATTACKS[id]=Inventory.weapon(inventory,id).verb;}}
function paintBattle() {
  if (!battle) return;
  if(!(battle.enemies[battle.target]?.hp>0))battle.target=battle.enemies.findIndex(e=>e.hp>0);
  const actor = activeUnit();
  if (
    actor &&
    (!battle.control ||
      battle.control.actor !== actor.id ||
      battle.control.round !== battle.round)
  )
    battle.control = {
      actor: actor.id,
      round: battle.round,
      mode: "commands",
      index: 0,
      action: null,
    };
  window.NativeCombatUI?.normalize();
}
function delay(ms, test = false) {
  return new Promise((resolve) =>
    pending.push({ at: (test ? wallClock : clock) + ms / 1000, resolve, test }),
  );
}
const dice = (n) => 1 + Math.floor(Math.random() * n);
async function rollDice(
  label,
  sides,
  count = 1,
  modifier = 0,
  context = "",
  fixed = null,
) {
  const ordinary = !fixed && battle?.order?.length && !battle.scripted && !battle.reveal;
  const quick = ordinary && window.NativeStorageMenu?.quickDice?.();
  // The two-tap D20 and the lower pool cue both finish before the result.
  const quickD20 = quick && sides === 20;
  const quickMs = quickD20 ? 160 : 260;
  const values = fixed || Array.from({ length: count }, () => dice(sides)),
    total = values.reduce((a, b) => a + b, modifier);
  diceLine =
    label +
    ": " +
    values.join(" + ") +
    (modifier >= 0 ? " + " : " - ") +
    Math.abs(modifier) +
    " = " +
    total +
    (context ? " / " + context : "");
  const effect = {
    label,
    sides,
    values,
    total,
    modifier,
    context,
    start: clock,
    rollingFor: reduce.matches ? 0.08 : quick ? quickMs / 1000 : 0.52,
    duration: reduce.matches ? 0.20 : quick ? (quickMs + 330) / 1000 : 1.05,
  };
  if (ordinary) retireCombatResults(effect.rollingFor);
  rollFx = effect;
  GameAudio.effect(!ordinary ? "dice" : reduce.matches || quickD20 ? "dice-short" : sides === 20 ? "dice" : "dice-pool");
  await delay(effect.rollingFor * 1000);
  GameAudio.effect("dice-result");
  await delay((effect.duration - effect.rollingFor) * 1000);
  return total;
}
function run(fn) {
  restoreNativeBattleFormation();
  if (taskBusy || battle?.busy) return;
  taskBusy = true;
  const token = epoch;
  Promise.resolve()
    .then(() => { if (token === epoch) return fn(); })
    .catch(error => { if (token === epoch) reportError(error); })
    .finally(() => {
      if (token === epoch) {
        taskBusy = false;
        if (battle?.pendingInit) beginInitiative();
        const destination = pendingFinalMenu;
        pendingFinalMenu = null;
        if (!battle && !dialog && !journey) {
          const saved = save();
          if (destination && saved) mode = destination;
        }
      }
    });
}
function reportError(e) {
  if (e === CANCEL) return;
  errors.push(String(e.stack || e));
  Native.log(String(e.stack || e));
  notice = "Scene error. Use pause to reload checkpoint.";
  noticeUntil = Infinity;
}
function ascii(s) {
  return String(s ?? "")
    .replace(/é/g, "e")
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[−–—]/g, "-")
    .replace(/…/g, "...")
    .replace(/→/g, ">")
    .replace(/·/g, "-")
    .replace(/[^\x20-\x7e\n]/g, "");
}
function wrap(s, width = 53) {
  const result = [];
  for (const paragraph of ascii(s).split("\n")) {
    let line = "";
    for (const word of paragraph.split(/\s+/)) {
      if (line.length + word.length + 1 > width) {
        result.push(line);
        line = "";
      }
      line += (line ? " " : "") + word;
    }
    result.push(line);
  }
  return result;
}
// Four lines are already displayed as two pages of two. Prefer a sentence
// break at the page turn when both halves still fit in two natural lines.
function wrapNarrative(body, width = 53) {
  const rows = wrap(body, width);
  if (rows.length !== 4 || /[\r\n]/.test(body) || /[.!?]["']?$/.test(rows[1])) return rows;
  const text = rows.join(' ');
  function pair(s) {
    if (s.length < width || s.length > 2 * width + 1) return null;
    let best = -1;
    for (let i = Math.max(1, s.length - width - 1); i <= width; i++) {
      if (s[i] !== ' ') continue;
      if (best < 0 || Math.abs(s.length - 1 - 2 * i) < Math.abs(s.length - 1 - 2 * best)) best = i;
    }
    return best < 0 ? null : [s.slice(0, best), s.slice(best + 1)];
  }
  let result = rows, distance = Infinity;
  for (let i = width; i <= text.length - width - 1; i++) {
    if (text[i] !== ' ') continue;
    const left = text.slice(0, i);
    if (!/[.!?]["']?$/.test(left)) continue;
    if (/\b(?:St|Mr|Mrs|Dr|Ms|Capt|Lt|Sgt|[A-Z])\.$/.test(left)) continue;
    const first = pair(left), second = pair(text.slice(i + 1));
    const d = Math.abs(text.length - 1 - 2 * i);
    if (first && second && d < distance) {
      result = first.concat(second);
      distance = d;
    }
  }
  return result;
}
// SDL can deliver a dismissal and a checkpoint load before the next job pump.
// Abandon the old panel's continuation just as reset drops its pending timers.
function waitForPanel(panel) {
  const token = epoch;
  return new Promise(resolve => {
    panel.resolve = value => Promise.resolve().then(() => {
      if (token === epoch) resolve(value);
    });
  });
}
function say(speaker, body, choices = null) {
  dialogOpen = true;
  faceDialogueSpeaker(speaker);
  keys.clear();
  held = 0;
  const lines = wrapNarrative(body,typeof dialoguePortrait==='function'&&dialoguePortrait(speaker)?45:53);
  dialog = {
    speaker: (typeof nativeDialogueSpeakerName==='function'&&nativeDialogueSpeakerName(speaker))||NAMES[speaker]||(speaker==="guard"?"Guard":speaker)||"Chronicle",
    speakerId: speaker,
    lines,
    page: 0,
    choices,
    choice: 0,
    choosing: false,
    choicePage: 0,
  };
  return waitForPanel(dialog);
}
function closeDialogue() {
  if (dialog.choosing) {
    const rows=wrap(dialog.choices[dialog.choice],dialoguePortrait(dialog.speakerId)?45:53);
    if ((dialog.choicePage+1)*TEXT_PAGE_LINES<rows.length) {
      GameAudio.effect("page");
      dialog.choicePage++;
      return;
    }
    GameAudio.effect("confirm");
  } else {
    GameAudio.effect("page");
    if ((dialog.page + 1) * TEXT_PAGE_LINES < dialog.lines.length) {
      dialog.page++;
      return;
    }
    if(dialog.choices?.length){dialog.choosing=true;dialog.choicePage=0;return;}
  }
  const current = dialog;
  dialog = null;
  dialogOpen = false;
  held = 0;
  current.resolve(current.choice);
}
async function journeyCard(
  title,
  summary,
  commit = () => {},
  illustration = null,
  {outro=false} = {},
) {
  journeyOpen = true;
  if (Number.isFinite(noticeUntil)) noticeUntil = 0;
  held = 0;
  journey = { title, lines: wrapNarrative(summary), page: 0, illustration, outro };
  commit();
  await waitForPanel(journey);
  journey = null;
  journeyOpen = false;
}
async function travel(next, x, y, dir = "up") {
  await sourceTravel(next,x,y,dir);
  save();
}
function setScene(next, x, y, dir = "up") {
  scene = next;
  seedParty(x, y, dir);
  held = 0;
}
let fieldFormation = null;
function seedParty(x, y, dir = "up") {
  const start = [Math.floor(x / 16) * 16 + 8, Math.floor(y / 16) * 16 + 8],
    seen = new Set([start.join(",")]),
    directions = {
      up: [0, -16],
      down: [0, 16],
      left: [-16, 0],
      right: [16, 0],
    };
  trail = [start];
  let current = start,
    heading = dir === "up" ? "down" : "up";
  for (let i = 0; i < 20; i++) {
    let next;
    for (const d of [heading, "left", "right", "up", "down"]) {
      const v = directions[d],
        candidate = [current[0] + v[0], current[1] + v[1]];
      if (passable(...candidate) && !seen.has(candidate.join(","))) {
        next = candidate;
        heading = d;
        break;
      }
    }
    if (!next) break;
    trail.push(next);
    seen.add(next.join(","));
    current = next;
  }
  const roster=partyRoster(),fixed=NextChapter.rosterOverride();
  const order = fixed||soloParty()?roster:[roster.includes(lead)?lead:roster[0],...roster.filter(id=>id!==(roster.includes(lead)?lead:roster[0]))];
  units = order.map((id, i) => {
    const p = trail[Math.min(i * 2, trail.length - 1)];
    return { id, x: p[0], y: p[1], dir, anim: 0, step: null };
  });
  // Keep the Pezzack roster lock without making J'Mal retrace occupied tiles.
  fieldFormation = walkingFormation(passable, point => point);
}
const inside = (x, y, r) =>
  x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
function worldActorFootprints() {
  // World feet, not sprite bounds: the source uses a12px solid NPC footprint.
  // Opening Viggo is drawn at y136; the altar marker at y112 is above his feet.
  if (!quest.chapter2)
    return scene === "temple" && !quest.victory
      ? [{ id: "viggo", x: 312, y: 136 }]
      : [];
  const fastness = window.FastnessArc?.npcs();
  return fastness
    ? fastness.filter((u) => u.hp !== 0)
    : campaignNPCs();
}
function actorBlocking(x, y, feet) {
  if (scene === 'egorian_sethic_cellar' && SethicMansion.cellarBlocked(x, y, !!feet)) return true;
  // The step below the living swordmaster belongs to the altar encounter.
  if (scene === 'temple' && !quest.victory && x === 312 && y === 152) return true;
  if ((scene === 'remesiana' || scene === 'remesiana_return') && pierDeckX(x, y, !feet) !== x) return true;
  return (feet ?? worldActorFootprints()).some((u) => Math.hypot(x - u.x, y - u.y) < 12) ||
    scenes[scene].points.some((p) =>
      ["guard", "barkeep"].includes(p.id) && Math.hypot(x - p.x, y - p.y) < 12,
    );
}
function interactionDistance(x, y, p) {
  const actor = scene === "temple" && p.id === "altar" && !quest.victory
    ? worldActorFootprints().find((u) => u.id === "viggo")
    : null;
  return Math.hypot(x - (actor || p).x, y - (actor || p).y);
}
function passable(x, y, feet) {
  const s = scenes[scene];
  return (
    x >= 8 &&
    y >= 8 &&
    x < 640 &&
    y < 400 &&
    s.walk.some((r) => inside(x, y, r)) &&
    !s.blocks.some((r) => inside(x, y, r)) &&
    !actorBlocking(x, y, feet)
  );
}
function nativeSourcePointAvailable(p){
 return storyPointAvailable(p)&&!['debtsRoad','movementRoad','feyReport','churchStandRoad','watchRoad'].includes(p.id)&&(p.id!=='longacreRoad'||quest.chapter3);
}
function nativeBaseStoryPoints() {
  const following=nativeStoryPoints();if(following!==null)return following;
  if(quest.chapter12Complete)return [{id:"chapterThirteen",x:units[0].x,y:units[0].y,label:"Chapter Twelve complete"}];
  const twelfth=DisruptionArc.points();if(twelfth)return twelfth;
  const eleventh=KantariaArc.points();if(eleventh)return eleventh;
  const tenth=CourtArc.points();if(tenth)return tenth;
  const ninth=FortArc.points();if(ninth)return ninth;
  const eighth=ArmoryArc.points();if(eighth)return eighth;
  const seventh=ChurchArc.points();if(seventh)return seventh;
  const sixth=PoliticalMovement.points();if(sixth)return sixth.filter(Boolean);
  const debts=DebtsRumors.points();if(debts)return debts.filter(Boolean);
  const stand=LastStand.points();if(stand)return stand.filter(Boolean).concat(nativeCitizenPoints());
  if(quest.chapter3Complete&&!quest.chapter4)return [point("lastStandRoad")].filter(Boolean);
  if(quest.chapter3)return scenes[scene].points.filter(nativeSourcePointAvailable).concat(nativeCitizenPoints());
  if(quest.chapter2Complete)return [{id:"chapterThree",x:328,y:160,label:"Chapter Two complete"}];
  if(quest.done&&!quest.chapter2)return [{id:"nextChapter",x:units[0].x,y:units[0].y,label:"Continue to Chapter Two"}];
  if(quest.chapter2){
    if(["western_star","western_star_pezzack","western_star_corentyn","remesiana","tannery"].includes(scene))return [NextChapter.target()].filter(Boolean).concat(nativeCitizenPoints());
    return scenes[scene].points.filter(nativeSourcePointAvailable).concat(nativeCitizenPoints());
  }
  if (scene === "temple" && quest.victory)
    return [
      {
        id: "aftermath",
        x: 312,
        y: 112,
        label: !quest.scimitar
          ? "Take the scimitar"
          : !quest.planted
            ? "Plant the rapier"
            : "Dismantle the temple",
      },
      ...scenes.temple.points.filter((p) => p.id !== "altar"),
    ];
  return scenes[scene].points;
}
function nativeCitizenPoints(){return townsfolk().map(u=>({id:u.id,x:u.x,y:u.y,label:"Speak to the "+NATIVE_ART.dialogueCitizenNames[u.variant].toLowerCase()}));}
function visiblePoints(){
 const base=nativeBaseStoryPoints();
 const early=!quest.chapter2&&!quest.chapter3&&!quest.chapter4&&!quest.chapter5&&!quest.chapter6&&!quest.chapter7;
 const all=[...base,...(early?nativeCitizenPoints():[]),...PresentationPolish.captivePoints()];
 return all.filter((p,i)=>p&&all.findIndex(q=>q?.id===p.id)===i);
}
function nearPoint(x = units[0]?.step?.tx ?? units[0]?.x, y = units[0]?.step?.ty ?? units[0]?.y) {
  if (!units[0]) return null;
  let nearest = null, best = INTERACTION_RADIUS;
  for (const p of visiblePoints()) {
    // Riley’s optional chat follows the story points. Keep his clue in reach.
    if (p.id === 'rileyBanter' && nearest?.id === 'hillSearch') continue;
    const distance = interactionDistance(x, y, p);
    if (distance < best) { nearest = p; best = distance; }
  }
  return nearest;
}
function interact() {
  if (taskBusy || dialog || journey || battle) return;
  const p = nearPoint();
  if (p) {
    const step = units[0].step;
    if (step) {
      // One SDL poll can contain a turn and A. Keep fast approaches from
      // empty ground, but show a different action before committing it.
      if (!step.promptShown) {
        const prior = nearPoint(step.sx, step.sy);
        if (prior && prior.id !== p.id) return;
      }
      step.interaction = p.id;
      held = 0;
    } else run(() => campaignInteraction(p));
  }
}
async function campaignInteraction(p){
 GameAudio.effect("confirm");
 faceFieldSpeaker(p);
 if(p.id==="rileyBanter"){await PresentationPolish.banter();return;}
 if(p.id==="nativeNextChapter"){await say("Chronicle","Chapter "+nativeStories[nativeStories.length-1].chapter+" is complete.");return;}
 if(await nativeStoryInteract(p.id))return;
 if(p.id==="chapterThirteen"){await say("Chronicle","Chapter Twelve is complete.");return;}
 if(await DisruptionArc.interact(p.id))return;
 if(await KantariaArc.interact(p.id))return;
 if(await CourtArc.interact(p.id))return;
 if(await FortArc.interact(p.id))return;
 if(await ArmoryArc.interact(p.id))return;
 if(await ChurchArc.interact(p.id))return;
 if(await PoliticalMovement.interact(p.id))return;
 if(await DebtsRumors.interact(p.id)||await LastStand.interact(p.id))return;
 if(p.id.startsWith("citizen-")){await say(p.id,citizenLine(p.id));return;}
 if(await NextArc.interact(p.id))return;
 if(quest.done||quest.chapter2){await NextChapter.interact(p.id);return;}
 await openingInteraction(p);
}
function resetCampaignInteraction() {
  citizenCache.clear();
  window.NativeCombatUI?.reset();
  epoch++;
  held = 0;
  keys.clear();
  path = [];
  rollFx = null;
  floatingTexts = [];
  nativeBattleFormation = null;
  pending = pending.filter((p) => p.test);
  overlay = dialog = journey = battle = null;
  pendingFinalMenu = null;
  // Extracted campaign actions use these flags even after the native panel is gone.
  briefingOpen = dialogOpen = journeyOpen = taskBusy = false;
}
function initialize(id, previousRaw = "") {
  resetCampaignInteraction();
  for (const id of CORE) STATS[id] = structuredClone(originalStats[id]);
  quest = {
    briefed: false,
    ropeCut: false,
    bell: false,
    victory: false,
    scimitar: false,
    planted: false,
    burned: false,
    done: false,
  };
  lead = id;
  hp = Object.fromEntries(CORE.map((id) => [id, STATS[id].hp]));
  uses = Object.fromEntries(CORE.map((id) => [id, 0]));
  potions = 2;
  mendUses = 2;
  inventory = Inventory.fresh();
  progression = Progression.fresh();
  applyProgression();
  scene = "street";
  seedParty(312, 248);
  mode = "game";
  if (!save(true)) {
    // The independent archive was committed before this replacement attempt.
    // Restore the prior in-memory campaign without another filesystem write.
    if (validateSave(previousRaw)) applyCheckpoint(JSON.parse(previousRaw));
    mode = validateSave(previousRaw) ? "menu" : "selection";
    selection = 0;
    overlay = null;
    return false;
  }
  run(deliverOpeningMission);
  return true;
}
function capture() {
  return {
    format: "HV-MIYOO-CAMPAIGN",
    version: 2,
    progression,
    scene,
    lead,
    quest,
    hp,
    uses,
    potions,
    mendUses,
    inventory,
    position: {
      x: units[0].step?.sx ?? units[0].x,
      y: units[0].step?.sy ?? units[0].y,
    },
  };
}
// The flag names are shared by all slots. Cache only the names, never
// a save value or a validation result.
let savedFlagNames;
function validateSave(raw) {
  try {
    if (typeof raw !== "string" || raw.length > 65536) return false;
    const s = JSON.parse(raw);
    if (
      s.format !== "HV-MIYOO-CAMPAIGN" ||
      ![1,2].includes(s.version) ||
      !Object.hasOwn(scenes, s.scene) ||
      !CORE.includes(s.lead)
    )
      return false;
    if (!s.quest || Array.isArray(s.quest) || !s.hp || !s.uses || !s.position)
      return false;
    if(s.lead==="reese"&&!s.quest.reeseJoined)return false;
    const flags = [
      "briefed",
      "ropeCut",
      "bell",
      "victory",
      "scimitar",
      "planted",
      "burned",
      "done",
      "entered",
      "stairsKnown",
      "templeWound",
      "noticePosted","tavernPosted","gatePosted",
      "chapter3",
      "chapter3Complete",
      "sermonDispersed",
      "decreesIssued",
      "compactSworn",
      "reeseJoined",
      "deputiesDefeated",
      "deputiesReported",
      "jailPosted",
      "rhonaDismissed",
      "tavernNoticeTorn",
      "manorWelcomed",
      "hillTreeSearched","hillRidgeSearched",
      "chapter4",
      "chapter4Complete",
      "bolgartSubdued",
      "rileyCaptured",
      "bolgartSecured",
      "hillSearched",
      "prisonersJailed",
      "rileyQuestioned",
      "hillSpotShown",
      "chapter5",
      "doctorAlliance",
      "churchEntered",
      "churchDoorsRepaired",
      "ingoeAgreement",
      "chapter5Complete",
      "escapeStreetChecked","escapeWoodsChecked",
      "escapeTrailLost",
      "watchHoursPassed",
      "gateOpened",
      "ovinnikSubdued",
      "executionResolved",
      "chapter6",
      "guapoReturned",
      "guapoAway",
      "ovinnikReported",
      "churchStandoff",
      "watchStarted",
      "jailbreakHeard",
      "jailbreakInspected",
      "escapeTrailFound",
      "bolgartReleased",
      "executionOrdered",
      "executionPrepared",
      "chapter6Complete",
      "boExecuted",
      "boCaptured",
      "churchBreach",
      "churchLoadout",
      "resurrectionBroken",
      "ghastDestroyed",
      "altarBroken",
      "assassinKnowledge",
      "mantisTraining",
      "entryCleared",
      "hallCleared",
      "sanctuaryCleared",
      "allamarDefeated",
      "churchConverted",
      "chapter7",
      "bodiesMissing",
      "churchTrail",
      "mantisLessonStarted",
      "mantisDrillDone",
      "churchRenovationPaid",
      "chapter7Complete",
      "jailDuelSeen",
      "bodyDisposed",
      "armoryCleared",
      "porchCleared",
      "chapter8",
      "smearHeard",
      "accuserSilenced",
      "heistTip",
      "armoryBallistaRigged",
      "ambushPrepared",
      "armoryIntrudersHeard",
      "jailReached",
      "rhonaFledJail",
      "cimriRecovered",
      "cimriTreated",
      "prisonersQuestioned",
      "chapter8Complete",
      "fortWallReached",
      "fortScoutWounded",
      "fortScouted",
      "manticoreDrivenOff",
      "manticoreDefeated",
      "lenciaEscaped",
      "lowerCleared",
      "rhonaDefeated",
      "lenciaDefeated",
      "chapter10",
      "courtBriefed",
      "courtCrossingSurveyed",
      "courtBridgeChecked",
      "upperReached",
      "courtSecured",
      "courtReported",
      "chapter10Complete",
      "patrolsThinned",
      "prisonYardCleared",
      "prisonHallCleared",
      "kantariaRoadBandits",
      "kantariaRoadEgorian",
      "chapter11",
      "uskwoodBriefed",
      "kantariaTowersScouted",
      "kantariaManorScouted",
      "kantariaAssessed",
      "prisonObserved",
      "zaraIdentified",
      "zaraGearRecovered",
      "zaraFreed",
      "zaraHidden",
      "chapter11Complete",
      "dockDefendersCleared",
      "northTowerCleared",
      "angelBroDefeated",
      "chapter12",
      "disruptionBriefed",
      "docksObserved",
      "docksBurned",
      "jonasEscaped",
      "southTowerDamaged",
      "westTowerReached",
      "westTowerBurned",
      "disruptionReported",
      "chapter12Complete",
      "dockPierBurned",
      "dockStoresBurned",
      "dockOfficeBurned",
      "chapter9",
      "scoutRetreated",
      "fortPrepared",
      "fortInvisible",
      "fortArcherStopped",
      "archerAmbushed",
      "fortKeepInspected",
      "fortSearched",
      "fortCanopySeen",
      "forestMarked",
      "fortPatrolNamed",
      "patrolQuestioned",
      "chapter9Complete",
      "smokeUsed",
      "smokeUsed",
      "chapter2",
      "chapter2Complete",
      "voyageBoardingWon",
      "voyagePezzackWon",
      "voyagePezzackReached",
      "voyageGoodsSold",
      "voyageBladeDisguised",
      "voyagePezzackDawn",
      "voyagePezzack",
      "voyageBoardingReady",
      "voyageCorentynReached",
      "scimitarDisposed",
      "voyagePrizeTurnedIn",
      "voyageCorentynSupplied",
      "supplied",
      "metCimri",
      "guapoAway",
      "scouted",
      "ownerDeal",
      "payroll",
      "reward",
      "rested",
      "bathStarted",
      "jamalRescued",
      "spiritCalmed",
    ];
    const flagNames = savedFlagNames ??= new Set(flags.concat(nativeStories.flatMap(s=>s.flags)));
    if (
      Object.keys(s.quest).some(
        (k) => !(typeof s.quest[k] === "boolean" && flagNames.has(k)) &&
          !nativeStoryFieldValid(k,s.quest[k],s.quest) && !(k==="sermonApproach"&&["challenge","whispers"].includes(s.quest[k])) && !(k==="activeRoster"&&Array.isArray(s.quest[k])&&s.quest[k].length>0&&s.quest[k].length<=6&&new Set(s.quest[k]).size===s.quest[k].length&&s.quest[k].every(id=>CORE.includes(id))) && !(k==="originalLead"&&CORE.includes(s.quest[k])&&(s.quest[k]!=="reese"||s.quest.reeseJoined)) && !(k==="goldReward"&&s.quest[k]===100),
      )
    )
      return false;
    for (const k of flags.slice(0, 8))
      if (typeof s.quest[k] !== "boolean") return false;
    const savedProgression=s.version===2?Progression.validate(s.progression,s.quest):Progression.migrate(s.quest);
    // Native checkpoints always contain an inventory. Validate its legacy
    // keys before deriving stats so previews and actual restores agree.
    if (s.inventory == null) return false;
    const savedInventory = Inventory.validate(s.inventory, s.quest);
    for (const id of CORE)
      if (
        !Number.isInteger(s.hp[id]) ||
        s.hp[id] < 0 ||
        s.hp[id] > Inventory.stats(Progression.stats(originalStats[id],id,savedProgression.levels[id]),savedInventory,id,s.quest).hp ||
        !Number.isInteger(s.uses[id]) ||
        s.uses[id] < 0 ||
        s.uses[id] > Inventory.skill(Progression.skill(originalSpecial[id],savedProgression.levels[id],id),id,s.quest).uses
      )
        return false;
    if (
      !Number.isInteger(s.potions) ||
      s.potions < 0 ||
      s.potions > 2 ||
      !Number.isInteger(s.mendUses) ||
      s.mendUses < 0 ||
      s.mendUses > 2
    )
      return false;
    if (
      !Number.isFinite(s.position.x) ||
      !Number.isFinite(s.position.y) ||
      s.position.x < 8 ||
      s.position.x >= 640 ||
      s.position.y < 8 ||
      s.position.y >= 400
    )
      return false;
    const q = s.quest;
    if(!nativeStoryValidate(q))return false;
    if(s.scene==='barleybridge_approach'&&!q.barleybridgeReached)return false;
    if(s.scene==='guapo_party_boat'&&!q.barleybridgePlanReviewed)return false;
    if(s.scene==='ilnius_inner_temple'&&q.barleybridgeReached)return false;
    if(q.guapoBanquetComplete&&s.scene!=='guapo_party_boat')return false;
    if(s.scene==='ilnius_forest'&&(!q.ilniusForestReached||q.ilniusShrineReached))return false;
    if(s.scene==='ilnius_shrine'&&(!q.ilniusShrineReached||q.ilniusTempleReached))return false;
    if(s.scene==='ilnius_inner_temple'&&(!q.ilniusTempleReached||q.barleybridgeReached))return false;
    if(q.dinyarBeltHintSeen&&q.tathlumDuels!==3)return false;
    if(s.scene==='molthune_waystation'&&q.nidalOperationSought)return false;
    if(s.scene==='nidal_arrival_court'&&(!q.nidalOperationSought||q.dinyarReached))return false;
    if(s.scene==='dinyar_ridge'&&(!q.dinyarReached||q.dinyarLowerReached))return false;
    if(s.scene==='dinyar_lower_works'&&(!q.dinyarLowerReached||q.dinyarBridgeReached))return false;
    if(s.scene==='dinyar_bridge_ward'&&(!q.dinyarBridgeReached||q.westcrownOrdersReached))return false;
    if(s.scene==='egorian_westcrown_orders'&&(!q.westcrownOrdersReached||q.ilniusForestReached))return false;
    if(s.scene==='molthune_remorhaz_slope'&&(!q.molthuneReached||q.molthuneEscaped))return false;
    if(s.scene==='molthune_waystation'&&!q.molthuneEscaped)return false;
    if((q.skadiArguments??0)>0&&!q.skadiFeastReached||q.skadiComplete&&q.skadiArguments!==3)return false;
    if(s.scene==='frost_giant_yard'&&(!q.skadiYardReached||q.skadiFeastReached))return false;
    if(s.scene==='frost_giant_hall'&&!q.skadiFeastReached)return false;
    if(s.scene==='darkrain_skull_slope'&&q.skadiYardReached)return false;
    if(s.scene==='darkrain_pass'&&(!q.darkrainReached||q.darkrainSlopeReached))return false;
    if(s.scene==='darkrain_skull_slope'&&(!q.darkrainSlopeReached||q.darkrainInsideSkull))return false;
    if((s.scene==='darkrain_skull_passage')!==!!(q.darkrainInsideSkull&&!q.darkrainComplete))return false;
    if(s.scene==='nidal_giant_lair'&&q.darkrainReached)return false;
    if((q.tathlumDuels??0)>0&&!q.tathlumBaitSet||q.tathlumHuntComplete&&q.tathlumDuels!==3)return false;
    if(s.scene==='tathlum_orders'&&(!q.tathlumOrdersReached||q.tathlumBorderReached||q.tathlumNidalReached))return false;
    if(q.tathlumBorderReached&&q.tathlumNidalReached&&!q.tathlumPatrolSpotted)return false;
    if(s.scene==='gheistano_road'&&(!q.tathlumBorderReached||q.tathlumNidalReached))return false;
    if(s.scene==='nidal_hunt_village'&&(!q.tathlumNidalReached||q.tathlumAttackReached||q.tathlumLairReached))return false;
    if(s.scene==='nidal_giant_attack_site'&&(!q.tathlumAttackReached||q.tathlumLairReached))return false;
    if(q.tathlumAttackReached&&q.tathlumLairReached&&!q.tathlumAttackExamined)return false;
    if(s.scene==='nidal_giant_lair'&&!q.tathlumLairReached)return false;
    if(s.scene==='menador_pass'&&q.tathlumOrdersReached)return false;
    if(s.scene==='menador_pass'&&!q.menadorReached)return false;
    if(s.scene==='barrow_covenant'&&q.menadorReached)return false;
    if(s.scene==='barrow_covenant'&&!q.covenantReached)return false;
    if(s.scene==='barrow_grove'&&q.covenantReached)return false;
    const marked=q.barrowStones??0;
    if(q.barrowRoadReached&&!q.vyreWishComplete||marked>0&&!q.barrowRoadReached||q.barrowScoutsDefeated&&marked<3||marked>3&&!q.barrowScoutsDefeated||q.barrowGroveReached&&marked<6||marked>6&&!q.barrowGroveReached||q.barrowGuardiansDefeated&&marked<9||marked>9&&!q.barrowGuardiansDefeated||q.barrowTrailComplete&&marked<13)return false;
    if(s.scene==='barrow_road'&&(!q.barrowRoadReached||q.barrowGroveReached))return false;
    if(s.scene==='barrow_grove'&&!q.barrowGroveReached)return false;
    if(s.scene==='vyre_wish_room'&&q.barrowRoadReached)return false;
    if((marked===14)!==!!q.covenantSacrificeMade)return false;
    if(s.scene==='vyre_wish_room'&&!q.vyreWishReached)return false;
    if(s.scene==='egorian_sethic_mansion'&&q.vyreWishReached)return false;
    if(s.scene==='egorian_sethic_mansion'&&(!q.sethicMansionReached||q.sethicMansionCellarEntered&&!q.sethicMansionWaited))return false;
    if(s.scene==='egorian_sethic_cellar'&&(!q.sethicMansionCellarEntered||q.sethicMansionWaited))return false;
    if(s.scene==='egorian_bellflower_barn'&&q.sethicMansionReached)return false;
    if(s.scene==='egorian_bellflower_barn'&&!q.bellflowerBarnReached)return false;
    if(s.scene==='egorian_migos_hideaway'&&q.bellflowerBarnReached)return false;
    if(s.scene==='egorian_bellflower_barge'&&(!q.bellflowerReached||q.bellflowerBargeComplete))return false;
    if(s.scene==='egorian_migos_hideaway'&&!q.bellflowerBargeComplete)return false;
    if(s.scene==='pezzack_egorian'&&q.bellflowerReached)return false;
    if(s.scene==='pezzack_manse'&&(!q.pezzackReached||q.pezzackComplete))return false;
    if(s.scene==='pezzack_egorian'&&!q.pezzackComplete)return false;
    if(s.scene==='rachikan_ruins'&&q.pezzackReached)return false;
    if(s.scene==='rachikan_ruins'&&!q.rachikanReached)return false;
    if(s.scene==='ballerina_deck'&&q.rachikanReached)return false;
    if(s.scene==='corentyn_quay'&&(!q.corentynReached||q.ballerinaBoarded))return false;
    if(s.scene==='ballerina_deck'&&!q.ballerinaBoarded)return false;
    if(s.scene==='hinji_tavern'&&q.corentynReached)return false;
    if(s.scene==='hinji_tavern'&&!q.hinjiTavernReached)return false;
    if(s.scene==='belde_square'&&q.hinjiTavernReached)return false;
    if(s.scene==='belde_square'&&!q.beldeReached)return false;
    if(s.scene==='egorian_feud_salon'&&q.beldeReached)return false;
    if(s.scene==='egorian_pale_graveyard'&&(!q.paleBallReached||q.paleBallComplete))return false;
    if(s.scene==='egorian_feud_salon'&&q.paleBallReached&&!q.paleBallComplete)return false;
    if(s.scene==='egorian_nicolo_lane'&&(!q.nicoloLaneReached||q.nicoloRescueComplete))return false;
    if(s.scene==='egorian_feud_salon'&&q.nicoloLaneReached&&!q.nicoloRescueComplete)return false;
    if (
      (q.ropeCut && q.bell) ||
      (q.planted && !q.scimitar) ||
      (q.scimitar && !q.victory) ||
      (q.victory && !q.templeWound) ||
      (q.burned && !q.planted) ||
      (q.done && !q.burned) ||
      (q.templeWound && !q.victory) ||
      (s.scene !== "street" && !q.briefed)
    )
      return false;
    if((q.chapter2&&!q.done)||(q.voyagePezzackWon&&!q.voyagePezzackDawn)||(q.voyageBoardingWon&&!q.voyageBoardingReady)||(q.scimitarDisposed&&!q.voyageBoardingWon)||(q.guapoAway&&!q.metCimri)||(q.payroll&&!q.ownerDeal)||(q.spiritCalmed&&!q.jamalRescued)||(q.chapter2Complete&&!q.spiritCalmed))return false;
    if((q.chapter3&&!q.chapter2Complete)||(q.decreesIssued&&!q.sermonDispersed)||(q.rhonaDismissed&&!["noticePosted","tavernPosted","gatePosted","jailPosted"].every(k=>q[k]))||(q.chapter3Complete&&(!q.compactSworn||!q.reeseJoined)))return false;
    if((q.chapter4&&!q.chapter3Complete)||(q.prisonersJailed&&!q.bolgartSubdued)||(q.churchDoorsRepaired&&!q.churchEntered)||(q.hillSearched&&(!q.hillTreeSearched||!q.hillRidgeSearched))||(q.chapter4Complete&&!q.bolgartSecured)||(q.chapter5&&!q.chapter4Complete)||(q.chapter5Complete&&!q.ingoeAgreement))return false;
    if((q.chapter6&&!q.chapter5Complete)||(q.escapeTrailLost&&(!q.escapeStreetChecked||!q.escapeWoodsChecked))||(q.executionResolved&&!q.boExecuted)||(q.chapter6Complete&&!q.executionResolved))return false;
    if((q.chapter7&&!q.chapter6Complete)||(q.mantisTraining&&!q.mantisDrillDone)||(q.churchConverted&&!q.churchRenovationPaid)||(q.chapter7Complete&&!q.churchConverted))return false;
    if((q.chapter8&&!q.chapter7Complete)||(q.bodyDisposed&&!q.accuserSilenced)||(q.armoryCleared&&!q.armoryIntrudersHeard)||(q.chapter8Complete&&!q.prisonersQuestioned))return false;
    if((q.chapter12&&!q.chapter11Complete)||(q.docksBurned&&(!q.dockPierBurned||!q.dockStoresBurned||!q.dockOfficeBurned||!q.dockDefendersCleared))||(q.westTowerBurned&&!q.angelBroDefeated)||(q.chapter12Complete&&!q.disruptionReported))return false;
    if((q.chapter11&&!q.chapter10Complete)||(q.zaraFreed&&!q.zaraGearRecovered)||(q.zaraHidden&&!q.zaraFreed)||(q.chapter11Complete&&!q.zaraHidden))return false;
    if((q.chapter10&&!q.chapter9Complete)||(q.rhonaDefeated&&!q.lowerCleared)||(q.lenciaEscaped&&!q.lenciaDefeated)||(q.chapter10Complete&&!q.courtReported))return false;
    if((q.chapter9&&!q.chapter8Complete)||(q.manticoreDefeated&&!q.manticoreDrivenOff)||(q.fortSearched&&!q.fortKeepInspected)||(q.chapter9Complete&&!q.patrolQuestioned))return false;
    const map = scenes[s.scene];
    if (
      !map.walk.some((r) => inside(s.position.x, s.position.y, r)) ||
      map.blocks.some((r) => inside(s.position.x, s.position.y, r))
    )
      return false;
    return true;
  } catch {
    return false;
  }
}
// The optional launcher can be revisited after a save or a slot load.
// Keep only display text from validated checkpoints, never live quest data.
function rememberBootCheckpoint(saved, backup) {
  const chapter = NativeStorageMenu.chapterInfo(saved.quest).chapter;
  bootCheckpointAvailable = true;
  bootCheckpointHint = (backup ? "Backup" : "Resume") + " Ch " + chapter + "  " + scenes[saved.scene].name;
}
function readSave(announce = true, status = null) {
  let found = false;
  for (let n = 0; n < 2; n++) {
    let raw;
    try { raw = Native.readSave(n); } catch { raw = null; }
    // Only a missing or damaged file permits fallback to an older campaign.
    if (raw === null) {
      if (status) status.unavailable = true;
      if (bootSession) {
        bootCheckpointAvailable = false;
        bootCheckpointHint = "Checkpoint read failed. Press A to retry.";
      }
      return null;
    }
    if (status && n === 0) status.primaryReadable = !!raw;
    if (raw) found = true;
    if (validateSave(raw)) {
      if (n && announce) {
        notice = "Recovered backup checkpoint";
        noticeUntil = wallClock + 5;
      }
      const saved = JSON.parse(raw);
      if (bootSession) rememberBootCheckpoint(saved, n);
      return saved;
    }
  }
  if (status) status.empty = !found;
  if (bootSession) {
    bootCheckpointAvailable = false;
    bootCheckpointHint = found ? "No valid checkpoint - Choose your lead" : "New Game - Choose your lead";
  }
  return null;
}
// Remember which checkpoint the card can confirm without rereading storage
// or parsing the save on every frame. Failed and deferred writes leave it alone.
function rememberCheckpoint(raw) {
  lastSave = raw;
  savedAtDocks = !!quest.done && !quest.chapter2;
}
// A matching backup cannot vouch for a primary that disappeared during a
// retry. This also applies to a slot load, which replaces the primary directly.
function canReplaceCheckpoint() {
  if (!retryReadBlocked) return true;
  try { return JSON.stringify(JSON.parse(Native.readSave(0))) === lastSave; }
  catch { return false; }
}
// Only a failed write needs an unsaved-exit confirmation. A non-saveable
// scene or an invalid capture does not attempt a write.
function tryCheckpoint(force = false) {
  restoreNativeBattleFormation();
  if (mode !== "game" || !units.length || battle || dialog || journey || (!force && taskBusy))
    return null;
  const raw = JSON.stringify(capture());
  if (!validateSave(raw)) return null;
  if (!canReplaceCheckpoint()) return false;
  if (raw === lastSave && !force && !checkpointError) return true;
  let ok = false;
  try { ok = Native.writeSave(raw); } catch {}
  if (ok) {
    rememberCheckpoint(raw);
    retryReadBlocked = false;
    if (bootSession) rememberBootCheckpoint({scene, quest}, false);
    clearCheckpointError();
  }
  else setCheckpointError();
  return !!ok;
}
function save(force = false) { return tryCheckpoint(force) === true; }
function leavePause(exit) {
  if (exit) Native.quit();
  else {
    // Abandon the scene just as on defeat. A stale dialogue or battle would
    // otherwise block slot and previous-campaign loads from the main menu.
    resetCampaignInteraction();
    mode = "menu";
    selection = 0;
  }
}
function requestLeavePause(exit) {
  if (tryCheckpoint() === false) {
    overlay = {kind: "unsaved-confirm", exit, from: overlay, index: 0, epoch};
    return;
  }
  leavePause(exit);
}
function focusLost() {
  held = 0;
  if (overlay?.approveOnTick) overlay.approveOnTick = false;
  if (mode !== "game" || overlay) return;
  openOverlay("pause");
  save();
}
function platformQuit() {
  held = 0;
  if (mode === "game") save();
}
function resume(rallyKind = null, s) {
  const status = {};
  if (s === undefined) {
    const failed = "Checkpoint read failed. Try again.";
    if (notice === failed) noticeUntil = 0;
    s = readSave(true, status);
    if (status.unavailable) {
      if (mode === "boot") return;
      notice = failed;
      noticeUntil = wallClock + 5;
      return;
    }
  }
  if (!s) {
    if (mode === "boot") {
      mode = "selection";
      selection = 0;
      return;
    }
    notice = status.empty ? "No checkpoint yet. Choose New Game." : "No valid checkpoint";
    noticeUntil = wallClock + 5;
    return;
  }
  applyCheckpoint(s);
  if (rallyKind) rallyParty(rallyKind,s);
  if (!quest.briefed) run(deliverOpeningMission);
  else if (quest.burned && !quest.done) run(finishTempleEscape);
}
function applyCheckpoint(s) {
  resetCampaignInteraction();
  ({ scene, lead, quest, hp, uses, potions, mendUses } = s);
  inventory = Inventory.validate(s.inventory, quest);
  progression=s.version===2?Progression.validate(s.progression,quest):Progression.migrate(quest);
  applyProgression();
  seedParty(s.position.x, s.position.y);
  mode = "game";
  rememberCheckpoint(JSON.stringify(s));
}
function beginInitiative() {
  battle.pendingInit = false;
  battle.order = Initiative.roll(units, battle.enemies, NAMES, () => dice(20));
  battle.turn = 0;
  battle.reveal = true;
  battle.revealStartedAt = clock;
  GameAudio.effect("dice");
  battle.busy = true;
}
async function startInitiative() {
  if (!battle?.reveal) return;
  const current=battle,token=epoch;current.reveal=false;
  try{
    if(window.BarrowCovenant?.isCovenantBattle(current.kind))await BarrowCovenant.openingStrike(current);
    if(token===epoch&&battle===current&&window.IlniusFountain?.isBattle(current.kind))await IlniusFountain.openingStrike(current);
    if(token===epoch&&battle===current)await advanceInitiative(false,token);
  }catch(error){reportError(error);}
}
async function fail(body, kind = null) {
  await say("Defeat", body);
  const saved = validateSave(lastSave) ? JSON.parse(lastSave) : null;
  if (saved) {
    const {rally,prompt,labels} = defeatOptions(kind,saved);
    const choice = await say(null,prompt,labels);
    if (choice === 0 || (rally && choice === 1)) {
      const status = {};
      const current = readSave(true, status);
      if (!current || JSON.stringify(current) === lastSave) {
        resume(choice === 0 ? null : kind, saved);
        if (!current || !status.primaryReadable) {
          retryReadBlocked = true;
          setCheckpointError("Read failed. Autosave paused. START then Y for slots.");
        }
        return;
      }
      await say("Checkpoint","The checkpoint changed. Review it at the main menu.");
    }
  } else await say("Checkpoint","No readable checkpoint. Load a save at the main menu.");
  resetCampaignInteraction();mode="menu";selection=0;
}
function commands() {
  const actor = activeUnit();
  if (!actor) return [];
  const scripted=battle.script?.command();if(scripted)return [["special",scripted.name]];
  const rows = [
    ["attack", "Attack"],
    [
      "special",
      SPECIAL[actor.id].name +
        " [" +
        (SPECIAL[actor.id].uses - uses[actor.id]) +
        "]",
    ],
    ["guard", "Guard"],
    ["potion", "Potion [" + potions + "]"],
  ];
  if (actor.id === "jason"&&!quest.egorianJasonBack) rows.push(["mend", "Mending [" + mendUses + "]"]);
  if (actor.id === "jamal") rows.push(["smoke", "Smoke bomb"]);
  if(quest.kantariaGiftsReceived&&actor.id==="jamal")rows.push(["phase","Phase ["+Inventory.giftCharges(quest,actor.id)+"]"]);
  if(quest.kantariaGiftsReceived&&actor.id==="jason"&&!quest.egorianJasonBack)rows.push(["maximize","Maximize ["+Inventory.giftCharges(quest,actor.id)+"]"]);
  return unarmedWeapon(actor.id)||(actor.id==="jason"&&quest.egorianJasonBack)?rows.filter(r=>r[0]!=="special"):rows;
}
function combatKey(b) {
  if (battle.reveal) {
    if(b<4){const pages=Math.ceil(battle.order.length/NativeCombatUI.initiativeRows);battle.revealPage=((battle.revealPage||0)+(b===0||b===2?-1:1)+pages)%pages;return;}
    if (b === 4) startInitiative();
    return;
  }
  if (battle.busy || taskBusy) return;
  const c = battle.control,
    rows = commands();
  if (!c || !rows.length) return;
  if (b === 5) {
    c.mode = "commands";
    return;
  }
  const previous = c.index;
  if (window.NativeCombatUI?.key(b)) {
    if (c.index !== previous) c.commandMoved = true;
    return;
  }
  if (b < 4) {
    const delta = b === 0 || b === 2 ? -1 : 1;
    if (c.mode === "commands")
      c.index = (c.index + delta + rows.length) % rows.length;
    else {
      const choices =
          c.mode === "ally"
            ? units.map((u) => u.id)
            : battle.enemies.flatMap((e, i) => (e.hp > 0 ? [i] : [])),
        current = c.mode === "ally" ? battle.ally : battle.target,
        next =
          choices[
            (Math.max(0, choices.indexOf(current)) + delta + choices.length) %
              choices.length
          ];
      if (current !== next) c.targetReady = false;
      if (c.mode === "ally") battle.ally = next;
      else battle.target = next;
    }
    return;
  }
  if (b === 4) {
    if (c.mode !== "commands") {
      // SDL can deliver the command and its confirmation in one poll.
      // Show the recipient and any refusal before spending the turn.
      if (!c.targetReady) return;
      performActionImpl(c.action).catch(reportError);
      return;
    }
    const action = rows[c.index][0],
      actor = activeUnit();
    if (!battle.scripted && (
      (action === "special" && uses[actor.id] >= SPECIAL[actor.id].uses) ||
      (action === "potion" && !potions) ||
      (action === "mend" && !mendUses) ||
      (action === "smoke" && quest.smokeUsed) ||
      (action === "phase" && !Inventory.giftCharges(quest,actor.id)) ||
      (action === "maximize" && (!Inventory.giftCharges(quest,actor.id)||uses[actor.id]>=SPECIAL[actor.id].uses))
    )) {
      notice = "No uses remaining";
      noticeUntil = wallClock + 3;
      return;
    }
    if (battle.scripted||["guard", "smoke", "phase"].includes(action)) {
      // An SDL poll can skip a disabled cell and commit an unseen command.
      // Targeted actions can still open a preview in the same poll.
      if (!battle.scripted && c.commandMoved) return;
      performActionImpl(action).catch(reportError);
      return;
    }
    // Opening target selection is a UI action. Committing it already plays
    // the roll, spell or guard cue, so don't sound the confirmation twice.
    GameAudio.effect("confirm");
    c.action = action;
    c.mode = ["potion", "mend"].includes(action) ? "ally" : "enemy";
    c.targetReady = false;
    if (c.mode === "ally") chooseHealingAlly(action);
  }
}
function openOverlay(kind) {
  held = 0;
  const step = units[0]?.step;
  if (step) { delete step.turn; delete step.interaction; }
  overlay = { kind, index: 0, page: 0 };
}
function pauseRows() {
  return [
    "Resume",
    "Save checkpoint",
    "Load checkpoint",
    "Music: " + (musicPercent===0 ? "Off" : musicPercent+"%") + (window.NativeStorageMenu?.musicUnsaved() ? " unsaved" : ""),
    "Main menu",
    "Exit to Root Menu",
  ];
}
function cycleMusic(direction=1){
 const levels=[0,25,50,75,100];musicPercent=levels[(levels.indexOf(musicPercent)+direction+levels.length)%levels.length];
 muted=musicPercent===0;Native.volume(musicPercent);
 window.NativeStorageMenu?.rememberMusic(musicPercent);
}
window.TitleScreen={show(menu=false){
 held=0;keys.clear();path=[];overlay=null;selection=0;
 const destination=menu?'menu':'title';
 if(quest.guapoBanquetComplete&&!save(true)){
  // The normal end-of-scene save will try again. Stay aboard if storage is still unavailable.
  if(taskBusy)pendingFinalMenu=destination;
  return;
 }
 mode=destination;
}};
function startBoot() {
  bootSession = true;
  readSave(false);
  mode = "boot";
  overlay = null;
  held = 0;
}
let walkPriority = 0;
function press(b) {
  // The whole SDL event batch belongs to this frame. An affirmative choice
  // must have been drawn, and Back, a new move or loss of focus can veto A.
  const paused = overlay?.kind === "pause";
  if (paused || overlay?.kind.endsWith('-confirm')) {
    overlay.approveOnTick = false;
    // Loading, returning to Main menu and exiting can abandon an active fight.
    const needsReview = paused ? [2, 4, 5].includes(overlay.index) : overlay.index === 1;
    if (b === 4 && needsReview) {
      overlay.approveOnTick = !!overlay.reviewed;
      return;
    }
    if (paused) overlay.reviewed = false;
  }
  dispatchPress(b);
}
function dispatchPress(b) {
  // All taps in an SDL poll arrive before the next frame. Let each page
  // of the story appear before another A or B can turn it again.
  const panel = !overlay && (dialog || journey);
  if (panel && !panel.choosing && (b === 4 || (b === 5 && panel.page > 0))) {
    if (panel.awaitingFrame) return;
    panel.awaitingFrame = true;
  }
  // SDL drains all queued taps before the next frame. Never confirm a response
  // on the same frame that reveals it, changes the selection or turns its page.
  if (b === 4 && !overlay && dialog?.choosing && !dialog.responseReady) return;
  // The field picker skips healthy companions. Never spend the shared stock
  // on a different recipient before their highlighted row has been drawn.
  if (b === 4 && overlay?.kind === "potion-target" && overlay.shownRecipient !== partyRoster()[overlay.index]) return;
  // A menu selection or held dialogue button must not carry into exploration.
  const playing = mode === "game" && !overlay && !dialog && !journey;
  if (playing && !battle && !taskBusy) {
    held |= 1 << b;
    if (b < 4) walkPriority = b;
  }
  // Field A confirms when the interaction starts. Field B is the run modifier.
  // Only closeDialogue knows whether A accepts an answer or turns another page.
  if (b === 4 && !playing && (overlay || !dialog)) {
    // Manual saves acknowledge the write only after it succeeds.
    const saving = overlay?.index === 1 && (overlay.kind === "pause" || overlay.kind === "slot-confirm");
    if (!saving && overlay?.kind !== "controls" && overlay?.kind !== "details")
      GameAudio.effect(!overlay && journey ? "page" : "confirm");
  } else if (b === 5) {
    const targeting = playing && battle && !battle.busy && !battle.reveal &&
      (battle.control?.mode === "enemy" || battle.control?.mode === "ally");
    if (targeting || overlay || mode === "menu" || mode === "selection" || dialog?.choosing || dialog?.page > 0 || journey?.page > 0)
      GameAudio.effect("back");
  }
  if (mode === "boot") {
    if (b === 4) {
      held = 0;
      resume();
    } else if (b === 5 || b === 10) Native.quit();
    return;
  }
  if (b === 8 || b === 10) {
    if (overlay) {
      overlay = null;
    } else openOverlay("pause");
    return;
  }
  if (overlay) {
    if(NativeStorageMenu.key(b))return;
    if(NativePlayerMenu.key(b))return;
    if(nativePlanningKey(b))return;
    const o = overlay;
    if (o.kind === "pause" && b === 9) {
      overlay = {kind: "controls", from: o};
      return;
    }
    if (o.kind === "controls") {
      if (b === 5 || b === 9) overlay = o.from;
      return;
    }
    if (o.kind === "pause" && b === 6) {
      const audio = Native.audioStatus();
      notice = !audio.ready ? "Audio unavailable - see launch.log"
        : audio.effectsPercent === 0 ? "Effects are Off. Raise Effects in Settings."
        : Native.audioTest() ? "Playing test chime" : "Audio unavailable - see launch.log";
      noticeUntil = wallClock + 5;
      return;
    }
    if (
      b === 5 ||
      (b === 6 && o.kind === "inventory") ||
      (b === 7 && o.kind === "party") ||
      (b === 9 && o.kind === "details")
    ) {
      overlay = null;
      return;
    }
    if (b < 4) {
      if(o.kind==='pause'&&o.index===3&&(b===2||b===3)){cycleMusic(b===2?-1:1);return;}
      if (o.kind === "pause")
        o.index = (o.index + (b === 0 || b === 2 ? -1 : 1) + 6) % 6;
      else o.page = Math.max(0, o.page + (b === 0 || b === 2 ? -1 : 1));
      return;
    }
    if (b === 4 && o.kind === "pause") {
      const index = o.index;
      if (index === 0) overlay = null;
      if (index === 1) {
        const saved = !taskBusy && save(true);
        if (saved) GameAudio.effect("saved");
        notice = saved
          ? "Checkpoint saved"
          : "Finish the scene or battle before saving";
        // The Kintargo card already carries the successful receipt.
        noticeUntil = saved && savedAtDocks ? 0 : wallClock + 4;
        overlay = null;
      }
      if (index === 2) resume();
      if (index === 3) {
        cycleMusic();
      }
      if (index === 4 || index === 5) requestLeavePause(index === 5);
    } else if (b === 4 && o.kind === "inventory" && quest.scimitar && !quest.scimitarDisposed) {
      inventory = Inventory.equip(
        inventory,
        quest,
        "freya",
        inventory.equipped.freya === "scimitar" ? "freya" : "scimitar",
      );
      applyProgression();
      notice = "Freya equipped " + Inventory.weapon(inventory, "freya").name;
      noticeUntil = wallClock + 4;
      save();
    }
    return;
  }
  if (mode === "title") {
    if (b === 4) {
      // Prefer New Game only on an empty card. A damaged or unreadable
      // checkpoint keeps Continue in focus so A can retry. Read once on
      // menu entry and check the actual file again on confirmation.
      const status = {};
      readSave(false,status);
      mode = "menu";
      selection = status.empty ? 1 : 0;
    }
    return;
  }
  if (mode === "menu") {
    if(b<4)selection^=b<2?1:2;
    if (b === 5) mode = "title";
    if (b === 4) {
      if (selection === 0) resume();
      if (selection === 1) {
        mode = "selection";
        selection = 0;
      }
      if (selection === 2) openOverlay("details");
      if (selection === 3) Native.quit();
    }
    return;
  }
  if (mode === "selection") {
    if (b < 4) selection = (selection + (b === 0 || b === 2 ? -1 : 1) + 5) % 5;
    if (b === 5) {
      mode = bootSession ? "boot" : "menu";
      selection = 1;
    }
    if (b === 4) NativeStorageMenu.requestNewGame(OPENING_ROSTER[selection]);
    return;
  }
  if (b === 6) {
    openOverlay("inventory");
    return;
  }
  if (b === 7) {
    openOverlay("party");
    return;
  }
  if (b === 9) {
    openOverlay("details");
    return;
  }
  if (dialog) {
    if (dialog.choices) dialog.responseReady = false;
    if(dialog.choosing){
      if(b===5){if(dialog.choicePage>0)dialog.choicePage--;else dialog.choosing=false;return;}
      if(b<4){dialog.choice=(dialog.choice+(b===0||b===2?-1:1)+dialog.choices.length)%dialog.choices.length;dialog.choicePage=0;}
      if(b===4)closeDialogue();
      return;
    }
    if (b === 5 && dialog.page > 0) {
      dialog.page--;
      return;
    }
    if (b === 4) closeDialogue();
    return;
  }
  if (journey) {
    if (b === 5 && journey.page > 0) {
      journey.page--;
      return;
    }
    if (b === 4) {
      if ((journey.page + 1) * TEXT_PAGE_LINES < journey.lines.length)
        journey.page++;
      else journey.resolve();
    }
    return;
  }
  if (quest.done&&!quest.chapter2) {
    if (b===4&&!taskBusy)run(()=>campaignInteraction(visiblePoints()[0]));
    return;
  }
  if (battle) {
    combatKey(b);
    return;
  }
  if (taskBusy) return;
  if (b === 4) interact();
  if (b < 4) {
    const step = units[0]?.step;
    if (!step) beginWalkDirection(b);
    else if (!step.interaction) step.turn = b;
  }
}
function release(b) {
  held &= ~(1 << b);
}
const WALK_DIRECTIONS = [
  [0, -16],
  [0, 16],
  [-16, 0],
  [16, 0],
];
const WALK_NAMES = ["up", "down", "left", "right"];
function beginStep(u, x, y) {
  if (u.step || !passable(x, y)) return false;
  const dx = x - u.x,
    dy = y - u.y;
  if (!dx && !dy) return false;
  u.dir =
    Math.abs(dx) > Math.abs(dy)
      ? dx > 0
        ? "right"
        : "left"
      : dy > 0
        ? "down"
        : "up";
  u.step = { sx: u.x, sy: u.y, tx: x, ty: y, p: 0 };
  return true;
}
function beginWalkDirection(d) {
  if (
    mode !== "game" ||
    overlay ||
    dialog ||
    journey ||
    battle ||
    taskBusy ||
    (quest.done&&!quest.chapter2) ||
    !units.length ||
    units[0].step
  )
    return false;
  const u = units[0],
    [dx, dy] = WALK_DIRECTIONS[d];
  u.dir = WALK_NAMES[d];
  return beginStep(u, u.x + dx, u.y + dy);
}
function followerStep(from, to) {
  if (!to || (from.x === to[0] && from.y === to[1])) return null;
  // Usually the next leader-trail cell is available without a search.
  const index = trail.findIndex((p) => p[0] === from.x && p[1] === from.y);
  if (index > 0 && index > trail.indexOf(to)) {
    const n = trail[index - 1];
    if (Math.abs(n[0] - from.x) + Math.abs(n[1] - from.y) === 16 && passable(...n)) return n;
  }
  // An NPC on a trail tile may move again. Do not search the entire map for
  // a currently forbidden destination on every frame while the party waits.
  if (!passable(...to)) return null;
  const start = [from.x, from.y],
    queue = [start],
    prev = new Map([[start.join(","), null]]);
  for (let i = 0; i < queue.length; i++) {
    const p = queue[i];
    if (p[0] === to[0] && p[1] === to[1]) {
      let n = p,
        parent = prev.get(n.join(","));
      while (parent && prev.get(parent.join(",")) !== null) {
        n = parent;
        parent = prev.get(n.join(","));
      }
      return n;
    }
    for (const v of WALK_DIRECTIONS) {
      const n = [p[0] + v[0], p[1] + v[1]],
        key = n.join(",");
      if (!prev.has(key) && passable(...n)) {
        prev.set(key, p);
        queue.push(n);
      }
    }
  }
  return null;
}
function nativeTownFloor(x,y){
  return passable(Math.floor(x/16)*16+8,Math.floor(y/16)*16+8);
}
function updateWalking(dt) {
  const speed = held & (1 << 5) ? 8 : 5,
    u = units[0];
  let remaining = dt;
  while (remaining > 1e-7) {
    if (!u.step) {
      if (!(held & 15)) break;
      // Prefer the most recent direction and slide along a blocked edge.
      if (!(held & (1 << walkPriority)) || !beginWalkDirection(walkPriority)) {
        for (let d = 0; d < 4; d++) {
          if (d !== walkPriority && (held & (1 << d)) && beginWalkDirection(d)) break;
        }
        if (!u.step) break;
      }
    }
    const requested = u.step.interaction, turn = u.step.turn,
      spent = Math.min(remaining, (1 - u.step.p) / speed);
    const completed = advance(u, spent, speed);
    remaining -= spent;
    if (completed) {
      trail.unshift([u.x, u.y]);
      trail = trail.slice(0, 64);
      if (requested) {
        const p = visiblePoints().find(
          (p) =>
            p.id === requested &&
            interactionDistance(u.x, u.y, p) < INTERACTION_RADIUS,
        );
        if (p) run(() => campaignInteraction(p));
        break;
      }
      if (window.DinyarRecon?.canSensePostern()) break;
      if (turn !== undefined) beginWalkDirection(turn);
    } else break;
  }
  for (let i = 1; i < units.length; i++) {
    const f = units[i];
    let left = dt;
    while (left > 1e-7) {
      if (!f.step) {
        const desired = trail[Math.min(i * 2, trail.length - 1)],
          next = fieldFormation?.(i) ?? followerStep(f, desired);
        if (!next || !beginStep(f, ...next)) break;
      }
      const spent = Math.min(left, (1 - f.step.p) / speed),
        completed = advance(f, spent, speed);
      left -= spent;
      if (!completed) break;
    }
  }
}
function tick(dt) {
  if (overlay?.approveOnTick) {
    overlay.approveOnTick = false;
    if (overlay.kind === "pause") overlay.reviewed = false;
    dispatchPress(4);
  }
  wallClock += dt;
  const frozen = overlay || mode !== "game";
  const panel = dialog || journey;
  if (panel) panel.awaitingFrame = !!frozen;
  if (dialog?.choosing) dialog.responseReady = !frozen;
  const control = battle?.control;
  if (control?.commandMoved && !frozen && !dialog && !journey) control.commandMoved = false;
  if (control?.mode === "enemy" || control?.mode === "ally")
    control.targetReady = !frozen && !dialog && !journey;
  if (!frozen) clock += dt;
  const due = pending.filter((p) => p.at <= (p.test ? wallClock : clock));
  pending = pending.filter((p) => p.at > (p.test ? wallClock : clock));
  due.forEach((p) => p.resolve());
  if (!frozen) {
    floatingTexts = floatingTexts.filter((f) => f.until > clock);
    for (const u of [...units, ...(battle?.enemies || [])])
      u.flash = Math.max(0, (u.flash || 0) - dt);
  }
  if (
    mode !== "game" ||
    overlay ||
    dialog ||
    journey ||
    battle ||
    taskBusy ||
    (quest.done&&!quest.chapter2)
  )
    return;
  updateCitizens(dt,nativeTownFloor);
  updateWalking(dt);
  if(!units[0]?.step&&window.DinyarRecon?.canSensePostern())run(()=>DinyarRecon.sensePostern());
}
const Port = {
  startBoot,
  focusLost,
  platformQuit,
  press,
  release,
  tick,
  render: () => {
    render();
    if (overlay?.kind === "pause") overlay.reviewed = true;
  },
  state: () => ({
    mode,
    scene,
    quest,
    hp,
    uses,
    potions,
    mendUses,
    battle,
    lead,
    position: units[0] && { x: units[0].x, y: units[0].y },
    dialog,
    journey,
    overlay,
    taskBusy,
    errors,
  }),
  validateSave,
};
globalThis.Port = Port;
globalThis.validateSave = validateSave;

const nativeStories=[],nativeStoryScenery=[],nativeStoryOverlays=[];
function registerNativeStory(story){
 if(nativeStories.some(s=>s.chapter===story.chapter))throw Error('Duplicate native story chapter');
 nativeStories.push(story);
 savedFlagNames = null;
 const {api}=story;
 if(!api.effects&&!api.drawWater)return;
 // Match the desktop scenery layer. In particular the dissolving gate
 // must cover the old floor without erasing the company standing on it.
 // Classify once so each field effect still runs once per frame.
 const behindActors=api===window.SenaraWagon||api===window.FortArego||api===window.RemesianaMarket||
  api===window.CovertArc||api===window.SupplyArc||api===window.SouthRoad||api===window.SethicFarm||
  api===window.PaleBall||api===window.Pezzack||api===window.BellflowerBarn||
  api===window.InfernoGate||api===window.AregoAmbush||api===window.AregoExit||
  api===window.BarrowTrail||api===window.MolthuneCoffin||api===window.VyreWish;
 (behindActors?nativeStoryScenery:nativeStoryOverlays).push(api);
}
function nativeStoryValue(hook,...args){for(let i=nativeStories.length-1;i>=0;i--){const v=nativeStories[i].api[hook]?.(...args);if(v!==null&&v!==undefined)return v;}return null;}
function nativeStoryPoints(){if(quest.guapoBanquetComplete)return[];if(!nativeStories.length)return null;const last=nativeStories[nativeStories.length-1];if(quest[last.complete])return[{id:'nativeNextChapter',x:units[0].x,y:units[0].y,label:'Chapter '+last.chapter+' complete'}];return nativeStoryValue('points');}
async function nativeStoryInteract(id){for(let i=nativeStories.length-1;i>=0;i--)if(await nativeStories[i].api.interact(id))return true;return false;}
function nativeStoryValidate(q){for(const s of nativeStories){if(q[s.started||('chapter'+s.chapter)]&&!q[s.previous])return false;if(q[s.complete]&&!s.completeRequires.every(k=>q[k]))return false;for(const [key,required]of Object.entries(s.requires))if(q[key]&&!required.every(k=>q[k]))return false;}return true;}
function nativeStoryEffects(g,t,layer=nativeStoryOverlays){for(const api of layer){api.effects?.(g,t);api.drawWater?.(g,t);}}
function nativeStoryCombatEffect(g,a){for(let i=nativeStories.length-1;i>=0;i--)if(nativeStories[i].api.effect?.(g,a))return true;return false;}
function nativeStoryDrawActor(g,u,height){for(let i=nativeStories.length-1;i>=0;i--)if(nativeStories[i].api.drawActor?.(g,u,height))return true;return false;}
function nativeStoryBattleLabel(){for(let i=nativeStories.length-1;i>=0;i--)if(quest[nativeStories[i].started||('chapter'+nativeStories[i].chapter)])return nativeStories[i].title;return null;}

function nativeStoryFieldValid(key,value,q){for(const s of nativeStories){const field=s.fields?.[key];if(!field)continue;if(field.requires&&!q[field.requires]&&value!==0)return false;if(field.type==='integer')return Number.isInteger(value)&&value>=field.min&&value<=field.max;if(field.type==='enum')return field.values.includes(value);}return false;}
