/* 640 x 480 presentation. Final panel rotation stays in the SDL host. */
const originalStats = structuredClone(STATS), originalSpecial=structuredClone(SPECIAL);
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const UI={panelX:8,panelY:356,panelW:624,panelH:116,label:'#f2dba9',text:'#f1ede7',value:'#8fd8e3',muted:'#a79eac',border:'#9f7742',surface:'#17131e',selected:'#352637'};
function dialoguePortrait(speaker){return typeof nativeDialoguePortrait==='function'?nativeDialoguePortrait(speaker):null;}
function uiTitle(value,width=53){const s=ascii(value);return s.length>width?s.slice(0,width-3)+'...':s;}
function box(x, y, w, h, color = "#18151f") {
  Native.box(Math.round(x), Math.round(y), Math.round(w), Math.round(h), color);
}
function text(x, y, s, color=UI.label, outline=null,scale=1,strokeWidth=1) {
  Native.text(Math.round(x), Math.round(y), ascii(s),color,outline,scale,strokeWidth);
}
function line(x, y, tx, ty, color = "#efdeb5", width = 2) {
  Native.line(
    Math.round(x),
    Math.round(y),
    Math.round(tx),
    Math.round(ty),
    color,
    width,
  );
}
function linesAt(x, y, rows, spacing = 20, color=UI.text) {
  rows.forEach((s, i) => text(x, y + i * spacing, s,color));
}
function panel(x, y, w, h) {
  box(x - 2, y - 2, w + 4, h + 4, UI.border);
  box(x, y, w, h, UI.surface);
  if (w<80 || h<34) return;
  // A recessed inner keyline and brass corner caps use the existing safe inset.
  box(x,y,w,1,'#4b3741');
  box(x,y+h-1,w,1,'#0c0912');
  for (const sx of [-1,1]) for (const sy of [-1,1]) {
    const cx=sx===1 ? x : x+w-1, cy=sy===1 ? y : y+h-1;
    box(cx-(sx===1?2:4),cy-(sy===1?2:4),7,7,'#6c452d');
    box(cx-1,cy-1,3,3,'#f1cc87');
    box(cx,cy,1,1,'#fff2ba');
    box(cx+(sx===1?5:-17),cy-sy,13,1,'#d4a55c');
    box(cx-sx,cy+(sy===1?5:-11),1,7,'#d4a55c');
  }
}
function list(rows, index, x, y, width = 560, height = 34) {
  rows.forEach((row, i) => {
    if(i===index){box(x,y+i*height,width,height-3,UI.selected);box(x,y+i*height,3,height-3,UI.border);}
    const pair=row.match(/^(Music:)\s*(.*)$/),label=(i===index?'> ':'  ')+(pair?pair[1]+' ':row);
    text(x+12,y+i*height+5,label,UI.label);if(pair)text(x+12+label.length*11,y+i*height+5,pair[2],UI.value);
  });
}
function sprite(id,x,y,dir='down',anim=null,clip=null,opacity=1){
 if(!clip){const g=nativeCanvas(0);g.globalAlpha=opacity;if(nativeStoryDrawActor(g,{id,x,y,dir,step:anim===null?null:true,anim:anim||0},55))return;}
 const variant=id==='freya'?window.EgorianTrial?.movement():id==='draymus'?window.EgorianMort?.movement():null,custom=variant?.image?.nativeWalkingAtlas,row=custom?0:NATIVE_ART.partyRows[id]??-1;if(row<0)return;const cell=custom?(variant.image.nativeWalkingCell||64):64,facing=Math.max(0,['up','down','left','right'].indexOf(dir)),cycle=custom?variant.meta.walkCycle:NATIVE_ART.walkCycles[id],frame=anim===null?0:cycle[Math.floor(anim*10)%4],atlas=custom||'walking';if(clip){const dx=Math.round(x-cell/2),dy=Math.round(y-cell),left=Math.max(dx,clip.x),top=Math.max(dy,clip.y),right=Math.min(dx+cell,clip.x+clip.w),bottom=Math.min(dy+cell,clip.y+clip.h);if(right>left&&bottom>top)Native.blit(atlas,left,top,(facing*4+frame)*cell+left-dx,row*cell+top-dy,right-left,bottom-top,Math.round(opacity*255));return;}Native.blit(atlas,Math.round(x-cell/2),Math.round(y-cell),(facing*4+frame)*cell,row*cell,cell,cell,Math.round(opacity*255));
}
function nativeEnemyModel(id){return NATIVE_ART.enemyKinds?.[battle?.kind]?.[id]||NATIVE_ART.enemies[id];}
function battlePosition(u) {
  if(battle?.kind.startsWith("church_")&&u.id==="cimri"){
    // Clear the second party slot in both five- and six-member formations.
    // The Kuribu pins Cimri below PARALYZED.
    return battle.animation?.target===u?{x:217,y:248,height:56}:{x:units.length===5?261:223,y:216,height:56};
  }
  if(u.id==="kuribu"&&!battle?.enemies.includes(u))return {x:490,y:90,height:60};
  const partyIndex = units.indexOf(u);
  if (partyIndex >= 0) return { x: (units.length===1?320:66+partyIndex*508/(units.length-1))+(u.id==="freya"&&NativeArtParity.enlarged(battle.kind)?20:0), y: 282, height: u.id==="freya"&&NativeArtParity.enlarged(battle.kind)?145:110 };
  const index = Math.max(0, battle?.enemies.indexOf(u) ?? 0),
    count = battle?.enemies.length || 1;
  return {
    // Three wide silhouettes need space for labels between them.
    x: count === 1 ? 320 : count === 3 ? (u.id==='whisper_unicorn'?75+index*245:82+index*238) : 100 + (index * 440) / (count - 1),
    y: 160,
    height: nativeEnemyModel(u.id)?.displayHeight||(u.id==='bellflower_boarder'?72:110),
  };
}
function actionPhase(a = battle?.animation) {
  return a ? clamp((performance.now() - a.start) / a.duration, 0, 1) : 0;
}
function combatPresentationPhase(a = battle?.animation) { return reduce.matches ? .55 : actionPhase(a); }
function drawTrim(u,phase,x,y,alpha,field=false){
  const family=NATIVE_ART.trims[field?scene:battle?.kind];
  if(family?.id!==u.id)return;
  const trim=family.slots[field?u.fallenSlot:battle.enemies.indexOf(u)]?.[phase];
  if(trim)Native.blit(family.atlas,Math.round(x)+trim.x,Math.round(y)+trim.y,trim.sx,family.sy,family.w,family.h,alpha);
}
function drawPaladin(u,v,m,frame){
 const pose=actionPose(u),layer=paladinLayer(frame),unit=v.height/110;
 const x=Math.round(v.x+pose.dx),y=Math.round(v.y+pose.dy)-1;
 const alpha=!reduce.matches&&u.flash>0&&Math.floor(clock*28)%2?145:255;
 let top=-127;
 for(const [left,right,bottom] of layer.cuts){
  const l=Math.round(left*unit),r=Math.round(right*unit),b=Math.round(bottom*unit);
  Native.blit(m.atlas,x+l,y+top,64+l,m.row*128+127+top,r-l,b-top,alpha);
  top=b;
 }
 Native.blit('reclamation-combat-poses',x+Math.round(layer.x*unit),y+Math.round(layer.y*unit),layer.sx,v.height===104?68:0,layer.w,68,alpha);
}
function drawPatrolGuard(u,v,m){
 const {frame,breath}=patrolPose(u,clock),pose=actionPose(u);
 const x=Math.round(v.x+pose.dx-64),y=Math.round(v.y+pose.dy-128);
 const alpha=!reduce.matches&&u.flash>0&&Math.floor(clock*28)%2?145:255;
 const sx=frame===3?0:frame*128,sy=m.row*128;
 const seam=127-Math.round(40*v.height/110);
 if(frame===3){
  // Open stance with only the original forearm and blade cropped away.
  Native.blit(m.atlas,x+42,y-breath,sx+42,sy,86,65,alpha);
  Native.blit(m.atlas,x+51,y+65-breath,sx+51,sy+65,77,19,alpha);
  Native.blit(m.atlas,x,y+84-breath,sx,sy+84,128,seam-84+breath,alpha);
  Native.blit('patrol-sleeve',x+12,y+64-breath,0,0,40,44,alpha);
 }else if(breath)Native.blit(m.atlas,x,y-1,sx,sy,128,seam+1,alpha);
 else return Native.blit(m.atlas,x,y,sx,sy,128,128,alpha);
 Native.blit(m.atlas,x,y+seam,sx,sy+seam,128,128-seam,alpha);
}
function drawCombatActor(u) {
  if(u.opacity===0)return;
  const pos = battlePosition(u),
    baseExtra = nativeEnemyModel(u.id),
    extra = battle?.scripted&&baseExtra?.scripted||baseExtra,
    row = CORE.includes(u.id)
      ? NATIVE_ART.partyCombat[u.id]
      : u.id === "viggo"
        ? 5
        : 6;
  const down = CORE.includes(u.id) ? hp[u.id] === 0 : u.hp === 0;
  const v = down ? fallenLanding(u,pos) : pos;
  if(down&&CORE.includes(u.id)){
    if(u.id==='jason'&&window.EgorianDischarge?.drawFallenJason(nativeCanvas(0),v.x,v.y,true))return;
    const plate=u.id==='freya'&&window.EgorianExecution?.freyaCombat()&&NATIVE_ART.plateCombat;
    const cell=plate?plate.cell:128;
    const col=plate||u.id==='reese'?0:row%3;
    const bank=plate?2:u.id==='reese'?10:7+Math.floor(row/3);
    Native.blit(plate?plate.atlas:'combatants',Math.round(v.x-cell/2),Math.round(v.y-cell),col*cell,bank*cell,cell,cell,242);
    return;
  }
  if(window.SouthRoad?.lance(u.id,battle.kind)){const m=NATIVE_ART.enemies.south_road_freya,a=battle.animation,charging=a?.actor===u&&['attack','special'].includes(a.type),f=charging?(reduce.matches?1:Math.min(2,Math.floor(actionPhase(a)*3))):reduce.matches?0:[0,2][Math.floor((clock+(u.idleOffset||0))/.72)%2],pose=actionPose(u),cell=m.cell;Native.blit(m.atlas,Math.round(v.x+pose.dx-cell/2),Math.round(v.y+pose.dy-cell),f*cell,m.row*cell,cell,cell,down?170:!reduce.matches&&u.flash>0?145:255,false,!!pose.mirror);return;}
  if(u.id==='freya'&&window.EgorianExecution?.freyaCombat()&&NATIVE_ART.plateCombat){const m=NATIVE_ART.plateCombat,a=battle.animation,acting=a?.actor===u&&['attack','special','mend'].includes(a.type),f=acting?(combatPresentationPhase(a)<.25?0:combatPresentationPhase(a)<.7?1:2):0,row=inventory.equipped.freya==='naginata'?1:0,pose=actionPose(u);Native.blit(m.atlas,Math.round(v.x+pose.dx-m.cell/2),Math.round(v.y+pose.dy-m.cell),f*m.cell,row*m.cell,m.cell,m.cell,!reduce.matches&&u.flash>0?145:255,false,!!pose.mirror);return;}
  if(down&&extra?.downIdleAlpha!==undefined){const cell=extra.cell;Native.blit(extra.atlas,Math.round(v.x-cell/2),Math.round(v.y-cell),0,extra.row*cell,cell,cell,extra.downIdleAlpha);return;}
  if(down&&extra?.proneRow!==undefined){
    const cell=extra.proneCell||extra.cell,scripted=u.id==='whisper_unicorn'&&battle.scripted;
    const col=scripted?(battle.gladeStage>=2?1:0):extra.proneCount?fallenCombatSlot(u,extra.proneCount):0;
    const alpha=extra.proneAlpha??(extra.proneCount&&!scripted&&!extra.proneLift?64:170);
    Native.blit(extra.proneAtlas||extra.atlas,Math.round(v.x-cell/2),Math.round(v.y-cell/2-(extra.proneLift||0)),
      (extra.proneCol??col)*cell,extra.proneRow*cell,cell,cell,alpha);
    drawTrim(u,3,v.x,v.y-(extra.proneLift?1:0),alpha);
    return;
  }
  if(NativeArtParity.fallen(u,extra,v))return;
  if (down) {
    box(v.x - 24, v.y - 6, 48, 4, "#71505a");
    return;
  }
  if(hp[u.id]>0&&CORE.includes(u.id)){const pose=actionPose(u);if(nativeStoryDrawActor(nativeCanvas(0),{...u,x:v.x+pose.dx,y:v.y+pose.dy,dir:"right"},v.height))return;}
  if(NativeArtParity.actor(u))return;
  if(u.id==='kantaria_guard'&&extra)return drawPatrolGuard(u,v,extra);
  if(u.id==='fastness_paladin'&&extra){
    const frame=paladinFrame(u);
    if(frame>=0)return drawPaladin(u,v,extra,frame);
  }
  const opening=window.IlniusFountain?.openingPose(u);if(opening){if(!extra||!Number.isInteger(opening.frame)||opening.frame<0||opening.frame>2||![opening.dx,opening.dy,opening.tilt].every(Number.isFinite)||opening.tilt!==0)throw Error('Unsupported native Ilnius opening pose');const cell=extra.cell;Native.blit(extra.atlas,Math.round(v.x+opening.dx-cell/2),Math.round(v.y+opening.dy-cell),opening.frame*cell,extra.row*cell,cell,cell,!reduce.matches&&u.flash>0?166:255);return;}
  const a = battle?.animation,
    pose = actionPose(u),
    storyCast = NativeArtParity.storyCast(u,a),
    acting = storyCast || a?.actor === u && (["attack", "special", "mend"].includes(a.type)||u.id==='parnoneryx'&&a.type==='parnoneryx_breath');
  let atlas = extra?.atlas||"combatants",
    f = reduce.matches?0:(NATIVE_ART.idleCycles[u.id] || [0, 1, 0, 2])[
      Math.floor((clock + (u.idleOffset ?? row * 0.17)) / 0.52) % (NATIVE_ART.idleCycles[u.id]?.length||4)
    ],
    r = extra?.row??row;
  if(extra?.attackFrames&&acting){const timing=extra.attackTiming||[.25,.72];f=reduce.matches?1:actionPhase(a)<timing[0]?0:actionPhase(a)<timing[1]?1:2;if(extra.attackRow!==undefined)r=extra.attackRow;}
  if (acting && CORE.includes(u.id)) {
    atlas = "actions";
    r = { freya: 0, jamal: 1, guapo: 2, jason: 3, draymus: 4, reese:8 }[u.id];
    if (u.id === "freya" && inventory.equipped.freya === "scimitar") r = 5;
    const casting = storyCast || a.type === "mend" || (a.type === "special" && ["jason", "draymus"].includes(u.id));
    if (casting) r = u.id === "jason" ? 6 : 7;
    f = NativeCombatUI.actorFrame(a);
    // Draymus keeps his dagger on the same side in the windup and recovery.
    const aim = casting && a.target && (f === 1 || u.id === "jason" && f === 0);
    if (aim && battlePosition(a.target).x < v.x) {
      atlas = u.id === "jason" ? "jason-combat-cast-left" : "draymus-combat-cast-left";
      if (u.id === "draymus") f = 0;
      r = 0;
    } else if(u.id==='reese'&&a.target&&reeseAim(v,battlePosition(a.target),true).left){
      atlas='reese-left-actions';
      r=0;
    }
  } else if (u.id === "freya" && inventory.equipped.freya === "scimitar") {
    atlas = "actions";
    r = 5;
    f = 2;
  }
  if(u.id==="freya"&&NativeArtParity.enlarged(battle.kind)){Native.blit("chapter-7-combat-giant",Math.round(v.x+pose.dx-96),Math.round(v.y+pose.dy-192),f*192,acting?192:0,192,192);return;}
  const alpha = u.ethereal?128:!reduce.matches&&u.flash > 0 && Math.floor(clock * 28) % 2 ? 145 : 255;
  const cell=extra?.cell||128;
  const shift=atlas==='actions'&&f===1&&NATIVE_ART.actionOffsets[r];
  const left=v.x+pose.dx-cell/2,mirror=!!pose.mirror;
  Native.blit(
    atlas,
    Math.round(shift?clamp(left+(mirror?-shift:shift),1,639-cell):left),
    Math.round(v.y + pose.dy - cell),
    f * cell,
    r * cell,
    cell,
    cell,
    alpha,
    false,
    mirror,
  );
  drawTrim(u,f,v.x+pose.dx,v.y+pose.dy-1,alpha);
}
function drawIlniusArrow(g,a,p,from,to){
 p=reduce.matches?.6:p;const x=to.x,y=to.y-to.height*.55,flight=clamp((p-.38)/.24,0,1),sx=from.x-22,sy=from.y-from.height*.6,ax=sx+(x-sx)*flight,ay=sy+((a.hit?y:y+24)-sy)*flight,angle=Math.atan2(y-sy,x-sx);if(p<=.38||p>=.72)return;g.save();g.translate(ax,ay);g.rotate(angle);g.globalAlpha=1;g.fillStyle='#dccba2';g.fillRect(-13,-1,20,2);g.fillStyle='#a5b4c0';g.fillRect(6,-2,4,4);g.fillStyle='#745949';g.fillRect(-14,-3,4,6);g.restore();
}
function drawAction(enemyLabels) {
  const a = battle?.animation;
  if (a) {
    const p = combatPresentationPhase(a),
      from = battlePosition(a.actor),
      to = battlePosition(a.target || a.actor),
      x = to.x,
      y = to.y - to.height * 0.55;
    const healing = ["potion", "mend"].includes(a.type),
      effectRow = healing
        ? 1
        : a.type === "special" && a.actor.id === "jason"
          ? 0
          : a.type === "special" && a.actor.id === "draymus"
            ? 2
            : -1;
    let handledSpell=false,handledArrow=false;
    const unarmed=a.type==='attack'&&!!unarmedWeapon(a.actor.id);
    if(handledSpell=drawSpellArt(nativeCanvas(0),a,p,281)){}
    else if(physicalAction(nativeCanvas(0),a,p,from,to,true)){}
    else if(handledArrow=NativeCombatUI.arrow(nativeCanvas(0),a,p,from,to)){}
    else if(a.type==='arcaneBolt'&&NATIVE_ART.arcaneBolt){const m=NATIVE_ART.arcaneBolt;if(a.hit&&p>=.28){const frame=reduce.matches?3:Math.min(7,Math.floor(((p-.28)/.72)*8)),pad=(m.cell-m.size)/2;Native.blit(m.atlas,Math.round(clamp(to.x-m.size/2,4,636-m.size)-pad),Math.round(to.y-to.height*.6-m.size/2-pad),frame*m.cell,0,m.cell,m.cell,reduce.matches?166:255);}}
    else if(nativeStoryCombatEffect(nativeCanvas(0),a)||FortArc.effect(nativeCanvas(0),a)||ArmoryArc.effect(nativeCanvas(0),a)||ChurchArc.effect(nativeCanvas(0),a)){}
    else if(handledSpell=NativeSpellEffects.action(nativeCanvas(0),a)){}
    else if (effectRow >= 0 && (a.hit || healing) && p >= 0.28) {
      const frame = reduce.matches ? 3 : Math.min(7, Math.floor(((p - 0.28) / 0.72) * 8));
      Native.blit(
        "effects",
        Math.round(clamp(x - 64, 0, 512)),
        Math.round(y - 64),
        frame * 128,
        effectRow * 128,
        128,
        128,
        reduce.matches ? 166 : a.type==="potion" ? 255 : Math.round(255*spellBloom(p)),
      );
    } else if (a.type === "guard") {
      const gx = from.x,
        gy = from.y - 45;
      const points = [
        [gx - 19, gy],
        [gx, gy - 8],
        [gx + 19, gy],
        [gx + 15, gy + 20],
        [gx, gy + 30],
        [gx - 15, gy + 20],
        [gx - 19, gy],
      ];
      for (let i = 1; i < points.length; i++)
        line(...points[i - 1], ...points[i], "#dcc486", 2);
    } else if (a.type === "smoke") {
      NativeSmokeEffect.draw(nativeCanvas(0),a,p,from,battle.enemies.map(battlePosition),reduce.matches);
    } else if(unarmed){if(a.hit&&p>=.48&&p<=.88){const g=nativeCanvas(0);g.save();g.globalAlpha=Math.sin(p*Math.PI)*.9;g.strokeStyle='#d4b981';g.lineWidth=3;for(let i=0;i<8;i++){const angle=i*Math.PI/4,r=12+p*16;g.beginPath();g.moveTo(x+Math.cos(angle)*r*.4,y+Math.sin(angle)*r*.4);g.lineTo(x+Math.cos(angle)*r,y+Math.sin(angle)*r);g.stroke();}g.restore();}}
    else if (effectRow < 0 && p >= 0.45 && p <= 0.9) {
      const progress = (p - 0.45) / 0.45,
        thrust = ["jamal", "guapo"].includes(a.actor.id);
      if (thrust)
        line(
          x - 30,
          y + 16,
          x + 20 * progress,
          y - 14 * progress,
          a.hit ? "#f0d5a0" : "#9e9aa7",
          3,
        );
      else {
        const angle = 0.8 * Math.PI + progress * Math.PI;
        line(
          x + Math.cos(angle - 0.5) * 25,
          y + Math.sin(angle - 0.5) * 25,
          x + Math.cos(angle) * 25,
          y + Math.sin(angle) * 25,
          a.hit ? "#f4deb1" : "#9e9aa7",
          3,
        );
      }
    }
    if (!healing && !handledSpell && !unarmed && !['guard','smoke','channel'].includes(a.type))
      impactPixels(a,p,from,to,nativeScenePixel);
  }
  for (const f of floatingTexts) {
    // Rise below the contact flash and face. Leave the ground clear for a
    // prone sprite, and give a quick follow-up its own line for its whole life.
    const v = battlePosition(f.target), label = ascii(f.value), w = label.length*11;
    const ally = units.includes(f.target);
    const prone = ally ? hp[f.target.id]===0 : f.target.hp===0 &&
      (f.target.id==='viggo'||nativeEnemyModel(f.target.id)?.proneRow!==undefined);
    const short = v.height<90 || f.target.id==='whisper_spider';
    const lift = reduce.matches ? 0 : Math.round((clock-f.start)*(short ? 12 : 22));
    const base = v.y - (prone ? 85 : ally ? 39 : short ? 31 : 37) + (f.second ? 19 : 0);
    // The 1.13x outlined glyphs sit two pixels left of their cells' midpoint.
    // Clear the full travel path against sparse side labels to avoid jitter.
    let x = v.x-w/2+2;
    if(!ally && enemyLabels)for(const r of enemyLabels){
      if(!r.side||r.y+r.h+3<base-22||r.y-3>base+14)continue;
      if(r.x>v.x)x=Math.min(x,r.x-w-8);
      else if(r.x+r.w<v.x)x=Math.max(x,r.x+r.w+9);
    }
    const color = /^\+/.test(label) ? '#a9ecb6' : label === 'MISS' ? '#c9d2ec' :
      ally && /^-/.test(label) ? '#ffab92' : '#ffe2a4';
    text(clamp(x,10,625-w),base-lift,label,color,'#100913',1.13,2);
  }
}
function nativeScenePixel(x,y,w,h,color,alpha) {
  Native.box(x,y,w,h,color,Math.round(alpha*255));
}
function objective() {
  if(quest.chapter2&&!battle){updateObjective();return $("objective").textContent;}
  return battle
    ? "Defeat Viggo and the zealots."
    : quest.done
      ? "A: Continue to Chapter Two"
      : scene === "street"
        ? "Find the Silver Star."
        : scene === "tavern" || quest.victory
          ? QuestGuide.opening().text
          : "Approach the altar.";
}
function drawBriefing() {
  Native.background("briefing", 0);
  drawNativeBriefingGlow(clock);
  box(0, 0, 640, 78, "#13121c");
  box(0, 76, 640, 2, UI.border);
  const title="KINTARGO - THE MISSION ORDERS",company="ASMODEAN CLERGY - CAPTAIN FREYA'S COMPANY";
  text(320-title.length*5.5, 15, title, "#ffda92");
  text(320-company.length*5.5, 43, company, UI.text);
  for (const [i, [id, x]] of [
    ["corrine", 174],
    ["freya", 382],
    ["jason", 478],
  ].entries()) {
    box(x-31,279,62,4,"#140b10");
    box(x-22,283,44,2,"#140b10");
    Native.blit("briefing-cast", x - 64, 102, i * 128, 0, 128, 180);
    const label = id === "corrine" ? "CORRINE" : id.toUpperCase(),
      lx = x - label.length * 5.5;
    const speaking=dialog?.speakerId===id;
    box(lx-6,294,label.length*11+12,29,speaking?"#edc77f":"#795639");
    box(lx-5,295,label.length*11+10,27,speaking?"#50212b":UI.surface);
    text(lx,300,label,speaking?"#ffe394":UI.text);
  }
}
function nativeWorldImage(){
 return nativeStoryValue("mapImage")?.nativeScene||(scene==="burning_jail"&&quest.cimriRecovered?"escape_jail":(scene==="church_ruins"&&quest.altarBroken)||(scene==="church_asmodeus"&&!quest.churchConverted)?"church-broken":scene);
}
function drawMapHeader(title=scenes[scene].name){
 box(0,0,640,40,UI.surface);
 text(14,9,uiTitle(title,55),UI.label);
 box(0,37,640,2,'#654836');
 box(0,37,640,1,'#b78a51');
 box(311,36,18,3,'#8f613c');
 box(317,35,6,5,'#e5ba79');
 box(319,36,2,3,'#6a2b3b');
}
function drawWorldBackdrop(){
 Native.background(nativeWorldImage(),40);
 nativeWaterBeforeActors(scene,clock,40);
 nativeWaterChannelsBeforeActors(scene,clock,40);
 nativeMapLightsBeforeActors(scene,clock,40);
 if(scene==='street')harborReflections(nativeScenePixel,clock,40);
 else if(scene==='remesiana'||scene==='remesiana_return')remesianaTide(nativeScenePixel,clock,40);
 else fieldHearth(nativeScenePixel,clock,40);
}
function sortWorldActors(actors){return actors.sort((a,b)=>a.y-b.y||Number(!!a.party)-Number(!!b.party));}
function openingWorldActors(){
 const actors=units.map(u=>({...listeningPose(u),party:true}));
 if(scene==='temple')actors.push(listeningPose({id:'viggo',x:312,y:136,frame:2,hp:quest.victory?0:undefined}));
 if(scene==='street')actors.push({id:'guard',x:472,y:184,frame:0},...townsfolk());
 if(scene==='tavern')actors.push({id:'barkeep',x:264,y:120,frame:1,shopCel:shopkeeperCel()});
 return sortWorldActors(actors);
}
function drawWorld() {
  if (briefingOpen) {
    drawBriefing();
    return;
  }
  // Only the perimeter and location name remain visible behind the guide.
  if (NativePlayerMenu.showingMap()) {
    Native.background(nativeWorldImage(), 40);
    drawMapHeader();
    return;
  }
  drawWorldBackdrop();
  winterField(nativeScenePixel,clock,40);
  if(scene==='senara_graveyard')SenaraGraveyard.wind(nativeScenePixel,40);
  drawNativeWorldAmbientBeforeActors(clock);
  if(quest.chapter2)drawChapterWorld();
  else for(const u of openingWorldActors()){
    if(u.shopCel!==undefined){
      Native.blit('silver-star-shopkeeper',u.x-12,u.y-16,u.shopCel*36,0,36,56);
    }else if(u.templeCel!==undefined){
      Native.blit('temple-reply',u.x-32,u.y+8,u.templeCel*64,0,64,32);
    }else if(u.party){
      walkingShadow(u,scenes[scene]?.lights,nativeScenePixel,40);
      sprite(u.id,u.x,u.y+40,u.dir,u.step?u.anim:null);
    }
    else if(u.id.startsWith('citizen-'))drawCitizen(u);
    else if(!NativeArtParity.world(u))Native.blit('walking',u.x-32,u.y+40-64,u.frame*64,320,64,64);
  }
  if(scenes[scene]?.foregroundY==null)drawFieldWalls();
  nativeDrawBellRope();
  if(scene==='church_watch'&&quest.watchStarted||scene==='execution_square')Native.box(0,40,640,400,'#121a3c',85);
  NativeQuestMarker.draw(nativeCanvas(),clock);
  drawNativeWorldAmbientAfterActors(clock);
  drawMapHeader();
  if(dialog||currentRoll()||journey||overlay)return;
  box(0, 440, 640, 40, "#17131e");
  if (quest.done && !quest.chapter2) {
    if (!taskBusy) text(56,453,"X Inventory   Y Party   SELECT Map   START Pause",UI.muted);
    return;
  }
  if (taskBusy) {
    // These two scenes use the objective line as a caption during the action.
    const stage = scene === 'hinji_tavern' ? HinjiTavern.nativeStage().escort
      : scene === 'nidal_giant_lair' ? TathlumHunt.nativeStage().baitRun : null;
    if (stage?.token === epoch) text(12,443,objective(),UI.text);
    return;
  }
  const p = nearPoint();
  if (units[0]?.step) units[0].step.promptShown = true;
  if (fieldAidVisible(!p && !noticeText())) {
    const aid = 'X: Potions in bag';
    text(626 - aid.length * 11, 9, aid, '#9de0ca');
  }
  if(p){text(12,443,'A:',UI.label);text(45,443,p.label,UI.text);}else text(12,443,objective(),UI.text);
  text(12, 460, "B+Pad Run  X Inventory  Y Party  SELECT Map  START Pause",UI.muted);
}
function drawDie(...args){return drawNativeDie(...args);}
function currentRoll() {
  return rollFx && clock - rollFx.start <= rollFx.duration + 0.12
    ? rollFx
    : null;
}
function drawRoll(){return drawNativeRoll();}
// The small gold shield and the split red pennant distinguish sides even
// when the two row tints are difficult to distinguish.
function initiativeBadge(x,y,party) {
  if (party) {
    box(x,y,16,11,'#bb8543');
    box(x+2,y+11,12,3,'#bb8543');
    box(x+5,y+14,6,2,'#bb8543');
    box(x+2,y+2,12,8,'#654128');
    box(x+4,y+10,8,2,'#654128');
    box(x+2,y,12,2,'#fee4a1');
    box(x+7,y+3,2,10,'#f2c269');
    box(x+4,y+5,8,2,'#f2c269');
  } else {
    box(x+1,y,14,2,'#e09a7d');
    box(x+2,y+2,12,9,'#ad4742');
    box(x+2,y+2,2,8,'#d86350');
    box(x+2,y+10,4,4,'#d86350');
    box(x+10,y+10,4,4,'#d86350');
    box(x+2,y+14,2,2,'#d86350');
    box(x+12,y+14,2,2,'#d86350');
    box(x+5,y+5,6,2,'#ffe4b6');
    box(x+7,y+4,2,4,'#ffe4b6');
  }
}
function drawInitiative() {
  const count=battle.order.length, limit=NativeCombatUI.initiativeRows;
  const page=battle.revealPage||0, start=page*limit;
  // Short duels can leave the fighters visible above the order. The
  // largest campaign lineups fit ten dice at full size with a 35px pitch.
  const compact=count<=3;
  const top=compact ? 285 : 45, pitch=count>=limit || compact ? 35 : 38;
  panel(12, top, 616, 468-top);
  text(25, top+9, "INITIATIVE - BATTLE ORDER");
  initiativeBadge(414,top+9,true);
  text(440,top+9,'Party');
  initiativeBadge(525,top+9,false);
  text(551,top+9,'Foe','#efac99');
  box(24,top+31,592,1,'#73503c');
  const age = clock - battle.revealStartedAt, {first,status} = initiativeOpening();
  for(let i=start;i<Math.min(count,start+limit);i++){
    const entry=battle.order[i], party=entry.side==='party';
    const settled = reduce.matches || age >= 0.5 + i * 0.085;
    const slide = settled ? 0 : Math.round((1 - clamp((age - i * 0.085) / 0.5, 0, 1)) * 10);
    const y=top+40+(i-start)*pitch;
    const active=settled && i===first;
    box(23,y-1,594,33,active?'#51323c':party?'#231e2b':'#2c1923');
    if (active) {
      box(20, y-1, 4, 33, '#f0c27b');
      text(544, y+7, 'FIRST', '#ffdb91');
    }
    text(26,y+7,String(i+1).padStart(2)+'.',active?UI.label:'#c1b2ae');
    drawDie(20,settled?entry.die:1+((Math.floor(age*29)+i*3)%20),
      61,y,true,settled?0:Math.sin(age*24+i)*2);
    initiativeBadge(100+slide,y+8,party);
    const actor=Initiative.actor(entry,units,battle.enemies);
    const label=NativeCombatUI.initiativeName(entry,actor,status[i]==='down');
    const skip=status[i]==='paralyzed';
    text(126+slide,y+7,skip?label+' (PARALYZED)':label,status[i]?'#ef9a87':party?UI.label:'#ffbaa4');
    if (skip) text(522, y+7, 'SKIPS R1', '#ef9a87');
    if (status[i]==='acted') text(544,y+7,'ACTED','#ef9a87');
    const formula=settled ? 'D20 '+String(entry.die).padStart(2)+' + '+entry.modifier+' = '+String(entry.total).padStart(2) : 'Rolling...';
    text(342,y+7,formula,UI.value);
  }
  text(25,443,"A: Begin battle   SELECT: details"+(count>limit?"   D-pad: page "+(page+1):""),UI.muted);
}
// Three-pixel bars fit beneath the existing badges; low HP also has a shape cue.
function drawCombatHPBar(center,y,width,current,maximum,party=false,resolve=false){
 if(!Number.isFinite(current)||!Number.isFinite(maximum)||maximum<=0)return;
 const w=Math.max(20,Math.floor(width)),left=Math.round(clamp(center-w/2,8,632-w)),fraction=clamp(current/maximum,0,1),low=!resolve&&current>0&&fraction<=.25;
 box(left,y,w,3,'#453643');
 if(fraction>0)box(left,y,Math.max(1,Math.round(w*fraction)),3,low?'#e8a17a':UI.value);
 if(low){box(left,y-1,1,5,'#e8a17a');box(left+w-1,y-1,1,5,'#e8a17a');if(party)text(center+35,308,'!', '#e8a17a');}
}
// Sparse fights use the transparent atlas padding for side readouts. Bounds
// are cached only for the current battle; no actor or combat state is changed.
let enemyLabelBattle=null;
const enemyLabelBounds=new Map(),enemyLabelPlans=new Map();
function syncEnemyLabels(){
 if(enemyLabelBattle===battle)return;
 enemyLabelBattle=battle;
 enemyLabelBounds.clear();
 enemyLabelPlans.clear();
}
function enemyLabelSprites(steady=false){
 return battle.enemies.flatMap(e=>{
  const base=nativeEnemyModel(e.id),m=battle.scripted&&base?.scripted||base||{atlas:'combatants',row:e.id==='viggo'?5:6,cell:128},cell=m.cell||128,v=battlePosition(e),pose=steady||e.hp===0?{dx:0,dy:0}:actionPose(e);
  const rows=[{row:m.row,origin:cell}];if(m.attackRow!==undefined&&m.attackRow!==m.row)rows.push({row:m.attackRow,origin:cell});
  if(m.proneRow!==undefined)rows.push({fixed:true,row:m.proneRow,atlas:m.proneAtlas,size:m.proneCell,frames:Math.max(3,m.proneCount||0),origin:(m.proneCell||cell)/2+(m.proneLift||0)});
  return rows.map(({row,origin,fixed,atlas=m.atlas,size=cell,frames=3})=>{
   const key=[atlas,row,size].join(':');let b=enemyLabelBounds.get(key);
   if(!b){b=Native.spriteBounds(atlas,row,size,frames);enemyLabelBounds.set(key,b);}
   return {e,moving:steady&&!fixed,turn:!fixed&&sideOnEnemy(e.id),key,x:Math.round(v.x+pose.dx-size/2),y:Math.round(v.y+pose.dy-origin),cell:size,b};
  });
 });
}
// Replay source support drawing with paint suppressed to measure allied art
// and its labels as well as enemies. The source owns every support position.
function enemyLabelSupports(){
 const saved=Object.fromEntries(['blit','crop','text','box','line','radial'].map(k=>[k,Native[k]])),sprites=[],rects=[];
 Native.blit=(atlas,x,y,sx,sy,w,h,alpha=255)=>{
  if(!alpha||w<=0||h<=0)return;
  if(w===h&&sx%w===0&&sy%w===0&&w<=512){const frames=sx/w+1,key=[atlas,sy/w,w,frames].join(':');let b=enemyLabelBounds.get(key);if(!b){b=Native.spriteBounds(atlas,sy/w,w,frames);enemyLabelBounds.set(key,b);}sprites.push({key,x,y,cell:w,b});}
  else rects.push({x,y,w,h});
 };
 Native.crop=(atlas,x,y,sx,sy,w,h,alpha=255)=>{if(alpha&&w>0&&h>0)rects.push({x,y,w,h});};
 Native.text=(x,y,value)=>{if(String(value).length)rects.push({x,y,w:String(value).length*11+5,h:20});};
 Native.box=Native.line=Native.radial=()=>{};
 try{
  for(const s of nativeStories)s.api.drawSupport?.(nativeCanvas(0),clock);
  for(const [x,y,label]of NATIVE_ART.supportLabels?.[battle.kind]||[])text(x,y,label);
  // Keep Kuribu's entrance free even before the first shot.
  drawChurchSupport(true);
 }finally{Object.assign(Native,saved);}
 return {sprites,rects};
}
// Four or five readouts share a single row. Spread the text across the
// available width while keeping each gauge close to its actor. The highest
// observed recoiling sprite begins at y=47, below the low-health ticks.
function battleHeadingY(){return !battle.reveal&&battle.enemies.length>3?3:7;}
// Same spacing as paint_combat_header. Figures keep a fixed column when
// current HP drops below ten. All letters retain the original font pixels.
function combatHeaderWidth(s,digits){
 let w=0;
 for(let i=0;i<s.length;i++){
  const c=s[i];
  if(c===' ')w+=s[i-1]===' '?digits:5;
  else w+=c==='/'||c>='0'&&c<='9'?digits:10;
 }
 return w;
}
const combatHeaderNames={
 'Archbaron Fex':'Fex','Bearded Devil':'Devil','Stone Giant':'Giant',
 'Hound Archon':'Hound','Swan Maiden':'Swan','Dent Gramel':'Dent','Bo Gramel':'Bo'
};
function denseEnemyLabel(e,index,enemies){
 const four=enemies.length===4,pitch=four?154:125,digits=four?10:8;
 const center=Math.round(320+(index-(enemies.length-1)/2)*pitch);
 const status=battle.script?.enemyStatus;
 const value=status?ascii(status(e)):String(e.hp).padStart(String(e.max).length,' ')+'/'+e.max+(e.resolve?' RES':'');
 const suffix=value?' '+value:'',sw=combatHeaderWidth(suffix,digits);
 const fullName=ascii(e.shortName||e.name);
 const limit=pitch-6-sw;
 let name=fullName;
 if(combatHeaderWidth(name,digits)>limit){
  name=combatHeaderNames[fullName]||fullName;
  // Keep a new encounter's ordinal even if its name exceeds the roster.
  if(combatHeaderWidth(name,digits)>limit){
   const number=name.match(/ [0-9]+$/)?.[0]||'';
   const count=Math.floor((limit-combatHeaderWidth(number,digits))/10);
   name=name.slice(0,Math.max(1,count-1))+'.'+number;
  }
 }
 const nw=combatHeaderWidth(name,digits),start=Math.round(center-(nw+sw)/2);
 const bar=status?null:{x:center-42,y:41,w:84};
 const w=Math.max(bar?bar.w:0,nw+sw),x=Math.round(center-w/2);
 return {side:false,x,y:24,w,h:20,name,fullName,values:[suffix],bar,start,valueX:start+nw,digits};
}
function enemyLabelLayouts(steady=true){
 syncEnemyLabels();
 if(!battle)return [];
 const count=battle.enemies.length;
 if(count>3)return battle.enemies.map(denseEnemyLabel);
 const sprites=enemyLabelSprites(steady),support=enemyLabelSupports(),overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
 sprites.push(...support.sprites);
 // Reserve ON WATCH through BLINDED and BOUND so the Scout's label
 // cannot jump across his sprite when the second spell lands.
 const minWidth=battle.kind==='senara_daggers'?8*11+5:60;
 const specs=battle.enemies.map(e=>{const name=ascii(e.shortName||e.name),status=battle.script?.enemyStatus,values=[status?ascii(status(e)):String(e.hp).padStart(String(e.max).length,' ')+'/'+e.max+(e.resolve?' RES':'')],w=Math.max(minWidth,...[name,...values].map(t=>t.length*11+5));return {e,name,fullName:name,values,w,h:40,bar:!status};});
 // Positions are shared by successive passes through an animation. Only
 // cache geometry. HP and scripted status text must stay live on every hit.
 const large=NativeArtParity.enlarged(battle.kind)?battlePosition(units.find(u=>u.id==='freya')||units[0]):null;
 const partyBounds=large&&{x:large.x-90,y:large.y-145,w:180,h:145};
 const planKey=JSON.stringify([steady,sprites.map(s=>[s.key,s.x,s.y]),specs.map(s=>[s.fullName,s.w,s.values[0].length]),support.rects,partyBounds]);
 const cached=enemyLabelPlans.get(planKey);
 if(cached===false)return enemyLabelLayouts(false);
 let best=cached?.positions;
 // All readouts are 40px high. Scan the atlas rows once per band, even
 // when several enemies or several name lengths need the same space.
 const bands=[];
 function gapsAt(y,h){
  if(bands[y])return bands[y];
  const occupied=[];
  for(const s of sprites){
   // A stride reaches 18 pixels. Reserve the moving silhouette across
   // the full arc before considering a change to any name or position.
   const stride=s.moving?(s.turn&&count===3?5:18):0;
   const first=Math.max(0,Math.floor(y-4-s.y-stride)),end=Math.min(s.cell,Math.ceil(y+h+4-s.y+(stride?2:0)));
   let l=640,r=-1;
   for(let py=first;py<end;py++){
    let a=s.b.rows[py*2],b=s.b.rows[py*2+1];
    if(b<a)continue;
    // Reserve both directions before an attacker turns toward the party.
    if(s.turn)[a,b]=[Math.min(a,s.cell-1-b),Math.max(b,s.cell-1-a)];
    // Reserve the reach of a forward step and a smaller upward recoil.
    const move=stride?clamp((y+h+4-s.y-py)*5,5,stride):0;
    l=Math.min(l,s.x+a-3-move);
    r=Math.max(r,s.x+b+4+move);
   }
   if(r>=l)occupied.push([l,r]);
  }
  for(const r of support.rects)if(y-3<r.y+r.h&&y+h+3>r.y)occupied.push([r.x-3,r.x+r.w+3]);
  occupied.sort((a,b)=>a[0]-b[0]);
  const gaps=[];
  let left=8;
  for(const [l,r]of occupied){if(l>left)gaps.push([left,Math.min(l,632)]);left=Math.max(left,r);}
  if(left<632)gaps.push([left,632]);
  return bands[y]=gaps;
 }
 function place(inset=1){
 const candidates=specs.map((spec,index)=>{
  const v=battlePosition(spec.e),items=[],laneLeft=index?(battlePosition(battle.enemies[index-1]).x+v.x)/2+inset:8,laneRight=index+1<count?(v.x+battlePosition(battle.enemies[index+1]).x)/2-inset:632;
  for(let y=30;y+spec.h<=166;y+=4){
   const gaps=gapsAt(y,spec.h);
   for(const [l,r]of gaps){const minX=Math.max(l,laneLeft-spec.w/2),maxX=Math.min(r-spec.w,laneRight-spec.w/2);if(minX>maxX)continue;for(const x of new Set([Math.ceil(minX),Math.floor(maxX),Math.round(clamp(v.x+(v.x<=320?60:-60-spec.w),minX,maxX))])){
    if(x<minX||x>maxX)continue;
    if(!(x+spec.w<=v.x-12||x>=v.x+12))continue;
    const rect={x,y,w:spec.w,h:spec.h};
    if(partyBounds&&overlap({x:x-3,y:y-3,w:spec.w+6,h:spec.h+6},partyBounds))continue;
    const distance=Math.abs(x+spec.w/2-v.x),edge=(v.x<320&&x<v.x||v.x>320&&x>v.x)?18:0;
    // Prefer the inner 94px. The final 25px to the midpoint can
    // make two vertically stacked names look like a single readout.
    const separation=count===3?Math.max(0,distance-94)*.95:0;
    items.push({...rect,cost:distance*.32+separation+Math.abs(y+spec.h/2-(v.y-v.height*.52))*.7+edge});
   }}
  }
  return items.sort((a,b)=>a.cost-b.cost).slice(0,72);
 });
 const gap=steady?12:4;
 const clear=(a,b)=>a.x+a.w+gap<=b.x||b.x+b.w+gap<=a.x||a.y+a.h+4<=b.y||b.y+b.h+4<=a.y;
 if(candidates.some(list=>!list.length))return null;
 if(candidates.length===1)return [candidates[0][0]];
 if(candidates.length===2){for(const a of candidates[0])for(const b of candidates[1])if(clear(a,b))return [a,b];return null;}
 // With at most three enemies, pairwise compatibility bitsets replace an
 // exhaustive placement tree. This also bounds failed full-name attempts.
 const third=candidates[2],words=Math.ceil(third.length/32);
 // Only test the third lane against pairs that survived the cost bound.
 // Keep the original sorted order and tie breaks, including failed searches.
 const masks=[[],[]];
 function mask(lane,index){
  if(masks[lane][index])return masks[lane][index];
  const candidate=candidates[lane][index],bits=new Uint32Array(words);
  for(let k=0;k<third.length;k++)if(clear(candidate,third[k]))bits[k>>>5]|=1<<(k&31);
  return masks[lane][index]=bits;
 }
 let result=null,bestCost=Infinity;
 for(let i=0;i<candidates[0].length;i++){
  const a=candidates[0][i];if(a.cost+candidates[1][0].cost+third[0].cost>=bestCost)break;
  for(let j=0;j<candidates[1].length;j++){
   const b=candidates[1][j],cost=a.cost+b.cost;if(cost+third[0].cost>=bestCost)break;if(!clear(a,b))continue;
   const first=mask(0,i),second=mask(1,j);
   for(let word=0;word<words;word++){const bits=first[word]&second[word];if(bits){const k=word*32+31-Math.clz32(bits&-bits),total=cost+third[k].cost;if(total<bestCost){bestCost=total;result=[a,b,third[k]];}break;}}
  }
 }
 return result;
 }
 if(!best){
  // Keep each badge center at least one glyph inside its own lane.
  // The Gray Men share the field with Nicolo, so try an 8px inset
  // before reverting to strict nearest-center placement.
  const inset=count===3&&steady?12:1;
  best=place(inset);
  if(!best&&steady){
   for(const spec of specs){
    // Reuse the crowded row's glyphs before abbreviating any name.
    // Reserve a full-width status string for the Scout's later spells.
    spec.w=Math.max(spec.bar?50:minWidth,combatHeaderWidth(spec.name,8),...spec.values.map(t=>t.length*10));
    spec.compact=true;
   }
   best=place(inset)||(inset>1&&(place(8)||place()));
  }
  if(!best&&steady){
   // Retain the per-frame search for formations outside the campaign.
   if(enemyLabelPlans.size>=48)enemyLabelPlans.delete(enemyLabelPlans.keys().next().value);
   enemyLabelPlans.set(planKey,false);
   return enemyLabelLayouts(false);
  }
  for(const maxChars of [11,10,9,8,7,6,5]){
   if(best)break;if(specs.every(s=>s.fullName.length<=maxChars))continue;
   for(const s of specs){const raw=s.fullName,digits=raw.match(/\d+$/)?.[0]||'';s.name=raw.length>maxChars?raw.slice(0,Math.max(1,maxChars-digits.length-1))+'.'+digits:raw;s.w=Math.max(minWidth,...[s.name,...s.values].map(t=>t.length*11+5));}
   best=place();
  }
  if(!best)throw Error('No unobscured side-label layout for '+battle.kind);
  if(enemyLabelPlans.size>=48)enemyLabelPlans.delete(enemyLabelPlans.keys().next().value);
  enemyLabelPlans.set(planKey,{positions:best,compact:!!specs[0].compact,names:specs.map(s=>s.name)});
 }else specs.forEach((s,i)=>{s.name=cached.names[i];s.compact=cached.compact;});

 return specs.map((s,i)=>{const p=best[i];return {side:true,compact:!!s.compact,x:p.x,y:p.y,w:p.w,h:p.h,name:s.name,fullName:s.fullName,values:s.values,bar:s.bar?{x:p.x,y:p.y+36,w:Math.min(84,p.w)}:null};});
}
function drawEnemyLabel(e,row,selected){
 if(row.side){
  if(selected)box(row.x-3,row.y-3,row.w+6,row.h+6,'#633b42');
  if(row.compact)Native.text(row.x,row.y,row.name,UI.label,'#140c14',1,1,8);
  else text(row.x,row.y,row.name,UI.label,'#140c14');
  row.values.forEach((value,n)=>{
   const y=row.y+20+n*20;
   // The first space in a compact string is five pixels wide. Finish
   // the leading digit cell so the slash never moves at 10 -> 9 HP.
   if(row.compact&&value.length*11>row.w)Native.text(row.x+(value[0]===' '?5:0),y,value,UI.value,'#140c14',1,1,10);
   else text(row.x,y,value,UI.value,'#140c14');
  });
  if(row.bar)drawCombatHPBar(row.bar.x+row.bar.w/2,row.bar.y,row.bar.w,e.hp,e.max,false,!!e.resolve);
 }
 else {
  if(selected)box(row.x-3,row.y-1,row.w+6,17,'#633b42');
  Native.text(row.start,row.y,row.name,UI.label,'#140c14',1,1,row.digits);
  Native.text(row.valueX,row.y,row.values[0],UI.value,'#140c14',1,1,row.digits);
  if(row.bar)drawCombatHPBar(row.bar.x+row.bar.w/2,row.bar.y,row.bar.w,e.hp,e.max,false,!!e.resolve);
 }
}
function drawBattle() {
  Native.background("combat", 0, battleTint(battle.kind));
  if(battle.animation)spellLight(nativeCanvas(0),battle.animation,combatPresentationPhase(),282);
  for (let i = 0; !reduce.matches&&i < 10; i++)
    box(
      (i * 97 + 33) % 640,
      35 + ((i * 43 + clock * 5) % 278),
      1,
      2,
      "#846d57",
    );
  const actor = activeUnit(),scripted=battle.script?.command();
  const action=battle.animation?.title?battle.animation:null;
  const prefixTitles=[['disruption_','DOCKS / TOWERS'],['kantaria_','KANTARIA'],['court_','COURT'],['fort_','FORT'],['armory_','ARMORY'],['church_','CHURCH']];
  const heading=action?.title||scripted?.title||nativeStoryBattleLabel()||prefixTitles.find(([prefix])=>battle.kind.startsWith(prefix))?.[1]||({ovinnik:'OPEN GATE',execution:'DUSK SQUARE',bolgart:'LAST STAND',wereboar:'JAIL COURTYARD',deputies:'DEPUTIES',western_star_pezzack_ambush:'PEZZACK',western_star_boarding:'BOARDING'})[battle.kind]||'TEMPLE';
  const turn='ROUND '+battle.round+(battle.reveal?' INITIATIVE':action?' '+ascii(action.performer):actor?' '+ascii(NAMES[actor.id]):'');
  const headerY=battleHeadingY();
  text(12,headerY,uiTitle(heading,34),UI.label);text(628-turn.length*11,headerY,turn,UI.value);
  NativeSpellEffects.combatGround(nativeCanvas(0),clock);
  const c=battle.control, rows=actor&&!battle.reveal&&!battle.busy&&!taskBusy?commands():[];
  const command=rows[c?.index]?.[0];
  const focus=taskBusy?null:combatFocus(actor,command);
  for(const enemy of battle.enemies)combatFooting(enemy,battlePosition(enemy),actor,nativeScenePixel,focus);
  for(const member of units)combatFooting(member,battlePosition(member),actor,nativeScenePixel,focus);
  const enemyLabels=battle.reveal?null:enemyLabelLayouts();
  battle.enemies.forEach((e,i)=>{drawCombatActor(e);if(enemyLabels&&!enemyLabels[i].side)drawEnemyLabel(e,enemyLabels[i],focus===e);});
  for(const s of nativeStories)s.api.drawSupport?.(nativeCanvas(0),clock);
  for(const [x,y,label]of NATIVE_ART.supportLabels?.[battle.kind]||[])text(x,y,label);
  units.forEach((u) => {
    const v = battlePosition(u);
    drawCombatActor(u);
    const choosingAlly = battle.control?.mode === "ally";
    if (choosingAlly ? battle.ally === u.id : (action?.actor||actor) === u)
      box(v.x - 49, 283, 99, 24, choosingAlly ? "#225343" : "#633b42");
    text(v.x - 43, 286, NAMES[u.id]);
    const status=battle.script?.partyStatus?.(u);
    const down=!status && hp[u.id]===0;
    const readout=status?status.replace("IN THE CLOUD","IN CLOUD").slice(0,9):down?'DOWN':hp[u.id]+"/"+STATS[u.id].hp;
    // Center wide conditions on the member so DOMINATED clears Reese’s HP.
    const inset=Math.max(43,Math.ceil(readout.length*11/2));
    text(v.x - inset,308,readout,down?'#ea9e88':UI.value,'#120d17');
    const mark=defenseMark(u,status);
    if(mark)Native.blit('defense-combat-marks',Math.round(v.x)+20,306,mark==='phase'?22:0,0,22,20);
    if(!status)drawCombatHPBar(v.x,329,86,hp[u.id],STATS[u.id].hp,true);
  });
  drawChurchSupport();
  NativeCombatUI.drawCues(focus);
  drawAction(enemyLabels);
  if(enemyLabels)battle.enemies.forEach((e,i)=>{if(enemyLabels[i].side)drawEnemyLabel(e,enemyLabels[i],focus===e);});
  if (battle.reveal) {
    drawInitiative();
    return;
  }
  if (currentRoll()) {
    drawRoll();
    return;
  }
  panel(UI.panelX,UI.panelY,UI.panelW,UI.panelH);
  if (battle.busy || taskBusy) {
    text(20,UI.panelY+6,'COMBAT',UI.label);
    linesAt(20,UI.panelY+32,wrap(battle.animation?.message||lastLog||diceLine).slice(0,TEXT_PAGE_LINES),20,UI.text);
    return;
  }
  if (c?.mode === "commands") {
    rows.forEach((r, i) => {
      const x = 18 + (i % 2) * 307,
        y = UI.panelY+6+Math.floor(i / 2)*21;
      if(i===c.index){box(x,y,300,20,UI.selected);box(x,y,3,20,UI.border);}
      const enabled=NativeCombatUI.available(r[0]),caption=NativeCombatUI.commandLabel(r),match=caption.match(/^(.*?)(\s+\[[^\]]+\])$/),label=(i===c.index?'> ':'  ')+(match?match[1]:caption);
      text(x+8,y+2,label,enabled?UI.label:UI.muted);if(match)text(x+8+label.length*11,y+2,match[2],enabled?UI.value:UI.muted);
    });
    if(scripted)linesAt(32,UI.panelY+32,wrap(scripted.description,52).slice(0,3),20,UI.text);
    else if (actor && rows[c.index]) {
      const hint = NativeCombatUI.commandHint(rows[c.index][0],actor);
      box(20,426,600,1,'#594334');
      text(26,430,hint,UI.value);
    }
    const verb = scripted ? 'Act' : command==='guard' ? 'Guard' : command==='phase' ? 'Phase' : command==='smoke' ? 'Use' : 'Target';
    text(20,450,'D-pad Move   A '+verb+'   SELECT Details   START Pause',UI.muted);
  } else {
    const target =
      c?.mode === "ally"
        ? NAMES[battle.ally]
        : battle.enemies[battle.target]?.name;
    const info=combatTargetInfo(c,actor);
    const stat=ascii(info?.stat||'');
    text(20,UI.panelY+6,'TARGET',UI.label);
    text(108,UI.panelY+6,uiTitle(target,45-stat.length),UI.value);
    if(stat)text(620-stat.length*11,UI.panelY+6,stat,UI.text);
    box(20,UI.panelY+26,600,1,UI.border);
    if (actor && c?.action && !scripted) {
      const detail=info?.blocked?'Cannot use a potion':info&&['special','maximize'].includes(c.action)
        ?info.move+'  /  '+info.effect:NativeCombatUI.commandHint(c.action,actor);
      text(20,UI.panelY+32,uiTitle(detail),UI.text);
      const hint=NativeCombatUI.targetHint(c,info);
      if(hint)text(20,UI.panelY+55,hint,info?.warn?'#ffad91':UI.value);
    } else linesAt(20,UI.panelY+32,wrap(lastLog).slice(0,2),20,UI.text);
    text(20,450,info?.warn?'D-pad Choose   B Cancel   SELECT Details':'D-pad Choose   A Confirm   B Cancel   SELECT Details',UI.muted);
  }
}
// The three-line panel can leave the last word alone on a new page.
// Split the final four rows 2 + 2 without changing line order or A/B steps.
function textPanelRows(lines,page){
 const start=page*TEXT_PAGE_LINES,remaining=lines.length-start;
 if(page>0&&remaining===1)return lines.slice(start-1);
 if(remaining===TEXT_PAGE_LINES+1)return lines.slice(start,start+TEXT_PAGE_LINES-1);
 return lines.slice(start,start+TEXT_PAGE_LINES);
}
function textPanelLayout(title,allLines,page,choices=null,portrait=null){
 const pages=Math.max(1,Math.ceil(allLines.length/TEXT_PAGE_LINES));
 return {x:UI.panelX,y:UI.panelY,w:UI.panelW,height:UI.panelH,headers:[uiTitle(title,portrait?45:53)],body:textPanelRows(allLines,page),bodyTop:32,choiceTop:32,options:[],last:page>=pages-1,pages,portrait,textX:portrait?112:20,choices};
}
function paintTextPanel(layout, page, hint, choice = 0) {
  const l = layout;
  panel(l.x, l.y, l.w, l.height);
  const x=l.textX||20;
  linesAt(x,l.y+6,l.headers,20,UI.label);
  if(l.headers.length)box(x,l.y+26,620-x,1,UI.border);
  if(l.portrait){const p=l.portrait;box(18,380,84,84,UI.border);box(20,382,80,80,'#100e17');if(p.atlas)Native.blit(p.atlas,20,382,p.x,p.y,80,80);}
  linesAt(x,l.y+l.bodyTop,l.body,20,UI.text);
  text(
    x,
    450,
    hint +
      (l.pages > 1 ? "  " + (page + 1) + "/" + l.pages : "") +
      (page > 0&&!hint.includes('B') ? "  B: Prev" : ""),UI.muted,
  );
}
function drawDialogue() {
  const portrait=dialoguePortrait(dialog.speakerId);
  if(dialog.choosing){
    const rows=wrap(dialog.choices[dialog.choice],portrait?45:53),l=textPanelLayout(dialog.speaker,rows,dialog.choicePage,null,portrait);
    l.headers=[uiTitle(dialog.speaker,portrait?31:40)];
    paintTextPanel(l,dialog.choicePage,l.last?'D-pad Choice  A Confirm  B Back':'A Next page  B Back');
    const tag='RESPONSE '+(dialog.choice+1)+'/'+dialog.choices.length;
    box(472,UI.panelY+3,150,21,UI.surface);text(472,UI.panelY+6,tag,UI.value);return;
  }
  const l = textPanelLayout(
    dialog.speaker,
    dialog.lines,
    dialog.page,
    null,portrait,
  );
  paintTextPanel(
    l,
    dialog.page,
    l.last
        ? dialog.choices?.length?'A: Responses':'A: Continue'
        : "A: Next page",
    dialog.choice,
  );
}
function drawJourney() {
 if(journey.outro){Native.background(NATIVE_ART.journeyMaps[journey.illustration]||scene,0);NativeJourneyEffects.draw();paintTextPanel(textPanelLayout('Folken Games presents',[ascii(journey.title),...journey.lines],0),0,'A: Return to main menu');return;}
  if(journey.illustration)Native.background(NATIVE_ART.journeyMaps[journey.illustration]||scene,0);
  else{
    drawWorldBackdrop();
    drawNativeWorldAmbientBeforeActors(clock);
    // Hold the company on deck between the toast and the final illustration.
    if(scene==='guapo_party_boat'&&speakerMarker.id==='guapoBanquet'&&speakerMarker.leader===units[0]){
      const stage=NextChapter.nativeStage();
      for(const u of sortWorldActors(units.map(u=>listeningPose(u,true))))chapterActor(u,stage);
    }
    drawNativeWorldAmbientAfterActors(clock);
    drawMapHeader(journey.title);
  }
  if(journey.illustration)NativeJourneyEffects.draw();
  const l = textPanelLayout(journey.title, journey.lines, journey.page);
  if(!journey.illustration){l.headers=[];l.bodyTop=14;}
  paintTextPanel(l, journey.page, l.last ? "A: Continue" : "A: Next page");
}

