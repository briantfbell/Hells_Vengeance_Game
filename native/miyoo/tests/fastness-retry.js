// Reached with seed 3927 on the skills route starting at the Chapter 13 rest.
// Play both defeats and the rematch through the same buttons as the campaign.
async function checkFastnessRetry() {
  let seed = 48278;
  Math.random = () => {
    seed = seed * 16807 % 2147483647;
    return (seed - 1) / 2147483646;
  };
  resume();
  const original = readSave();
  const supplies = s => JSON.stringify([s.uses, s.potions, s.mendUses, s.inventory, s.progression]);
  check(scene === 'fastness_summit' && hp.freya === 1 && CORE.every(id => id === 'freya' || !hp[id]),
    'old checkpoint enters the summit with Freya alone on one HP');
  for (const choice of [0, 1]) {
    seed = 48278;
    await chapterInteract('fastnessOppianFight');
    check(battle?.kind === scene && battle.reveal, 'summit still rolls initiative');
    if (!choice) snapshot('rally-before');
    await key(4);
    for (let n = 0; n < 50 && battle; n++) {
      await until(() => !battle || !battle.busy, 'summit turn');
      if (battle && activeUnit()) await chooseAction('attack', null, 0);
      else if (battle) await pause();
    }
    await until(() => !battle && !!dialog, 'summit defeat');
    const stored = Native.readSave(0);
    for (let i = 0; i < 10 && !dialog?.choices; i++) await key(4);
    check(dialog?.choices?.join('|') === 'Retry the encounter|Rally and retry|Return to main menu',
      'a depleted checkpoint offers the original Retry first');
    if (choice) snapshot('rally-explained');
    await selectDialogueResponse(choice);
    if (choice) snapshot('rally-choice');
    await key(4);
    await until(() => !dialog && !taskBusy, 'returned from defeat');
    check(Native.readSave(0) === stored, 'opening the field after defeat leaves the checkpoint intact');
    check(supplies(capture()) === supplies(original), 'retry preserves equipment, progression and spent supplies');
    if (!choice) {
      check(JSON.stringify(hp) === JSON.stringify(original.hp), 'ordinary Retry keeps one HP');
    }
  }
  check(CORE.every(id => hp[id] === Math.ceil(STATS[id].hp / 4)),
    'Rally restores the party to a quarter of maximum HP');
  await chapterInteract('fastnessOppianFight');
  check(battle.enemies.map(e => e.hp).join(',') === '58,37', 'both defenders start with full health');
  snapshot('rally-after');
  await chapterFight('fastness_summit');
  check(quest.fastnessSummitWon && !quest.fastnessOppianRescued &&
    FastnessArc.target()?.id === 'fastnessOppianRescue' && !errors.length,
    'Rally rematch reaches the original parapet rescue');
  snapshot('rally-parapet');
}
