// Run with a private copy of the Chapter 56 fixture. Keep all test state
// in the isolated SDL save directory, including the two automatic saves.
async function checkFieldReturns(){
  resume();
  const data = JSON.parse(Native.readSave(0));
  Object.assign(data.quest, {barrowRoadReached:true, barrowStones:6, barrowScoutsDefeated:true});
  data.scene = 'barrow_road';
  data.position = {x:328,y:152};
  data.potions = 2;
  applyCheckpoint(data);
  const before = JSON.stringify(capture());
  await key(9);
  snapshot('guide-barrowood-turn');
  check(overlay?.detour?.label === 'Right then Up', 'guide gives two legal steps at the sixth stone');
  await key(5);
  check(JSON.stringify(capture()) === before, 'closing directions leaves the party in place');
  await key(3);
  await key(0);
  await key(9);
  snapshot('guide-barrowood-arrival');
  check(overlay?.detour === null && nearPoint()?.id === 'barrowEnterGrove', 'guide leads to the grove interaction');
  await key(5);

  Math.random = () => 0;
  hp.freya = STATS.freya.hp - 6;
  hp.jamal = STATS.jamal.hp - 4;
  hp.jason = STATS.jason.hp - 5;
  const freya = hp.freya;
  await key(6);
  const items = Inventory.items(quest, potions);
  for(let i=0; i<items.length && items[overlay.index].id !== 'potion'; i++) await key(1);
  await key(4);
  await key(4);
  await key(1);
  const selected = () => overlay?.kind === 'potion-target' && partyRoster()[overlay.index];
  check(selected() === 'jamal', 'first dose selects JMal');
  await key(4);
  await until(()=>!taskBusy && !NativePlayerMenu.busy(), 'finish first dose');
  snapshot('potion-after-first-dose');
  check(hp.jamal === STATS.jamal.hp && potions === 1, 'JMal is at full health');
  await key(1);
  check(selected() === 'jason', 'down from the full recipient selects Jason');
  snapshot('potion-down-to-jason');
  await key(4);
  await until(()=>!taskBusy && !NativePlayerMenu.busy(), 'finish second dose');
  snapshot('potion-after-second-dose');
  const saved = JSON.parse(Native.readSave(0));
  check(saved.hp.freya === freya && saved.hp.jamal === STATS.jamal.hp &&
    saved.hp.jason === STATS.jason.hp - 1 && saved.potions === 0, 'two doses persist on the chosen companions');
}
