// The same small 12-pixel inventory paintings are enlarged 2x on both displays.
// Zero is transparent. Ink surrounds each shape, including the handles and gems.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const palette={'.':0,'#':0x0c0b14,'-':0x302235,d:0x473652,m:0x806782,
 b:0x66403a,B:0x9c5c39,o:0xd7883c,g:0xf4b954,G:0xffe599,w:0xfff9dc,
 s:0x597392,S:0x96b7cc,a:0xc3e7ee,k:0x263d5e,t:0x2d7385,T:0x58c4ba,
 y:0x8ef6dc,r:0x752138,R:0xc83743,p:0xff7757,P:0xf4b4a3,v:0x7650ad,V:0xd392ff};
const tiles=[
// 0. Company arms
`
.........###
........#aw#
.......#awS#
......#awS#.
.....#awS#..
..##.#wS#...
..#G#sS#....
...#go#.....
..#Bb#g#....
.#oB#.#o#...
#gB#...##...
.##.........
`,
// 1. Twin blades
`
.#........#.
#w#......#w#
#Sa#....#aS#
.#Sa#..#aS#.
..#Sa##aS#..
...#SaSS#...
..#o#aS#g#..
...#googo#..
..#B#g#g#b#.
.#oB#...#Bo#
.#g#.....#g#
..#.......#.
`,
// 2. Staff and mace
`
......##....
.....#wa##..
....#aSswS#.
....#sdSsS#.
....#SsSd#..
.....#gB#...
....#gb#....
...#oB#.....
..#gb#......
.#oB#.......
#gb#........
.##.........
`,
// 3. Bow
`
.###........
..#ggB##....
..s#bBog#...
..s..##Bo#..
..s....#gb#.
..s.....#o#.
..s.....#b#.
..s....#go#.
..s..##Bg#..
..s#bBog#...
..#ggB##....
.###........
`,
// 4. Silent Sentry
`
.##.....a...
.#TyT#..w...
..a#ttTawa..
..s..#tTwa..
..S....#Tt#.
..s.....#g#.
..s.....#B#.
..S....#yT#.
..s..#tTy#..
..a#ttTy#...
.#TyT##.....
.##.........
`,
// 5. Gemmed breastplate
`
..##....##..
.#gG####Gg#.
#gBbgBBgbBg#
#obsBggBsbB#
.#gSawwaSg#.
..#aasSas#..
..#Ssogss#..
..#sgRpgs#..
..#SsggsS#..
..#gSSSSg#..
...#BggB#...
....####....
`,
// 6. Signet
`
....####....
...#Ggog#...
...#gwyTo#..
...#gTtBg#..
..#gBggBg#..
.#Gg#..#gg#.
.#go#..#Bo#.
.#oB#..#go#.
..#Bg##gg#..
...#oggB#...
....####....
............
`,
// 7. Dragon Helm
`
.#....##..#.
#G#..#gg##G#
#g###gSsgog#
.#ogaSwSSo#.
..#bSaySSs#.
..#goSSSog#.
..#SbgogbS#.
..#sk#o#ks#.
..#sk#o#ks#.
..#S##g##S#.
...#..#..#..
............
`,
// 8. Writ with seal
`
..#########.
.#wGGGGGGGw#
.#GBGggggBB#
..#GwbBBog#.
..#GwGggog#.
..#GBBBBog#.
..#GwwGrrg#.
.##GggRpR#..
#GoggggRr#..
#GgGgg#pr#..
.######r.#..
............
`,
// 9. Shared potion
`
....####....
....#go#....
...#aSSS#...
....#ws#....
...#aSks#...
..#aSRRpS#..
.#awpRRRrs#.
.#SPwRRRrd#.
.#SppRRrrd#.
..#sRrrrd#..
...#ssss#...
....####....
`,
// 10. Relic
`
.....##.....
....#wG#....
...#ggog#...
..#wvyVvo#..
.#GwVVvvdg#.
.#gVvvvddo#.
..#gVvvdB#..
...#gvdB#...
....#gB#....
....#oo#....
.....##.....
............
`,
// 11. Coin stacks
`
............
......####..
.....#wGGg#.
.....#gggo#.
..####oBBB#.
.#wGGgGGgg#.
.#ogggBooB#.
.#BogBgggg#.
.#ggogBooB#.
.#goooBooB#.
..########..
............
`,
// 12. Record
`
..########..
.#wGggggoB#.
.#GBRrrrBg#.
.#GoRgGgBg#.
.#GorrrrBg#.
.#GoRRrrBg#.
.#BoRrrrBg#.
.#BgogoooB#.
.#b######b#.
.#GwGGGGGg#.
..#booooB#..
...######...
`,
// 13. Championship belt
`
............
............
....####....
.###gGwg###.
#gboGoogobg#
#BbbgBVBgbB#
#oBbgvVvgBo#
#BbbgoBogbB#
.###oggo###.
....####....
............
............
`,
// 14. Mosswater Tunic
`
..##....##..
.#Tt####tT#.
#yyTgBBgTyT#
#TtTtggtTtt#
.#gtTtttTg#.
..#Tttttt#..
..#ttTTtt#..
..#BbggBB#..
..#tTttTt#..
.#TtttTttt#.
.#gogogogo#.
..########..
`,
// 15. Ritual component
`
.....##.....
....#gg#....
....#or#....
..##gBBg##..
.#gGwPPRgo#.
.#GwpRRRrB#.
.#gpRRRrrB#.
..#gRrrrB#..
...#grrB#...
....#gB#....
.....##.....
............
`
].map(rows=>rows.trim().split('\n'));

function render(){
 const width=tiles.length*24,height=24;
 const pixels=new Uint32Array(width*height);
 tiles.forEach((rows,n)=>{
  if(rows.length!==12)throw Error('Tile height '+n);
  rows.forEach((row,y)=>{
   if(row.length!==12)throw Error('Tile '+n+' row '+y+' '+row);
   for(let x=0;x<12;x++){
    const color=palette[row[x]];
    if(color==null)throw Error('Tile '+n+' unknown color '+row[x]);
    const p=(2*y)*width+24*n+2*x;
    pixels[p]=pixels[p+1]=pixels[p+width]=pixels[p+width+1]=color;
   }
  });
 });
 return require('./indexed-png.cjs')(width,height,pixels,true);
}
module.exports={render};
if(require.main===module)fs.writeFileSync(path.resolve(__dirname,'../art-test/inventory-icons.png'),render());
