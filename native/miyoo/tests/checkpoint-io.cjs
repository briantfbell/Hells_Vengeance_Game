'use strict';
// Run from a staged native app directory. Pass either the host executable or
// the emulator, its options (use absolute paths) and the executable last.
// Example: node ../../../tests/checkpoint-io.cjs qemu-arm -L /sysroot ./hv-campaign
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const command = process.argv.slice(2);
if (!command.length) command.push('./hv-campaign');
command[command.length - 1] = path.resolve(command.at(-1));
const temp = fs.realpathSync(os.tmpdir());
const app = fs.mkdtempSync(path.join(temp, 'hv-checkpoint-'));
const saves = path.join(app, 'saves');
const checkpoint = path.join(saves, 'checkpoint.json');
const completed = fs.readFileSync(path.join(__dirname, 'fixtures/checkpoint-chapter66-v68.json'), 'utf8');
const earlier = fs.readFileSync(path.join(__dirname, 'fixtures/checkpoint-chapter65-v67.json'), 'utf8');
const legacy = fs.readFileSync(path.join(__dirname, 'fixtures/checkpoint-v2.json'), 'utf8');
const padded = ' '.repeat(65536 - Buffer.byteLength(completed)) + completed;

try {
  // The test entry point and all save writes are confined to this private app.
  fs.mkdirSync(saves);
  fs.symlinkSync(path.resolve('assets'), path.join(app, 'assets'), 'junction');
  for (const file of fs.readdirSync('.')) {
    if (file.endsWith('.js') && file !== 'checks.js') fs.copyFileSync(file, path.join(app, file));
  }
  fs.writeFileSync(checkpoint, earlier + '\0torn write');
  fs.writeFileSync(checkpoint + '.bak', completed);
  fs.writeFileSync(path.join(saves, 'slot-2.json'), earlier);
  fs.writeFileSync(path.join(saves, 'slot-3.json'), earlier);
  fs.writeFileSync(path.join(saves, 'slot-3.json.bak'), 'broken');
  fs.writeFileSync(path.join(saves, 'slot-4.json'), legacy);
  fs.writeFileSync(path.join(app, 'checks.js'), [
    'const good = Native.readSave(1);',
    'if (Native.readSave(0) || !readSave()?.quest.guapoBanquetComplete) throw Error("Missed healthy backup");',
    'const exact = " ".repeat(' + (65536 - Buffer.byteLength(completed)) + ') + good;',
    'for (const bad of [good + "\\x00tail", exact + " ", {toString: () => good}]) {',
    '  if (Native.writeSave(bad)) throw Error("Accepted malformed checkpoint");',
    '}',
    'if (!Native.writeSave(exact) || Native.readSave(0) !== exact) throw Error("64 KiB boundary");',
    'if (Native.readSave(1) !== good) throw Error("Damaged primary replaced healthy backup");',
    'const older = Native.readSlot(2);',
    'for (const n of [2, 3]) if (!Native.writeSlot(n, older)) throw Error("Repeat slot write failed");',
    'if (!Native.writeSave(older) || Native.readSave(1) !== exact) throw Error("New checkpoint did not rotate");',
    'if (!Native.writeSave(older) || Native.readSave(1) !== exact) throw Error("Retry discarded prior progress");',
    'if (!Native.writeSave(good) || Native.readSave(1) !== older || !Native.writeSave(exact)) throw Error("Normal rotation after retry");',
    'globalThis.TestDone = true;',
  ].join('\n'));

  const env = { ...process.env, SDL_AUDIODRIVER: 'dummy', SDL_VIDEODRIVER: 'dummy' };
  for (const key of Object.keys(env)) if (key.startsWith('HV_')) delete env[key];
  function run(mode) {
    const result = spawnSync(command[0], [...command.slice(1), mode, saves], { cwd: app, env, encoding: 'utf8' });
    if (result.error) throw result.error;
    assert.equal(result.status, 0, result.stderr);
  }
  run('--self-test');
  for (const n of [2, 3]) {
    assert.equal(fs.readFileSync(path.join(saves, 'slot-' + n + '.json.bak'), 'utf8'), earlier,
      'an identical save must create a backup if it is absent or damaged');
  }
  assert.equal(fs.readFileSync(checkpoint, 'utf8'), padded);
  assert.equal(fs.readFileSync(checkpoint + '.bak', 'utf8'), completed);
  assert.equal(fs.existsSync(checkpoint + '.tmp'), false);
  run('--verify-save'); // New process must load all 64 KiB.
  fs.writeFileSync(path.join(app, 'checks.js'), [
    'const oldSlot = Native.readSlot(4);',
    'if (JSON.parse(oldSlot).version !== 1 || !Native.writeSave(oldSlot)) throw Error("Legacy slot import");',
    'resume();',
    'if (scene !== "street" || capture().version !== 2) throw Error("Legacy checkpoint migration");',
    'globalThis.TestDone = true;',
  ].join('\n'));
  run('--self-test');
  assert.equal(fs.readFileSync(checkpoint, 'utf8'), legacy);
  assert.equal(fs.readFileSync(checkpoint + '.bak', 'utf8'), padded);
  assert.equal(fs.readFileSync(path.join(saves, 'slot-4.json'), 'utf8'), legacy);
  fs.writeFileSync(checkpoint, padded + ' ');
  fs.writeFileSync(checkpoint + '.bak', completed + '\0junk');
  run('--reject-save');
  if (process.platform !== 'win32') {
    // A private self-link produces ELOOP even when the test runs as root.
    // The writable directory would allow an unsafe rename over that link.
    const slot = path.join(saves, 'slot-1.json');
    fs.unlinkSync(checkpoint);
    fs.writeFileSync(checkpoint + '.bak', earlier);
    fs.writeFileSync(slot + '.bak', completed);
    for (const file of [slot, checkpoint]) fs.symlinkSync(path.basename(file), file);
    fs.writeFileSync(path.join(app, 'checks.js'), [
      'const good = Native.readSave(1);',
      'if (Native.readSave(0) !== null || readSave() !== null) throw Error("Failed checkpoint appeared usable");',
      'if (Native.readSlot(1) !== null) throw Error("Failed slot appeared usable");',
      'if (Native.writeSave(good) || Native.writeSlot(1, good)) throw Error("Replaced unreadable save");',
      'globalThis.TestDone = true;',
    ].join('\n'));
    run('--self-test');
    for (const file of [slot, checkpoint]) {
      assert.ok(fs.lstatSync(file).isSymbolicLink());
      assert.equal(fs.existsSync(file + '.tmp'), false);
    }
    assert.equal(fs.readFileSync(checkpoint + '.bak', 'utf8'), earlier);
    assert.equal(fs.readFileSync(slot + '.bak', 'utf8'), completed);
    console.log('PASS unreadable primary and manual slot resist replacement and retain both backups');
  }
  console.log('PASS native checkpoint recovery, 64 KiB boundary and legacy slot migration');
} finally {
  if (path.dirname(fs.realpathSync(app)) === temp) {
    const assets = path.join(app, 'assets');
    if (fs.lstatSync(assets, { throwIfNoEntry: false })?.isSymbolicLink()) fs.unlinkSync(assets);
    fs.rmSync(app, { recursive: true });
  }
}