// The pause shortcut and the main menu share one controller reference.
const CONTROL_ROWS = [
  ['D-pad', 'Move or choose a command'],
  ['A', 'Talk, read the next page or confirm'],
  ['B', 'Go back. Hold while moving to run.'],
  ['X', 'Open inventory to equip or use an item'],
  ['Y', 'View party, change lead or read history'],
  ['SELECT', 'Open the area map or inspect a battle'],
  ['START', 'Pause, save, load or exit'],
];
function drawControlKey(cx, y, name) {
  const face = name.length === 1, half = face ? 16 : 41;
  const x = cx - half, w = 2 * half;
  function cap(inset, color) {
    // Each pass shrinks all four edges, including the steps in the corners.
    function band(dx, dy) {
      box(x+dx+inset, y+dy+inset, w-2*(dx+inset), 30-2*(dy+inset), color);
    }
    if (face) {
      band(9, 0); band(5, 2); band(2, 5); band(0, 9);
    } else {
      band(4, 0); band(2, 2); band(0, 4);
    }
  }
  cap(0, '#b78951');
  cap(1, '#4b2e2c');
  cap(2, face ? '#712c35' : '#312333');
  box(x+10, y+2, w-20, 1, '#f7cb7c');
  text(cx-name.length*5.5, y+6, name, '#fff1bc');
}
function drawControls(top) {
  panel(10, top, 620, 468-top);
  text(28, top+12, 'CONTROLS', UI.label);
  const version = "Hell's Vengeance / Miyoo v108";
  text(611-version.length*11, top+12, version, UI.muted);
  box(26, top+39, 588, 1, UI.border);
  CONTROL_ROWS.forEach(([button, meaning], i) => {
    const y = top+50+i*(top===48 ? 38 : 42);
    drawControlKey(77, y, button);
    text(143, y+6, meaning, UI.text);
  });
  box(26, 364, 588, 1, UI.border);
  text(28, 377, 'From Pause', UI.label);
  text(162, 377, 'Y: Settings and save slots  X: Test sound', UI.value);
  text(28, 435, 'B or SELECT: Back', UI.muted);
}
function drawOverlay() {
  const top=mode==='game'&&!battle&&!briefingOpen&&!journey?.illustration?48:24;
  if (overlay.kind === 'controls' || overlay.kind === 'details' && mode === 'menu') {
    drawControls(top);
    return;
  }
  if(NativeStorageMenu.draw())return;
  if(NativePlayerMenu.draw())return;
  if(drawNativePlanning())return;
  panel(10,top,620,468-top);
  const o = overlay;
  text(24,top+11,o.kind === "pause" ? "PAUSED" : o.kind.toUpperCase());
  if (o.kind === "pause") {
    drawPauseBattery(top);
    box(24, top + 39, 592, 1, UI.border);
    const roster = NativePlayerMenu.pauseParty(top);
    list(pauseRows(),o.index,26,top+53,roster ? 244 : 586,45);
    box(24, 374, 592, 1, '#63483a');
    const audio = Native.audioStatus();
    text(
      26,
      382,
      audio.ready
        ? "Audio: Ready - " + (audio.driver || "unknown") + " / Effects: "+(audio.effectsPercent===0?"Off":(audio.effectsPercent??100)===100?"On":audio.effectsPercent+"%")
        : "Audio: UNAVAILABLE",
    );
    if (audio.error || !audio.ready)
      text(26, 402, wrap(audio.error || "Press X to retry audio")[0]);
    text(26,424,o.index===3?'Left/Right: volume  A: next  B: return':'D-pad: choose   A: confirm   B: return',UI.muted);
    text(26, 446, "X: Test sound  Y: Settings / saves  SELECT: Controls");
    return;
  }
  let rows = [];
  if (o.kind === "party")
    rows = (battle?units.map(u=>u.id):partyRoster()).flatMap((id) => [
      NAMES[id] +
        "  HP " +
        hp[id] +
        "/" +
        STATS[id].hp +
        "  AC " +
        STATS[id].ac,
      Inventory.weapon(inventory, id).name +
        " / " +
        SPECIAL[id].name +
        " [" +
        (SPECIAL[id].uses - uses[id]) +
        "]",
      "",
    ]);
  if (o.kind === "inventory")
    rows = Inventory.items(quest, potions).flatMap((item) => [
      item.name,
      ...wrap(item.description),
      "",
    ]);
  if (o.kind === "details") {
    if (battle)
      rows = NativeCombatUI.inspectionRows();
    else
      rows = [
        "Hell's Vengeance / Miyoo v108",
        "D-pad: move / navigate",
        "A: confirm / interact",
        "B: back / cancel. Hold B + D-pad: run",
        "X: inventory   Y: party",
        "START: pause, save, load, exit",
        "SELECT: objective / combat details",
        "",
        ...wrap(
          mode === "game"
            ? objective()
            : "Continue or start a new game from the main menu.",
        ),
        ...wrap(window.DinyarRecon?.parallelObjective()||""),
      ];
  }
  const pages = Math.max(1, Math.ceil(rows.length / 14));
  o.page = Math.min(o.page, pages - 1);
  rows.slice(o.page*14,o.page*14+14).forEach((row,index)=>{
    const semantic=typeof row==='string'?{text:row,kind:'text'}:row;
    text(24,top+53+index*20,semantic.text,semantic.kind==='label'?UI.label:semantic.kind==='value'?UI.value:UI.text);
  });
  text(24, 424, "D-pad: pages " + (o.page + 1) + "/" + pages + "   B: close");
  if(o.kind==='details'&&!battle&&quest.barleybridgePlanReviewed)text(24,450,'A: Planning maps and Tathlum journal');
  if (o.kind === "inventory" && quest.scimitar && !quest.scimitarDisposed)
    text(24, 447, "A: switch Freya katana / scimitar");
}
function drawPauseBattery(top){
 const battery=Native.batteryStatus(),available=battery.available&&Number.isFinite(battery.percent),percent=available?clamp(Math.round(battery.percent),0,100):null;
 text(448,top+11,'BAT',UI.label);box(488,top+14,26,14,UI.border);box(490,top+16,22,10,UI.surface);box(514,top+18,3,6,UI.border);
 if(available&&percent>0)box(491,top+17,Math.round(20*percent/100),8,UI.value);
 text(527,top+11,available?percent+'%':'--',available?UI.value:UI.muted);
 if(battery.charging===true)text(585,top+11,'+',UI.value);
}
// Match the ruby and gilding in the title art, keeping the focus obvious
// even when the screen is dim or the two reds look alike.
function titleRuby(x,y){
 for(let i=-5;i<=5;i++){
  const r=5-Math.abs(i);
  box(x-r,y+i,2*r+1,1,i<1?'#ffdc85':'#b37540');
  if(r>1)box(x-r+1,y+i,2*r-1,1,i<0?'#e63724':'#941321');
 }
 box(x-1,y-2,2,2,'#fff0bb');
 box(x+1,y,2,1,'#ec481e');
}
function drawStartPrompt(){
 const label='Press A to Start';
 panel(192,406,256,46);
 titleRuby(212,429);
 titleRuby(428,429);
 text(320-label.length*5.5,423,label,'#ffe4a0');
}
function drawMainMenu(){
 panel(14,326,612,138);
 const hint='START then Y: Settings / saves';
 text(28,338,'MAIN MENU',UI.label);
 text(612-11*hint.length,338,hint,UI.value);
 box(28,359,584,1,'#644239');
 const rows=['Continue Checkpoint','New Game','Controls','Exit to Root Menu'];
 rows.forEach((label,i)=>{
  const x=i<2?28:334,y=367+(i%2)*39,active=i===selection;
  box(x,y,278,31,active?'#ffda84':'#553137');
  box(x+2,y+2,274,27,active?'#6c2226':'#241822');
  if(active){
   box(x+2,y+2,274,2,'#a33b29');
   box(x+2,y+26,274,3,'#451220');
   titleRuby(x+261,y+15);
  }
  text(x+8,y+8,label,active?'#ffebad':UI.text);
 });
}
function drawLeadSelection(){
  const id=OPENING_ROSTER[selection],bio=BIOS[id];
  panel(10,10,620,39);
  text(23,20,"CHOOSE YOUR LEAD",UI.label);
  text(334,20,"All five join the mission.",UI.text);
  box(9,58,196,260,UI.border);
  Native.blit("lead-hall",11,60,0,0,192,256);
  box(71,284,72,4,"#0d0911");
  box(81,288,52,2,"#0d0911");
  Native.blit("portraits",43,106,selection*128,0,128,180);
  panel(214,60,416,256);
  text(224,71,bio.name,UI.label);
  const roles=wrap(bio.role,36);
  linesAt(224,95,roles,20,UI.value);
  const rule=roles.length===1?119:139;
  box(224,rule,396,1,"#644239");
  linesAt(224,rule+9,wrap(bio.bio,36),20,UI.text);
  box(224,260,396,1,"#644239");
  linesAt(224,268,wrap(bio.ability,36),20,UI.label);
  OPENING_ROSTER.forEach((member,i)=>{
    const x=9+i*126,active=i===selection;
    const name=ascii(NAMES[member]);
    box(x,327,118,96,active?"#ffe092":"#78513d");
    box(x+2,329,114,92,active?"#59232c":"#19141f");
    if(active){
      for(const side of [-1,1]){
        const cx=x+59+side*45;
        for(let j=-5;j<=5;j++){
          const radius=5-Math.abs(j);
          box(cx-radius,362+j,2*radius+1,1,UI.label);
        }
        box(cx-1,361,3,3,"#8e3828");
      }
    }
    Native.blit("lead-hall",x+27,330,(i%3)*64,256+Math.floor(i/3)*64,64,64);
    box(x+2,394,114,1,active?UI.border:"#49313a");
    text(x+59-name.length*5.5,399,name,active?"#ffdc8a":UI.text);
  });
  const hint=bootSession?"D-pad Choose    A Begin    B Boot menu":"D-pad Choose    A Begin    B Main menu";
  text(320-hint.length*5.5,443,hint,UI.label);
}
function render() {
  syncEnemyLabels();
  Native.scope(
    mode === "boot" || mode === "title" || mode === "menu"
      ? "title"
      : mode === "selection"
        ? "selection"
        : journey
          ? "card"
          : battle
            ? "combat"
            : briefingOpen
              ? "briefing"
              : "world",
    // Retain the selected face across paused frames just like a dialogue portrait.
    NativePlayerMenu.partyFace()?.atlas || (dialog ? dialoguePortrait(dialog.speakerId)?.atlas : null),
  );
  Native.music(nativeMusicCue());
  box(0, 0, 640, 480, "#0b1018");
  if(['planning','planmap','planinfo','planjournal'].includes(overlay?.kind)){drawNativePlanning();drawNativeNotice();return;}
  // Confirmation owns the screen; no clipped lead/title/menu text sits beneath it.
  if(overlay?.kind==='new-game-confirm'){
    if(['boot','title','menu'].includes(mode))Native.background('title',0);
    drawOverlay();drawNativeNotice();return;
  }
  if (mode === "boot" || mode === "title" || mode === "menu") {
    Native.background("title", 0);
    if (!reduce.matches) titleFire(nativeScenePixel,wallClock);
    if (mode === "boot") {
      panel(8, 386, 624, 79);
      text(18, 397, "A: Play Hell's Vengeance");
      text(402, 397, "B: Exit to Root Menu");
      box(18, 422, 604, 1, "#644239");
      text(18, 433, uiTitle(bootCheckpointHint, 55), bootCheckpointAvailable ? UI.value : UI.text);
    } else if (mode === "title") {
      drawStartPrompt();
    } else {
      drawMainMenu();
    }
  } else if (mode === "selection") {
    drawLeadSelection();
  } else {
    if (journey) drawJourney();
    else if (battle) drawBattle();
    else drawWorld();
    if (dialog) drawDialogue();
    else if (!battle && currentRoll()) drawRoll();
    if (quest.done && !quest.chapter2 && !taskBusy && !dialog && !journey && !overlay) {
      panel(32,140,576,194);
      text(52,158,"KINTARGO COMPLETE");
      const saved = savedAtDocks && !checkpointError;
      const status = saved ? "Checkpoint saved" : "Checkpoint not saved";
      text(588-status.length*11,158,status,saved ? UI.value : "#ffab92");
      box(52,183,536,1,"#654836");
      linesAt(52,201,["The Western Star awaits.", "Sail through Pezzack and Corentyn to Longacre."]);
      if (!saved) text(52,257,retryReadBlocked ? "START, then Y for manual save slots." : "Retry with START, then Save checkpoint.", "#ffca9c");
      text(52,297,"A: Continue to Chapter Two");
    }
  }
  if (overlay) drawOverlay();
  drawNativeNotice();
}
function drawNativeNotice(){
  const statusNotice=typeof noticeText==='function'?noticeText():(notice&&wallClock<noticeUntil?notice:'');
  if (statusNotice) {
    const top=overlay?400:mode==='game'&&!battle&&!briefingOpen&&!journey?.illustration?40:0;
    box(overlay?18:8,top,overlay?604:624,overlay?22:25,"#633b42");
    text(overlay?26:14,top+(overlay?1:3),statusNotice.slice(0,54));
  }
}

