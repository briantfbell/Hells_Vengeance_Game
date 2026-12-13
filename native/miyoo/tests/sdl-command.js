// The test-only SDL shim drains an entire group of buttons before the next
// tick. Exercise the first J'Mal turn with depleted consumables at St. Ilnius.
async function checkCommandQueue() {
  async function poll(buttons) {
    globalThis.testEvents = buttons;
    await delay(1, true);
    check(globalThis.testEvents === undefined, 'SDL received buttons ' + buttons);
  }
  resume();
  let seed = 48278;
  Math.random = () => ((seed = seed * 16807 % 2147483647) - 1) / 2147483646;
  for (const id of ['ilniusCutaway', 'ilniusMeetBruce', 'ilniusCross', 'ilniusWake'])
    await chapterInteract(id);
  globalThis.NativeIlniusOpeningHP = JSON.stringify(hp);
  if (battle.reveal) await poll('4');
  await chapterDismiss();
  await until(() => !battle.busy && !taskBusy && !!activeUnit(), 'statues party turn');
  const command = () => commands()[battle.control.index][0];
  const charges = () => Inventory.giftCharges(quest, 'jamal');
  check(activeUnit().id === 'jamal' && command() === 'attack' && charges() === 5, 'JMal starts on Attack');
  const turn = battle.turn;
  const before = JSON.stringify(capture());
  for(const [buttons,row] of [['804',5],['8004',4],['8114',2]]) {
    await poll(buttons);
    check(overlay?.kind==='pause' && overlay.index===row && battle?.turn===turn,
      'queued A cannot abandon combat from an unseen Pause row '+row);
    await poll('4fF'); // Focus loss cancels even a visible choice.
    check(overlay?.kind==='pause' && battle?.turn===turn,'focus cancels Pause row '+row);
    await poll('5');
    check(!overlay && battle?.turn===turn && JSON.stringify(capture())===before,
      'Pause preserves the same command and party on return');
  }
  snapshot('phase-start');
  await poll('244'); // Left skips unavailable commands. Both A taps arrive before presentation.
  snapshot('phase-preview');
  check(!battle.busy && battle.turn === turn && command() === 'phase' &&
    charges() === 5 && JSON.stringify(capture()) === before, 'queued A preserves the turn and all five charges');
  await poll('4');
  check(battle.busy && battle.animation?.type === 'guard', 'one visible A begins Phase');
  await until(() => quest.mosswaterSpent > 0, 'Phase effect');
  await until(() => !battle.busy, 'Phase resolves');
  check(charges() === 4 && quest.mosswaterSpent === 1, 'SDL Phase confirmation spends exactly one charge');
}
