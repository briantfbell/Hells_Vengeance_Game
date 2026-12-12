/* Native presentation of the desktop QuestGuide; no progression or save writes. */
window.NativeQuestMarker = (() => {
  // Original chapter-engine.js marker speaker associations.
  const speakers = {
    smearReport: 'ingoe', visitAccuser: 'accuser', heistWarning: 'gerya',
    missingRemains: 'loyal_deputy', allamarFight: 'allamar',
    assassinBoon: 'mantis_master', churchConfront: 'allamar',
    cimriAccount: 'cimri', executionOrders: 'fex', arrestBo: 'bo_gramel',
    doctorTalk: 'gerya', ingoeTalk: 'ingoe', sermon: 'allamar',
    razelago: 'razelago', fexAudience: 'fex', jailDecree: 'rhona',
    owner: 'owner', cimri: 'cimri', guard: 'guard', barkeep: 'cultist',
    altar: 'viggo',
  };

  // These routes are installed in Ash House long before they become usable.
  // Desktop storyPoints excludes them from its fallback; only the owning
  // chapter's gated points() handler can expose them.
  function available(point) {
    if (!point) return false;
    const owner = point.id === 'debtsRoad' ? window.DebtsRumors
      : ['movementRoad', 'feyReport', 'churchStandRoad', 'watchRoad'].includes(point.id)
        ? window.PoliticalMovement : null;
    return !owner || !!owner.points()?.some(p => p?.id === point.id);
  }

  function current() {
    const guide = QuestGuide.current();
    if (quest.guapoBanquetComplete) return { ...guide, targets: [] };
    const visible = new Set(visiblePoints().filter(Boolean).map(p => p.id));
    const targets = guide.targets ?? (guide.target ? [guide.target] : []);
    return {
      ...guide,
      targets: targets.filter(p => p && visible.has(p.id) && available(p) &&
        Number.isFinite(p.x) && Number.isFinite(p.y)),
    };
  }

  function actors() {
    if (quest.chapter2) return [...(campaignNPCs() || []), ...townsfolk()];
    if (scene === 'street') return [{ id: 'guard', x: 472, y: 184 }];
    if (scene === 'tavern') return [{ id: 'cultist', x: 264, y: 120 }];
    return scene === 'temple' ? [{ id: 'viggo', x: 312, y: 136 }] : [];
  }

  function draw(g, t = clock) {
    const targets = current().targets;
    if (!targets.length) return 0;
    const npcs = actors();
    for (const rawTarget of targets) {
      const speaker = rawTarget.speaker || speakers[rawTarget.id];
      const actor = npcs.find(n => n.id === speaker);
      const target = rawTarget.marker || (actor
        ? { x: actor.x, y: actor.y - (actor.height || (speaker === 'fex' ? 62 : 55)) + 41 - 53 }
        : { x: rawTarget.x, y: rawTarget.y - 53 });
      const lift = reduce.matches ? 0 : Math.round(Math.sin(t * 2.5) * 2);
      const y = Math.max(12, Math.min(387, target.y + lift - (rawTarget.id === 'churchWatch' ? 32 : 0)));
      g.save();
      g.globalAlpha = .8;
      g.fillStyle = '#f2cf7e';
      g.strokeStyle = '#31202a';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(target.x, y - 9);
      g.lineTo(target.x + 9, y);
      g.lineTo(target.x, y + 10);
      g.lineTo(target.x - 9, y);
      g.closePath();
      g.fill();
      g.stroke();
      g.globalAlpha = 1;
      g.fillStyle = '#492a2a';
      g.beginPath();
      g.moveTo(target.x, y - 5);
      g.lineTo(target.x + 4, y);
      g.lineTo(target.x, y + 5);
      g.lineTo(target.x - 4, y);
      g.closePath();
      g.fill();
      g.restore();
    }
    return targets.length;
  }

  return Object.freeze({ current, draw, available });
})();
