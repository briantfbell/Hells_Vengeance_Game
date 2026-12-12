// The ordinary controller route advances immediately. Let the Chronicle
// breathe here and test that the music returns on the original A press.
async function checkSenaraWind() {
  let seed = 48271;
  Math.random = () => {
    seed = seed * 16807 % 2147483647;
    return (seed - 1) / 2147483646;
  };
  resume();
  const tickOnce = pause;
  let visits = 0;
  pause = async function() {
    await tickOnce();
    if (!dialog || !SenaraGraveyard.hush() || visits) return;
    visits++;
    check(dialog.speakerId === 'Chronicle' && quest.senaraBalisseDefeated,
      'Senara enters the Chronicle after Balisse falls');
    const before = Native.readSave(0), at = performance.now();
    for (const [name, ms] of [['opening',0], ['gust',640], ['lift',1120], ['still',2950]]) {
      while (performance.now() - at < ms) await tickOnce();
      check(nativeMusicCue() === 'senara-hush', 'Senara music rests at ' + name);
      snapshot('senara-wind-' + name);
    }
    check(Native.readSave(0) === before, 'reading at the grave leaves the save intact');
  };
  try {
    await chapterInteract('senaraSlipToGuild');
    await chapterInteract('senaraGuildBrief');
    await chapterInteract('senaraGraveRoad');
    await chapterInteract('senaraAngelFight');
    await chapterFight('senara_graveyard_angel');
  } finally {
    pause = tickOnce;
  }
  check(visits === 1 && !dialog && !battle && nativeMusicCue() === 'ambient' &&
    quest.senaraBalisseDefeated && !quest.senaraAngelHeart,
    'Senara resumes field music before the heart is taken');
}
