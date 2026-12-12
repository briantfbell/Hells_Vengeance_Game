/* Append to a private checks.js and run in place of runChecks().
 * Start with the chapter 13 fixture. The optional defensive route is for Node. */
async function runDialogueReloadChecks(defeat = false) {
  let seed = 48285;
  Math.random = () => {
    seed = seed * 16807 % 2147483647;
    return (seed - 1) / 2147483646;
  };
  // The shell supplies a fresh, isolated save directory. Keep the original
  // chapter in the first manual slot before traveling to the mines.
  const initial = Native.readSave(0);
  check(Native.writeSlot(1, initial), 'prepared manual recovery from Chapter 13');
  resume();
  for (const id of ['supplyRoad','supplyBrief','mineRoad','mineSurvey','mineFight'])
    await chapterInteract(id);
  check(battle?.kind === 'supply_mines', 'entered the mine fight through campaign interactions');
  const before = Native.readSave(0);
  await key(4);
  for (let turn = 0; turn < (defeat ? 900 : 60); turn++) {
    await until(() => dialog || !battle || !battle.busy, 'mine turn');
    if (!battle || dialog) break;
    await selectCombatCommand(commands().findIndex(row => row[0] === (defeat ? 'guard' : 'attack')));
    await key(4);
    if (!defeat) await key(4);
  }
  await until(() => !!dialog, 'mine result dialogue');
  check(defeat ? dialog.speaker === 'Defeat' : dialog.lines.join(' ').includes('defenders fall'),
    'mine result dialogue is open');
  // Load before dismissing. The mine has no introductory dialogue on retry.
  for (const b of [8,1,1,4]) await key(b);
  check(!dialog && !journey && !battle && !taskBusy && !overlay && scene === 'kantaria_mines',
    'the checkpoint replaces the live encounter');
  check(Native.readSave(0) === before, 'the abandoned encounter did not overwrite its checkpoint');
  await chapterInteract('mineFight');
  await key(4);
  await until(() => !battle.busy && activeUnit(), 'retry player turn');
  const turn = battle.turn, round = battle.round;
  await selectCombatCommand(commands().findIndex(row => row[0] === 'guard'));
  await key(4);
  check(battle.busy, 'retry accepts a player command after loading from dialogue');
  await until(() => !battle.busy, 'guard resolves');
  check(!errors.length && (turn !== battle.turn || round !== battle.round),
    'dialogue reload restores combat and advances initiative');
  for (const b of [8,0,0,4]) await key(b);
  check(mode === 'menu' && !battle && !taskBusy && !dialog && !journey, 'abandoned the mine battle');
  for (const b of [8,7,1,1,1,4,4]) await key(b);
  check(overlay?.kind === 'slot-load-confirm' && overlay.index === 0 && Native.readSave(0) === before,
    'slot confirmation defaults to cancel and preserves the mine checkpoint');
  await key(1);
  // Node advances the clock without painting. Show the selection, as the
  // SDL loop does between a deliberate Down and A on the handheld.
  Port.render();
  check(overlay?.kind === 'slot-load-confirm' && overlay.index === 1 && Native.readSave(0) === before,
    'the selected load leaves the mine checkpoint intact until confirmed');
  await key(4);
  check(mode === 'game' && !overlay && !errors.length && Native.readSave(0) === initial &&
    Native.readSave(1) === before && scene === JSON.parse(initial).scene,
    'manual recovery from main menu retains the abandoned battle backup');
}
