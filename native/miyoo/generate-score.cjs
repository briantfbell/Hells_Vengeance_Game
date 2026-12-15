"use strict";
const fs = require("node:fs"), path = require("node:path");
const { pcm } = require("./generate-audio.cjs");
function bank(root) {
  return require(path.join(root, "art-test/game-audio.js"));
}
exports.aliases = root => bank(root).aliases;
exports.battleThemes = root => bank(root).battleThemes;
exports.generate = function (root, dest, out) {
  const { opening, themes, score } = bank(root);
  const names = Object.keys(themes), plans = {};
  fs.mkdirSync(dest, { recursive: true });
  fs.mkdirSync(out, { recursive: true });
  for (const name of names) {
    const plan = score(name);
    fs.writeFileSync(path.join(dest, name + ".wav"), pcm(plan.notes, plan.periodSamples));
    plans[name] = plan;
  }
  fs.writeFileSync(path.join(out, "score-plans.json"), JSON.stringify(plans, null, 2));
  const all = [...opening, ...names];
  fs.writeFileSync(path.join(out, "music-manifest.h"),
    "enum { MUSIC_COUNT=" + all.length + ", RECORDED_MUSIC_COUNT=" + opening.length + " };\n" +
    "static const char *music_names[]={" + all.map(JSON.stringify).join(",") + "};\n");
  return names;
};
