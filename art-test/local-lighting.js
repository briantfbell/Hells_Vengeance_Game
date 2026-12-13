// A file: page can draw PNGs but may be unable to sample them with getImageData.
// Store the effects made by the normal renderer in one optional sheet.
// The sheet never blocks startup, changes game state or enters a save.
window.LocalLighting=(()=>{
 const colors=[0x124e9e,0x285d26,0x722ecb];
 function layout(maps){
  const title=[[0,120,100,170,640,368],[440,130,200,180,740,368],
   [0,230,50,60,940,368],[590,230,50,60,990,368],[80,405,500,75,640,548]];
  const battles=new Map(colors.map((tint,i)=>[tint,[i%2*640,Math.floor(i/2)*368]]));
  const groups=new Map(),byScene=new Map();
  let count=0;
  for(const id of Object.keys(maps).sort()){
   const {lights,image}=maps[id];
   if(!lights?.length||!image)continue;
   const key=JSON.stringify([image,lights]);
   if(!groups.has(key)){
    const cells=lights.map(([x,y],index)=>{
     const slot=count++;
     return {x:x-16,y:y-24,index,sx:slot%38*33,sy:736+Math.floor(slot/38)*49};
    });
    groups.set(key,{id,cells});
   }
   byScene.set(id,groups.get(key).cells);
  }
  return {width:1280,height:736+Math.ceil(count/38)*49,title,battles,byScene,groups};
 }
 let sheet,plan;
 function warm(maps){
  if(globalThis.location?.protocol!=='file:'||plan)return;
  plan=layout(maps);
  const im=new Image();
  im.onload=()=>{
   if(im.naturalWidth===plan.width&&im.naturalHeight===plan.height)sheet=im;
  };
  im.src='art-test/local-lighting.png';
 }
 function lamps(id){return sheet&&plan.byScene.get(id);}
 function lamp(g,{sx,sy,x,y}){g.drawImage(sheet,sx,sy,33,49,x,y,33,49);}
 function title(g,alpha){
  if(!sheet)return;
  plan.title.forEach(([x,y,w,h,sx,sy],i)=>{
   g.globalAlpha=alpha(i);
   g.drawImage(sheet,sx,sy,w,h,x,y,w,h);
  });
 }
 function battle(g,tint,h){
  const cell=sheet&&plan.battles.get(tint);
  if(!cell)return false;
  g.drawImage(sheet,cell[0],cell[1],640,368,0,0,640,h);
  return true;
 }
 return {layout,warm,lamps,lamp,title,battle};
})();
