/* Temporary --self-test profile only. Start with checkpoint-ui-v76.json as
 * checkpoint.json and checkpoint-v2.json as slot-1.json. Lowercase loses
 * focus and uppercase restores it. Digits tap the corresponding game button. */
globalThis.TestDone = false;
function check(ok, message) { if (!ok) throw Error(message); }
async function feed(events, frames = 1) {
  globalThis.testEvents = events;
  while (frames-- > 0) await delay(1, true);
}
// Compare whole field poses with the same poses assembled from partial
// draws. Include blank margins, cut-through sprites and translucent figures.
function checkFieldCrops() {
  const frames = [];
  for (const [name, cols, rows] of [
    ['walking',16,7], ['citizen-world',5,8],
    ['chapter-20-plate-walking',16,1], ['chapter-36-jason-world',13,1]
  ]) {
    for (let j=0;j<rows;j++) for (let i=0;i<cols;i++) frames.push([name,64*i,64*j]);
  }
  for (let page=0;page<3;page++) for (const mode of ['full','split']) {
    Native.box(0,0,640,480,'#30405a');
    const cuts = mode==='full' ? [0,64] : [0,3,13,35,53,63,64];
    frames.slice(page*70,(page+1)*70).forEach(([name,sx,sy],i)=>{
      const dx=i%10*64, dy=Math.floor(i/10)*64;
      for (let r=1;r<cuts.length;r++) for (let c=1;c<cuts.length;c++) {
        const x=cuts[c-1], y=cuts[r-1];
        Native.blit(name,dx+x,dy+y,sx+x,sy+y,cuts[c]-x,cuts[r]-y,i%2 ? 166 : 255);
      }
    });
    Native.snapshot('field-'+mode+'-'+page);
  }
  for (const [name,row,count,expected] of [
    ['walking',6,16,'10,8,54,63'], ['citizen-world',7,5,'21,20,43,63'],
    ['chapter-20-plate-walking',0,16,'14,8,50,63'],
    ['chapter-36-jason-world',0,13,'6,4,58,59']
  ]) {
    const b=Native.spriteBounds(name,row,64,count);
    check([b.left,b.top,b.right,b.bottom].join(',')===expected,name+' field bounds');
    check(b.rows.length===128&&b.rows[0]===64&&b.rows[1]===-1,name+' clear top');
  }
  Native.scope('selection');
}
(async () => {
  checkFieldCrops();
  const slot = Native.readSlot(1);
  check(slot && readSave()?.scene === 'guapo_party_boat', 'missing test saves');
  Port.startBoot();
  await feed('4');
  await feed('8711146'); // Pause, Settings, Slots, X
  check(overlay?.kind === 'slot-confirm' && overlay.index === 0, 'Cancel not selected');
  await feed('14'); // D-pad Down and A in the same SDL event batch
  check(Native.readSlot(1) === slot, 'queued A replaced Slot 1 before the choice was visible');
  check(overlay?.kind === 'slot-confirm' && overlay.index === 1, 'replace not selected');
  await feed('45'); // A followed by Back in the same batch
  check(overlay?.kind === 'save-slots' && Native.readSlot(1) === slot, 'Back lost to queued A');
  await feed('61'); // Highlight Replace again and let the frame reach the display
  await feed('4f4'); // An A before focus loss must also be discarded
  check(Native.readSlot(1) === slot, 'inactive confirm replaced Slot 1');
  await feed('a4F4'); // input restored, still inactive
  await feed('x4');
  check(overlay?.kind === 'slot-confirm' && overlay.index === 1 && Native.readSlot(1) === slot,
        'partial regain accepted Menu or A');
  await feed('A5'); // active Back cancels
  check(overlay?.kind === 'save-slots', 'Back after regain');
  await feed('x'); // Menu
  await feed('m2M', 10); // loss of mouse focus never blocks D-pad
  check(!overlay && units[0].x === 312, 'Menu or mouse focus');
  await feed('r'); // hold Right
  await feed('f4r'); // dropped A and Right during focus loss
  const at = clock;
  await feed('R', 6); // real release while away
  await feed('F', 4);
  check(overlay?.kind === 'pause' && !held && clock === at, 'continued while away');
  await feed('5', 18);
  check(!overlay && units[0].x === 328 && !units[0].step, 'stuck Right on return');
  await feed('2', 10);
  check(units[0].x === 312 && !units[0].step, 'fresh direction after release');
  await feed('f');
  check(readSave().position.x === 312 && Native.readSlot(1) === slot, 'checkpoint recovery');
  Native.log('PASS SDL focus, slot overwrite, Menu and held-direction recovery');
  await feed('q');
  throw Error('inactive SDL_QUIT was ignored');
})().catch(e => { Native.log('FAIL ' + e); globalThis.TestFailed = TestDone = true; });
