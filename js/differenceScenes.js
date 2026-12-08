// All positions use the same coordinates on both illustrations.
export const sceneWidth = 480;
export const sceneHeight = 300;

const ellipse = (x,y,rx,ry,fill) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
const rect = (x,y,w,h,fill,r=0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const path = (d,fill) => `<path d="${d}" fill="${fill}"/>`;
const line = (d,stroke,w=2) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const shade = "#1a254024";
const shine = "#fff8d488";
const leaf = "#367969";
const cream = "#fff0c8";
const ink = "#263453";

const sprites = {
  tree:c=>ellipse(0,20,20,4,shade)+rect(-3,-8,6,30,"#855344",2)+ellipse(-8,-8,13,16,c)+ellipse(7,-14,14,18,c)+ellipse(10,-5,13,12,c)+ellipse(4,-17,9,10,shine),
  pine:c=>ellipse(0,22,18,4,shade)+rect(-3,6,6,17,"#8c624d",2)+path("M0-29 12-10H7L17 4H11L20 16H-20L-11 4H-17L-7-10H-12Z",c)+line("M0-21 -10-6 M0-7 -13 8",shine),
  cloud:c=>ellipse(-12,3,14,7,c)+ellipse(0,-2,14,12,c)+ellipse(13,2,13,8,c)+ellipse(0,6,24,5,c),
  bird:c=>path("M-20 1Q-9-13 0-3 10-13 20 1 7-5 0 7-7-4-20 1Z",c),
  bloom:c=>line("M0 15V-5m0 14-7-4m7 4 7-5",leaf,3)+ellipse(0,16,10,2,shade)+ellipse(-6,-6,6,5,c)+ellipse(6,-6,6,5,c)+ellipse(0,-12,6,5,c)+ellipse(0,-2,6,5,c)+ellipse(0,-7,4,4,"#ffe398"),
  mushroom:c=>ellipse(0,14,14,3,shade)+rect(-4,-2,8,16,cream,3)+path("M-16 0Q-13-19 0-18 13-19 16 0 6 6-16 0Z",c)+ellipse(4,-11,3,2,cream)+ellipse(-6,-5,2,2,cream),
  tent:c=>ellipse(1,18,28,5,shade)+path("M-25 16 0-25 28 16Z",c)+path("M-10 16 0-12 11 16Z","#4d465b")+line("M-24 16 0-23 27 16",cream),
  flag:c=>line("M-10 21V-19",ink,3)+path("M-8-18Q3-23 15-17V-4Q3-10-8-4Z",c)+line("M-7-15q9-4 18 0",shine),
  boat:c=>ellipse(0,13,24,4,shade)+path("M-22 7H22L15 14H-13Z",c)+line("M0 8V-22",ink)+path("M-2-20-17 4H-2Z",cream)+path("M2-16 13 3H2Z",c),
  shell:c=>path("M-12 8Q-21-9-10-10 -4-19 3-13 13-15 17-5L8 9Z",c)+line("M0 8-9-7M1 7 0-10m2 17 9-12",shine),
  parasol:c=>ellipse(0,22,18,4,shade)+line("M0 22V-16","#845743",3)+path("M-25-3Q-14-23 0-20 16-21 25-3 18-6 12-2 6-6 0-2-7-6-12-2-19-6-25-3Z",c)+line("M-12-4Q-9-17 0-20 10-16 12-4",cream),
  fish:c=>path("M-12 0-23-9v18z",c)+ellipse(0,0,15,9,c)+ellipse(5,-3,2,2,ink)+path("M-4-7Q2-18 8-8Z",c)+line("M-5-3q4 3 0 6",shine),
  kelp:c=>ellipse(0,15,15,3,shade)+line("M0 15Q-10 4-5-13M0 15Q12 6 10-6M1 13Q1 2 4-21",c,5),
  star:c=>path("M0-17 5-6 17-5 8 3 11 15 0 9-11 15-8 3-17-5-5-6Z",c)+ellipse(-2,-4,3,3,shine),
  planet:c=>ellipse(0,0,14,14,c)+ellipse(-4,-5,4,3,shine)+line("M-12-5Q-35 3-3 9 23 14 22 5 21 3 13 1",shine,3),
  rocket:c=>path("M-8 9Q-14-8 0-24 14-8 8 9Z",c)+ellipse(0,-7,4,4,"#92deed")+path("M-7 6-14 15-6 13H6L14 15 7 6Z",ink)+path("M-5 15 0 26 5 15Z","#ffd477"),
  mug:c=>ellipse(0,14,18,3,shade)+line("M10-7Q24-9 19 2 17 7 9 6",c,4)+rect(-13,-12,25,24,c,5)+ellipse(-1,-10,11,3,"#593b46")+line("M-8-4v8",shine),
  book:c=>rect(-19,-11,38,24,c,3)+rect(-16,-7,32,14,cream,2)+line("M0-7V7m-12-11h8m8 0h8M-12 0h8m8 0h8","#a69284"),
  plant:c=>ellipse(0,15,15,3,shade)+line("M0 5V-21",leaf,3)+ellipse(-6,-12,8,4,c)+ellipse(6,-18,8,4,c)+path("M-11 1H11L8 14H-8Z","#c87966")+rect(-12,0,24,4,"#e19074",2),
  picture:c=>rect(-18,-16,36,32,"#8d574e",3)+rect(-14,-12,28,24,"#f7d8ac",2)+ellipse(6,-5,3,3,"#ff9b63")+path("M-13 10-4-6 5 10 8 1 14 10Z",c),
  cupcake:c=>ellipse(0,14,13,3,shade)+path("M-12 1H12L8 13H-8Z","#bf7856")+ellipse(0,-2,13,6,c)+ellipse(0,-8,9,5,c)+ellipse(3,-14,3,3,"#e34d71")+line("M-5 5l1 5m7-5-1 5",shine),
  fruit:c=>ellipse(-4,1,8,10,c)+ellipse(4,1,8,10,c)+line("M0-7q-2-5 3-8",leaf,3)+ellipse(-6,-1,2,4,shine),
  paw:c=>ellipse(0,5,10,7,c)+ellipse(-11,-3,4,5,c)+ellipse(-4,-10,4,5,c)+ellipse(5,-10,4,5,c)+ellipse(12,-2,4,5,c),
  present:c=>rect(-15,-9,30,22,c,3)+rect(-17,-10,34,6,c,2)+rect(-3,-9,6,22,cream)+line("M0-10q-15-2-8-8 5-4 8 8 4-12 9-8 6 6-9 8",cream),
  lamp:c=>ellipse(0,21,15,3,shade)+line("M0 20V-11m-9 31h18","#60526d",4)+path("M-10-25H10L17-6H-17Z",c)+line("M-14-7h28",cream),
  cactus:c=>ellipse(0,21,14,4,shade)+line("M0 18v-38m0 22q-14 3-14-12m14 7q13 2 14-13",c,7)+line("M-1 13v-24m8 6q4 0 5-6",shine,1.3),
  lantern:c=>line("M-6-12v-3q6-10 12 0v3",ink,2)+rect(-10,-13,20,27,ink,4)+rect(-7,-8,14,17,c,2)+path("M0-5q8 11 0 11-7-1 0-11Z",cream),
  basket:c=>ellipse(0,13,16,3,shade)+line("M-10-2q2-22 20 0","#7f5347",3)+path("M-16-3H16L11 12H-11Z",c)+line("M-12 2h24m-20 5h16M-6-2l2 13m6-13v13m5-13-2 13",shine,1.2),
  kite:c=>path("M0-22 16-6 0 12-16-6Z",c)+line("M0-21v33m-15-17h30M0 12q-11 8 0 12",cream,1.5)+path("M-5 18l11-3-7 8Z",c),
  balloon:c=>line("M0 4q-5 9 2 16",ink,1.3)+ellipse(0,-9,10,14,c)+path("M0 3l-3 4h6Z",c)+ellipse(-3,-14,2.4,4,shine),
  bell:c=>path("M-11 8q5-4 5-12t6-11q6 0 6 11t5 12Z",c)+ellipse(0,8,11,3,shine)+ellipse(0,12,3,3,c)+line("M0-14v-5",ink),
  bottle:c=>rect(-4,-18,8,10,c,2)+rect(-9,-12,18,28,c,4)+rect(-5,-21,10,5,"#aa7355",2)+rect(-7,-1,14,9,cream,2)+line("M-5-8v4",shine),
  telescope:c=>line("M0 3-12 19M0 3l13 16M0 3v16",ink,3)+path("M-17 1-13 9 17-6 12-16Z",c)+line("M13-15l6 10m-29 6 17-9",cream,2.5),
  pebble:c=>ellipse(0,9,17,4,shade)+path("M-17 7-11-6 4-10 15-3 17 7Z",c)+path("M-11-6 4-10 15-3 0-1Z",shine),
  crab:c=>line("M-9 4l-7 4m7-3-5 7m23-8 7 4m-7-3 5 7M-9 0l-7-7m25 7 7-7",c,2.5)+ellipse(0,3,10,7,c)+ellipse(-15,-8,5,4,c)+ellipse(15,-8,5,4,c)+ellipse(-4,-2,1.6,2,ink)+ellipse(4,-2,1.6,2,ink),
  gear:c=>path("M-4-17H4L5-12 9-10 14-12 18-5 14-1V3L18 6 14 13 9 11 5 13 4 17H-4L-5 13-9 11-14 13-18 6-14 3V-1L-18-5-14-12-9-10-5-12Z",c)+ellipse(0,0,6,6,ink)+ellipse(-2,-9,3,1,shine),
  clock:c=>ellipse(0,0,15,15,c)+ellipse(0,0,11,11,cream)+line("M0-7V0l5 4",ink,2)+ellipse(0,0,1.7,1.7,ink),
  wheel:c=>ellipse(0,0,18,18,c)+ellipse(0,0,13,13,ink)+line("M0-12v24m-12-12h24m-8-8 16 16m0-16-16 16",c,1.2)+ellipse(0,0,4,4,cream),
  wreath:c=>ellipse(0,0,16,15,c)+ellipse(0,0,9,8,"#626185")+ellipse(-9,-8,2.5,2.5,"#e87f89")+ellipse(11,-5,2,2,"#f9d27f")+path("M-2 10l-8-3v11l10-4 10 4V7Z",cream),
  fishbowl:c=>path("M-14-12H14Q24 14 7 17H-7Q-24 14-14-12Z","#b6dce9")+path("M-15-4q14-5 31 0 5 13-8 18H-8q-12-4-7-18z",c)+ellipse(1,5,5,3,cream)+path("M-3 5-9 0v10Z",cream)+ellipse(2,3,1,1,ink),
  owl:c=>path("M-12-12l5 3q7-4 14 0l5-3v15q0 12-12 12T-12 3Z",c)+ellipse(-5,-3,5,5,cream)+ellipse(5,-3,5,5,cream)+ellipse(-5,-3,2,2,ink)+ellipse(5,-3,2,2,ink)+path("M-3 1h6L0 6Z","#e8ab57"),
  scarf:c=>path("M-13-8h26v7H4v15h-7V-1h-10z",c)+line("M-8-7v4m4-4v4m2 14h5M7-7v4",shine,1.6),
  sprig:c=>line("M-9 10 5-9m-8 12-6-4m10 0 7 0",leaf,2)+ellipse(-7,-3,4,3,c)+ellipse(7,-2,5,3,c)+ellipse(5,-10,4,5,c),
  cushion:c=>path("M-13-8q13 4 26 0l-2 8 2 8q-13-4-26 0l2-8z",c)+line("M-9-5 9 5m-6-9 4 2",shine,1.4),
  bun:c=>ellipse(0,7,13,3,shade)+path("M-13 6Q-10-12 0-9 10-12 13 6Z",c)+line("M-6-3l1 5m5-7 1 5m4-4 1 5",cream,1.3),
  gull:c=>path("M-15 1q8-10 15-2 9-9 17-3l-10 5-5 5-7-3z",c)+ellipse(3,0,1.5,1.5,ink),
  coral:c=>line("M0 13V-13m0 14-8-7m8 10 9-11m-9 13-12-3m12 6 10-3",c,3)+ellipse(0,14,12,2,shade),
  buoy:c=>ellipse(0,8,11,3,shade)+ellipse(0,1,7,8,c)+rect(-7,1,14,3,cream,1)+line("M0-7v-5",ink,2),
  box:c=>path("M-12-5 0-10 12-5V8L0 13-12 8Z",c)+line("M-12-5 0 0 12-5M0 0v12m-5-3v-6",shine,1.4),
  jar:c=>rect(-9,-7,18,18,c,4)+rect(-8,-10,16,5,ink,2)+rect(-6,0,12,5,cream,2)+line("M-6-3v5",shine,1.5),
  bead:c=>ellipse(0,1,9,7,c)+ellipse(-2,-2,2,2,shine)+ellipse(0,1,1.5,1.5,ink),
  acorn:c=>ellipse(0,2,6,9,c)+path("M-8-3Q0-13 8-3L6 0H-6Z","#80586a")+line("M0-8l3-4",leaf),
  button:c=>ellipse(0,0,8,8,c)+line("M-2-2l4 4m0-4-4 4",cream,1.5),
  butterfly:c=>ellipse(-7,-5,9,7,c)+ellipse(7,-5,9,7,c)+ellipse(-5,5,6,6,c)+ellipse(5,5,6,6,c)+line("M0-8v16m0-15-4-5m4 5 4-5",ink,2)+ellipse(-8,-5,2,2,shine)+ellipse(8,-5,2,2,shine),
  bee:c=>ellipse(-4,-7,7,5,"#def6f3")+ellipse(4,-7,6,5,"#def6f3")+ellipse(0,1,13,7,c)+path("M-6-5H-2L-3 7h-5zM2-6h5L6 8H2Z",ink)+ellipse(9,-1,1.4,1.4,ink),
  penguin:c=>ellipse(0,14,13,3,shade)+ellipse(0,0,11,15,c)+ellipse(3,5,7,9,cream)+ellipse(5,-5,1.6,1.6,ink)+path("M8-3l8 3-8 3zM-5 12l-5 4h7zm8 0 7 4H2z","#dfab62"),
  skater:c=>ellipse(3,14,10,3,shade)+line("M-5 12h16l4-3m-14-1v4m7-4v4","#cedeeb",2)+path("M-7-15H4V0L14 3v6H-7Z",c)+line("M-5-8h7m-7 4h7m-7 4h7",cream,1.5),
  flask:c=>path("M-5-15h10v12l9 15q1 4-4 4h-20q-5 0-4-4l9-15z","#c2e0eb")+path("M-11 7q9-4 22 0l3 6q0 3-4 3h-20q-4 0-4-3Z",c)+rect(-7,-17,14,4,ink,2)+ellipse(2,10,2,2,shine),
  brush:c=>line("M-9 13 6-4","#7b544e",4)+path("M4-4q-3-7 10-13 3 12-6 15Z",c)+line("M4-5l4 4",cream,2),
  cart:c=>rect(-16,-9,32,14,c,3)+line("M-13 4h28m0-13 7-5",ink,2)+ellipse(-10,9,4,4,ink)+ellipse(10,9,4,4,ink)+line("M-10-6h20",shine,2),
  pumpkin:c=>ellipse(0,2,15,10,c)+ellipse(0,2,7,9,c)+line("M-6-5q-5 7 0 14m12-14q5 7 0 14",shine,1.3)+line("M0-7q-2-4 4-7",leaf,2.4),
  bridgeSign:c=>line("M0-9v24",ink,2.5)+path("M-12-10H7l6 5-6 5h-19z",c)+line("M-8-5h13",cream,1.5),
  cupola:c=>rect(-13,-3,26,15,c,2)+path("M-16-3 0-15 16-3Z",c)+rect(-3,2,6,10,ink,2)+line("M0-15v-5",cream,2),
};

const sky = (color,horizon="#fff6c1") => rect(0,0,480,300,color)+
  path("M0 76Q57 54 130 74T300 70 480 69V98Q392 81 300 94T130 92 0 101Z","#fff5d71f")+
  ellipse(385,53,40,40,horizon+"25")+ellipse(385,53,33,33,horizon+"38")+ellipse(385,53,28,28,horizon);
const hills = (far,near) => path("M0 178Q45 125 141 173T300 154 480 144V300H0Z",far)+path("M0 206Q105 159 213 193T480 180V300H0Z",near);
const waves = color => Array.from({length:6},(_,i)=>line(`M${18+i*19} ${151+i*24}q32-8 64 0t64 0t64 0t64 0t64 0`,color,1.4)).join("");
const interior = (wall,floor) => rect(0,0,480,300,wall)+rect(0,215,480,85,floor)+rect(0,210,480,5,"#f7dab1")+Array.from({length:8},(_,i)=>line(`M${i*64} 215l${(i-4)*14} 85`,shade)).join("");
const window = (color) => rect(174,30,123,110,"#7f6774",8)+rect(181,37,109,96,color,5)+path("M181 102Q228 75 290 112v21H181Z","#8fc0a0")+line("M235 38v96m-54-48h109","#f3d9ae",5);
const board = (y,color) => rect(30,y,420,9,color,3)+rect(46,y+9,9,40,color,2)+rect(425,y+9,9,40,color,2);
const pebbles = color => Array.from({length:20},(_,i)=>ellipse((i*73+19)%480,192+(i*37)%105,2+i%4,1+i%2,color)).join("");
const grass = color => Array.from({length:18},(_,i)=>{
  const x = (i*59+22)%470, y = 206+(i*31)%82;
  return line(`M${x-4} ${y-3}q3-1 4 4 1-7 5-7m-5 7 6-2`,color,1.3);
}).join("");
const bubbles = Array.from({length:15},(_,i)=> {
  const x = (i*71+32)%470, y = 26+(i*37)%154;
  const r = 2+i%5;
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#d7f8f57a" stroke-width="1"/>`;
}).join("");
const windowShine = path("M184 47l8-8h22l-30 30zm58 62 44-44v10l-44 44z","#fff6d260");

// Each prop has its own hit area; the variations choose which props differ.
const locations = [
  {name:"Piknik w parku", palettes:["#b5dfeb","#e8c3d6","#c0daf2"], colors:["#5eaa83","#e39360","#efc573","#b591cf"],
    backdrop:c=>sky(c)+hills("#99c788","#71aa75")+grass("#49836876")+path("M0 279Q161 202 480 242V300H0Z","#e3c9a0")+pebbles("#b29c7b66"),
    props:[["cloud",85,48],["bird",326,61],["tree",61,161,1.35],["pine",423,153,1.3],["plant",150,185],["mug",205,215],["cupcake",266,220],["fruit",325,235],["bloom",106,259],["present",394,264]]},
  {name:"Nad zatoką", palettes:["#b2d8fa","#f2c2a9","#bddedf"], colors:["#e98b78","#6ca9d9","#e7ae60","#9f8ed1"],
    backdrop:c=>sky(c)+path("M0 125Q120 97 240 120T480 116V300H0Z","#69a8c0")+waves("#e1faff75")+path("M0 215Q163 191 276 232T480 226V300H0Z","#f0cf9b")+line("M0 216Q163 192 276 233T480 227","#fff7d6a0",4)+pebbles("#d19d6b66"),
    props:[["cloud",85,42],["bird",300,67],["boat",70,146],["boat",250,153,1.15],["boat",400,168,.8],["parasol",127,230],["shell",54,272],["shell",305,269],["flag",404,237],["fruit",218,251]]},
  {name:"Rafa koralowa", palettes:["#489bab","#4188a7","#6597ba"], colors:["#ed997e","#ecd27d","#95c5a1","#b7a3df"],
    backdrop:c=>rect(0,0,480,300,c)+path("M25 0h60l165 300h-91zM190 0h42l130 300h-48z","#dcfdff20")+hills("#78b9ad","#d8c6a0")+bubbles+pebbles("#947b8880"),
    props:[["fish",71,73],["fish",198,57,1.2],["fish",350,82],["fish",412,139,.8],["fish",255,155,1.25],["kelp",55,231,1.2],["kelp",157,252],["star",284,255],["shell",399,258],["shell",347,200]]},
  {name:"Pracownia na poddaszu", palettes:["#d2b9cd","#eccbb0","#b1c9d3"], colors:["#a5a9df","#ce816b","#79aa9c","#e9b568"],
    backdrop:c=>interior(c,"#a3848c")+window("#a9d6dd")+windowShine+board(180,"#916e76")+ellipse(235,268,131,19,"#e2b9ae")+ellipse(235,268,117,15,"#ca9798"),
    props:[["picture",65,72,1.2],["picture",398,66,1.05],["book",112,162],["plant",54,156],["mug",192,162],["fruit",261,163],["lamp",395,154,.9],["present",174,253],["paw",272,262,.75],["book",333,232,.88]]},
  {name:"Noc w obserwatorium", palettes:["#333b65","#453765","#284c68"], colors:["#ecc36e","#c1a8e4","#8edcd7","#eb9fb2"],
    backdrop:c=>sky(c,"#f7d6a5")+Array.from({length:42},(_,i)=>ellipse((i*73+11)%480,(i*53+7)%175,1.2,1.2,"#fcecce85")).join("")+hills("#5d6386","#414b68")+path("M0 280Q154 211 480 250V300H0Z","#7389a0"),
    props:[["planet",82,53],["planet",264,82,.9],["star",155,105,.7],["rocket",415,125,1.05],["star",43,152,.72],["flag",92,230],["tent",210,232,1.12],["pine",325,211],["present",385,268],["lamp",148,260,.8]]},
  {name:"Polana pod górami", palettes:["#c0d8ef","#dbc1d5","#c3e1d6"], colors:["#6ba08f","#de8b89","#d8b972","#91a3c9"],
    backdrop:c=>sky(c)+path("M0 175 96 41 185 147 247 72 345 176 415 91 480 157V300H0Z","#859db2")+path("M96 41 102 101 148 157 185 147zm151 31-4 52 41 32 61 20zM415 91l2 54 46 23 17-11z","#687f9b")+path("M73 73 96 41 128 79 105 74 98 86ZM224 101l23-29 31 33-27-6-12 13z","#f4f4e3")+hills("#92b4a1","#709d83")+grass("#507e6d88")+pebbles("#dce8b04a"),
    props:[["bird",161,60],["cloud",322,43],["pine",53,167],["pine",422,169,1.24],["tent",125,216],["tent",333,233,.88],["mushroom",54,255],["bloom",217,258],["mug",250,207,.82],["flag",428,256]]},
  {name:"Cukiernia", palettes:["#ebbdc5","#f2d3a9","#c5c6e4"], colors:["#e4849f","#dab372","#91b7d0","#9dc29e"],
    backdrop:c=>interior(c,"#b58e83")+window("#fee9bc")+windowShine+board(174,"#8d5c66")+rect(42,207,396,39,"#f7e0c3",5)+line("M46 229H434","#b58e83",2)+line("M50 214H430m-380 25h380","#fff8e2",2),
    props:[["picture",77,63],["picture",390,62],["plant",107,145],["lamp",407,146,.83],["cupcake",159,156],["cupcake",227,154],["mug",292,154],["fruit",353,154],["present",111,264],["paw",338,268,.8]]},
  {name:"Zimowe podwórko", palettes:["#b5cfe7","#d5c1e0","#b6dce0"], colors:["#789ebc","#d48991","#70ae9f","#e5b874"],
    backdrop:c=>sky(c,"#fff4db")+hills("#cddcec","#edf3f5")+path("M0 250Q119 201 480 231v69H0Z","#dcebf1")+pebbles("#bbd4e5"),
    props:[["cloud",72,48],["bird",304,67],["pine",57,171,1.15],["pine",425,168,1.3],["flag",141,189],["present",206,217],["present",305,224],["paw",83,261,.8],["mug",251,263],["star",374,255,.85]]},
  {name:"Pustynny biwak", palettes:["#eac2a3","#e6a692","#d4b8cb"], colors:["#86a173","#cc795c","#775f9c","#e4bc69"],
    backdrop:c=>sky(c,"#ffe8a5")+path("M0 177 66 116h54l33 41 38 3 48 30V300H0Z","#b87972")+hills("#db9d72","#e9bc83")+path("M0 269Q203 191 480 258v42H0Z","#f1cc93")+pebbles("#bf907a74"),
    props:[["bird",84,59],["cloud",224,38],["cactus",436,164],["cactus",63,218,1.15],["tent",153,217],["lantern",227,233,.82],["pebble",53,270],["bottle",306,249],["basket",373,218],["flag",422,257]]},
  {name:"Wieczór w bibliotece", palettes:["#b0a3b9","#c5a59e","#acabce"], colors:["#8ebfa4","#de9b83","#8ea7d7","#e8c879"],
    backdrop:c=>interior(c,"#7f687d")+rect(27,30,426,110,"#796581",6)+rect(35,38,410,94,"#564d68",3)+
      Array.from({length:28},(_,i)=>rect(41+i*14,81-((i*17)%32),10,45+(i*17)%32,["#907b9b","#b28b87","#688f90"][i%3],1)).join("")+window("#bfd2df")+board(192,"#8a6e78")+ellipse(249,272,153,16,"#a98391"),
    props:[["bell",89,54,.68],["clock",393,57],["book",119,168],["lamp",56,164,.75],["mug",207,172],["plant",283,166],["book",380,169],["basket",90,260],["scarf",230,249],["owl",378,249]]},
  {name:"Pociąg w dolinie", palettes:["#b9dbe8","#cfccd7","#c9dfbf"], colors:["#d77d69","#93a97c","#d8b15d","#748cba"],
    backdrop:c=>sky(c)+hills("#9cbc9a","#6d9e85")+rect(0,245,480,55,"#a1a48e")+
      Array.from({length:15},(_,i)=>rect(i*34-2,254,15,29,"#7b716e",2)).join("")+line("M0 258H480m-480 17h480","#4f5665",4)+
      rect(94,149,262,76,"#98566b",10)+rect(84,141,289,12,"#5e526e",6)+rect(93,220,263,7,"#614f69")+rect(108,158,235,34,"#bfd9e7",6)+line("M158 159v31m55-31v31m59-31v31","#98566b",5),
    props:[["cloud",99,46],["bird",277,58],["pine",420,143,1.14],["flag",49,203],["bell",236,207,.7],["wheel",125,232,.62],["wheel",318,232,.62],["plant",406,232],["basket",73,268,.8],["bottle",376,269,.8]]},
  {name:"Lunapark po południu", palettes:["#b7ddeb","#e8bed3","#c9c4ec"], colors:["#e68ba2","#ebbe6f","#66b3b0","#988cc9"],
    backdrop:c=>sky(c)+hills("#a6c8a9","#83aea1")+path("M0 255Q164 218 480 244v56H0Z","#e7c9a9")+rect(39,145,111,68,"#eaac9a",4)+
      path("M24 153 94 100l72 53Z","#ba698b")+line("M48 148 94 108l43 40","#fad3b4",4)+rect(59,166,68,31,"#fbdfb3",3)+line("M264 194l25-58 24 58","#7d6a8a",5),
    props:[["balloon",55,65],["bird",164,51],["kite",371,78,1.04],["wheel",289,131,1.68],["flag",94,111,.65],["cupcake",93,182,.78],["lantern",210,223],["fruit",57,262],["balloon",402,168],["present",365,255]]},
  {name:"Port o zachodzie", palettes:["#ecb3a5","#d8b1ce","#c7bcdf"], colors:["#dfa766","#93c0a3","#a997cc","#cf7887"],
    backdrop:c=>sky(c,"#ffdf9a")+rect(0,127,480,173,"#6391aa")+waves("#e8d8c688")+
      path("M0 236H480V300H0Z","#957078")+line("M0 247h480m-480 17h480m-480 17h480","#745c70",3)+path("M401 130l10-65h24l10 65Z","#edccac")+rect(407,63,31,9,"#a56375",2)+rect(413,53,18,12,"#ffe497",2),
    props:[["bird",80,72],["cloud",231,39],["boat",93,168,1.1],["boat",276,147,.8],["boat",350,200,1.13],["bottle",46,252],["crab",127,269,.82],["lantern",213,250],["basket",318,265],["flag",427,245,.85]]},
  {name:"Zakątek z koi", palettes:["#a8c6b8","#d2c7af","#b8b2d8"], colors:["#de9478","#f4cd7d","#87bb9b","#b791c8"],
    backdrop:c=>rect(0,0,480,300,c)+path("M13 154Q35 76 136 65T413 82 474 196 408 286H54Q10 255 13 154Z","#4d8c99")+waves("#bae6db52")+
      path("M0 0h480v32Q354 79 296 38T0 60zm0 260q102 35 193 3t287-16v53H0z","#a5aa7d")+pebbles("#b2cc9c85"),
    props:[["bloom",53,50],["tree",424,58,1.15],["fish",106,133],["fish",185,98,.85],["fish",298,128],["fish",386,185,1.1],["kelp",92,208],["shell",182,237],["lantern",272,254],["pebble",422,259]]},
  {name:"Warsztat wynalazcy", palettes:["#a4b9c9","#bdaec4","#c2aa96"], colors:["#a4bed4","#e6af6b","#74bca4","#da8398"],
    backdrop:c=>interior(c,"#8b7c88")+rect(45,28,389,126,"#586477",4)+
      Array.from({length:24},(_,i)=>ellipse(57+i%12*33,43+Math.floor(i/12)*86,2,2,"#b5ccd2")).join("")+
      board(182,"#885f6a")+rect(34,215,412,16,"#b38b7b",3)+line("M53 242h374m-331 16h280","#d0a79d",2),
    props:[["gear",90,82],["gear",168,104,.82],["clock",247,86],["wheel",344,91],["lamp",56,161,.65],["bottle",139,160],["telescope",277,161],["gear",398,157],["book",157,263],["rocket",364,257,.8]]},
  {name:"Jesienny targ", palettes:["#eed0a7","#dec1cc","#bfd1bb"], colors:["#d88168","#e8ba6e","#8bab79","#ae80ab"],
    backdrop:c=>sky(c)+hills("#c9a882","#b38e87")+rect(54,128,165,95,"#a27374",4)+rect(254,129,169,94,"#9c7d80",4)+
      path("M37 134 56 105H218l19 29zm200 0 19-28h164l21 28Z","#f0bf99")+
      Array.from({length:9},(_,i)=>rect(43+i*44,129,22,10,"#c27779",2)).join("")+rect(0,230,480,70,"#d1af9b")+pebbles("#a77d7e74"),
    props:[["bird",161,60],["cloud",283,43],["lantern",78,164,.74],["bloom",205,176],["fruit",126,198],["mug",337,175],["basket",389,196],["basket",70,260],["scarf",220,248],["present",340,261]]},
  {name:"Balon nad miasteczkiem", palettes:["#aecfe8","#d8c3e6","#eacaba"], colors:["#dc8c91","#efd182","#91b7cf","#87ae99"],
    backdrop:c=>sky(c)+hills("#9cbbbe","#8ea7a0")+
      Array.from({length:9},(_,i)=>{const x=i*58-11,y=217-(i*17)%46;return rect(x,y,47,80,"#dcc19c",3)+path(`M${x-4} ${y+4}l27-19 27 19Z`,i%2?"#963f64":"#996780")+rect(x+9,y+15,10,12,"#8985a4",2)+rect(x+28,y+15,10,12,"#8985a4",2);}).join("")+
      path("M0 267q207-25 480 0v33H0z","#b5a192"),
    props:[["balloon",78,63,1.2],["balloon",205,90,1.35],["kite",342,63],["cloud",259,36],["bird",418,100],["flag",42,176],["bird",294,137,.7],["lantern",97,262],["basket",283,262],["plant",420,254]]},
  {name:"Zaczarowana szklarnia", palettes:["#a7c7b1","#a9c5d1","#c4c6a9"], colors:["#89b88d","#d4939a","#edbf74","#999ad0"],
    backdrop:c=>rect(0,0,480,300,c)+path("M-30 170 63 26h356l90 144v130H-30Z","#e6eed3aa")+line("M0 167 65 28h351l64 139M69 30v135m112-135v135m115-135v135m114-135v135M0 165h480","#699486",4)+
      rect(0,203,480,97,"#b6aba0")+board(176,"#977c77")+grass("#647c6c56"),
    props:[["wreath",81,86],["bird",338,76,.8],["plant",72,148],["bloom",131,155],["bloom",204,151],["plant",279,145,1.1],["bottle",409,148],["mushroom",108,249],["basket",231,257],["plant",389,242,1.15]]},
  {name:"Pokój na dobranoc", palettes:["#a9a6cb","#baa0bb","#96b5c6"], colors:["#d491ad","#8bbdbe","#edbd77","#8e94bc"],
    backdrop:c=>interior(c,"#96889f")+window("#6e7ea9")+ellipse(264,63,12,12,"#efe1ba")+
      rect(45,154,158,63,"#987f9c",7)+rect(42,164,162,20,"#dbafc1",7)+rect(64,154,52,16,"#efcccb",5)+ellipse(213,265,154,19,"#c0a8c1"),
    props:[["picture",71,77],["wreath",398,74],["star",122,51,.68],["lamp",380,193],["fishbowl",308,192],["owl",135,151,.75],["mug",257,204],["book",160,253],["scarf",271,268],["present",402,257]]},
  {name:"Latarnia na urwisku", palettes:["#a6c7d6","#c0b9d4","#d7c0ad"], colors:["#db8583","#94bac9","#e6be78","#8fb192"],
    backdrop:c=>sky(c)+rect(0,130,480,170,"#6394ab")+waves("#eef4d180")+
      path("M0 219 76 184 167 186 223 218 213 300H0Z","#839094")+path("M0 257 104 232 171 240 214 225v75H0z","#6c7b86")+
      path("M63 187 80 72h42l18 115Z","#eedab8")+path("m72 132 5-22h47l4 22zM78 83l2-11h42l2 11Z","#bb6b81")+rect(75,63,52,9,"#766482",2)+rect(86,44,31,19,"#ffd77d",3),
    props:[["cloud",197,36],["bird",325,67],["boat",362,157,.9],["boat",431,223,.78],["flag",158,167],["pebble",60,237],["bloom",124,230],["lantern",175,255],["crab",272,267,.9],["shell",349,257]]},
];

// Smaller props are staged around the landmarks, with separate sets for each location.
const sceneDetails = [
  // Park, bay, reef, attic
  [["cloud",193,61],["bird",266,94],["sprig",30,192],["bloom",91,188],["bloom",120,194],["basket",72,221],["bun",106,224],["fruit",176,225],["cushion",177,251],["bun",214,255],["jar",245,258],["bloom",282,267],["sprig",309,275],["bottle",342,192],["basket",381,219],["bloom",437,207],["bloom",448,234],["sprig",440,269]],
  [["gull",55,86],["cloud",179,68],["gull",351,91],["buoy",124,149],["buoy",193,179],["gull",166,164],["buoy",296,191],["buoy",339,146],["pebble",28,235],["crab",79,218],["shell",165,268],["shell",184,237],["basket",252,240],["shell",274,274],["crab",342,241],["shell",369,268],["shell",445,269],["pebble",445,207]],
  [["fish",118,99],["fish",125,48],["fish",261,51],["fish",315,111],["fish",439,58],["fish",166,123],["fish",68,150],["fish",190,179],["fish",327,164],["fish",421,199],["coral",104,208],["shell",111,271],["coral",204,246],["shell",235,273],["coral",310,225],["coral",366,284],["coral",449,248],["kelp",447,275]],
  [["picture",118,67],["clock",143,113],["picture",343,60],["bell",346,105],["scarf",418,114],["jar",80,167],["jar",151,162],["bun",226,168],["bottle",300,160],["book",338,166],["bead",363,201],["box",57,243],["book",105,249],["cushion",137,274],["button",215,266],["jar",301,279],["bottle",381,248],["basket",434,264]],
  // Observatory, mountains, bakery, snow
  [["star",43,40],["star",116,80],["planet",190,40],["star",223,107],["star",316,54],["star",441,45],["star",347,101],["telescope",112,153],["star",181,155],["pine",382,176],["lantern",43,204],["pebble",69,265],["box",109,272],["mug",181,271],["basket",246,264],["lantern",285,227],["pebble",328,276],["pine",438,230]],
  [["cloud",60,40],["gull",205,73],["bird",312,72],["gull",386,62],["pine",90,151],["pine",143,161],["pine",269,159],["pine",358,169],["pebble",34,198],["mushroom",86,242],["sprig",113,270],["lantern",166,232],["mushroom",176,264],["pebble",206,210],["basket",265,255],["bloom",314,270],["mushroom",384,234],["sprig",453,220]],
  [["clock",124,58],["bell",146,104],["picture",334,56],["wreath",365,105],["jar",68,150],["bun",136,166],["cupcake",192,156],["bun",264,163],["jar",325,161],["bottle",440,155],["box",61,262],["bun",162,220],["cupcake",205,230],["bun",252,217],["jar",297,229],["basket",180,266],["scarf",248,267],["box",396,268]],
  [["cloud",148,45],["bird",227,80],["cloud",358,91],["star",425,50],["pine",94,129],["pine",176,153],["pine",350,153],["pine",383,184],["lantern",53,221],["scarf",95,207],["box",173,226],["wreath",251,216],["present",273,183],["bird",313,177],["scarf",134,267],["present",187,268],["lantern",330,269],["box",435,251]],
  // Desert, library, train, funfair
  [["cloud",136,78],["bird",324,43],["bird",412,95],["cactus",288,156],["pebble",383,157],["cactus",27,167],["cactus",101,183],["pebble",185,166],["lantern",191,219],["jar",122,251],["cupcake",170,267],["pebble",233,269],["bottle",264,221],["cactus",334,187],["box",342,267],["cactus",412,216],["pebble",368,270],["jar",450,210]],
  [["book",57,69],["jar",132,71],["book",151,101],["bell",328,70],["book",351,113],["jar",422,91],["book",86,133],["owl",150,144],["clock",314,125],["box",424,156],["bottle",74,187],["bun",163,182],["scarf",254,180],["jar",332,178],["book",61,225],["book",148,248],["cupcake",287,251],["plant",438,247]],
  [["cloud",175,60],["bird",232,84],["gull",345,86],["pine",45,151],["pine",80,131],["pine",378,128],["clock",139,175],["jar",185,175],["bottle",241,175],["jar",299,175],["box",117,206],["box",158,203],["bell",282,204],["flag",380,217],["pebble",32,272],["sprig",173,278],["pebble",248,275],["lantern",442,265]],
  [["kite",105,64],["balloon",210,75],["balloon",251,53],["bird",322,52],["cloud",431,65],["kite",443,109],["balloon",183,137],["bun",129,213],["star",46,177],["bell",146,166],["bun",119,188],["cupcake",70,188],["flag",335,171],["basket",284,228],["box",87,240],["lantern",137,244],["jar",249,258],["balloon",432,236]],
  // Port, koi pond, workshop, market
  [["gull",133,88],["bird",311,64],["gull",360,107],["buoy",48,141],["buoy",148,185],["gull",211,147],["boat",245,199],["buoy",304,172],["buoy",412,191],["crab",68,231],["shell",169,225],["box",179,265],["bottle",258,258],["shell",291,232],["box",358,264],["buoy",453,225],["jar",379,225],["crab",449,275]],
  [["bloom",28,92],["sprig",107,54],["bloom",154,57],["bloom",276,43],["sprig",345,57],["fish",239,102],["fish",71,161],["fish",151,156],["fish",221,169],["fish",301,180],["fish",346,219],["coral",439,151],["bloom",54,235],["shell",126,235],["pebble",149,277],["sprig",246,281],["shell",312,262],["bloom",376,263]],
  [["gear",71,55],["bottle",124,62],["gear",174,69],["bell",213,55],["gear",293,58],["gear",390,62],["gear",414,107],["box",119,109],["gear",217,122],["gear",310,124],["jar",97,168],["jar",177,160],["gear",221,168],["bottle",323,151],["box",362,169],["basket",67,257],["gear",226,264],["box",295,265]],
  [["bird",81,67],["cloud",221,77],["bird",335,57],["flag",396,96],["fruit",110,158],["jar",151,164],["bottle",176,168],["bun",160,202],["basket",203,209],["lantern",275,163],["jar",305,174],["fruit",371,163],["fruit",313,211],["bun",350,214],["box",119,254],["acorn",175,259],["basket",275,253],["scarf",414,250]],
  // Town, greenhouse, bedroom, lighthouse
  [["cloud",127,39],["gull",159,82],["bird",278,100],["balloon",389,55],["cloud",442,45],["balloon",64,113],["kite",109,129],["bird",246,145],["flag",171,147],["bird",357,154],["lantern",84,211],["wreath",129,199],["clock",200,207],["wreath",270,203],["bell",337,197],["box",179,265],["jar",232,263],["basket",361,262]],
  [["bloom",52,60],["bird",127,62],["bloom",216,70],["sprig",270,66],["wreath",388,98],["bird",31,111],["plant",160,129],["jar",106,157],["plant",241,132],["bloom",320,150],["plant",361,141],["sprig",440,155],["basket",56,246],["mushroom",156,227],["jar",187,259],["plant",281,229],["bloom",329,265],["mushroom",438,271]],
  [["star",145,83],["picture",121,108],["star",159,127],["clock",329,67],["picture",432,122],["star",322,114],["cushion",92,171],["cushion",154,184],["scarf",183,176],["book",77,202],["owl",207,212],["lantern",337,219],["box",440,216],["basket",57,252],["button",121,271],["cushion",208,253],["book",319,263],["jar",360,266]],
  [["gull",153,70],["bird",245,68],["cloud",290,40],["gull",397,89],["buoy",233,145],["boat",284,155,.7],["gull",430,145],["buoy",402,173],["bird",187,123],["bell",106,158],["sprig",28,235],["pebble",83,260],["bloom",152,206],["bloom",120,271],["shell",210,267],["buoy",270,225],["shell",306,246],["buoy",401,268]],
];

const newLocations = [
  {name:"Łąka pełna motyli", palettes:["#bfdde6","#edd2bc","#d5c9e6","#c0dfd6"], colors:["#e195aa","#efbf70","#7faaa2","#9d98d0"],
    backdrop:c=>sky(c)+hills("#a0bf99","#82a98d")+path("M0 281q91-32 160-13t320-28v60H0Z","#e5cda9")+grass("#538b6c7f"),
    props:[["tree",45,152,1.3],["tree",435,165],["cloud",95,65],["kite",298,57],["bloom",106,228],["bloom",357,210],["butterfly",167,172],["butterfly",290,151],["basket",209,259],["mushroom",417,259]],
    details:[["bird",165,56],["bee",221,91],["cloud",330,97],["butterfly",92,121],["butterfly",223,142],["bee",355,126],["gull",416,86],["bloom",65,208],["bee",136,197],["butterfly",199,204],["sprig",240,209],["bee",284,201],["butterfly",326,184],["bloom",393,204],["sprig",46,264],["acorn",131,267],["bloom",270,258],["butterfly",344,261]]},
  {name:"Lodowisko przy schronisku", palettes:["#a8c9e1","#c5c6e8","#b8dedc","#dabdd6"], colors:["#dd8b9b","#7995bf","#e9bc72","#679e9b"],
    backdrop:c=>sky(c)+path("M0 163 75 54l58 89L231 48l69 89 87-61 93 86v138H0z","#91a7c7")+path("M49 93l26-39 24 39-23-8zM196 82l35-34 25 36-25-10z","#f4f4ec")+hills("#d1e0e7","#f2f4eb")+ellipse(244,239,173,47,"#abcfe2")+ellipse(244,237,164,41,"#c6e4ee")+line("M125 233q44-14 109-8m37 22q65 2 105-9","#89b7ce",2)+rect(311,105,66,51,"#ad847e")+path("M298 114l47-33 42 33z","#775e7c")+rect(332,122,16,30,"#f8cb8f",2),
    props:[["pine",53,172],["pine",129,158],["pine",430,152],["penguin",120,214],["penguin",232,202],["penguin",351,240],["skater",180,250],["skater",291,231],["lantern",54,246],["present",422,257]],
    details:[["cloud",164,42],["bird",263,50],["cloud",414,54],["star",94,71],["pine",95,151],["pine",265,148],["flag",390,158],["pine",456,192],["penguin",82,194],["skater",155,204],["penguin",206,226],["penguin",260,263],["penguin",326,207],["skater",382,224],["scarf",111,264],["bell",204,276],["lantern",308,269],["present",449,228]]},
  {name:"Laboratorium kolorów", palettes:["#a7c3d6","#c6b8dc","#abd0bb","#debfcd"], colors:["#83b1d0","#dd94ac","#a9c887","#e6bd77"],
    backdrop:c=>interior(c,"#99a1b5")+rect(44,40,354,104,"#547185",6)+rect(51,46,340,90,"#355769",3)+line("M61 113q10-14 27 0t27-8m86-45h48m-48 12h38m-38 12h58m58 3 19-17m-5 0h5v5","#9fd6d6",2)+board(185,"#627991")+rect(157,223,168,45,"#bac8ca",6),
    props:[["telescope",76,151],["flask",151,157],["flask",234,151,1.22],["flask",367,151],["lamp",424,156],["clock",420,70],["book",269,175],["gear",71,247],["bottle",372,253],["box",437,253]],
    details:[["bead",73,69],["flask",111,76],["gear",154,95],["star",274,68],["flask",291,106],["gear",348,103],["jar",438,116],["flask",114,159],["jar",187,166],["brush",307,168],["bottle",337,164],["jar",391,179],["box",115,232],["gear",144,264],["flask",205,244],["flask",255,249],["bottle",303,255],["bead",405,272]]},
  {name:"Ogród lampionów", palettes:["#3f5479","#604b78","#426a73","#645576"], colors:["#f0ab73","#aed3a1","#d694b4","#e6cd83"],
    backdrop:c=>sky(c,"#fae8b5")+hills("#678380","#446d69")+path("M0 273q121-60 241-25t239 5v47H0Z","#8b8b83")+line("M0 48q111 77 236 28t244-19","#263453",2)+line("M104 237q102-56 221-7m-211 10q93-41 202-6","#b7a294",3)+grass("#bed3a274"),
    props:[["tree",44,161],["tree",435,159],["lantern",96,81],["lantern",224,83],["lantern",343,67],["lantern",406,61],["bloom",141,191],["bloom",360,208],["basket",129,257],["mug",402,258]],
    details:[["lantern",49,70],["star",137,45],["lantern",163,91],["star",186,49],["lantern",280,75],["star",311,43],["lantern",452,67],["owl",69,150],["bloom",112,153],["butterfly",173,157],["lantern",225,160],["butterfly",281,161],["bloom",330,160],["sprig",52,251],["bottle",179,258],["lantern",231,264],["bloom",312,269],["sprig",446,247]]},
  {name:"Sad w porze zbiorów", palettes:["#c2d8be","#edc8aa","#d7c8df","#b9dbe5"], colors:["#c98179","#e9b568","#82a88c","#9685b7"],
    backdrop:c=>sky(c)+hills("#a8b68c","#91ab86")+path("M0 254q49-29 131-10t349-38v94H0Z","#d2b393")+grass("#648c677a")+line("M9 200q201 7 459-23m-459 43q225 3 459-24","#a08272",3),
    props:[["tree",48,141,1.35],["tree",177,116,1.1],["tree",312,142,1.2],["tree",437,130,1.35],["cart",157,229,1.25],["basket",232,204],["basket",399,229],["pumpkin",91,244],["pumpkin",315,245],["bloom",418,266]],
    details:[["cloud",100,53],["bird",228,57],["kite",340,65],["fruit",42,122],["fruit",65,141],["fruit",173,100],["bird",208,125],["fruit",312,122],["fruit",424,114],["fruit",451,126],["bee",96,187],["pumpkin",125,197],["fruit",185,260],["fruit",260,242],["jar",280,208],["cart",345,205],["fruit",380,268],["pumpkin",454,218]]},
  {name:"Pokój perkusisty", palettes:["#b6a8c9","#c2b9d5","#a9c3cf","#d5b3b0"], colors:["#d798a2","#81aaa3","#efbd77","#999bd0"],
    backdrop:c=>interior(c,"#938398")+rect(50,36,380,110,"#7d6f91",8)+line("M59 66h362m-362 25h362m-362 25h362","#aaa2b9",1.3)+ellipse(237,254,175,25,"#b7a0b7")+ellipse(237,254,158,20,"#c4a8ba")+rect(184,173,100,64,"#a76d88",10)+ellipse(234,202,41,29,"#685775")+ellipse(234,202,34,23,"#d1acbd")+line("M77 229v-53m-23-1h46m280 60v-62m-24 0h47","#6e5f76",4)+ellipse(77,172,26,6,"#d3ad79")+ellipse(379,170,28,6,"#d3ad79"),
    props:[["picture",86,79],["picture",382,74],["clock",239,60],["lamp",439,194],["cushion",127,234],["book",317,242],["basket",50,264],["mug",281,263],["box",414,265],["plant",322,151]],
    details:[["bell",134,55],["star",175,84],["picture",131,111],["bell",207,116],["wheel",270,103],["star",319,58],["wreath",341,110],["star",414,113],["book",52,123],["brush",104,201],["jar",155,177],["brush",214,165],["button",249,188],["bottle",291,190],["scarf",350,210],["jar",162,268],["bead",204,268],["box",367,259]]},
  {name:"Plaża po odpływie", palettes:["#b5d8e6","#eac2af","#c9c4df","#bddccd"], colors:["#d98580","#deb16d","#80aebc","#a597cb"],
    backdrop:c=>sky(c)+rect(0,125,480,175,"#78b3be")+waves("#e1f4d2a0")+path("M0 200q126 24 245 0t235 18v82H0Z","#eed4a5")+path("M56 265q12-25 53-23t75 11q21 20-60 24t-68-12zm231-23q-4-15 58-19t56 15q5 14-50 13t-64-9z","#a4c9c4")+pebbles("#b39d8475"),
    props:[["boat",82,148],["boat",373,157],["gull",280,91],["crab",127,249],["crab",325,223],["shell",214,261,1.1],["star",273,264],["parasol",432,231],["basket",396,269],["kite",163,57]],
    details:[["cloud",72,52],["gull",115,91],["bird",207,72],["gull",421,94],["buoy",139,156],["buoy",218,169],["buoy",274,144],["gull",331,123],["shell",45,230],["pebble",84,268],["shell",173,229],["crab",154,278],["shell",238,219],["pebble",266,230],["shell",317,276],["star",365,227],["shell",450,270],["pebble",454,196]]},
  {name:"Szwalnia na rogu", palettes:["#dbbbc6","#b9c9d4","#d4c8b3","#b9cebe"], colors:["#a4a8d7","#df8fa0","#77ada3","#e4b46e"],
    backdrop:c=>interior(c,"#aa8d9d")+window("#adc9df")+rect(43,54,104,75,"#906f88",5)+rect(333,54,104,75,"#906f88",5)+line("M54 82h82m-82 24h82m207-24h83m-83 24h83","#d5afac",3)+board(189,"#8a6c85")+ellipse(242,270,131,18,"#c8a9b5")+path("M198 178h53v-20h35q15 0 15-21v-15h-75q-23 0-23 22Z","#788ca7")+ellipse(293,145,12,12,"#afbbc9"),
    props:[["scarf",62,161],["scarf",125,155],["cushion",174,169],["jar",325,164],["lamp",410,162],["basket",60,248],["cushion",121,261],["box",227,251],["scarf",330,243],["present",431,262]],
    details:[["button",66,70],["bead",105,71],["button",137,101],["bead",355,71],["button",394,69],["jar",420,96],["button",81,115],["bead",115,191],["brush",154,136],["button",196,206],["bead",246,175],["jar",352,166],["button",386,214],["jar",93,226],["scarf",162,242],["bead",273,267],["cushion",366,268],["button",449,220]]},
  {name:"Podróż przez kanion", palettes:["#dbb9a2","#d7afd0","#abd0db","#e9c6a9"], colors:["#db8d72","#aaba85","#f0bf77","#8d91bf"],
    backdrop:c=>sky(c)+path("M0 165l48-65h66l46 32 19 39h62l29-48 84-26 76 48 50 13v142H0z","#b58281")+path("M0 184l112-84 30 48 30 36 96-9 86-78 16 77 110 30v96H0z","#cc9c88")+path("M0 249q113-13 195-52t285 38v39q-161-70-285-39T0 281z","#82abb4")+line("M66 239q116-22 146-39m65 23q95-15 175 22","#c3d8d1",2)+pebbles("#a77c745c"),
    props:[["cactus",49,171],["cactus",126,152],["cactus",404,176],["cactus",461,226],["tent",116,257],["tent",336,256],["flag",78,231],["boat",267,219],["cart",420,263],["cloud",114,51]],
    details:[["bird",61,67],["cloud",211,58],["gull",315,76],["kite",417,54],["pebble",74,138],["cactus",164,176],["pebble",204,150],["cactus",261,154],["bridgeSign",310,167],["cactus",356,156],["pebble",434,201],["lantern",169,252],["sprig",195,275],["bottle",220,255],["buoy",227,209],["pebble",280,270],["lantern",370,268],["cactus",443,274]]},
  {name:"Na dachach starego miasta", palettes:["#c2bad8","#e2b9a8","#a9c7d0","#cab0c3"], colors:["#d88682","#e3b976","#88b3b4","#a298cf"],
    backdrop:c=>sky(c)+hills("#9c98b3","#8f8da9")+rect(0,197,480,103,"#b099a7")+
      Array.from({length:5},(_,i)=>{const x=i*102-17,y=154-i%2*22;return rect(x,y,105,150,i%2?"#a9869b":"#c89e9c")+path(`M${x-4} ${y+4}l56-42 57 42Z`,i%2?"#866384":"#9d6680")+rect(x+13,y+20,17,28,"#f0d7b1",3)+rect(x+64,y+20,17,28,"#a5bacd",3)+line(`M${x+16} ${y+34}h11m42 0h11`,"#685e79",2);}).join("")+
      line("M0 250h480m-480 17h480","#7c6a84",2),
    props:[["gull",102,56],["gull",308,66],["kite",190,57],["cupola",116,104],["cupola",338,105],["flag",442,125],["plant",54,218],["plant",218,219],["lantern",320,234],["basket",417,263]],
    details:[["cloud",48,53],["bird",145,79],["balloon",248,49],["gull",353,89],["bird",431,69],["bell",77,133],["flag",161,127],["bird",221,103],["bell",264,129],["gull",373,129],["clock",116,174],["wreath",184,198],["wreath",293,171],["scarf",392,190],["box",48,267],["plant",153,265],["bottle",233,268],["lantern",367,260]]},
];

export const differenceLevels = [...locations, ...newLocations].flatMap((location,index) =>
  location.palettes.map((palette,variant) => ({ location, palette, variant, details:location.details ?? sceneDetails[index] })))
  .map((level,id)=>({ ...level,id }));

// Shared poses add variety to both pictures before applying the actual differences.
const naturalPoses = {
  fish: [[-14,1],[9,-1],[27,1],[-28,-1],[4,1],[-8,-1]],
  bird: [[-21,1],[16,1],[-5,1],[28,1]],
  gull: [[-16,1],[12,-1],[-7,-1],[24,1]],
  butterfly: [[-24,1],[18,1],[-9,-1],[30,1]],
  bee: [[-18,1],[11,-1],[24,1],[-28,-1]],
  penguin: [[-6,1],[4,-1],[8,1],[-3,-1]],
};
const straightUp = new Set(["cloud","pine","tree","cactus","plant","bottle","lamp","lantern","jar","buoy","flag"]);
const changesFacing = new Set(["fish","gull","bee","penguin"]);

export function makeDifferencePair({id, location, palette, variant, details}) {
  const count = 4 + Math.min(variant, 2);
  const changes = new Map();
  for (let step=0; step<details.length && changes.size<count; step++) {
    const index = (id*7 + step*5)%details.length;
    const [,x,y] = details[index];
    if ([...changes.keys()].some(other=>Math.hypot(x-details[other][1],y-details[other][2])<30)) continue;
    changes.set(index,(changes.size+id)%4);
  }
  const paletteFor = index => location.colors[(index+variant)%location.colors.length];
  function draw([kind,x,y],scale,index,change) {
    if (change === 0) return "";
    const poses = naturalPoses[kind];
    let [angle,facing] = poses?.[(index+variant)%poses.length] ?? [0,1];
    if (change === 3) {
      if (changesFacing.has(kind)) {
        facing *= -1;
        angle *= -1;
      } else {
        angle += (index%2 ? -1 : 1) * (straightUp.has(kind) ? 58 : 72);
      }
    }
    const color = paletteFor(index+(change===1 ? 2 : 0));
    const size = scale * (change===2 ? .53 : 1);
    return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size*facing} ${size})">${sprites[kind](color)}</g>`;
  }
  const base = location.backdrop(palette) + location.props.map((prop,index)=>
    draw(prop,prop[3] ?? 1,index)).join("");
  const render = altered => base + details.map((detail,index)=>
    draw(detail,detail[3] ?? .67,index,altered ? changes.get(index) : undefined)).join("");
  return {
    name:location.name,
    images:[render(false),render(true)],
    spots:[...changes.keys()].map(index=>{
      const [,x,y,scale=.67] = details[index];
      return { x,y,r:Math.round(9+scale*8) };
    }),
  };
}
