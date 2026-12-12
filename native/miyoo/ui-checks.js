/* Targeted Node/ARM presentation audit. No campaign fixture or completion flags. */
async function runNativeUIPresentationChecks() {
  check(TEXT_PAGE_LINES === 3 && UI.panelH === 116, 'UI audit uses the fixed three-line116px panel');
  check(typeof nativeDialoguePortrait === 'function', 'UI audit has the original-art portrait resolver');
  const savedRandom = Math.random;
  let seed = 48271, rngCalls = 0, captures = 0, pagesChecked = 0;
  let ordinaryJourneys = 0, illustratedJourneys = 0;
  Math.random = () => { rngCalls++; seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; };

  function renderPage(name, rows = null) {
    const previousText = text, previousPanel = panel, previousBox = box, previousBackground = Native.background, previousBlit = Native.blit;
    const calls = [], panels = [], boxes = [], backgrounds = [], blits = [];
    text = (...args) => { calls.push(args); return previousText(...args); };
    panel = (...args) => { panels.push({args, textStart:calls.length}); return previousPanel(...args); };
    box = (...args) => { boxes.push(args); return previousBox(...args); };
    Native.background = (...args) => { backgrounds.push(args); return previousBackground(...args); };
    Native.blit = (...args) => { blits.push(args); return previousBlit(...args); };
    try {
      Port.render();
      if (rows) {
        check(rows.length <= 3, 'UI page contains at most three body lines');
        const fixed = panels.filter(({args:p}) => p[0] === UI.panelX && p[1] === UI.panelY && p[2] === UI.panelW && p[3] === UI.panelH).at(-1);
        check(!!fixed, 'UI dialogue journey and choice share the same fixed panel bounds');
        const visible = calls.slice(fixed.textStart);
        for (const row of rows.filter(Boolean)) {
          const match = visible.find(c => c[1] >= UI.panelY && c[1] + 20 <= UI.panelY + UI.panelH && (c[2] === row || String(c[2]).endsWith(row)));
          check(!!match, 'UI body line is rendered without dropping text: ' + row);
          check(match[0] >= UI.panelX && match[0] + ascii(match[2]).length * 11 <= UI.panelX + UI.panelW, 'UI body line fits within panel width');
        }
        for (const call of visible.filter(c => c[1] >= UI.panelY && c[1] < UI.panelY + UI.panelH))
          check(call[0] >= 0 && call[0] + ascii(call[2]).length * 11 <= 640 && call[1] + 20 <= 480, 'UI panel text remains on the640x480 display: ' + JSON.stringify(call));
        pagesChecked++;
      }
      if (name) { Native.snapshot(String(name).toLowerCase().replace(/[^a-z0-9-]/g, '-')); captures++; }
      return {calls, panels, boxes, backgrounds, blits};
    } finally { text = previousText; panel = previousPanel; box = previousBox; Native.background = previousBackground; Native.blit = previousBlit; }
  }

  function mapHeader(frame, title = scenes[scene].name) {
    check(frame.backgrounds.some(args => args[0] === nativeWorldImage() && args[1] === 40), 'UI ordinary world background stays below the40px header');
    check(frame.boxes.some(args => args[0] === 0 && args[1] === 0 && args[2] === 640 && args[3] === 40 && args[4] === UI.surface), 'UI map header has its own opaque40px surface');
    const label = frame.calls.find(args => args[0] === 14 && args[1] === 9 && args[2] === uiTitle(title, 55));
    check(!!label && label[3] === UI.label && label[0] + ascii(label[2]).length * 11 <= 640, 'UI current map or journey title stays gold and readable in the top header');
  }

  function activeSilver() {
    check(NativeQuestMarker.current().targets.map(p => p.id).join(',') === 'silver', 'UI current quest diamond stays on the Silver Star before the shop');
  }

  function openingDepth(id) {
    const actors = openingWorldActors(), npc = actors.find(a => !a.party && a.id === id), index = actors.indexOf(npc);
    check(!!npc && actors.every((a, i) => !i || actors[i - 1].y <= a.y), 'UI opening actors are drawn in world-foot depth order');
    const foreground = actors.filter(a => a.party && a.y >= npc.y);
    check(foreground.length > 0 && foreground.every(a => actors.indexOf(a) > index), 'UI '+id+' is behind every lower or equal-foot party actor');
  }

  async function bodyPages(name, captureFirst = true, revisit = false) {
    const current = dialog, original = [...current.lines], seen = [];
    while (dialog === current && !current.choosing) {
      const page = current.page, rows = current.lines.slice(page * TEXT_PAGE_LINES, (page + 1) * TEXT_PAGE_LINES);
      renderPage(captureFirst || page > 0 ? name + '-page-' + (page + 1) : null, rows);
      if (revisit && page === 1) {
        await key(5); check(current.page === 0 && !current.choosing, 'UI B revisits the previous response body page');
        renderPage(name + '-previous-page', current.lines.slice(0, TEXT_PAGE_LINES));
        await key(4); check(current.page === 1, 'UI A returns to the same response body page');
      }
      seen.push(...rows);
      await key(4);
    }
    check(JSON.stringify(seen) === JSON.stringify(original), 'UI controller visits every dialogue line in order');
  }

  async function choicePages(name, confirm = false) {
    const current = dialog, width = nativeDialoguePortrait(current.speakerId) ? 45 : 53;
    const original = wrap(current.choices[current.choice], width), seen = [];
    do {
      const page = current.choicePage, rows = original.slice(page * TEXT_PAGE_LINES, (page + 1) * TEXT_PAGE_LINES);
      renderPage(name + '-page-' + (page + 1), rows); seen.push(...rows);
      if ((page + 1) * TEXT_PAGE_LINES >= original.length) { if (confirm) await key(4); break; }
      await key(4);
    } while (dialog === current && current.choosing);
    check(JSON.stringify(seen) === JSON.stringify(original), 'UI controller visits every selected option line in order');
  }

  async function journeyPages(name) {
    const current = journey, original = [...current.lines], seen = [];
    if (current.illustration) illustratedJourneys++; else ordinaryJourneys++;
    while (journey === current) {
      const page = current.page, rows = current.lines.slice(page * TEXT_PAGE_LINES, (page + 1) * TEXT_PAGE_LINES);
      const frame = renderPage(name + '-page-' + (page + 1), rows);
      if (current.illustration) {
        check(frame.backgrounds.some(args => args[0] === NATIVE_ART.journeyMaps[current.illustration] && args[1] === 0), 'UI original illustrated journey remains a full-screen offset0 image');
      } else {
        mapHeader(frame, current.title);
        check(!frame.calls.some(args => args[1] === UI.panelY + 6 && args[2] === uiTitle(current.title)), 'UI ordinary journey title is not duplicated in the bottom reading panel');
      }
      seen.push(...rows); await key(4);
    }
    check(JSON.stringify(seen) === JSON.stringify(original), 'UI controller visits every journey line in order');
  }

  async function drainSource(name) {
    let index = 0;
    for (let i = 0; i < 500; i++) {
      if (dialog) {
        if (dialog.choosing) { await choicePages(name + '-choice-' + (++index), true); }
        else await bodyPages(name + '-dialogue-' + (++index));
      } else if (journey) await journeyPages(name + '-journey-' + (++index));
      else if (!taskBusy) return;
      else await pause();
    }
    throw Error('UI source dialogue did not finish: ' + name);
  }

  async function untilChoices(name) {
    for (let i = 0; i < 100; i++) {
      if (dialog?.choices) return;
      if (dialog) await bodyPages(name + '-' + (i + 1));
      else if (!taskBusy) throw Error('UI source interaction ended before its choices: ' + name);
      else await pause();
    }
    throw Error('UI source choices timed out: ' + name);
  }

  try {
    // Boot is an independent launcher entry point; quitting it is covered separately.
    Port.startBoot();
    const boot = renderPage('ui-boot-play-exit');
    check(boot.calls.some(c => c[2] === "A: Play Hell's Vengeance") && boot.calls.some(c => c[2] === 'B: Exit to Root Menu'), 'UI boot shows Play and Exit without inventing a checkpoint');
    check(!readSave(), 'UI boot probe begins without a saved campaign');
    await key(4);check(mode === 'selection', 'UI boot A opens actual new-game lead selection');
    renderPage('ui-boot-play-lead-selection');
    await key(5);check(mode === 'boot', 'UI lead-selection B returns to the real boot launcher');
    renderPage('ui-boot-selection-back');

    // Reset only the title component, then use spatial controller navigation.
    TitleScreen.show();await key(4);
    check(mode === 'menu' && selection === 0, 'UI title A opens the native main menu');
    const menu = renderPage('ui-main-menu-two-columns');
    const positions = [['Continue Checkpoint',36,375],['New Game',36,414],['Controls',342,375],['Exit to Root Menu',342,414]];
    for (const [label,x,y] of positions) check(menu.calls.some(c => c[0] === x && c[1] === y && c[2] === label), 'UI two-column menu keeps '+label+' at its spatial controller position');
    check(menu.panels.some(p => p.args[0] === 14 && p.args[1] === 326 && p.args[2] === 612 && p.args[3] === 138), 'UI main menu uses a short wide panel');
    check(menu.calls.every(c => c[0] >= 0 && c[0] + ascii(c[2]).length * 11 <= 640), 'UI all four main-menu labels fit within640px');
    await key(3);check(selection === 2, 'UI Right moves horizontally from Continue to Controls');renderPage('ui-main-menu-controls');
    await key(4);check(overlay?.kind === 'details', 'UI A opens actual Controls');
    const controls = renderPage('ui-main-menu-controls-open');
    check(['D-pad', 'Move or choose a command', 'A', 'Talk, read the next page or confirm', 'SELECT', 'Open the area map or inspect a battle'].every(label => controls.calls.some(c => c[2] === label)), 'UI Controls displays the actual movement and confirmation bindings');
    await key(5);check(!overlay && mode === 'menu' && selection === 2, 'UI B closes Controls at the same menu cell');
    await key(2);check(selection === 0, 'UI Left returns from Controls to Continue');
    await key(1);check(selection === 1, 'UI Down moves vertically from Continue to New Game');renderPage('ui-main-menu-new-game');
    await key(4);
    check(mode === 'selection', 'UI audit opens actual lead selection');
    while (selection !== 0) await key(0);
    await key(4);
    await until(() => !!dialog, 'UI opening briefing');
    let openingIndex = 0, corrineSeen = false, openingJourney = false;
    for (let i = 0; i < 250 && (taskBusy || dialog || journey); i++) {
      if (dialog) {
        const speaker = dialog.speakerId;
        if (speaker === 'corrine') { check(!!nativeDialoguePortrait(speaker), 'original Corrine dialogue resolves a portrait'); corrineSeen = true; }
        await bodyPages('ui-opening-' + (speaker || 'narrator') + '-' + (++openingIndex));
      } else if (journey) { openingJourney = true; await journeyPages('ui-opening-journey'); }
      else await pause();
    }
    check(quest.briefed && scene === 'street' && corrineSeen && openingJourney, 'UI audit completed the real Corrine briefing and journey');

    const beforePause = JSON.stringify(capture()), savedBeforePause = Native.readSave(0);
    await key(8);check(overlay?.kind === 'pause', 'UI START pauses the actual opening street');
    check(musicPercent === 50 && Native.audioStatus().musicPercent === 50, 'UI music begins at50percent in both controller and backend');
    const pauseFrame = renderPage('ui-pause-battery'), battery = Native.batteryStatus();
    check(pauseFrame.calls.some(c => c[2] === 'Potions') &&
      units.every(({id}) => pauseFrame.calls.some(c => c[2] === NAMES[id]) &&
        pauseFrame.calls.some(c => c[2] === hp[id] + '/' + STATS[id].hp)),
      'UI pause shows the active party and shared potions');
    const batteryAvailable = battery.available && Number.isFinite(battery.percent), batteryLabel = batteryAvailable ? clamp(Math.round(battery.percent),0,100)+'%' : '--';
    check(pauseFrame.calls.some(c => c[0] === 448 && c[2] === 'BAT') && pauseFrame.calls.some(c => c[0] === 527 && c[2] === batteryLabel && c[3] === (batteryAvailable ? UI.value : UI.muted)), 'UI pause displays the actual battery percentage or explicitly unknown--');
    check(pauseFrame.calls.some(c => c[0] === 585 && c[2] === '+') === (battery.charging === true), 'UI pause charging indicator follows the actual battery backend');
    check(pauseFrame.panels.some(p => p.args[0] === 10 && p.args[1] === 48), 'UI pause leaves the street map header visible');
    for (let i = 0; i < 3; i++) await key(1);
    check(overlay.index === 3, 'UI D-pad selects the actual Music row');
    renderPage('ui-pause-music-default-50');
    for (const percent of [75,100,0,25,50]) {
      await key(4);
      const status = Native.audioStatus(), label = percent === 0 ? 'Off' : percent+'%';
      check(musicPercent === percent && status.musicPercent === percent && status.musicMuted === (percent === 0), 'UI A cycles Music to '+label+' in the real backend');
      const frame = renderPage('ui-pause-music-'+(percent || 'off'));
      check(frame.calls.some(c => c[2] === label && c[3] === UI.value), 'UI selected Music value '+label+' remains separately readable');
      if (percent === 0) {
        const effectsBefore = Native.audioStatus().effectPlays;
        await key(6);
        check(Native.audioStatus().ready && Native.audioStatus().effectPlays > effectsBefore && Native.audioStatus().musicPercent === 0, 'UI X plays a real sound effect while Music remains Off');
        renderPage('ui-pause-music-off-sfx');
        await delay(5100,true); // Let the real test-chime notice expire before the next setting capture.
      }
    }
    await key(2);check(musicPercent === 25 && Native.audioStatus().musicPercent === 25 && overlay.index === 3, 'UI Left reduces volume without moving the selected row');
    await key(3);check(musicPercent === 50 && Native.audioStatus().musicPercent === 50 && overlay.index === 3, 'UI Right restores50percent without moving the selected row');
    await key(9);
    const help = renderPage('ui-pause-controls');
    check(overlay?.kind === 'controls' && help.calls.some(c => c[2] === 'CONTROLS') &&
      help.calls.some(c => c[2] === 'B or SELECT: Back'), 'UI SELECT brings up Controls from Pause');
    await key(5);
    check(overlay?.kind === 'pause' && overlay.index === 3, 'UI B restores the selected Music row from Controls');
    await key(5);check(!overlay && mode === 'game', 'UI B returns from pause to the original street');
    check(JSON.stringify(capture()) === beforePause && Native.readSave(0) === savedBeforePause, 'UI battery and audio controls preserve all campaign and checkpoint fields');

    // Real walking may change only the party position, never which objective is active.
    check(typeof NativeQuestMarker === 'object', 'UI audit loads the original quest diamond presenter');
    activeSilver();mapHeader(renderPage('ui-opening-street-marker'));
    await key(9);
    const mapPage = renderPage('ui-street-guide');
    check(overlay?.kind === 'details' && mapPage.calls.some(row => row[2] === 'Find the Silver Star.') &&
      !mapPage.calls.some(row => row[2] === 'Map unavailable'), 'UI SELECT shows the street map and current objective');
    await key(9);
    check(!overlay && JSON.stringify(capture()) === beforePause && Native.readSave(0) === savedBeforePause,
      'UI closing the guide preserves progress and field position');
    const withoutPosition = () => { const {position, ...rest} = capture(); return JSON.stringify(rest); };
    const beforeWalk = withoutPosition(), checkpointBeforeWalk = Native.readSave(0);
    await walkNear('ship');
    check(nearPoint()?.id === 'ship', 'UI actual controller can approach the docks while its operation remains locked');
    activeSilver();mapHeader(renderPage('ui-docks-active-silver'));
    await walkNear('guard');
    check(nearPoint()?.id === 'guard', 'UI actual controller reaches the Dottari without changing the quest');
    activeSilver();openingDepth('guard');mapHeader(renderPage('ui-dottari-depth-marker'));
    const beforeInventory = JSON.stringify(capture());
    await key(6);check(overlay?.kind === 'inventory', 'UI X opens the real inventory over the map');
    const inventoryFrame = renderPage('ui-inventory-header');mapHeader(inventoryFrame);
    check(inventoryFrame.panels.some(p => p.args[0] === 10 && p.args[1] === 48) && inventoryFrame.panels.every(p => p.args[1] >= 40), 'UI inventory starts at48px and leaves the map header visible');
    await key(5);check(!overlay, 'UI B closes inventory and returns to the same map');mapHeader(renderPage('ui-inventory-closed-header'));
    check(JSON.stringify(capture()) === beforeInventory, 'UI inventory header probes preserve the actual checkpoint fields');
    check(withoutPosition() === beforeWalk && Native.readSave(0) === checkpointBeforeWalk, 'UI marker and depth probes change only real movement and never saved story state');

    // QA copy exercises pagination without creating or completing any story state.
    const beforeQA = JSON.stringify(capture());
    const question = 'UI QA question. The company asks which route keeps every companion together, which landmark identifies the correct crossing, and which local witness can explain the signal at the gate. This deliberately long question must retain every word across several fixed pages. The final sentence confirms that a short panel never removes the end of a question.';
    const options = ['UI QA: Take the near-bank path.', 'UI QA: Ask the witness to describe the crossing, identify the guard at the gate, explain the safest place to wait, and repeat every detail before the company moves. Keep this entire longer answer visible across as many three-line pages as it needs. The last words of this option must remain readable.', 'UI QA: Remain together and inspect the road before choosing a route.'];
    const answer = say('jamal', question, options);
    check(!!nativeDialoguePortrait('jamal'), 'current JMal resolves an original-art dialogue portrait');
    await bodyPages('ui-long-question-jamal');
    check(dialog?.choosing && dialog.choice === 0, 'UI question completes before the separate choice phase');
    for (let i = 0; i < options.length; i++) { check(dialog.choice === i, 'UI D-pad selects the expected option'); await choicePages('ui-choice-' + (i + 1)); if (i < options.length - 1) await key(1); }
    await key(0); check(dialog.choice === 1 && dialog.choicePage === 0, 'UI changing options resets its page');
    await key(4); check(dialog.choicePage === 1, 'UI long option advances with A');
    await key(5); check(dialog.choosing && dialog.choicePage === 0, 'UI B returns to the previous option page');
    await choicePages('ui-choice-confirm-long', true);
    check(await answer === 1, 'UI A confirms the displayed long option exactly once');
    const response = say('corrine', 'UI QA response. The witness identifies the bridge, the gate, the waiting place and the next landmark. Every detail of this longer response remains available through A, while B revisits the previous page. The company has received an explanation rather than a new quest or an invented outcome. This final sentence is a visible check that the end of a long answer was retained.');
    await bodyPages('ui-long-response-corrine', true, true); await response;
    for (const id of ['freya', 'jamal', 'corrine', 'south_road_knight', 'skadi', 'violetta', 'ilnius_sylvestra']) {
      const portrait = nativeDialoguePortrait(id); check(!!portrait && portrait.cell === 80, 'UI original-art80px portrait exists for ' + id);
      const spoken = say(id, 'UI QA portrait reference. This line changes no campaign state.');
      await bodyPages('ui-portrait-' + id); await spoken;
    }
    const roleHeads = new Set();
    for (const id of ['Instrument Buyer','Blacksmith','Lookout','Townsfolk','Tavern patron']) {
      const portrait = nativeDialoguePortrait(id);
      check(!!portrait && portrait.cell === 80 && (portrait.genericRole || id === 'Townsfolk'), 'UI generic role '+id+' resolves an existing citizen head');
      roleHeads.add(portrait.atlas+':'+portrait.x+':'+portrait.y);
      const spoken = say(id, 'UI QA role portrait reference. This existing head changes no campaign state.');
      const frame = renderPage('ui-portrait-role-'+id.toLowerCase().replace(/[^a-z0-9]+/g,'-'), dialog.lines.slice(0,TEXT_PAGE_LINES));
      check(frame.blits.some(a => a[0] === portrait.atlas && a[1] === 20 && a[2] === 382 && a[3] === portrait.x && a[4] === portrait.y && a[5] === 80 && a[6] === 80), 'UI actual dialogue renderer blits the resolved role head for '+id);
      await bodyPages('ui-portrait-role-close',false);await spoken;
    }
    check(roleHeads.size === 5, 'UI five generic roles show five distinct existing citizen heads');
    check(!nativeDialoguePortrait(null) && !nativeDialoguePortrait('Intimidation'), 'UI narrator and roll labels do not invent character faces');
    const narrator = say(null, 'UI QA narrator reference. This panel intentionally has no character portrait.'); await bodyPages('ui-narrator'); await narrator;
    const illustration = JOURNEY_ART.western_star;
    check(!!NATIVE_ART.journeyMaps[illustration], 'UI illustrated component probe uses an existing original journey image');
    const illustrated = journeyCard('UI QA illustrated interlude', 'UI QA reference image. This presentation check changes no campaign outcome.', undefined, illustration);
    await journeyPages('ui-illustrated-interlude');await illustrated;
    check(JSON.stringify(capture()) === beforeQA, 'UI component probes preserve every campaign checkpoint field');

    // Reach Viggo through original interactions, never by injecting quest flags or a battle.
    await walkNear('silver'); await key(4); await drainSource('ui-enter-silver');
    await walkNear('barkeep'); await key(4);
    await until(() => !!dialog, 'UI shopkeeper dialogue');
    await untilChoices('ui-shopkeeper');
    await bodyPages('ui-shopkeeper-question');
    await key(1); check(dialog.choosing && dialog.choice === 1, 'UI actual cellar option selected with D-pad'); await choicePages('ui-cellar-choice', true); await drainSource('ui-cellar-response');
    check(quest.stairsKnown, 'UI original cellar conversation unlocks the stairs');
    await walkNear('rope'); await key(4); await drainSource('ui-rope');
    check(quest.ropeCut && !quest.bell, 'UI original rope choice leaves the alarm silent');
    await walkNear('stairs'); await key(4); await drainSource('ui-stairs');
    check(scene === 'temple' && units[0].x === 312 && units[0].y === 312, 'UI actual stairs arrive at the original temple spawn');
    for (let i = 0; i < 7; i++) await key(0);
    check(units[0].y === 200 && nearPoint()?.id !== 'altar', 'UI Viggo does not activate64px away'); renderPage('ui-viggo-outside-range');
    await key(0);
    check(units[0].x === 312 && units[0].y === 184 && nearPoint()?.id === 'altar', 'UI altar activates48px from Viggo without walking into him');
    check(NativeQuestMarker.current().targets.map(p => p.id).join(',') === 'altar', 'UI temple diamond marks the actual Viggo objective rather than the exit');
    openingDepth('viggo');mapHeader(renderPage('ui-viggo-approach'));
    await key(4); await until(() => !!dialog, 'UI actual Viggo encounter');
    await untilChoices('ui-viggo-introduction');
    await bodyPages('ui-viggo-question'); await key(1); check(dialog.choice === 1, 'UI actual intimidation option selected with D-pad');
    const beforeRollCalls = rngCalls;
    await choicePages('ui-viggo-intimidation-choice', true);
    await until(() => !!currentRoll(), 'UI actual intimidation die');
    const originalRoll = JSON.stringify(rollFx.values), originalTotal = rollFx.total;
    check(rngCalls - beforeRollCalls === 1, 'UI real one-die intimidation consumes gameplay RNG exactly once');
    const renderCalls = rngCalls; renderPage('ui-dice-rolling', []); check(rngCalls === renderCalls, 'UI rolling artwork consumes no randomness');
    await until(() => currentRoll() && clock - rollFx.start >= rollFx.rollingFor + .23, 'UI settled actual die');
    renderPage('ui-dice-result', []); check(JSON.stringify(rollFx.values) === originalRoll && rollFx.total === originalTotal, 'UI outlined die settles on the original stored result');
    await drainSource('ui-viggo-result');
    await until(() => !!battle?.reveal, 'UI real initiative reveal'); renderPage('ui-initiative-rolling');
    await delay(1700, true); renderPage('ui-initiative-settled');
    check(quest.templeWound && hp.jamal === 0 && battle.enemies.length === 2, 'UI original temple injury and quiet-entry encounter are preserved');
    await key(4); await until(() => battle && !battle.busy && !taskBusy && activeUnit(), 'UI first real command'); renderPage('ui-combat-command', []);
    const attackIndex = commands().findIndex(r => r[0] === 'attack');
    await selectCombatCommand(attackIndex);
    await key(4); check(battle.control.mode === 'enemy', 'UI attack command opens real enemy selection'); renderPage('ui-combat-target', []);
    await key(5); check(battle.control.mode === 'commands', 'UI B returns from enemy selection without spending an action');
    check(!quest.victory && !quest.done && !quest.guapoBanquetComplete, 'UI audit leaves the original campaign battle unfinished');
    check(ordinaryJourneys > 0 && illustratedJourneys > 0, 'UI audit covers both ordinary map headers and original full-screen illustrations');
    // Render original water assets directly; these probes do not alter story state.
    const beforeWater=JSON.stringify(capture()),savedReduced=reduce.matches;
    try{
      for(const [kind,catalogue]of [['water',NATIVE_ART.waterScenes],['current',NATIVE_ART.waterChannels]]){
        for(const id of Object.keys(catalogue)){
          for(const [label,time,reduced]of [['phase-0',0,false],['phase-3',3,false],['reduced-3',3,true]]){
            reduce.matches=reduced;Native.scope('world',null);Native.box(0,0,640,480,'#0b1018');Native.background(id,40);
            if(kind==='water'){
              check(nativeWaterBeforeActors(id,time,40),'UI original ocean scene renders '+id);
              if(!reduced&&time===3){const allocation=Native.metrics();check(allocation.waterBytes===undefined||allocation.waterBytes===518144,'UI active native ocean cache stays within518144 bytes');}
            }
            else check(nativeWaterChannelsBeforeActors(id,time,40),'UI original channel current renders '+id);
            drawMapHeader(scenes[id]?.name||id);
            Native.snapshot(('ui-'+kind+'-'+id+'-'+label).replace(/[^a-z0-9-]/g,'-'));captures++;
            await delay(1,true);
          }
        }
      }
      reduce.matches=false;Native.scope('world',null);Native.box(0,0,640,480,'#0b1018');Native.background('western_star',40);
      nativeWaterBeforeActors('western_star',3,40);Native.blit('chapter-2-scene',358,43,624,320,208,160,255,true);
      drawMapHeader(scenes.western_star.name);Native.snapshot('ui-pursuit-underlay');captures++;await delay(1,true);
      for(const id of ['street','temple','western_star']){
        if(!NATIVE_ART.mapLamps[id])continue;
        for(const [label,time,reduced]of [['phase-0',0,false],['phase-3',3,false],['reduced-3',3,true]]){
          reduce.matches=reduced;Native.scope('world',null);Native.box(0,0,640,480,'#0b1018');Native.background(id,40);
          check(nativeMapLightsBeforeActors(id,time,40),'UI original sampled lamp flicker renders '+id);drawMapHeader(scenes[id]?.name||id);
          Native.snapshot(('ui-lamps-'+id+'-'+label).replace(/[^a-z0-9-]/g,'-'));captures++;await delay(1,true);
        }
      }
    }finally{reduce.matches=savedReduced;}
    check(JSON.stringify(capture())===beforeWater,'UI water animation probes preserve every campaign checkpoint field');
    check(NATIVE_ART.waterInfo.cacheBytes===518144,'UI ocean cache has the bounded original-map and tile allocation');
    check(errors.length === 0, 'UI audit reports no runtime errors');
    const metrics = Native.metrics();
    check(metrics.jsBytes < 16 * 1024 * 1024 && metrics.assetBytes + metrics.frameBytes < 16 * 1024 * 1024, 'UI audit stays within native memory limits');
    Native.log('UI PRESENTATION METRICS ' + JSON.stringify(metrics));
    Native.log('PASS NATIVE UI PRESENTATION ' + pagesChecked + ' pages and ' + captures + ' ui-prefixed captures');
  } finally { Math.random = savedRandom; }
}
