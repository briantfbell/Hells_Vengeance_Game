'use strict';
// Every entry starts from a checked-in checkpoint or the boot selector.
// Without a command this script validates the ranges in the Node harness.
// With a command it runs the unchanged staged executable with dummy SDL and
// temporary saves, sampling real display frames at the normal audit points.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { createSession } = require('../test-node.cjs');
const base = path.resolve(__dirname, '..');
const fixtures = path.join(__dirname, 'fixtures');
const ends = [5, 8, 11, 13, 15, 27, 36, 49, 59, 66];
const ranges = ends.map((end, i) => [(ends[i - 1] || 0) + 1, end]);

function startingSave(start) {
  if (start === 1) return '';
  const files = fs.readdirSync(fixtures).filter(n =>
    n.startsWith('checkpoint-chapter' + (start - 1) + '-v') && n.endsWith('.json'));
  assert.equal(files.length, 1, 'expected one preceding chapter fixture');
  return fs.readFileSync(path.join(fixtures, files[0]), 'utf8');
}

async function simulate(start, end) {
  const app = createSession({ primary: startingSave(start) });
  Object.assign(app.context, { NativeAuditStart: start, NativeAuditEnd: end });
  const snapshot = app.context.Native.snapshot;
  app.context.Native.snapshot = name => {
    snapshot(name);
    if (!/-initiative(?:-\d+)?$/.test(name)) return;
    assert.equal(app.evaluate('!!battle?.reveal'), true, name);
    const text = app.drawing().filter(op => op.op === 'text').map(op => op.args[2]);
    assert.ok(!text.includes('Rolling...'), name);
    assert.equal(text.filter(row => /^D20 /.test(row)).length,
      app.evaluate('Math.min(battle.order.length, NativeCombatUI.initiativeRows)'), name);
  };
  await app.run('runChecks()');
  assert.equal(app.evaluate('TestDone && !errors.length'), true);
  return app.logs;
}

// Use the SDL log so this covers hand-drawn overlays as well as the
// registered enemy models. Portrait pages can turn over during dialogue.
function checkBattleLoads(log,header) {
  const scenes = new Set(JSON.parse('[' + header.match(/scene_names\[\]\s*=\s*\{([^}]+)\}/)[1] + ']'));
  assert.ok(scenes.has('combat'));
  const loaded = new Set();
  let battle = false, count = 0, reads = 0;
  for (const [,name] of log.matchAll(/^Loaded assets\/(\S+)\.bmp \(/gm)) {
    reads++;
    if (scenes.has(name)) {
      loaded.clear();
      battle = name === 'combat';
      if (battle) count++;
    } else if (battle && !name.startsWith('dialogue-faces')) {
      assert.ok(!loaded.has(name), name + ' loaded twice on combat backdrop ' + count);
      loaded.add(name);
    }
  }
  assert.ok(reads, 'missing SDL bitmap load log');
  return count;
}

function replay(start, end, command) {
  const folder = path.join(base, 'build', 'route-checks', start + '-' + end);
  const staged = path.join(base, 'dist', 'App', 'HellsVengeance');
  fs.mkdirSync(folder, { recursive: true });
  const scratch = fs.mkdtempSync(path.join(folder, 'audit-'));
  // Keep each process's checks.js and saves independent, even in parallel.
  for (const file of fs.readdirSync(staged)) {
    if (file !== 'checks.js' && file !== 'saves')
      fs.symlinkSync(path.join(staged, file), path.join(scratch, file));
  }
  const prefix = 'globalThis.NativeAuditEnd=' + end + ';\n';
  fs.writeFileSync(path.join(scratch, 'checks.js'), prefix + fs.readFileSync(path.join(base, 'checks.js'), 'utf8'));
  const saves = path.join(scratch, 'saves');
  fs.mkdirSync(saves);
  const primary = startingSave(start);
  if (primary) fs.writeFileSync(path.join(saves, 'checkpoint.json'), primary);
  const env = { ...process.env, SDL_AUDIODRIVER: 'dummy', SDL_VIDEODRIVER: 'dummy' };
  for (const key of Object.keys(env)) if (key.startsWith('HV_')) delete env[key];
  env.HV_AUDIT_FROM = String(start);
  const args = [...command.slice(1), './hv-campaign', '--self-test', saves];
  const run = spawnSync(command[0], args, { cwd: scratch, env, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  if (run.error) throw run.error;
  const log = run.stdout + '\n' + run.stderr;
  fs.writeFileSync(path.join(folder, 'arm.log'), log);
  assert.equal(run.status, 0, log.slice(-1800));
  const header = fs.readFileSync(path.join(base, 'build', 'asset-manifest.h'), 'utf8');
  console.log(checkBattleLoads(log,header) + ' combat backdrops checked for repeated loads');
  const frames = fs.readdirSync(saves).filter(f => f.endsWith('.bmp'));
  assert.ok(frames.length, 'missing native frames');
  assert.ok(fs.statSync(path.join(saves, 'checkpoint.json')).size);
  console.log(frames.length + ' native frames');
  return log.split(/\r?\n/);
}

async function main() {
  const [choice = 'all', ...command] = process.argv.slice(2);
  const selected = ranges.filter(([start]) => choice === 'all' || start === Number(choice));
  assert.ok(selected.length, 'choose all or a range start');
  for (const [start, end] of selected) {
    const logs = command.length ? replay(start, end, command) : await simulate(start, end);
    const passes = logs.filter(s => /^PASS COMPLETE NATIVE (CHAPTER |OPENING)/.test(s));
    const marker = 'PASS ROUTE ' + start + '-' + end;
    assert.ok(logs.includes(marker), marker);
    assert.equal(passes.length, end - start + 1, passes.join('\n'));
    console.log(marker, passes.length + ' chapters');
  }
}
module.exports = { checkBattleLoads };
if (require.main === module) main().catch(error => { console.error(error); process.exitCode = 1; });
