/* Native controller adapter for the browser's unchanged ChapterMapPreview. */
function nativeOpenPlanMap(id,arrival,index=0){
 const entry=NATIVE_ART.planningMaps.find(item=>item.id===id);
 if(!entry)throw Error('Unknown native planning map '+id);
 ChapterMapPreview.select(id,arrival);overlay={kind:'planmap',id,index};
}
function nativePlanningKey(b){
 const o=overlay;if(!o)return false;
 if(o.kind==='details'&&!battle&&mode==='game'&&quest.barleybridgePlanReviewed&&b===4){overlay={kind:'planning',index:0};return true;}
 if(!['planning','planmap','planinfo','planjournal'].includes(o.kind))return false;
 if(o.kind==='planning'){
  if(b===5||b===9){overlay={kind:'details',page:0};return true;}
  if(b<4)o.index=(o.index+(b===0||b===2?-1:1)+NATIVE_ART.planningMaps.length+1)%(NATIVE_ART.planningMaps.length+1);
  if(b===4){if(o.index===0)overlay={kind:'planjournal'};else nativeOpenPlanMap(NATIVE_ART.planningMaps[o.index-1].id,undefined,o.index);}
 }else if(o.kind==='planmap'){
  if(b===5){overlay={kind:'planning',index:o.index};return true;}
  if(b<4)ChapterMapPreview.key({key:['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'][b],preventDefault(){}});
  if(b===6)ChapterMapPreview.togglePaths();
  if(b===4){const stop=ChapterMapPreview.nearbyStop();if(stop?.destination)nativeOpenPlanMap(stop.destination,stop.arrival,o.index);else if(stop?.note)overlay={kind:'planinfo',map:o,title:stop.label,lines:wrap(stop.note),page:0};}
 }else if(o.kind==='planinfo'){
  if(b===5)overlay=o.map;
  else if(b===4){if((o.page+1)*TEXT_PAGE_LINES>=o.lines.length)overlay=o.map;else o.page++;}
 }else if(b===5)overlay={kind:'planning',index:0};
 return true;
}
function drawNativePlanMap(o){
 const entry=NATIVE_ART.planningMaps.find(item=>item.id===o.id);
 Native.background(entry.scene,40);box(0,0,640,40,'#0b1018');text(12,10,ascii(entry.label).slice(0,55));
 const g=nativeCanvas(40);
 // The SDL font uses an11px advance. This adapter is local to the reference viewer.
 g.measureText=s=>({width:ascii(s).length*11});
 g.fillText=(s,x,y)=>{const value=ascii(s),left=g.textAlign==='center'?x-value.length*11/2:x;Native.text(Math.round(left),Math.round(y+40-11),value);};
 ChapterMapPreview.draw(g,{castImages:NATIVE_ART.planningCast});
 box(0,440,640,40,'#0b1018');const stop=ChapterMapPreview.nearbyStop();
 text(12,441,stop?'A: '+ascii(stop.label).slice(0,42):'D-pad: move reference marker');
 text(12,461,'X: paths   B: map list   START: resume');
}
function drawNativePlanning(){
 const o=overlay;if(!o||!['planning','planmap','planinfo','planjournal'].includes(o.kind))return false;
 if(o.kind==='planmap'){drawNativePlanMap(o);return true;}
 if(o.kind==='planinfo'){drawNativePlanMap(o.map);const l=textPanelLayout(o.title,o.lines,o.page);paintTextPanel(l,o.page,l.last?'A / B: Back to map':'A: Next page   B: map');return true;}
 panel(8,8,624,464);
 box(24,48,592,1,UI.border);
 if(o.kind==='planning'){
  text(24,23,'TATHLUM - PLANNING MAPS AND JOURNAL');
  const rows=['Tathlum journal',...NATIVE_ART.planningMaps.map(item=>ascii(item.label))];
  list(rows,o.index,20,62,600,31);
  box(24,408,592,1,UI.border);
  text(24,421,'Reference only. Campaign progress is unchanged.',UI.text);
  text(24,447,'D-pad: choose   A: open   B: Current quest');
 }else{
  text(24,23,'TATHLUM JOURNAL');
  text(440,23,'B: Planning maps',UI.value);
  // Keep the three original plans together. The closing directions
  // are a separate paragraph in the Egorian card.
  let y=63;
  for(const [title,summary] of BarleybridgeScout.planNotes){
   text(24,y,title,UI.label);
   y+=23;
   for(const [i,paragraph] of summary.split('\n\n').entries()){
    if(i)y+=10;
    const rows=wrap(paragraph,i?45:53);
    linesAt(24,y,rows,20,i?UI.value:UI.text);
    y+=20*rows.length;
   }
   y+=16;
  }
 }
}
