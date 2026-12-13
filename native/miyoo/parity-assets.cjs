'use strict';
// Source artwork/geometry shared by the desktop-parity presentation adapter.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),acorn=require('acorn');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function walk(n,visit){if(!n||typeof n!=='object')return;visit(n);for(const v of Object.values(n))if(Array.isArray(v))v.forEach(x=>walk(x,visit));else if(v&&typeof v==='object')walk(v,visit);}
function gateGeometry(source){
 const found={};walk(acorn.parse(source,{ecmaVersion:'latest'}),n=>{if(n.type==='VariableDeclarator'&&['door','sx','sy'].includes(n.id.name))found[n.id.name]=n.init;});
 const door=found.door;if(door?.type!=='ArrayExpression'||!door.elements.length)throw Error('Source gate polygon unavailable');
 const polygon=door.elements.map(p=>{if(p.type!=='ArrayExpression'||p.elements.length!==2||p.elements.some(v=>v.type!=='Literal'||!Number.isFinite(v.value)))throw Error('Invalid source gate point');return p.elements.map(v=>v.value);});
 const denominator=name=>{const n=found[name];if(n?.type!=='BinaryExpression'||n.operator!=='/'||n.right.type!=='Literal'||!Number.isFinite(n.right.value)||n.right.value<=0)throw Error('Source gate scale unavailable');return n.right.value;};
 return {polygon,sourceWidth:denominator('sx'),sourceHeight:denominator('sy')};
}
exports.gateGeometry=gateGeometry;
exports.extend=function(root,sandbox,assets,nativeArt){
 if(nativeArt.parityArt)throw Error('Parity art already installed');
 const read=f=>fs.readFileSync(path.join(root,'art-test',f),'utf8'),cleanSource=read('sprite-clean-rects.js'),cleanHost={window:{}};
 vm.runInNewContext(cleanSource,cleanHost,{timeout:1000,filename:'source-sprite-clean-rects.js'});
 const rects=JSON.parse(JSON.stringify(cleanHost.window.SPRITE_CLEAN_RECTS));if(!rects||typeof rects!=='object')throw Error('Source sprite cleanup unavailable');
 for(const frames of Object.values(rects))for(const [key,regions]of Object.entries(frames)){
  const crop=key.split(',').map(Number);if(crop.length!==4||crop.some(v=>!Number.isFinite(v))||crop[2]<=0||crop[3]<=0||!Array.isArray(regions))throw Error('Invalid cleanup crop');
  for(const r of regions)if(![r.x,r.y,r.w,r.h].every(Number.isFinite)||r.x<0||r.y<0||r.w<=0||r.h<=0||r.x+r.w>crop[2]||r.y+r.h>crop[3])throw Error('Invalid cleanup region');
 }
 const layerSource=read('scene-layers.js'),gate={...gateGeometry(layerSource),base:assets.maps.longacre_jail,source:'scene-layers.js',sha256:hash(layerSource)};
 if(!gate.base)throw Error('Original jail map unavailable');
 const atlases=[],meta={churchWeapons:{},sources:{'church-cast.js':hash(read('church-cast.js')),'sprite-frames.js':hash(read('sprite-frames.js')),'chapter-npcs.js':hash(read('chapter-npcs.js'))}};
 function validate(src,f){const bytes=fs.readFileSync(path.join(root,'art-test',src));if(bytes.subarray(1,4).toString()!=='PNG'||![f.x,f.y,f.w,f.h].every(Number.isFinite)||f.x<0||f.y<0||f.w<=0||f.h<=0||f.x+f.w>bytes.readUInt32BE(16)||f.y+f.h>bytes.readUInt32BE(20))throw Error('Parity crop outside source '+src);}
 function weaponBank(name,height,ids){
  const cell=192,entries=[];ids.forEach((id,row)=>{
   const m=sandbox.CHURCH_WEAPON_FRAMES[id];if(!m||!m.frames?.length||m.maxHeight<=0)throw Error('Missing source church weapon '+id);
   const bounds=[];m.frames.forEach((f,i)=>{validate(m.src,f);const scale=height/m.maxHeight,left=(f.anchorX-f.x)*scale,right=(f.x+f.w-f.anchorX)*scale;if(Math.max(left,right)*2>cell-2||f.h*scale>cell-2)throw Error('Church weapon does not fit bounded bank');bounds.push({left,right});entries.push({src:m.src,...f,basis:m.maxHeight,anchorBottom:true,dx:i*cell,dy:row*cell,size:cell,height});});
   (meta.churchWeapons[id]??={})[height]={atlas:name,cell,row,height,bounds};
  });atlases.push({name,w:cell*3,h:cell*ids.length,cellHeight:cell,entries});
 }
 weaponBank('parity-combat-church-weapons',110,['freya','jason','jamal']);
 weaponBank('parity-combat-church-enlarged',145,['freya']);
 // Guapo keeps his costume and fights empty-handed at Pezzack.
 const w=104,h=100,src='attack-party-v1.png',entries=[],stitches=[];
 for(const [i,frame] of sandbox.pezzackPoses().entries()){
  for(const [x,y,width,height] of frame.pieces){
   const f={src,x,y,w:width,h:height,anchorX:frame.x,anchorY:frame.y,basis:330,height:110,anchorBottom:true,dx:i*w,dy:0,size:w};
   validate(src,f);
   if(Math.max(frame.x-x,x+width-frame.x)>w*1.5||frame.y-y>3*(h-1))throw Error('Pezzack cuff outside cell');
   entries.push(f);
  }
  for(const [dx,dy,n,colour] of frame.glove){
   const x=w/2+dx,y=h-1+dy;
   if(x<0||x+n>w||y<0||y>=h)throw Error('Pezzack glove outside cell');
   stitches.push([i*w+x,y,n,colour]);
  }
 }
 meta.unarmed={atlas:'parity-combat-unarmed',w,h};
 atlases.push({name:meta.unarmed.atlas,w:w*3,h,cellHeight:h,entries,stitches});
 const viggo=sandbox.fallenCell('viggo',0,0,64);
 validate(viggo.src,viggo);
 atlases.push({name:'parity-viggo-fallen-world',w:64,h:64,cellHeight:64,entries:[viggo]});
 meta.viggoWorld={atlas:'parity-viggo-fallen-world',cell:64,width:viggo.height};
 meta.maxAdditionalCombatBytes=atlases.filter(a=>a.name.includes('combat')).reduce((n,a)=>n+a.w*a.h*4,0);
 meta.maxAdditionalWorldBytes=meta.viggoWorld.cell**2*4;
 assets.spriteCleanRects=rects;assets.spriteCleanup={source:'sprite-clean-rects.js',sha256:hash(cleanSource)};assets.nativeGatePatch=gate;
 assets.extraAtlases.push(...atlases);nativeArt.parityArt=meta;
 return '';
};
