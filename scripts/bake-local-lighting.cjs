'use strict';
// Optional development tool. Run against a local server with the same checkout.
// Requires playwright-core and a Chromium executable, never used by the game.
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright-core');
async function bake(){
 const [url,executablePath]=process.argv.slice(2);
 if(!url||!executablePath||!/^http:\/\/127\.0\.0\.1:\d+\/?$/.test(url))
  throw Error('Usage: node scripts/bake-local-lighting.cjs http://127.0.0.1:8080/ path-to-chromium');
 const browser=await chromium.launch({executablePath,headless:true});
 try{
  const page=await browser.newPage();
  await page.goto(url);
  await page.waitForFunction(()=>ready&&loadedArtStages.has(0));
  const result=await page.evaluate(async()=>{
   const {width,height,title,battles,groups}=LocalLighting.layout(scenes);
   const dst=document.createElement('canvas');
   dst.width=width;dst.height=height;
   const g=dst.getContext('2d');g.imageSmoothingEnabled=false;
   const masks=TitleScreen.lightMasks();
   if(masks.length!==title.length)throw Error('Missing title masks');
   masks.forEach(({m,x,y},i)=>{
    const [dx,dy,w,h,sx,sy]=title[i];
    if(x!==dx||y!==dy||m.width!==w||m.height!==h)throw Error('Unexpected title geometry');
    g.drawImage(m,sx,sy);
   });
   const painting=art['combat-void-v2.png'];
   for(const [color,[x,y]] of battles){
    const tinted=combatPainting(painting,color);
    if(tinted===painting||tinted.width!==640||tinted.height!==368)throw Error('Unexpected battle painting');
    g.drawImage(tinted,x,y);
   }
   let lights=0;
   for(const {id,cells} of groups.values()){
    scene=id;
    art[id]=await imageLoad(scenes[id].image);
    buildFlicker();
    if(flicker.length!==cells.length)throw Error('Missing light pixels in '+id);
    for(const {index,sx,sy,x,y} of cells){
     const lamp=flicker[index];
     if(lamp.x!==x||lamp.y!==y||lamp.mask.width!==33||lamp.mask.height!==49)throw Error('Unexpected light in '+id);
     g.drawImage(lamp.mask,sx,sy);
     lights++;
    }
   }
   return {width,height,lights,maps:groups.size,encoded:dst.toDataURL('image/png').split(',')[1]};
  });
  const {encoded,...info}=result;
  fs.writeFileSync(path.join(__dirname,'../art-test/local-lighting.png'),Buffer.from(encoded,'base64'));
  console.log(info);
 }finally{await browser.close();}
}
bake().catch(e=>{console.error(e.message);process.exitCode=1;});
