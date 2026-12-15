"use strict";
// Bake the same samples used in the browser. Only signed PCM quantization differs.
const fs = require("node:fs"), path = require("node:path");
const { rate, synth } = require("../../art-test/game-audio.js");
const kinds = ["dice", "dice-pool", "dice-short", "dice-result", "confirm", "page", "hit", "sweep-hit", "point-hit", "hammer-hit", "miss", "heal", "fire", "spell", "shock", "swing", "bow", "bow-short", "miss-tail", "splash", "gate-draw", "gate-seal", "fold", "recall", "back", "saved", "bolt", "cloud", "chain", "crossbow", "splinter", "glass", "ripple", "basin", "leaves", "alarm", "pin", "heave", "breath", "timbers", "growl", "spines", "embers", "coffin", "potion", "grace", "hallow", "banish", "glitter", "bind", "dominate", "confuse", "brace", "maul-hit", "smoke", "flourish", "rush", "kindle", "flare-hit", "inferno-hit", "chill", "frost-hit", "spark-hit", "default"];
function effectPlans(root) {
  const { effectPlan } = require(path.join(root, "art-test/game-audio.js"));
  return Object.fromEntries(kinds.map(kind => [kind, effectPlan(kind)]));
}
function pcm(notes, periodSamples) {
  const data = synth(notes, periodSamples), length = data.length;
  const buffer = Buffer.alloc(44 + length * 2);
  buffer.write("RIFF");
  buffer.writeUInt32LE(buffer.length - 8, 4);
  buffer.write("WAVEfmt ", 8);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(rate, 24);
  buffer.writeUInt32LE(rate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(length * 2, 40);
  for (let i = 0; i < length; i++) {
    if (!Number.isFinite(data[i]) || Math.abs(data[i]) > 1)
      throw Error("Invalid or clipped PCM sample at " + i);
    buffer.writeInt16LE(Math.round(data[i] * 32767), 44 + i * 2);
  }
  return buffer;
}
function generateAudio(root, destination, metadata) {
  const plans = effectPlans(root);
  fs.mkdirSync(destination, { recursive: true });
  for (const [kind, notes] of Object.entries(plans))
    fs.writeFileSync(path.join(destination, kind + ".wav"), pcm(notes));
  fs.writeFileSync(metadata, JSON.stringify({
    source: "art-test/game-audio.js", rate, channels: 1,
    format: "PCM signed 16-bit little-endian", plans
  }, null, 2));
  return plans;
}
module.exports = { effectPlans, pcm, generateAudio, kinds };
