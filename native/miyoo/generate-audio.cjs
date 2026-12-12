"use strict";
// Bake the browser's effect() tone sequences into PCM; no duplicate cue definitions.
const fs = require("node:fs"),
  path = require("node:path"),
  vm = require("node:vm"),
  acorn = require("acorn");
const kinds = [
  "dice",
  "dice-result",
  "confirm",
  "hit",
  "miss",
  "heal",
  "fire",
  "spell",
  "default",
];
function effectPlans(root) {
  const source = fs.readFileSync(
    path.join(root, "art-test/game-audio.js"),
    "utf8",
  );
  let effect;
  function walk(n) {
    if (!n || typeof n !== "object") return;
    if (n.type === "FunctionDeclaration" && n.id?.name === "effect") effect = n;
    for (const v of Object.values(n))
      if (Array.isArray(v)) v.forEach(walk);
      else if (v && typeof v === "object") walk(v);
  }
  walk(acorn.parse(source, { ecmaVersion: "latest" }));
  if (!effect) throw Error("Missing source GameAudio.effect");
  const notes = [],
    sandbox = {
      context: { state: "running", currentTime: 0 },
      settings: { muted: false },
      effectsGain: {},
      lastEffect: "",
      volume: () => 100,
      tone: (midi, duration, gain, type, bus, when = 0) =>
        notes.push({ midi, duration, gain, type, when }),
    };
  vm.createContext(sandbox);
  vm.runInContext(source.slice(effect.start, effect.end), sandbox);
  return Object.fromEntries(
    kinds.map((kind) => {
      notes.length = 0;
      sandbox.effect(kind);
      return [kind, notes.map((n) => ({ ...n }))];
    }),
  );
}
function wave(kind, phase) {
  if (kind === "sine") return Math.sin(phase);
  if (kind !== "triangle") throw Error("Unsupported source waveform " + kind);
  let total = 0;
  for (let n = 1; n <= 9; n += 2)
    total += ((((n - 1) / 2) % 2 ? -1 : 1) * Math.sin(n * phase)) / (n * n);
  return (total * 8) / (Math.PI * Math.PI);
}
function pcm(notes) {
  const rate = 22050,
    length = Math.ceil(
      Math.max(...notes.map((n) => n.when + n.duration + 0.03)) * rate,
    ),
    data = new Float64Array(length);
  for (const note of notes) {
    const frequency = 440 * Math.pow(2, (note.midi - 69) / 12),
      start = Math.round(note.when * rate);
    for (
      let i = 0;
      i < Math.ceil((note.duration + 0.03) * rate) && start + i < length;
      i++
    ) {
      const t = i / rate,
        envelope =
          t < 0.015
            ? (note.gain * t) / 0.015
            : t <= note.duration
              ? note.gain *
                Math.pow(
                  0.0001 / note.gain,
                  (t - 0.015) / (note.duration - 0.015),
                )
              : 0.0001;
      data[start + i] +=
        wave(note.type, t * frequency * 2 * Math.PI) * envelope;
    }
  }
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
  for (let i = 0; i < length; i++)
    buffer.writeInt16LE(
      Math.round(Math.max(-1, Math.min(1, data[i])) * 32767),
      44 + i * 2,
    );
  return buffer;
}
function generateAudio(root, destination, metadata) {
  const plans = effectPlans(root);
  fs.mkdirSync(destination, { recursive: true });
  for (const [kind, notes] of Object.entries(plans))
    fs.writeFileSync(path.join(destination, kind + ".wav"), pcm(notes));
  fs.writeFileSync(
    metadata,
    JSON.stringify(
      {
        source: "art-test/game-audio.js",
        rate: 22050,
        channels: 1,
        format: "PCM signed 16-bit little-endian",
        plans,
      },
      null,
      2,
    ),
  );
  return plans;
}
module.exports = { effectPlans, pcm, generateAudio, kinds };
