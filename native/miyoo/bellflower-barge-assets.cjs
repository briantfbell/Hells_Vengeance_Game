'use strict';
exports.extend=function(root,sandbox,assets,nativeArt){
 const runtime=require('./story-assets.cjs').extend(root,sandbox,assets,nativeArt,{
  chapter:53,module:'BellflowerBarge',source:'bellflower-barge.js',actors:['bellflower_boarder'],worldHeights:{bellflower_boarder:39},combatHeights:{bellflower_boarder:72},
  stage:'{cutaway,captives}',register:true,title:'BELLFLOWER BARGE',previous:'pezzackComplete',started:'bellflowerReached',complete:'bellflowerBargeComplete',
  completeRequires:['bellflowerHeld'],requires:{bellflowerPrepared:['bellflowerReached'],bellflowerPartyStarted:['bellflowerPrepared'],bellflowerHeld:['bellflowerPartyStarted']},
  after:"art.egorian_bellflower_barge={nativeScene:'egorian_bellflower_barge',width:640,height:400};art.egorian_migos_hideaway={nativeScene:'egorian_migos_hideaway',width:640,height:400};"
 });
 // These source citizens are 37 pixels tall, below the ordinary 43-pixel crowd.
 const variants=[1,6],crowd=assets.extraAtlases.find(a=>a.name==='citizen-world');
 if(!crowd)throw Error('Missing source citizen atlas for Bellflower captives');
 const entries=crowd.entries.filter(e=>variants.includes(e.dy/64)).map(e=>({...e,dy:variants.indexOf(e.dy/64)*64,height:37}));
 if(entries.length!==10)throw Error('Expected all five original poses for both Bellflower captives');
 const name='chapter-53-captives';assets.extraAtlases.push({name,w:320,h:128,cellHeight:64,entries});nativeArt.bellflowerCaptives={atlas:name,variants};
 return runtime;
};