/* Presentation adapter: original chapter timing and poses, prebaked source artwork. */
function drawChapterNPC(u){
 if(u.paleCel!==undefined){
  Native.blit('pale-stage',u.x-32,u.y+u.paleDrop+40-64,u.paleCel%4*64,Math.floor(u.paleCel/4)*64,64,64);
  return;
 }
 if(u.jailCarried)return;
 if(u.pose==='prone'&&u.jailShift)u={...u,x:u.x+u.jailShift};
 if(u.jailCel!==undefined&&u.pose!=='prone'){
  const i=u.jailCel;
  Native.blit('longacre-duel',u.x+(u.jailShift||0)-32,u.y+40-64,i%4*64,Math.floor(i/4)*64,64,64);
  return;
 }
 if(NativeArtParity.world(u))return;
 if(window.TathlumHunt?.drawPatrol(nativeCanvas(),u))return;
 const guest=NATIVE_ART.npcWalking?.[u.id];if(guest){const cell=guest.nativeWalkingCell,facing=Math.max(0,['up','down','left','right'].indexOf(u.dir||'down')),frame=u.step?guest.cycle[Math.floor((u.anim||0)*10)%4]:0;Native.blit(guest.nativeWalkingAtlas,Math.round(u.x-cell/2),Math.round(u.y+40-cell),(facing*4+frame)*cell,0,cell,cell,Math.round((u.opacity??1)*255));return;}
 if(CORE.includes(u.id)){
  if(u.pose==='prone'||u.hp===0){
   if(u.id==='jason'&&window.EgorianDischarge){
    const g=nativeCanvas();g.globalAlpha=u.opacity??(u.pose==='prone'?1:.65);
    if(EgorianDischarge.drawFallenJason(g,u.x,u.y,false))return;
   }
   const col=u.id==='freya'&&window.EgorianExecution?.freyaCombat()?CORE.length:CORE.indexOf(u.id);
   Native.blit('party-prone-world',Math.round(u.x-59),Math.round(u.y+8),col*64,0,64,64,Math.round((u.opacity??(u.pose==='prone'?1:.65))*255));
   return;
  }
  sprite(u.id,u.x,u.y+40,u.dir||'down',null,null,u.opacity??1);return;
 }
 if(u.id==='lencia'&&u.escapeTilt!==undefined){const col=Math.max(0,Math.min(14,Math.round(u.escapeTilt/.24*14)));Native.blit('chapter-10-escape',Math.round(u.x-64),Math.round(u.y+40-128),col*128,0,128,128,Math.round((u.opacity??1)*255));return;}
 if(u.id==='mounted_freya'){const start=PoliticalMovement.nativeStage().mountedStart,f=!start?0:reduce.matches?1:Math.min(2,Math.floor((performance.now()-start)/650));Native.blit('chapter-6-mounted',Math.round(u.x-128),Math.round(u.y+40-128),f*256,0,256,128);return;}
 if(u.id==='razelago'&&scene!=='ash_house'){drawChapterNPC({...u,id:'razelago_revealed'});return;}
 if(u.id==='razelago'){const g=nativeCanvas();g.globalAlpha=.4;g.fillStyle='#171a22';g.beginPath();g.ellipse(u.x,u.y-35,9,12,0,0,Math.PI*2);g.fill();g.fillRect(u.x-14,u.y-25,28,24);return;}
 const m=NATIVE_ART.npcScenes?.[scene]?.[u.id]||(u.id==='bellflower_boarder'&&scene==='egorian_bellflower_barn'?NATIVE_ART.bellflowerBarnAgent:NATIVE_ART.npcs[u.id]);
 // Mirror the browser drawing offset without moving the guardian's footprint.
 if(u.id==='krenshar')u={...u,x:u.x-10};
 if(u.id==='guard'){Native.blit('walking',u.x-32,u.y+40-64,0,320,64,64);return;}
 if(u.pose==='stocks'){Native.blit('chapter-4-props',Math.round(u.x-64),Math.round(u.y+40-128),0,0,128,128);return;}
 if(!m)return;
 if(m.heightRows){
  const prone=u.pose==='prone'||u.hp===0,row=prone?m.proneRow:m.heightRows[m.roundHeight?Math.round(u.height??m.defaultHeight):u.height??m.defaultHeight],size=m.cell,frame=prone||reduce.matches?0:m.cycle[Math.floor(clock/.52)%m.cycle.length]||0;
  if(row===undefined)throw Error('Unsupported native NPC height '+u.height);
  Native.blit(m.atlas,Math.round(u.x-size/2+(prone?m.proneShiftX||0:0)),Math.round(u.y+40-(prone?size/2:size)),frame*size,row*size,size,size,Math.round((u.opacity??1)*255));return;
 }
 if(m.tiltAtlas&&(u.tilt!==undefined||u.wounded)){const col=u.wounded?0:1+Math.max(0,Math.min(10,Math.round(u.tilt/.07)));Native.blit(m.tiltAtlas,Math.round(u.x-64),Math.round(u.y+40-128),col*128,0,128,128,Math.round((u.opacity??1)*255));return;}
 if((u.pose==='prone'||u.hp===0)&&m.proneRow!==undefined){
  const size=m.proneCell||m.cell||64;
  const slot=(u.fallenSlot||0)+(u.id==='whisper_unicorn'&&quest.whisperwoodThreeHorns?m.proneCount:0);
  const col=m.proneColumns?slot%m.proneColumns:m.proneMirror&&u.x>320?1:0;
  const row=m.proneRow+(m.proneColumns?Math.floor(slot/m.proneColumns):0);
  const left=u.x-size/2+(m.proneOffsets?.[slot]||m.proneShiftX||0),top=u.y+40+(m.proneShiftY||0)-(m.proneAtFeet?size-1-(m.proneInset||0):size/2);
  Native.blit(m.proneAtlas||m.atlas,Math.round(left),Math.round(top),col*size,row*size,size,size,Math.round((u.opacity??1)*255));
  if(m.proneTrim)Native.blit(m.proneTrim,Math.round(left),Math.round(top),0,0,size,size,Math.round((u.opacity??1)*255));
  if(u.fallenSlot!==undefined)drawTrim(u,3,u.x,u.y+40,Math.round((u.opacity??1)*255),true);
  return;
 }
 const f=reduce.matches?0:m.cycle[Math.floor(clock/.52)%m.cycle.length]||0;
 const size=m.cell||64;Native.blit(m.atlas,Math.round(u.x-size/2),Math.round(u.y+40-size),f*size,m.row*size,size,size,Math.round((u.opacity??1)*255));
 if(u.fallenSlot!==undefined)drawTrim(u,f,u.x,u.y+39,Math.round((u.opacity??1)*255),true);
 if(u.delivering)Native.blit('chapter-2-world',Math.round(u.x-51),Math.round(u.y+8),192,192,64,64);
}
// Source drawActor bridge; reject models/sizes not registered by their port.
function drawActor(g,u,height=55){
 if(window.EgorianDischarge?.drawActor(g,u,height))return;
 const movement=u.id==='freya'?window.EgorianTrial?.movement():u.id==='draymus'?window.EgorianMort?.movement():null;
 const bank=movement?NATIVE_ART.sourceActorVariants?.[height]?.[u.id]?.[movement.meta?.src]:NATIVE_ART.sourceActors?.[height]?.[u.id],variant=movement&&(!bank||JSON.stringify(movement.meta)!==bank.variantModel);if(!bank||variant||(bank.stillOnly&&u.step)||!['up','down','left','right'].includes(u.dir)||![u.x,u.y].every(Number.isFinite)||(u.step&&!Number.isFinite(u.anim)))throw Error('Unsupported native source actor '+u.id+' at '+height);
 const facing=u.dir==='up'?2:u.dir==='down'?0:1,col=u.step?bank.cycle[Math.floor(u.anim*10)%4]:0,r=bank.frames[facing*4+col];if(!r)throw Error('Unsupported native source actor frame');const x=Math.round(u.x),y=Math.round(u.y),f=r.f;
 g.imageSmoothingEnabled=false;g.fillStyle='#02060c66';g.fillRect(x-8,y-2,16,4);g.save();g.translate(x,y+2-(u.lunge?Math.sin(u.lunge/.22*Math.PI)*5:0));if((u.dir==='left')!==!!f.flipX)g.scale(-1,1);g.globalAlpha*=u.opacity??(hp[u.id]===0?.38:1);g.drawImage(r.image,f.x,f.y,f.w,f.h,Math.round((f.x-f.anchorX)*r.scale),-r.h,r.w,r.h);g.restore();
}
function chapterActor(u,stage,airborne=false){
 if(u.pose==='prone')return drawChapterNPC(u);
 const feast=window.SkadiParley?.feastPose(u,clock);if(feast){const m=NATIVE_ART.skadiFeastJamal;if(!m||u.id!=='jamal'||!Number.isFinite(feast.tilt)||Math.abs(feast.tilt)>.070001)throw Error('Unsupported native feast pose');const g=nativeCanvas();g.translate(u.x,u.y);g.rotate(feast.tilt);g.fillStyle='#02060c66';g.fillRect(-8,-2,16,4);const facing=Math.max(0,['up','down','left','right'].indexOf(u.dir||'down')),frame=clamp(Math.round((feast.tilt-m.angles[0])/(m.angles[1]-m.angles[0])),0,m.angles.length-1);Native.blit(m.atlas,Math.round(u.x-m.cell/2),Math.round(u.y+40-(m.cell-1-m.inset)),frame*m.cell,facing*m.cell,m.cell,m.cell,Math.round((u.opacity??(hp[u.id]===0?.38:1))*255));return;}
 let pose={...u},clip=null;
 const beat=stage.tanneryBeat,active=scene==='tannery'&&beat?.epoch===epoch&&!quest.scouted;
 if(u.id==='jamal'&&active){
  const p=Math.min(1,(performance.now()-beat.at)/stage.scoutTiming[beat.phase]),vat=stage.vat,sub=[vat[0],vat[1]+46],yard=stage.scoutYard;
  const between=(a,b,p)=>a.map((v,i)=>v+(b[i]-v)*p);
  let pos=yard;
  if(beat.phase==='delivery'){pos=between([u.x,u.y],sub,Math.min(1,p*1.65));pose.dir='up';pose.step=p<.6;}
  if(beat.phase==='dump')pos=sub;
  if(beat.phase==='escape'){pos=between(sub,yard,p);pose.dir='right';pose.step=true;}
  if(beat.phase==='sap')pos=[yard[0]+Math.sin(p*Math.PI)*24,yard[1]];
  if(beat.phase==='dump'||beat.phase==='delivery'&&p>=.6)clip={x:vat[0]-16,y:vat[1]-12+40,w:32,h:23};
  pose.x=pos[0];pose.y=pos[1];pose.anim=p*.9;
 }
 if(scene==='bathroom'&&u.id==='jamal'&&!quest.jamalRescued&&(quest.bathStarted||stage.bathAmbush?.epoch===epoch)){
  pose.x=328;pose.y=171;pose.dir='down';pose.step=null;clip={x:306,y:139,w:44,h:36};
 }
 if(!clip && !airborne)
  walkingShadow(pose,scenes[scene]?.lights,nativeScenePixel,40);
 sprite(pose.id,pose.x,pose.y+40-(pose.lunge?Math.sin(pose.lunge/.22*Math.PI)*5:0),pose.dir,pose.step?pose.anim:null,clip,pose.opacity??1);
 if(!clip&&!airborne)walkingGlints(pose,nativeScenePixel,true);
}
function drawFieldWalls(){
 const walls=NATIVE_ART.foregroundWalls?.[scene];
 if(walls)for(const [x,y,w,h] of walls)Native.crop(scene,x,y+40,x,y,w,h);
}
function drawChapterWorld(){
 const stage=NextChapter.nativeStage();
 if(scene==='western_star'&&quest.voyagePezzack&&!quest.scimitarDisposed){
  const closing=stage.approach?.epoch===epoch,p=quest.voyageBoardingWon?1:closing?Math.min(1,(performance.now()-stage.approach.at)/1450):0,q=p*p*(3-2*p),f=Math.round(q*11);
  Native.blit('chapter-2-scene',Math.round(154+308*q-104),Math.round(40+50+113*q-160+Math.sin(clock*1.9)*2),(f%4)*208,Math.floor(f/4)*160,208,160,255,true);
 }
 window.DinyarRecon?.drawPostern(nativeCanvas());window.DinyarRecon?.drawCellVision(nativeCanvas());
 KantariaArc.drawCell(nativeCanvas(),false);
 window.IlniusFountain?.drawRite(nativeCanvas(),clock);
 window.SkadiParley?.drawDiversion(nativeCanvas(),clock);
 if(quest.chapter3)drawCompactOffice();
 PoliticalMovement.drawWatch(nativeCanvas());
 nativeStoryEffects(nativeCanvas(),clock,nativeStoryScenery);
 drawNativeExecutionPikes(nativeCanvas());drawChurchEffectsBeforeActors();
 const npcs=[...campaignNPCs()],captive=PresentationPolish.captivePoints()[0];
 if(captive&&!npcs.some(u=>u.id==='riley'))npcs.push({id:'riley',x:captive.x,y:captive.y});
 const actors=[...units.map(u=>({...listeningPose(window.VyreWish?.stagePose(u)||window.MolthuneCoffin?.scoutPose(u)||window.IlniusFountain?.stagePose(u)||u),party:true})),...npcs,...townsfolk()].map(u=>{
  if(quest.chapter3)u=NextArc.compactPose(NextArc.sermonPose(u));
  u=DebtsRumors.doorPose(LastStand.jailPose(LastStand.tavernPose(u)));
  return FortArc.scoutPose(ChurchArc.ritualPose(PoliticalMovement.fieldPose(u)));
 });
 const foregroundY=scenes[scene]?.foregroundY;
 if(foregroundY!=null)actors.push({y:foregroundY,foreground:true});
 for(let u of sortWorldActors(actors)){
  if(u.foreground){drawFieldWalls();continue;}
  if(u.id==="freya"&&(LastStand.mountedFinish()||PoliticalMovement.mountedVisible()))continue;u=courtPresentationPose(u);const air=window.MolthuneCoffin?.flightPose(u.party?units.find(original=>original.id===u.id):u)||window.DinyarRecon?.departurePose(u);if(air)u={...u,x:u.x+air.x,y:u.y+air.y,opacity:(u.opacity??1)*air.opacity};if(typeof u.variant==="number")drawCitizen(u);else if(u.party)chapterActor(u,stage,!!air);else drawChapterNPC(u);}
 if(scene==='molthune_remorhaz_slope')window.MolthuneCoffin?.drawCarry(nativeCanvas());
 window.IlniusFountain?.drawStrike(nativeCanvas());
 if(quest.chapter3)drawChapterThreeProps();
 KantariaArc.drawCell(nativeCanvas(),true);
 drawLastStandProps();drawPoliticalProps();drawChurchProps();ArmoryArc.effects(nativeCanvas(),clock);FortArc.effects(nativeCanvas(),clock);CourtArc.effects(nativeCanvas(),clock);DisruptionArc.effects(nativeCanvas(),clock);nativeStoryEffects(nativeCanvas(),clock);window.DinyarRecon?.drawDeparture(nativeCanvas());
 const beat=stage.tanneryBeat;
 if(scene==='tannery'&&quest.ownerDeal&&!quest.payroll){box(448,199,16,10,'#8b653f');box(454,199,3,10,'#dfbb68');}
 if(scene==='tannery'&&beat?.epoch===epoch){
  const p=Math.min(1,(performance.now()-beat.at)/stage.scoutTiming[beat.phase]);
  if(beat.phase==='dump')for(let i=0;i<9;i++){const q=clamp((p-.14-i*.023)/.58,0,1);if(q>0&&q<1)box(281-(38+i*2)*q,40+211-15*Math.sin(q*Math.PI)+8*q+i%3*2,3+i%2,2,i%3?'#876141':'#c1a275');}
  if(beat.phase==='bolt'&&p<1)line(488+(405-488)*p,40+143+(282-143)*p,488+(405-488)*p-9,40+143+(282-143)*p+5,'#d8c3a0',2);
 }
}
function drawCitizen(u){
 const cue=u.paleStep;
 if(cue)u={...u,x:u.x+cue.dx,y:u.y+cue.dy,dir:cue.dir};
 if(scene==='egorian_bellflower_barge'&&['citizen-barge-1','citizen-barge-2'].includes(u.id)){
  const model=NATIVE_ART.bellflowerCaptives,row=model.variants.indexOf(u.variant),frame=u.step?1+Math.floor((u.anim||0)*2)%2:0;
  if(row<0)throw Error('Unknown Bellflower captive variant');
  Native.blit(model.atlas,Math.round(u.x-32),Math.round(u.y+40-64),frame*64,row*64,64,64,Math.round((u.sermonOpacity??1)*255));return;
 }
 if(u.pose==='prone'&&u.id==='citizen-discharge-thrower'){Native.blit(NATIVE_ART.citizenProne,Math.round(u.x-32),Math.round(u.y+40-32),0,0,64,64);return;}
 const row=u.variant%8,frame=u.dir==='up'?3:['left','right'].includes(u.dir)?4:u.step?1+Math.floor((u.anim||0)*2)%2:0;
 const lift=citizenFooting(u,nativeScenePixel,40);
 const left=u.dir==='left'&&NATIVE_ART.citizenLeft;Native.blit(left||'citizen-world',Math.round(u.x-32),Math.round(u.y+40-64)-lift,left?0:frame*64,row*64,64,64,Math.round((u.sermonOpacity??1)*255));
 if(cue?.clap!==undefined)Native.blit('pale-stage',u.x-16,u.y,192+(cue.clap%2)*32,64+Math.floor(cue.clap/2)*32,32,32);
}
function drawChapterThreeProps(){
 const state=NextArc.nativeStage(),ss=state.sermonStage;
 if(scene==='longacre_square'&&ss?.epoch===epoch&&ss.helm)Native.blit('chapter-3-props',288,147,0,0,128,96);
 if(scene==='longacre_square'&&quest.deputiesReported&&!quest.chapter4){for(const [x,y] of [[522,266],[531,260],[536,269],[527,272]]){box(x,y+40,5,3,'#dfc799');line(x,y+40,x+5,y+43,'#a68958',1);}}
}
function drawCompactOffice(){
 if(scene!=='scarlet_manor')return;
 const state=NextArc.nativeStage(),cs=state.compactStage;
 Native.blit('chapter-3-props',264,197,128,0,128,96);
 const curtain=cs?.curtain,progress=curtain?clamp((performance.now()-curtain.start)/state.curtainDuration,0,1):0,open=curtain?(curtain.opening?progress:1-progress):0,side=Math.round(30*(1-open));
 if(side){Native.blit('chapter-3-props',442,104,290,8,side,79);Native.blit('chapter-3-props',502-side,104,350-side,8,side,79);}
 if(cs?.embersAt!==null&&cs?.embersAt!==undefined){const age=(performance.now()-cs.embersAt)/700;if(age<1)for(let i=0;i<5;i++)box(328+(i-2)*(3+age*3),40+221-24-age*(10+i*2),2,2,i%2?'#d77a39':'#f5ba66');}
}
function drawLastStandProps(){
 const st=LastStand.nativeStage(),jail=st.jailBeat,tavern=st.tavernBeat;
 if(scene==='last_stand'&&tavern?.epoch===epoch&&tavern.phase==='pan'){
  const p=clamp((performance.now()-tavern.start)/st.panDuration,0,1),x=302+26*p,y=40+218+48*p-24*Math.sin(p*Math.PI),a=p*8;
  box(x-4,y-4,8,8,'#797479');box(x-3,y-3,6,6,'#38343a');line(x,y,x+Math.cos(a)*12,y+Math.sin(a)*12,'#797479',2);
 }
 if(scene==='longacre_cells')for(const x of [311,327,342])line(x,146,x,234,'#5b5547',4);
 if(scene==='longacre_jail'){
  const ride=st.mountedPose();
  if(ride)Native.blit('chapter-4-mounted',Math.round(ride.x-128),Math.round(40+ride.y-128),ride.frame*256,0,256,128);
  const broken=quest.bolgartSecured||jail?.phase==='charge'||jail?.phase==='breakout'&&(performance.now()-jail.start)/st.breakoutDuration>=.4;
  if(broken)for(const [x,y,angle] of [[-10,-4,.4],[9,6,-.8],[-1,10,.12]])line(120+x-8*Math.cos(angle),304+y-8*Math.sin(angle),120+x+8*Math.cos(angle),304+y+8*Math.sin(angle),'#795139',3);
 }
 const breach=DebtsRumors.nativeStage();
 if(scene==='longacre_church_front'&&breach.breach?.epoch===epoch){const p=clamp((performance.now()-breach.breach.at)/breach.breachDuration,0,1),[x,y]=breach.door;
  if(p>=.6){box(x-9,y+40-16,18,12,'#171011');for(const [dx,dy] of [[-7,3],[3,6],[9,0]])box(x+dx-5,y+40+dy,10,2,'#72513a');}
  if(p<.5){const q=p*2,sx=350-30*q,sy=40+142-30*q;box(sx,sy,5,4,'#90b463');box(sx+1,sy+1,2,2,'#d6df96');}
  else if(p<1)for(let i=0;i<9;i++)box(x+(i-4)*(2+(p-.5)*8),40+y-10+i%3*4+(p-.5)*18,3,2,i%3?'#ab7950':'#afc372');
 }
}
function drawPoliticalProps(){
 if(!quest.chapter6)return;
 const st=PoliticalMovement.nativeStage();
 if(PoliticalMovement.soloWatch())text(17,39,'Evening watch - JMal alone');
 if(scene==='gramel_gate'&&st.arrestBeat?.epoch===epoch){const p=clamp((performance.now()-st.arrestBeat.start)/540,0,1);if(p<1){const x=484-76*p,y=40+212+35*p-18*Math.sin(p*Math.PI),a=p*9;box(x-6,y-4,12,8,'#1f1815');line(x-8*Math.cos(a),y-8*Math.sin(a),x+8*Math.cos(a),y+8*Math.sin(a),'#987456',2);}}
}

