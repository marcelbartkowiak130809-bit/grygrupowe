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
];

export const differenceLevels = locations.flatMap((location,index) => location.palettes.map((palette,variant) =>
  ({ id:index*3+variant, location, palette, variant })));

export function makeDifferencePair({id, location, palette, variant}) {
  const count = 4 + variant;
  const changes = new Map(Array.from({length:count}, (_, index) =>
    [((id+1)*3 + index*7)%location.props.length, (index+id)%4]));
  const render = altered => location.backdrop(palette) + location.props.map(([kind,x,y,scale=1],index) => {
    const change = altered ? changes.get(index) : undefined;
    if (change === 0) return "";
    const colorIndex = (index+variant)%location.colors.length;
    const color = location.colors[(colorIndex+(change===1 ? 2 : 0))%location.colors.length];
    const size = scale * (change===2 ? .65 : 1);
    const angle = change===3 ? 26 : 0;
    return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})">${sprites[kind](color)}</g>`;
  }).join("");
  return {
    name:location.name,
    images:[render(false),render(true)],
    spots:[...changes.keys()].map(index=>{
      const [,x,y,scale=1] = location.props[index];
      return { x,y,r:Math.max(14,Math.round(20*scale)) };
    }),
  };
}
