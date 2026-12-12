/* Isolated Node/ARM Chapter Three presentation audit, starting from the real
 * completed Chapter Two checkpoint. All progress uses original interactions. */
async function runNativeStoryUIChecks() {
  const previousRandom = Math.random, previousSnapshot = Native.snapshot, previousPause = pause;
  let seed = 48274, captures = 0, conversations = 0;
  const names = new Set(), faces = new Set(), staged = new Set();
  const reserved = ['debtsRoad', 'movementRoad', 'feyReport', 'churchStandRoad', 'watchRoad'];
  Math.random = () => { seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; };
  Native.snapshot = name => {
    const unique = name.startsWith('story-ui-') ? name : 'story-ui-' + name;
    check(!names.has(unique), 'story UI capture names are unique: ' + unique);
    names.add(unique); previousSnapshot(unique); captures++;
  };

  function renderFrame(name, validate = () => {}) {
    const oldText = text, oldBlit = Native.blit, oldBox = Native.box, oldLine = Native.line, oldActor = chapterActor;
    const calls = [], before = JSON.stringify(capture());
    text = (...args) => { calls.push({ kind: 'text', args }); return oldText(...args); };
    Native.blit = (...args) => { calls.push({ kind: 'blit', args }); return oldBlit(...args); };
    Native.box = (...args) => { calls.push({ kind: 'box', args }); return oldBox(...args); };
    Native.line = (...args) => { calls.push({ kind: 'line', args }); return oldLine(...args); };
    chapterActor = (u, stage) => { calls.push({ kind: 'actor', id: u.id, x: u.x, y: u.y }); return oldActor(u, stage); };
    try {
      Port.render(); validate(calls);
      check(JSON.stringify(capture()) === before, 'story UI rendering preserves every checkpoint field');
      Native.snapshot(name);
    } finally { text = oldText; Native.blit = oldBlit; Native.box = oldBox; Native.line = oldLine; chapterActor = oldActor; }
  }

  function earlyRoutes() {
    check(!visiblePoints().some(p => reserved.includes(p.id)), 'story UI early Ash House has no future dock or Political Movement actions');
    check(!NativeQuestMarker.current().targets.some(p => reserved.includes(p.id)), 'story UI early Ash House has no future quest diamonds');
    check(!reserved.includes(nearPoint()?.id), 'story UI early Ash House cannot offer an inert future A prompt');
    check(reserved.every(id => !NativeQuestMarker.available({ id })), 'story UI original later chapter point handlers keep all five routes locked');
  }

  function observeStage() {
    if (scene === 'ash_house' && dialog?.speakerId === 'razelago' && !staged.has('hidden-employer')) {
      check(!quest.compactSworn && dialoguePortrait('razelago') === null, 'story UI hidden employer has no revealed portrait');
      staged.add('hidden-employer');
      renderFrame('story-ui-razelago-hidden-dialogue', calls => {
        check(!calls.some(c => c.kind === 'blit' && c.args[1] === 20 && c.args[2] === 382), 'story UI concealed employer dialogue paints no identity portrait');
      });
    }
    const stage = NextArc.nativeStage().compactStage;
    if (scene !== 'scarlet_manor' || stage?.epoch !== epoch) return;
    if (['jamal', 'jason'].includes(stage.member) && !staged.has(stage.member)) {
      const member = stage.member;
      staged.add(member);
      renderFrame('story-ui-compact-oath-' + member, calls => {
        const stone = calls.findIndex(c => c.kind === 'blit' && c.args[0] === 'chapter-3-props' && c.args[3] === 128);
        const props = calls.map((c, i) => c.kind === 'blit' && c.args[0] === 'chapter-3-props' || c.kind === 'box' && ['#d77a39', '#f5ba66'].includes(c.args[4]) ? i : -1).filter(i => i >= 0);
        const actors = calls.filter(c => c.kind === 'actor'), active = actors.find(c => c.id === member);
        check(stone >= 0 && props.length >= 3 && actors.length === 4, 'story UI Compact office retains its source stone, curtains and four-member company');
        check(actors.every(actor => calls.indexOf(actor) > Math.max(...props)), 'story UI every party sprite paints in front of the Compact stone, curtains and embers');
        check(active?.x === (member === 'jason' ? 328 : 302) && active.y === (member === 'jason' ? 244 : 224), 'story UI original ' + member + ' oath position is preserved');
      });
    }
    if (stage.curtain?.opening && performance.now() - stage.curtain.start > 400 && !staged.has('curtain')) {
      staged.add('curtain');
      check(!quest.chapter3Complete && NextArc.npcs().some(u => u.id === 'razelago_revealed'), 'story UI original devil reveal appears during the opening curtain');
      renderFrame('story-ui-compact-curtain-reveal');
    }
  }

  pause = async () => { await previousPause(); observeStage(); };

  async function converse(person, phase) {
    const before = JSON.stringify(quest);
    await walkNear(person.id); await key(4);
    await until(() => !!dialog, 'story UI actual citizen dialogue');
    const live = townsfolk().find(u => u.id === person.id), expected = NATIVE_ART.dialogueCitizenPortraits[live.variant % 8];
    const portrait = dialoguePortrait(dialog.speakerId), label = NATIVE_ART.dialogueCitizenNames[live.variant % 8];
    check(dialog.speakerId === person.id && dialog.speaker === label, 'story UI actual citizen retains canonical ID and friendly source variant name');
    check(portrait?.atlas === expected.atlas && portrait.x === expected.x && portrait.y === expected.y, 'story UI citizen dialogue resolves the current live face variant');
    check(dialog.lines.join(' ') === ascii(citizenLine(person.id)), 'story UI citizen says the original source line');
    faces.add(portrait.atlas + ':' + portrait.x + ':' + portrait.y);
    renderFrame('story-ui-citizen-' + phase + '-' + live.variant, calls => {
      check(calls.some(c => c.kind === 'blit' && c.args[0] === portrait.atlas && c.args[1] === 20 && c.args[2] === 382 && c.args[3] === portrait.x && c.args[4] === portrait.y && c.args[5] === 80 && c.args[6] === 80), 'story UI actual dialogue paints the correct80px citizen portrait');
      check(calls.some(c => c.kind === 'text' && c.args[2] === label), 'story UI friendly citizen name is visible');
    });
    await chapterDismiss(); conversations++;
    check(JSON.stringify(quest) === before, 'story UI ordinary citizen conversation preserves source quest progress');
  }

  try {
    resume();
    check(mode === 'game' && scene === 'ash_house' && quest.chapter2Complete && !quest.chapter3, 'story UI resumes the real completed Chapter Two fixture');
    earlyRoutes();
    renderFrame('story-ui-ash-house-before-sermon', calls => {
      check(calls.some(c => c.kind === 'box' && c.args[0] === 314 && c.args[1] === 119 && c.args[2] === 28 && c.args[3] === 24 && c.args[4] === '#171a22' && c.args[5] === 102), 'story UI Ash House employer uses the original translucent body');
      check(calls.some(c => c.kind === 'line' && c.args[4] === '#171a22' && c.args[6] === 102), 'story UI Ash House employer uses the original translucent head ellipse');
    });
    await pause();
    await chapterInteract('chapterThree');
    check(scene === 'longacre_square' && !quest.sermonDispersed, 'story UI follows the original route to the crowded sermon');
    const crowd = townsfolk().map(u => ({ id: u.id, variant: u.variant }));
    check(crowd.length === 8 && crowd.every((u, i) => u.variant === i), 'story UI real sermon crowd contains all eight source variants');
    for (const citizen of crowd) await converse(citizen, 'before');
    check(faces.size === 8, 'story UI eight actual townsfolk use eight distinct original portraits');
    await chapterInteract('sermon');
    const dispersed = townsfolk().map(u => ({ id: u.id, variant: u.variant }));
    check(dispersed.length === 4 && dispersed.every((u, i) => u.variant === i + 4), 'story UI post-sermon crowd reuses source IDs with updated live face variants');
    for (const citizen of dispersed) await converse(citizen, 'after');
    await chapterInteract('ashReturn'); earlyRoutes();
    check(NativeQuestMarker.current().targets.map(p => p.id).join(',') === 'razelago', 'story UI first square return points to the actual sermon report');
    renderFrame('story-ui-ash-house-first-square-return'); await pause();
    await chapterInteract('razelago'); earlyRoutes();
    check(quest.decreesIssued && NativeQuestMarker.current().targets.map(p => p.id).join(',') === 'longacreRoad', 'story UI real sermon report unlocks public notices and the square route');
    await walkNear('longacreRoad');
    check(nearPoint()?.id === 'longacreRoad', 'story UI Ash House exit offers the actual square action instead of Ingoe');
    renderFrame('story-ui-ash-house-public-notices');
    await key(4); await chapterDismiss();
    check(scene === 'longacre_square' && NativeQuestMarker.current().targets.map(p => p.id).join(',') === 'noticeDecree', 'story UI public notice diamond selects the first original posting');
    renderFrame('story-ui-square-public-notice'); await pause();
    await chapterInteract('noticeDecree'); await chapterInteract('tavernDecree'); await chapterInteract('jailRoad');
    await chapterInteract('gateDecree'); await chapterInteract('jailDecree');
    check(quest.rhonaDismissed && quest.jailPosted, 'story UI all four source notices precede Rhona dismissal');
    await chapterInteract('jailReport'); await chapterFight('deputies');
    await chapterInteract('jailReport'); await chapterInteract('ashReturn'); await chapterInteract('razelago');
    await chapterInteract('longacreRoad'); await chapterInteract('tornDecree'); await chapterInteract('manorRoad');
    await chapterInteract('manorGreeting'); await chapterInteract('manorOffice');
    renderFrame('story-ui-compact-office'); await pause();
    await chapterInteract('fexAudience');
    check(['hidden-employer', 'jamal', 'jason', 'curtain'].every(id => staged.has(id)), 'story UI captures hidden employer, both oath poses and the original curtain reveal');
    check(quest.chapter3Complete && quest.compactSworn && quest.reeseJoined && !quest.chapter4 && units.length === 5, 'story UI original Chapter Three completes with Reese and the correct five-member company');
    check(save(true) && readSave()?.quest.chapter3Complete, 'story UI actual Chapter Three checkpoint is saved');
    const completed = JSON.stringify(capture()); resume();
    check(JSON.stringify(capture()) === completed, 'story UI completed Chapter Three checkpoint restores exactly');
    renderFrame('story-ui-chapter-three-complete');
    check(errors.length === 0, 'story UI audit has no bridge or runtime errors');
    const metrics = Native.metrics();
    check(metrics.jsBytes < 16 * 1024 * 1024 && metrics.assetBytes + metrics.frameBytes < 16 * 1024 * 1024, 'story UI audit stays within native memory limits');
    Native.log('STORY UI METRICS ' + JSON.stringify(metrics));
    Native.log('PASS NATIVE STORY UI PRESENTATION ' + conversations + ' citizen conversations and ' + captures + ' story-ui-prefixed captures');
  } finally { Math.random = previousRandom; Native.snapshot = previousSnapshot; pause = previousPause; }
}
