'use strict';
exports.extend=(...args)=>require('./story-assets.cjs').extend(...args,{
 chapter:50,module:'Ballerina',source:'ballerina.js',actors:['ballerina_quartermaster'],worldHeights:{ballerina_quartermaster:57},worldOnly:['ballerina_quartermaster'],
 register:true,title:'BALLERINA',previous:'hinjiTavernArrested',started:'corentynReached',complete:'ballerinaWatchTaken',
 completeRequires:['ballerinaCargoChecked'],requires:{ballerinaBoarded:['corentynReached'],ballerinaCargoChecked:['ballerinaBoarded']},
 after:"art.corentyn_quay={nativeScene:'corentyn_quay',width:640,height:400};art.ballerina_deck={nativeScene:'ballerina_deck',width:640,height:400};"
});
