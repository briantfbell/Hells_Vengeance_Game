/* J’Mal v3: anatomy revision and per-pose bounds shared by game and galleries. */
if(window.PARTY_FRAMES){
 // Follow the body's centerline, not the fixed column centers. In particular
 // the two forward steps sit on opposite sides of their source cells.
 // Both front contacts plant the same foot, and both back contacts lift
 // the same heel. Reflect just the second contact in these two rows.
 const frames=[
  {x:103,y:13,w:158,h:309,anchorX:182,anchorY:322},
  {x:412,y:16,w:148,h:313,anchorX:485.5,anchorY:329},
  {x:719,y:17,w:157,h:312,anchorX:792,anchorY:329,flipX:true},
  {x:126,y:338,w:130,h:310,anchorX:174,anchorY:648},
  {x:417,y:339,w:172,h:306,anchorX:485.5,anchorY:645},
  {x:734,y:339,w:174,h:306,anchorX:809,anchorY:645},
  {x:99,y:655,w:169,h:318,anchorX:180,anchorY:973},
  {x:412,y:651,w:163,h:327,anchorX:491,anchorY:978},
  {x:715,y:654,w:171,h:327,anchorX:798,anchorY:981,flipX:true}
 ];
 const src='jamal-lore-v3.png';
 PARTY_FRAMES.jamal={src,width:971,height:1620,rows:[0,334,650,984],columns:[0,324,647,971],
  frames,maxHeight:327,walkCycle:[1,0,2,0],
  oppositeStep:{src,frames:[frames[2],frames[5],frames[8]]},provisional:false};
}
if(window.COMBAT_IDLES)COMBAT_IDLES.jamal={"src":"jamal-lore-v3.png","frames":[{"x":58,"y":985,"w":237,"h":298,"anchorX":162.0,"anchorY":1283},{"x":374,"y":988,"w":249,"h":296,"anchorX":485.5,"anchorY":1284},{"x":678,"y":987,"w":243,"h":295,"anchorX":809.0,"anchorY":1282}],"maxHeight":298,"cycle":[0,1,0,2]};
if(window.COMBAT_ART_FRAMES)COMBAT_ART_FRAMES["jamal-lore-v3.png"]=[{"src":"jamal-lore-v3.png","frames":[{"x":103,"y":13,"w":158,"h":309,"anchorX":162.0,"anchorY":322},{"x":412,"y":16,"w":148,"h":313,"anchorX":485.5,"anchorY":329},{"x":719,"y":17,"w":157,"h":312,"anchorX":809.0,"anchorY":329}],"maxHeight":313,"cycle":[0,1,0,2]},{"src":"jamal-lore-v3.png","frames":[{"x":126,"y":338,"w":130,"h":310,"anchorX":162.0,"anchorY":648},{"x":417,"y":339,"w":172,"h":306,"anchorX":485.5,"anchorY":645},{"x":734,"y":339,"w":174,"h":306,"anchorX":809.0,"anchorY":645}],"maxHeight":310,"cycle":[0,1,0,2]},{"src":"jamal-lore-v3.png","frames":[{"x":99,"y":655,"w":169,"h":318,"anchorX":162.0,"anchorY":973},{"x":412,"y":651,"w":163,"h":327,"anchorX":485.5,"anchorY":978},{"x":715,"y":654,"w":171,"h":327,"anchorX":809.0,"anchorY":981}],"maxHeight":327,"cycle":[0,1,0,2]},{"src":"jamal-lore-v3.png","frames":[{"x":58,"y":985,"w":237,"h":298,"anchorX":162.0,"anchorY":1283},{"x":374,"y":988,"w":249,"h":296,"anchorX":485.5,"anchorY":1284},{"x":678,"y":987,"w":243,"h":295,"anchorX":809.0,"anchorY":1282}],"maxHeight":298,"cycle":[0,1,0,2]},{"src":"jamal-lore-v3.png","frames":[{"x":76,"y":1288,"w":218,"h":306,"anchorX":162.0,"anchorY":1594},{"x":348,"y":1308,"w":315,"h":287,"anchorX":488.5,"anchorY":1595},{"x":663,"y":1300,"w":241,"h":300,"anchorX":809.0,"anchorY":1600}],"maxHeight":306,"cycle":[0,1,0,2]}];

