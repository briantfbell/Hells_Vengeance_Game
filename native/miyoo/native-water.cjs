'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),acorn=require('acorn');
exports.extend=function(root,sandbox,assets,nativeArt){
 if(nativeArt.waterScenes)throw Error('Native water already installed');
 const source=fs.readFileSync(path.join(root,'art-test/scene-layers.js'),'utf8'),functions=new Map();
 function visit(n){if(!n||typeof n!=='object')return;if(n.type==='FunctionDeclaration')functions.set(n.id.name,source.slice(n.start,n.end));for(const v of Object.values(n))if(Array.isArray(v))v.forEach(visit);else if(v&&typeof v==='object')visit(v);}
 visit(acorn.parse(source,{ecmaVersion:'latest'}));for(const name of ['foreground','channelPath','drawWaterChannels'])if(!functions.has(name))throw Error('Missing original scene water function '+name);
 // Bake the actual browser recipe once. Only the small span table travels
 // in the executable. There is no second random stream or JS work per frame.
 const rows=[];
 const draw=require('node:vm').runInNewContext('('+functions.get('oceanRipples')+')');
 draw((x,y,w,ink,alpha)=>{
  if(![x,y,w,ink,alpha].every(Number.isInteger) || x<0 || y<0 || y>255 || w<1 || w>255 ||
      x+w>256 || ink<1 || ink>3 || alpha<1 || alpha>255)throw Error('Invalid ocean row');
  rows.push([x,y,w,ink,alpha]);
 });
 if(!rows.length || rows.length>1024)throw Error('Ocean tile exceeds bounded row table');
 assets.oceanRows=rows;
 const oceans={},channels={},masks={},lamps={},lightMasks={};
 for(const [id,map]of Object.entries(assets.mapLayers||{})){
  if(map.background?.type==='ocean'){
   const src=map.foreground||assets.maps[id];if(!src?.endsWith('.png')||path.basename(src)!==src)throw Error('Ocean requires existing local foreground '+id);const png=fs.readFileSync(path.join(root,'art-test',src));if(png.toString('hex',0,8)!=='89504e470d0a1a0a')throw Error('Invalid ocean PNG '+src);const background=map.background;if(background.palette?.length!==4||!background.palette.every(c=>/^#[a-f\d]{6}$/i.test(c)))throw Error('Review changed desktop ocean palette '+id);
   const descriptor={source:src,contain:!!map.contain,width:640,height:400,waterline:background.waterline??null,sourceWidth:png.readUInt32BE(16),sourceHeight:png.readUInt32BE(20),sourceSHA256:crypto.createHash('sha256').update(png).digest('hex')};
   const key='water-alpha-'+crypto.createHash('sha256').update(JSON.stringify(descriptor)).digest('hex').slice(0,16);masks[key]=descriptor;oceans[id]={mask:key,palette:background.palette.slice(),speed:background.speed||5};
  }
  if(map.waterChannels)channels[id]={contain:!!map.contain,waterChannels:JSON.parse(JSON.stringify(map.waterChannels)),...(map.waterCurrent?{waterCurrent:JSON.parse(JSON.stringify(map.waterCurrent))}:{})};
 }
 for(const [id,scene]of Object.entries(sandbox.data.scenes)){
  if(!scene.lights?.length)continue;if(scene.lights.length>64||!scene.lights.every(p=>p.length===2&&p.every(Number.isInteger)))throw Error('Review unbounded/fractional source map lamps '+id);
  const src=assets.maps[id];if(!src?.endsWith('.png')||path.basename(src)!==src)throw Error('Map lamps require source PNG '+id);const png=fs.readFileSync(path.join(root,'art-test',src));
  const descriptor={source:src,contain:!!assets.mapLayers?.[id]?.contain,width:640,height:400,lights:JSON.parse(JSON.stringify(scene.lights)),sourceSHA256:crypto.createHash('sha256').update(png).digest('hex')},key='scene-lamps-'+crypto.createHash('sha256').update(JSON.stringify(descriptor)).digest('hex').slice(0,16);
  lightMasks[key]=descriptor;lamps[id]={mask:key,count:scene.lights.length};
 }
 assets.nativeWaterMasks=masks;assets.nativeLightMasks=lightMasks;nativeArt.waterScenes=oceans;nativeArt.waterChannels=channels;nativeArt.mapLamps=lamps;nativeArt.waterInfo={source:'art-test/scene-layers.js',sha256:crypto.createHash('sha256').update(source).digest('hex'),width:640,height:400,tile:256,cacheBytes:640*400+256*256*4,maxLampBytes:64*(4+33*49*4),masks:Object.keys(masks).length,oceanScenes:Object.keys(oceans).length,currentScenes:Object.keys(channels).length,lampScenes:Object.keys(lamps).length,lampMasks:Object.keys(lightMasks).length};
 return '\nconst NativeSourceWater=(()=>{\n'+['foreground','channelPath','drawWaterChannels'].map(n=>functions.get(n)).join('\n')+'\nreturn {drawWaterChannels};})();\n'+String.raw`
// Call immediately after the phase-zero Native.background and before actors/effects.
function nativeWaterBeforeActors(sceneId,t,offsetY=40){
 const m=NATIVE_ART.waterScenes[sceneId];if(!m)return false;
 const x=reduce.matches?0:Math.floor(t*m.speed*.8)%256,y=reduce.matches?0:Math.floor(t*m.speed*.2)%256;
 // The Western Star also composites its pursuing ship behind the foreground;
 // prepare its cached tile/mask at phase zero and under reduced motion too.
 if(x||y||sceneId==='western_star')Native.ocean(m.mask,x,y,...m.palette,offsetY);return true;
}
function nativeWaterChannelsBeforeActors(sceneId,t,offsetY=40){
 const m=NATIVE_ART.waterChannels[sceneId];if(!m)return false;
 NativeSourceWater.drawWaterChannels(nativeCanvas(offsetY),m,null,t,{width:640,height:400,reduced:reduce.matches});return true;
}
function nativeMapLightsBeforeActors(sceneId,t,offsetY=40){
 const m=NATIVE_ART.mapLamps[sceneId];if(!m)return false;if(!reduce.matches)Native.mapLights(m.mask,t,offsetY);return true;
}
`;
};