let scoredBattle=null,scoredVariant=0,scoredCue="combat-1";
function nativeMusicCue(){
  if(["boot","title","menu"].includes(mode))return "title";
  if(mode==="selection")return "selection";
  if(briefingOpen)return "briefing";
  if(battle){
    if(battle.kind==="temple")return "silver-star-battle";
    if(scoredBattle!==battle){
      scoredBattle=battle;
      scoredVariant=(scoredVariant+1)%3;
      scoredCue=NATIVE_ART.battleThemes?.[battle.kind]||"combat-"+(scoredVariant+1);
    }
    return scoredCue;
  }
  if(scene==="senara_graveyard"&&window.SenaraGraveyard?.hush?.())return "senara-hush";
  if(scene==="egorian_feud_salon"&&quest.sethicFinanceComplete&&!quest.paleBallComplete)return "city";
  if(scene==="vyre_wish_room"&&window.VyreWish?.wishStarted?.())return "sanctuary";
  // Keep the Covenant theme from the first plan card through El Guapo's invitation.
  if(scene==="barleybridge_approach"&&quest.barleybridgeScoutComplete&&(journeyOpen||quest.barleybridgePlanReviewed))return "covenant";
  if(scene==="menador_pass"&&window.Menador?.twinsStory?.())return "remesiana";
  return NATIVE_ART.musicAliases?.[scene]||(NATIVE_ART.musicCues.includes(scene)?scene:"ambient");
}
/* The small Canvas subset used by the original church effects. */
function nativeCanvasRegions(clip,left,top,right,bottom,paint){
 if(!clip){paint(Math.ceil(left),Math.ceil(top),Math.ceil(right),Math.ceil(bottom));return;}
 left=Math.max(0,Math.ceil(left),clip?Math.ceil(clip.l):0);top=Math.max(0,Math.ceil(top),clip?Math.ceil(clip.t):0);right=Math.min(640,Math.ceil(right),clip?Math.ceil(clip.r):640);bottom=Math.min(480,Math.ceil(bottom),clip?Math.ceil(clip.b):480);if(right<=left||bottom<=top)return;
 if(!clip?.rows){paint(left,top,right,bottom);return;}
 let bands=new Map();for(let y=top;y<bottom;y++){const next=new Map();for(const [a,b]of clip.rows[y]||[]){const l=Math.max(a,left),r=Math.min(b,right);if(r<=l)continue;const key=l+','+r,old=bands.get(key),band=old||[l,y,r,y+1];band[3]=y+1;next.set(key,band);}for(const [key,band]of bands)if(!next.has(key))paint(...band);bands=next;}for(const band of bands.values())paint(...band);
}
function nativeCanvasPolygonClip(points,previous){
 const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),bounds={l:Math.max(0,Math.min(...xs)),r:Math.min(640,Math.max(...xs)),t:Math.max(0,Math.min(...ys)),b:Math.min(480,Math.max(...ys))};if(!points.length||!xs.every(Number.isFinite)||!ys.every(Number.isFinite))throw Error('Invalid native clip path');
 const rectangle=points.length===5&&new Set(xs).size===2&&new Set(ys).size===2&&points.every((p,i)=>!i||p[0]===points[i-1][0]||p[1]===points[i-1][1]);if(rectangle&&!previous?.rows)return{l:Math.max(bounds.l,previous?.l??0),r:Math.min(bounds.r,previous?.r??640),t:Math.max(bounds.t,previous?.t??0),b:Math.min(bounds.b,previous?.b??480)};
 const rows=[];for(let y=Math.max(0,Math.floor(bounds.t));y<Math.min(480,Math.ceil(bounds.b));y++){const hits=[],scan=y+.5;for(let i=1;i<points.length;i++){if(!points[i][2])continue;const a=points[i-1],b=points[i];if((a[1]<=scan&&b[1]>scan)||(b[1]<=scan&&a[1]>scan))hits.push(a[0]+(scan-a[1])*(b[0]-a[0])/(b[1]-a[1]));}hits.sort((a,b)=>a-b);const spans=[];for(let i=0;i+1<hits.length;i+=2){const l=Math.ceil(hits[i]-.5),r=Math.ceil(hits[i+1]-.5);nativeCanvasRegions(previous,l,y,r,y+1,(a,t,b)=>{if(b>a)spans.push([a,b]);});}rows[y]=spans;}return{...bounds,l:Math.max(bounds.l,previous?.l??0),r:Math.min(bounds.r,previous?.r??640),t:Math.max(bounds.t,previous?.t??0),b:Math.min(bounds.b,previous?.b??480),rows};
}
const document={createElement(type){if(type!=='canvas')throw Error('Unsupported native source element '+type);const image={width:0,height:0},view={nativeOffscreen:image,filter:'none'};image.getContext=kind=>{if(kind!=='2d')throw Error('Unsupported native source context');return view;};return image;}};
const SceneLayers={foreground(g,image,options={}){if(!image?.nativeScene||image.width!==640||image.height!==400||!options.contain)throw Error('Unsupported native source foreground');if(g.nativeOffscreen){if(g.nativeOffscreen.width!==640||g.nativeOffscreen.height!==400||g.filter!=='grayscale(1) brightness(1.85)')throw Error('Unsupported native offscreen scene/filter');Object.assign(g.nativeOffscreen,{nativeScene:image.nativeScene,nativeFilter:g.filter});return;}g.drawImage(image,0,0,640,400);}};
function nativeCanvas(offsetY=40){
 let solidStyle,solidColor;
 let state={a:1,b:0,c:0,d:1,x:0,y:offsetY,fill:'#fff',stroke:'#fff',alpha:1,width:1,composite:'source-over'},stack=[],path=[];
 const point=(x,y)=>[state.a*x+state.c*y+state.x,state.b*x+state.d*y+state.y];
 const color=value=>{let s=String(value);const m=s.match(/^rgba?\(([^)]+)\)/);if(m){const a=m[1].split(',').map(Number);return {hex:'#'+a.slice(0,3).map(n=>clamp(Math.round(n),0,255).toString(16).padStart(2,'0')).join(''),alpha:a[3]??1};}if(s==='transparent')return{hex:'#000000',alpha:0};if(s==='white')s='#fff';if(s==='black')s='#000';if(/^#[\da-f]{3,4}$/i.test(s))s='#'+s.slice(1).split('').map(c=>c+c).join('');if(/^#[\da-f]{8}$/i.test(s))return{hex:s.slice(0,7),alpha:parseInt(s.slice(7),16)/255};if(!/^#[\da-f]{6}$/i.test(s))throw Error('Unsupported native color '+s);return{hex:s,alpha:1};};
 const alpha=c=>Math.round(clamp(state.alpha*c.alpha,0,1)*255);
 const stroke=(a,b,c)=>{if(state.clip)throw Error('Clipped native strokes unavailable');return Native.line(Math.round(a[0]),Math.round(a[1]),Math.round(b[0]),Math.round(b[1]),c.hex,Math.round(state.width),alpha(c),state.composite==='lighter'?1:0);};
 const fillPolygon=(points,c)=>{const low=Math.max(0,Math.ceil(Math.min(...points.map(p=>p[1])))),high=Math.min(479,Math.floor(Math.max(...points.map(p=>p[1]))));for(let y=low;y<=high;y++){const hits=[];for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length];if((a[1]<=y&&b[1]>y)||(b[1]<=y&&a[1]>y))hits.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]));}hits.sort((a,b)=>a-b);for(let i=0;i+1<hits.length;i+=2)nativeCanvasRegions(state.clip,Math.ceil(hits[i]),y,Math.floor(hits[i+1])+1,y+1,(l,t,r)=>Native.line(l,t,r-1,t,c.hex,1,alpha(c),state.composite==='lighter'?1:0));}};
 const fillLinear=(b,left,top,right,bottom)=>{const vertical=Math.abs(b.x1-b.x0)<1e-7,horizontal=Math.abs(b.y1-b.y0)<1e-7;if(!vertical&&!horizontal)throw Error('Unsupported diagonal native gradient');if(b.stops.length<2)throw Error('Native gradient needs color stops');const stops=b.stops.map(s=>({...s,c:color(s.value)})),lo=Math.max(0,Math.floor(vertical?top:left)),hi=Math.min(vertical?480:640,Math.ceil(vertical?bottom:right));for(let n=lo;n<hi;n++){const p=clamp((n+.5-(vertical?b.y0:b.x0))/((vertical?b.y1-b.y0:b.x1-b.x0)||1),0,1);let upper=stops.findIndex(s=>s.position>=p);if(upper<0)upper=stops.length-1;const z=stops[upper],a=stops[Math.max(0,upper-1)],f=clamp((p-a.position)/(z.position-a.position||1),0,1);const rgb=[0,2,4].map(i=>Math.round(parseInt(a.c.hex.slice(i+1,i+3),16)*(1-f)+parseInt(z.c.hex.slice(i+1,i+3),16)*f)),hex='#'+rgb.map(v=>v.toString(16).padStart(2,'0')).join(''),alpha=Math.round(state.alpha*(a.c.alpha*(1-f)+z.c.alpha*f)*255);{const x=vertical?Math.floor(left):n,y=vertical?n:Math.floor(top),w=vertical?Math.ceil(right-left):1,h=vertical?1:Math.ceil(bottom-top);nativeCanvasRegions(state.clip,x,y,x+w,y+h,(l,t,r,b)=>Native.box(l,t,r-l,b-t,hex,alpha));}}};
 // Keep methods from retaining the canvas through a closure. QuickJS can
 // release the entire object when the layer finishes drawing.
 return {
  save(){stack.push({...state});},restore(){if(stack.length)state=stack.pop();},translate(x,y){const p=point(x,y);state.x=p[0];state.y=p[1];},rotate(r){const cs=Math.cos(r),sn=Math.sin(r),{a,b,c,d}=state;Object.assign(state,{a:a*cs+c*sn,b:b*cs+d*sn,c:c*cs-a*sn,d:d*cs-b*sn});},scale(x,y){state.a*=x;state.b*=x;state.c*=y;state.d*=y;},
  get globalCompositeOperation(){return state.composite;},set globalCompositeOperation(value){if(!['source-over','lighter'].includes(value))throw Error('Unsupported native composite '+value);state.composite=value;},
  get filter(){return state.filter||'none';},set filter(v){if(v!=='none'&&!/^(?:saturate|grayscale)\([\d.]+\) brightness\([\d.]+\)$/.test(v))throw Error('Unsupported native image filter '+v);state.filter=v;},
  get fillStyle(){return state.fill;},set fillStyle(v){state.fill=v;},get strokeStyle(){return state.stroke;},set strokeStyle(v){state.stroke=v;},get globalAlpha(){return state.alpha;},set globalAlpha(v){state.alpha=v;},get lineWidth(){return state.width;},set lineWidth(v){state.width=v;},
  createLinearGradient(x0,y0,x1,y1){const a=point(x0,y0),b=point(x1,y1);return{nativeLinear:true,x0:a[0],y0:a[1],x1:b[0],y1:b[1],stops:[],addColorStop(position,value){this.stops.push({position,value});this.stops.sort((a,b)=>a.position-b.position);}};},
  createRadialGradient(x0,y0,r0,x1,y1,r1){const p=point(x1,y1);return{nativeGradient:true,x:p[0],y:p[1],inner:r0,outer:r1,scaleX:Math.hypot(state.a,state.b),scaleY:Math.hypot(state.c,state.d),stops:[],addColorStop(position,value){this.stops.push({position,value});this.stops.sort((a,b)=>a.position-b.position);}};},
  fillRect(x,y,w,h){
   // Dust, embers and other unrotated solids need only two transformed corners.
   // Round both edges after translation, just like the general path below.
   if(state.b===0&&state.c===0&&!state.clip&&typeof state.fill==='string'){
    if(solidStyle!==state.fill){solidColor=color(state.fill);solidStyle=state.fill;}
    const x0=Math.round(state.a*x+state.x),x1=Math.round(state.a*(x+w)+state.x);
    const y0=Math.round(state.d*y+state.y),y1=Math.round(state.d*(y+h)+state.y);
    Native.box(Math.min(x0,x1),Math.min(y0,y1),Math.abs(x1-x0),Math.abs(y1-y0),solidColor.hex,alpha(solidColor),state.composite==='lighter'?1:0);
    return;
   }
   const points=[point(x,y),point(x+w,y),point(x+w,y+h),point(x,y+h)],left=Math.min(...points.map(p=>p[0])),top=Math.min(...points.map(p=>p[1])),right=Math.max(...points.map(p=>p[0])),bottom=Math.max(...points.map(p=>p[1]));if(state.fill?.nativeLinear){fillLinear(state.fill,left,top,right,bottom);return;}if(state.fill?.nativeGradient){const b=state.fill,lastIndex=b.stops.length-1;if(![2,3].includes(b.stops.length)||b.stops[0].position!==0||b.stops[lastIndex].position!==1)throw Error('Unsupported native gradient stops');const first=color(b.stops[0].value),last=color(b.stops[lastIndex].value),args=[Math.round(b.x),Math.round(b.y),Math.round(b.inner),Math.max(1,Math.round(b.outer)),first.hex,alpha(first),last.hex,alpha(last),Math.floor(left),Math.floor(top),Math.ceil(right-left),Math.ceil(bottom-top),state.composite==='lighter'?1:0];if(b.stops.length===3){const stop=b.stops[1],position=Math.round(stop.position*1000),middle=color(stop.value);if(!Number.isFinite(position)||position<=0||position>=1000)throw Error('Unsupported native gradient midpoint');args.push(position,middle.hex,alpha(middle));}if(Math.abs((b.scaleX??1)-1)>1e-7||Math.abs((b.scaleY??1)-1)>1e-7){if(args.length!==16)throw Error('Scaled native gradient requires three stops');args.push(Math.max(1,Math.round(b.scaleX*1000)),Math.max(1,Math.round(b.scaleY*1000)));}if(!state.clip){Native.radial(...args);return;}nativeCanvasRegions(state.clip,left,top,right,bottom,(l,t,r,b)=>{const clipped=args.slice();clipped.splice(8,4,l,t,r-l,b-t);Native.radial(...clipped);});return;}const c=color(state.fill);if(Math.abs(state.b)<1e-7&&Math.abs(state.c)<1e-7)nativeCanvasRegions(state.clip,Math.round(left),Math.round(top),Math.round(right),Math.round(bottom),(l,t,r,b)=>Native.box(l,t,r-l,b-t,c.hex,alpha(c),state.composite==='lighter'?1:0));else fillPolygon(points,c);},
  beginPath(){path=[];},moveTo(x,y){path.push([...point(x,y),false]);},lineTo(x,y){path.push([...point(x,y),true]);},quadraticCurveTo(cx,cy,x,y){if(!path.length)throw Error('Native curve without start');const a=path[path.length-1],c=point(cx,cy),b=point(x,y),steps=Math.max(8,Math.ceil((Math.hypot(a[0]-c[0],a[1]-c[1])+Math.hypot(c[0]-b[0],c[1]-b[1]))/3));for(let i=1;i<=steps;i++){const t=i/steps,s=1-t;path.push([s*s*a[0]+2*s*t*c[0]+t*t*b[0],s*s*a[1]+2*s*t*c[1]+t*t*b[1],true]);}},closePath(){if(path.length){let i=path.length-1;while(i>0&&path[i][2])i--;path.push([path[i][0],path[i][1],true]);}},rect(x,y,w,h){this.moveTo(x,y);this.lineTo(x+w,y);this.lineTo(x+w,y+h);this.lineTo(x,y+h);this.closePath();},
  clip(){state.clip=nativeCanvasPolygonClip(path,state.clip);},
  ellipse(x,y,rx,ry,rotation,start,end,anticlockwise=false){let span=end-start;if(anticlockwise&&span>0)span-=Math.PI*2;const steps=Math.max(8,Math.ceil(Math.abs(span)*8));for(let i=0;i<=steps;i++){const a=start+span*i/steps,dx=Math.cos(a)*rx,dy=Math.sin(a)*ry,px=x+dx*Math.cos(rotation)-dy*Math.sin(rotation),py=y+dx*Math.sin(rotation)+dy*Math.cos(rotation);if(i)this.lineTo(px,py);else this.moveTo(px,py);}},arc(x,y,r,start,end,anticlockwise=false){this.ellipse(x,y,r,r,0,start,end,anticlockwise);},
  stroke(){const c=color(state.stroke);for(let i=1;i<path.length;i++)if(path[i][2])stroke(path[i-1],path[i],c);},strokeRect(x,y,w,h){const old=path;this.beginPath();this.rect(x,y,w,h);this.stroke();path=old;},fill(){fillPolygon(path,color(state.fill));},
  drawImage(im,...args){if(im?.nativeTransformAtlas){
   if(args.length!==4)throw Error('Native transformed image arguments');const [x,y,w,h]=args,det=state.a*state.d-state.b*state.c;
   if(![x,y,w,h,state.a,state.b,state.c,state.d,state.x,state.y,im.nativeWidth,im.nativeHeight,im.nativeAngleMin,im.nativeAngleStep,im.nativeAngleCount].every(Number.isFinite)||!Number.isInteger(im.nativeAngleCount)||im.nativeAngleCount<1||im.nativeAngleStep<=0||Math.abs(x+im.nativeWidth/2)>.001||Math.abs(y+im.nativeHeight)>.001||Math.abs(w-im.nativeWidth)>.001||Math.abs(h-im.nativeHeight)>.001||Math.abs(Math.abs(det)-1)>.001||Math.abs(state.a*state.a+state.b*state.b-1)>.001||Math.abs(state.c*state.c+state.d*state.d-1)>.001||Math.abs(state.a*state.c+state.b*state.d)>.001||(state.filter&&state.filter!=='none')||(state.composite&&state.composite!=='source-over')||(state.clip&&![state.clip.l,state.clip.t,state.clip.r,state.clip.b].every(Number.isFinite)))throw Error('Unsupported native transformed image geometry');
   const angle=Math.atan2(-state.c,state.d),fraction=(angle-im.nativeAngleMin)/im.nativeAngleStep;if(fraction<-.5||fraction>im.nativeAngleCount-.5)throw Error('Unsupported native transformed image angle');
   const frame=clamp(Math.round(fraction),0,im.nativeAngleCount-1)+(det<0?im.nativeAngleCount:0),cell=im.nativeCell,dx=Math.round(state.x-cell/2),dy=Math.round(state.y-cell+1+(im.nativeRotateInset||0)),q=state.clip,l=q?Math.max(dx,Math.ceil(q.l)):dx,t=q?Math.max(dy,Math.ceil(q.t)):dy,r=q?Math.min(dx+cell,Math.floor(q.r)):dx+cell,b=q?Math.min(dy+cell,Math.floor(q.b)):dy+cell;
   if(r>l&&b>t)Native.blit(im.nativeTransformAtlas,l,t,frame%im.nativeColumns*cell+l-dx,Math.floor(frame/im.nativeColumns)*cell+t-dy,r-l,b-t,Math.round(state.alpha*255));return;
  }if(im?.nativeFlyer){if(args.length!==4||state.clip||Math.abs(state.a-state.d)>1e-7||Math.abs(state.b+state.c)>1e-7||Math.abs(Math.hypot(state.a,state.b)-1)>1e-7)throw Error('Unsupported native flyer transform');const [x,y,w,h]=args,m=im.nativeFlyer,row=m.widthStep?Math.round((w-m.widths[0])/m.widthStep):m.widths.indexOf(w),angle=Math.atan2(state.b,state.a);if(row<0||row>=m.widths.length||(m.widthStep&&(w<m.widths[0]-1e-7||w>m.widths[m.widths.length-1]+1e-7))||Math.abs(h-w*im.height/im.width)>1e-7||angle<m.angles[0]-1e-7||angle>m.angles[m.angles.length-1]+1e-7)throw Error('Unsupported native flyer size or angle');const col=m.angles.length===1?0:clamp(Math.round((angle-m.angles[0])/(m.angles[1]-m.angles[0])),0,m.angles.length-1),center=point(x+w/2,y+h/2);Native.blit(m.atlas,Math.round(center[0]-m.cell/2),Math.round(center[1]-m.cell/2),m.widthStep?row%(m.columns||1)*m.cell:col*m.cell,m.widthStep?Math.floor(row/(m.columns||1))*m.cell:row*m.cell,m.cell,m.cell,Math.round(state.alpha*255));return;}if(im?.nativeFrames){if(args.length!==8)throw Error('Native frame crop arguments');const [sx,sy,sw,sh,x,y,w,h]=args,index=im.nativeFrames.findIndex(f=>f.x===sx&&f.y===sy&&f.w===sw&&f.h===sh&&w===(f.nativeWidth??im.nativeWidth)&&h===(f.nativeHeight??im.nativeHeight)&&!!f.nativeFlip===(state.a<0));if(index<0||Math.abs(state.a)!==1||state.b||state.c||state.d!==1)throw Error('Unsupported native frame crop');const frame=im.nativeFrames[index],cell=frame.nativeCell||im.nativeCell,fi=frame.nativeIndex??index,columns=frame.nativeColumns||im.nativeColumns,p=point(state.a<0?x+w:x,y);Native.blit(frame.nativeAtlas||im.nativeAtlas,Math.round(p[0]-(cell-w)/2+(frame.nativeShiftX||0)),Math.round(p[1]-(cell-h)/2+(frame.nativeShiftY||0)),fi%columns*cell,Math.floor(fi/columns)*cell,cell,cell,Math.round(state.alpha*255));return;}if(im?.nativeScene){let sx=0,sy=0,sw=im.width,sh=im.height,x,y,w,h;if(args.length===8)[sx,sy,sw,sh,x,y,w,h]=args;else if(args.length===4)[x,y,w,h]=args;else if(args.length===2){[x,y]=args;w=sw;h=sh;}else throw Error('Native scene crop arguments');if(Math.abs(sw-w)>.001||Math.abs(sh-h)>.001||Math.abs(state.a-1)>.001||Math.abs(state.d-1)>.001||state.b||state.c)throw Error('Unsupported scaled scene crop');const p=point(x,y);const filter=(state.filter||im.nativeFilter||'none').match(/^(saturate|grayscale)\(([\d.]+)\) brightness\(([\d.]+)\)$/);nativeCanvasRegions(state.clip,p[0],p[1],p[0]+sw,p[1]+sh,(l,t,r,b)=>Native.crop(im.nativeScene,Math.round(l),Math.round(t),Math.round(sx+l-p[0]),Math.round(sy+t-p[1]),Math.round(r-l),Math.round(b-t),Math.round(state.alpha*255),filter?Math.round((filter[1]==='grayscale'?1-Number(filter[2]):Number(filter[2]))*1000):1000,filter?Math.round(Number(filter[3])*1000):1000));return;}const [x,y,w,h]=args;if(!im?.nativeAtlas)throw Error('Unsupported native effect image');const size=im.nativeCell,p=point(x,y);Native.blit(im.nativeAtlas,Math.round(p[0]-(size-w)/2),Math.round(p[1]-(size-h)/2),0,0,size,size,Math.round(state.alpha*255));}
 };
}

window.CombatArt={phase:combatPresentationPhase};
function drawChurchEffectsBeforeActors(){if(!quest.chapter7)return;if(!NativeSpellEffects.churchBreach(nativeCanvas(),clock))ChurchArc.effects(nativeCanvas(),clock);}
function drawChurchProps(){if(!quest.chapter7)return;ChurchArc.drawAssassinStrike(nativeCanvas());}
function drawChurchSupport(measure=false){
 if(!battle?.kind.startsWith('church_'))return;
 const a=battle.animation;
 if(!a?.title)text(110,battleHeadingY(),'CIMRI FLANK',UI.label);
 const fighter=a?.actor.id==='cimri'?a.actor:a?.target?.id==='cimri'?a.target:null;
 if(fighter){
  const v=battlePosition(fighter),pose=cimriPose(fighter,v);
  nativeScenePixel(v.x-16,v.y-2,33,3,'#0a0609',.59);
  Native.blit('chapter-7-combat-support',v.x-32,v.y-64,pose.frame*64,pose.left?64:0,64,64);
 }
 if(a?.actor.id==='kuribu'||measure&&battle.kind==='church_sanctuary')Native.blit('chapter-7-combat-support',458,90-64,192,64,64,64);
 const rigid=battle.paralyzed&&ChurchArc.drawParalysis(nativeCanvas(0),clock);
 // Clear the forward tip of Freya’s naginata and Lacall’s target brackets.
 if(rigid)text(rigid.x-19,rigid.y-113,'PARALYZED','#b4dcff','#120d17');
}


function courtPresentationPose(u){const p=CourtArc.escapePose(u);return p?{...u,x:u.x+p.x,y:u.y+p.y,opacity:(u.opacity??1)*p.opacity,escapeTilt:p.tilt||0}:u;}
