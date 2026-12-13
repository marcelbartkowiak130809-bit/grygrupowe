// Small, self-contained pieces of scenery. Only the current set is built.
// The stage is 960 × 420. The inner 720 × 310 stays in frame on a phone.
const many = (n, fn) => Array.from({length:n}, (_,i)=>fn(i)).join("");
const path = (d,fill) => `<path d="${d}" fill="${fill}"/>`;
const line = (d,stroke,w=2) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}"/>`;
const box = (x,y,w,h,fill,r=0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const oval = (x,y,rx,ry,fill) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
const at = (x,y,scale,body) => `<g transform="translate(${x} ${y}) scale(${scale})">${body}</g>`;
const glow = (x,y,r) => oval(x,y,r,r,"url(#hm-light)");
const ink="#091622", gold="#ffdc95", brass="#bc854e", teal="#37606a";
const text = (x,y,value,size=17,fill=gold) => `<text x="${x}" y="${y}" fill="${fill}" font-family="Georgia,serif" font-size="${size}" font-weight="bold" letter-spacing="3" text-anchor="middle">${value}</text>`;
const paint = (id,a,b,c) => `<linearGradient id="hm-${id}" x2="0" y2="1"><stop stop-color="${a}"/>${c?`<stop offset=".6" stop-color="${c}"/>`:""}<stop offset="1" stop-color="${b}"/></linearGradient>`;
const mist = (id,color,opacity) => `<radialGradient id="hm-${id}"><stop stop-color="${color}" stop-opacity="${opacity}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
const defs = `<defs>
  ${paint("sky","#0c233c","#adc4aa","#467488")}
  ${paint("glass","#193048","#ceeca8","#65999a")}
  ${paint("wall","#0a1422","#172838","#304a59")}
  ${paint("seats","#9d4c43","#1b1525","#551f32")}
  ${paint("water","#487789","#091c30","#154558")}
  ${paint("floor","#172630","#090f1a","#305060")}
  ${paint("timber","#926142","#160f1a","#4a2d29")}
  ${paint("lit","#fff2b0","#db8147","#fdb261")}
  ${mist("light","#ffbc59",.65)} ${mist("fog","#acf5fd",.28)}
  <radialGradient id="hm-vignette" r=".7"><stop offset=".38" stop-color="#010714" stop-opacity="0"/><stop offset="1" stop-color="#010714" stop-opacity=".85"/></radialGradient>
  <pattern id="hm-rain" width="93" height="93" patternUnits="userSpaceOnUse">${many(10,i=>line(`M${i*41%93} ${i*33%91}l-3 10`,"#d7f3ff60",.8))}</pattern>
  <pattern id="hm-tile" width="52" height="26" patternUnits="userSpaceOnUse">${line("M0 0H52M0 13H52M0 0V13M26 13V26","#09152266")}</pattern>
</defs>`;

function skyline() {
  return box(0,0,960,420,"url(#hm-sky)") +
    oval(665,108,186,186,"url(#hm-fog)") + oval(665,108,33,33,"#d8e6d9") +
    path("M0 104Q120 97 257 145L355 147 496 193 707 177 833 123 960 130V330H0","#375261")+
    many(30,i=>{
      const x=i*33, y=195-(i*41%45);
      return path(`M${x} ${y}h7v-5l11 -7 11 7v5h5v85h-34Z`,"#284754")+
        box(x+6,y-11,4,13,"#284754")+
        box(x+14,y+11,4,7,i%3?"#d3a469":"#193948");
    })+
    oval(476,211,630,65,"url(#hm-fog)")+
    line("M393 97q9 -5 16 3 6 -9 16 -7M437 77q7 -5 11 2 4 -8 12 -6M460 109q5 -5 9 2 6 -8 13 -6","#223746",2);
}
function lamp(x,y,scale=1) {
  return at(x,y,scale,box(-2,-180,4,180,ink)+path("M-29 17L-8 -4H8L29 17Z",ink)+
    oval(0,17,28,4,gold)+path("M-26 17L-90 223H90L26 17Z","#ffda821c")+
    glow(0,21,89)+oval(0,20,7,5,"#fffbdd"));
}
function clock(x,y,s=1) {
  return at(x,y,s,oval(0,0,37,37,ink)+oval(0,0,33,33,brass)+oval(0,0,30,30,"#e4d7b8")+
    many(12,i=>`<path d="M0 -28V-23" stroke="${ink}" stroke-width="2" transform="rotate(${i*30})"/>`)+
    line("M-13 -8L0 0 11 -18",ink,3)+oval(0,0,3,3,ink));
}
function docks() {
  return skyline()+box(0,222,960,198,"url(#hm-water)")+
    `<g class="hm-ripples">${many(65,i=>box((281*i)%950,222+(i*239%184),6+i%10*5,1.7,i%4?"#adcac53b":"#ffcf8275"))}</g>`+
    path("M0 222L158 205 210 214 270 199 314 218 361 226H0Z","#1a3039")+
    at(237,73,1,path("M-24 137L-12 27H12L26 140Z","#b7bda7")+path("M0 25H13L25 139H3Z","#466071")+
      path("M-16 51H15L20 78H-19Z","#ac4a39")+box(-20,17,40,9,ink)+box(-14,-4,28,20,"url(#hm-lit)")+
      path("M-21 -4L0 -16 21 -4Z",ink)+line("M0 -23V-12M-14 -4V17M14 -4V17M-4 101v14",ink,4)+
      '<g class="hm-beam">'+path("M6 4L811 -96V103Z","#fff9c947")+'</g>'+glow(0,5,100))+
    at(548,223,1,`<g class="hm-trawler">
      ${line("M-125 -20L-65 -94 61 -80 115 -30M-65 -105V-14M60 -92V-19M-85 -84H-45",ink,3)}
      ${box(-25,-65,67,48,"#243943")}${box(-30,-67,79,6,ink)}
      ${many(4,i=>box(-20+i*15,-60,11,14,i===3?ink:gold))}
      ${glow(0,-54,55)}${box(-133,-29,221,5,ink)}${path("M-147 -28L120 -34 91 5H-110Z",ink)}
      ${line("M-123 -6H98","#bd5636",5)}${oval(-65,-104,3,3,"#f76b45")}</g>`)+
    path("M676 254H960V420H160Z","#17232a")+
    many(13,i=>line(`M${668-i*42} ${257+i*14}H960`,"#685344",3))+
    [300,477,630,744].map((x,i)=>at(x,377-i*45,1-i*.14,box(-13,-67,26,121,"#0c1820")+oval(0,-67,13,5,"#9b7952")+box(-14,-43,28,8,brass))).join("")+
    line("M300 331Q350 409 477 294 534 342 630 252 670 282 744 214",ink,6)+
    line("M807 340V85Q807 62 786 62H731V85",ink,10)+
    path("M701 101L721 80H741L760 101Z",ink)+oval(731,101,29,4,gold)+glow(731,106,108)+
    path("M706 102L552 336H871L757 102Z","#ffc76027")+oval(699,333,155,8,"#fed78432");
}

function flats() {
  return skyline()+many(7,i=>{
    const x=i*144-24, y=[52,85,32,63,93,35,60][i];
    return at(x,y,1,box(0,0,143,300,["#394955","#273c4d","#514544"][i%3])+
      box(0,0,143,300,"url(#hm-tile)")+box(0,-9,143,10,ink)+path("M0 -9L27 -30H116L143 -9Z",ink)+
      many(9,j=>at(13+42*(j%3),17+67*Math.floor(j/3),1,box(0,0,29,50,ink)+
        box(3,3,23,42,(i*7+j*3)%5<2?"url(#hm-lit)":"#1c3546")+line("M14 0V48M0 18H28",ink,3)+box(-3,48,35,3,"#787670")))+
      box(49,214,44,74,ink)+box(54,218,34,11,gold)+glow(71,223,43));
  })+box(0,340,960,80,"url(#hm-floor)")+
    line("M0 92Q377 37 960 111M0 132Q391 72 960 150",ink,4)+
    [159,744].map(x=>box(x,123,6,240,ink)+path(`M${x-13} 82h32l-7 41h-18Z`,gold)+glow(x,100,81)+path(`M${x-23} 82l26 -14 26 14Z`,ink)).join("")+
    many(11,i=>line(`M${i*83} ${356+i%3*13}h67`,"#ad9062",2));
}

function interior() {
  return skyline()+box(0,0,960,47,ink)+box(0,47,960,14,"#192737")+
    many(8,i=>box(i*135,42,12,242,ink))+box(0,139,960,10,ink)+box(0,260,960,34,ink)+
    box(0,294,960,126,"url(#hm-floor)")+
    many(15,i=>line(`M${(i-7)*43+480} 294L${(i-7)*117+480} 421`,ink,2))+
    line("M0 321H960M0 369H960",ink);
}
function plant(x,y,s) {
  return at(x,y,s,many(8,i=>`<path d="M0 0Q-28 -44 0 ${-59-(i*17%28)}Q13 -21 0 0" fill="${["#154e50","#458457","#316d60","#76a05e"][i%4]}" transform="rotate(${-71+19*i})"/>`)+
    path("M-27 -4H27L20 36H-19Z","#864536")+box(-29,-6,58,8,"#be7749"));
}
function greenhouse() {
  return interior()+line("M0 118L480 -2 960 118M0 168L480 28 960 168",ink,8)+
    many(9,i=>plant(55+i*111,236+25*(i%2),1+i%3*.39))+
    box(0,289,960,15,ink)+box(167,304,16,75,ink)+box(774,304,16,75,ink)+
    lamp(375,91)+lamp(596,66)+plant(206,343,2)+plant(823,348,2.1)+
    many(6,i=>at(190+i*108,194+23*(i%2),1,line("M0 68L0 0","#41615b",4)+many(6,j=>`<ellipse rx="7" ry="13" cy="-10" fill="${i%2?"#f5c46d":"#bf4f51"}" transform="rotate(${60*j})"/>`)+oval(0,0,6,6,gold)));
}
function observatory() {
  return skyline()+path("M0 0H960V420H0V0M145 290A337 325 0 0 1 816 290Z","url(#hm-wall)").replace("<path ", '<path fill-rule="evenodd" ')+
    line("M128 294A354 341 0 0 1 833 294M141 294A340 330 0 0 1 819 294",teal,7)+
    box(0,290,960,130,"url(#hm-floor)")+
    many(32,i=>oval((i*73%480)+230,50+i*61%114,1.6,1.6,"#d5e8ed"))+
    line("M485 192L366 365M485 192L525 386M485 192L635 363",ink,16)+
    line("M485 192L366 365M485 192L525 386M485 192L635 363",brass,4)+
    `<g transform="translate(480 192) rotate(-23)">
      ${box(-200,-12,84,24,ink)}${box(-135,-23,174,46,"url(#hm-timber)")}${box(-15,-35,200,70,"url(#hm-timber)")}
      ${[-205,-146,-73,-16,144,177].map((x,i)=>box(x,-[17,27,26,39,39,44][i],13,[34,54,52,78,78,88][i],brass)).join("")}
      ${box(190,-44,7,88,ink)}${line("M-142 -15H-17M-8 -24H176",gold,3)}
    </g>`+oval(480,195,30,30,ink)+oval(480,195,20,20,brass)+oval(480,195,11,11,ink)+
    lamp(166,109)+box(0,278,313,10,brass)+box(0,288,300,132,ink);
}
function theater() {
  const curtain = path("M0 0H415Q395 167 215 210L316 370H0Z","url(#hm-seats)")+
    many(7,i=>line(`M${120+43*i} 0Q${105+36*i} 169 ${144+11*i} 212L${192+14*i} 354`,"#370e24",13))+
    line("M94 199Q124 249 216 204M99 205Q144 259 220 213",brass,5);
  return box(0,0,960,420,"url(#hm-wall)")+
    box(0,290,960,124,"url(#hm-timber)")+
    path("M397 34L589 292H325ZM583 31L663 290H360Z","#f0de9930")+
    oval(483,297,145,17,"#fad68264")+glow(485,225,172)+
    line("M485 181V294M461 294H511",ink,6)+box(476,155,18,40,"#263343",10)+
    many(5,i=>box(478,161+i*5,14,2,gold))+curtain+`<g transform="translate(960) scale(-1 1)">${curtain}</g>`+
    path("M0 0H960V59Q869 141 741 61Q622 143 480 61Q292 141 196 61Q76 127 0 57Z","#711e38")+
    line("M0 57Q76 127 196 61Q292 141 480 61Q622 143 741 61Q869 141 960 59",brass,7)+
    many(33,i=>oval(i*30,319,4,4,gold))+
    many(23,i=>box((i%12)*87-(i<12?48:7),i<12?339:376,82,85,"url(#hm-seats)",22));
}
function station() {
  return interior()+box(0,142,747,130,"#1b3842",28)+box(0,170,749,67,ink,12)+
    many(10,i=>box(i*70+12,177,53,47,i%3?"url(#hm-lit)":"#2f4247",5))+
    box(0,242,740,9,"#bc523a")+box(0,272,742,14,ink)+
    line("M0 303H960M0 313H960",brass,3)+
    many(6,i=>at(61+i*175,0,1,path("M-61 31L-8 113V307H9V113L65 31H45L0 94 -41 31Z",ink)))+
    box(0,30,960,21,ink)+box(367,36,249,75,ink)+text(490,88,"PÓŁNOCNY",28)+
    line("M676 0V80",ink,7)+clock(676,112,1.3)+
    lamp(254,73,.7)+box(314,273,261,40,"#60382a",7)+
    line("M337 284V372M553 284V372",ink,13)+
    box(303,326,273,12,brass,4)+box(630,302,90,66,"url(#hm-timber)",9)+
    line("M664 304V291H686V304M648 303V368M705 303V368",ink,6);
}
function counter() {
  return path("M176 266H757L820 298H120Z","#ad7754")+box(120,298,700,110,"url(#hm-timber)")+
    box(114,295,712,9,brass,3)+many(6,i=>box(138+i*112,321,103,87,"#39222b",4));
}
function paperwork(x,y) {
  return at(x,y,1,path("M-42 -9Q-25 -14 0 -7L42 -12 54 7H-53Z","#e8cca2")+line("M0 -7V8M-31 -6L-7 -4M-30 -2L-7 0M11 -4L33 -7M11 0L36 -3","#7d5e43",1.3));
}
function archives() {
  const shelves = many(4,j=>box(0,0+j*62,334,62,ink)+many(20,i=>{
    const h=32+(i*5+j*7)%23;
    return at(16*i+7,53+j*62-h,1,box(0,0,14,h,["#3a6162","#866145","#a95034","#33405c","#706048"][(i+j*3)%5])+box(2,7,10,2,brass)+box(3,h-14,8,7,"#efd6ab"));
  })+box(0,53+j*62,334,8,"#533834"));
  return interior()+at(0,49,1,shelves)+at(628,49,1,shelves)+
    line("M242 79L135 396M307 79L207 397",ink,12)+
    many(7,i=>line(`M${236-i*15} ${100+44*i}h66`,brass,6))+
    lamp(477,100)+counter()+paperwork(498,283)+
    many(5,i=>box(263+5*(i%2),266-13*i,87,12,i%2?teal:"#ce9c61"))+
    box(640,231,46,49,ink,5)+line("M668 232L681 182M663 232L649 175",brass,5);
}
function hotel() {
  return interior()+box(120,26,720,246,"url(#hm-wall)")+
    box(210,66,540,184,ink)+many(44,i=>{
      const x=225+i%11*47,y=78+Math.floor(i/11)*42;
      return box(x,y,40,37,"#513737")+box(x+6,y+5,28,25,"#251e26")+
        (i%5?line(`M${x+20} ${y+13}v12h4`,brass,3):"");
    })+box(376,96,214,105,"#17242b",4)+text(483,135,"HOTEL",20)+text(483,177,"FALA",40)+
    counter()+paperwork(585,283)+plant(157,243,.9)+lamp(315,93)+lamp(651,94)+
    oval(424,274,42,6,ink)+path("M392 271Q424 206 456 271Z","url(#hm-lit)")+
    box(419,237,10,9,brass,2)+oval(424,237,11,3,gold);
}
function cafe() {
  return interior()+clock(480,111,1.43)+lamp(250,79)+lamp(716,73)+
    many(3,i=>at(191+i*279,265+(i%2)*25,i===1?1.18:.82,
      box(-110,-58,214,84,"url(#hm-seats)",27)+box(-124,14,246,43,"#653042",12)+
      box(-9,0,18,116,ink)+oval(0,101,63,7,ink)+oval(0,0,124,21,"#a4704c")+
      oval(-23,1,34,8,"#fbdfb0")+line("M-6 -22q25 0 4 15",gold,7)+box(-42,-30,39,30,"#fbdfb0",8)+
      oval(-23,-28,18,4,"#69392a")+'<g class="hm-steam">'+line("M-27 -38q-8 -7 0 -17t-2 -18M-14 -39q-7 -7 0 -11t0 -15","#ffffff85",3)+'</g>'))+
    plant(52,314,1.7)+plant(902,305,1.8);
}
function workshop() {
  return interior()+box(147,24,664,253,"url(#hm-wall)")+
    box(228,59,510,190,"url(#hm-tile)")+
    many(5,i=>at(308+i*81,125+i%2*34,.7+i%3*.22,
      many(12,j=>`<rect transform="rotate(${j*30})" x="-7" y="-49" width="14" height="22" fill="${ink}"/>`)+
      oval(0,0,40,40,ink)+oval(0,0,25,25,"#3d5158")+oval(0,0,14,14,ink)))+
    line("M131 58H812M157 61V263M788 61V259",brass,5)+lamp(390,79)+
    counter()+box(213,218,122,56,"#8c3528",5)+box(208,226,132,11,"#cd5d43")+box(264,229,17,14,brass)+
    line("M248 219V208H294V219",ink,6)+paperwork(467,281)+
    box(609,227,71,51,teal,7)+box(617,234,55,33,ink,4)+many(4,i=>box(626+i*10,240,5,21,brass));
}
function clinic() {
  return interior()+box(0,43,675,232,"url(#hm-wall)")+
    box(157,71,282,123,"#bdb595")+many(8,i=>box(168+i%4*64,81+Math.floor(i/4)*51,57,45,i%3?"#dce4cf":"#779799"))+
    box(497,69,123,232,ink)+box(506,76,105,218,teal)+box(521,95,74,83,"url(#hm-glass)")+
    line("M558 107V163M530 135H586","#18675e",14)+box(578,206,23,5,gold)+
    clock(698,141,.84)+
    many(4,i=>at(93+i*94,235,1,line("M16 54V111M74 54V111",ink,8)+box(0,0,88,68,"#408088",10)+box(0,61,88,15,"#75b2b1",6)))+
    plant(788,281,1.47)+box(211,43,523,7,"#ddffef",3);
}
function market() {
  return interior()+many(3,i=>at(205+i*279,104,1,box(-121,0,9,228,ink)+box(112,0,9,228,ink)+
    box(-125,136,250,124,"url(#hm-timber)")+
    many(60,j=>oval(-105+14*(j%16),100+Math.floor(j/16)*14,9,9,["#c25637","#8eaa61","#d59641"][(i+Math.floor(j/8))%3]))+
    box(-124,143,249,17,"#7c5035")+
    many(10,j=>at(-135+27*j,0,1,box(0,0,27,64,j%2?"#dfb983":["#923637","#31746c","#b06531"][i],6)))+
    box(-136,-8,272,11,ink)+lamp(0,48,.55)))+
    plant(68,362,1.5)+plant(932,367,1.4);
}
const sites = {archives,docks,theater,hotel,cafe,station,houses:flats,workshop,clinic,market,observatory,greenhouse};
export function harborScene(siteId,{intro=false}={}) {
  const id=Object.hasOwn(sites,siteId)?siteId:"docks";
  const outside=["houses","docks","station"].includes(id);
  return `<div class="harbor-scene${intro?" hm-intro":""}" aria-hidden="true">
    <svg viewBox="0 0 960 420" preserveAspectRatio="xMidYMid slice">
      ${defs}${sites[id]()}
      <g class="hm-mist">${oval(290,234,421,49,"url(#hm-fog)")}${oval(670,307,390,65,"url(#hm-fog)")}</g>
      ${outside?'<rect class="hm-rain" x="-93" y="-93" width="1146" height="606" fill="url(#hm-rain)"/>':""}
      ${box(0,0,960,420,"url(#hm-vignette)")}
    </svg>
  </div>`.replaceAll("#hm-",`#hm-${id}-`).replaceAll('id="hm-',`id="hm-${id}-`);
}

// Each entry corresponds to the visual description in harborData.people.
const outfits = [
  ["#ac492a","#24634d"],["#2b1d1b","#416580"],["#c1c9be","#644260"],["#221c23","#456975"],
  ["#e6bb6d","#385470"],["#5b3324","#7b4b35"],["#241d22","#374e43"],["#281b20","#973a63"],
  ["#edc576","#764652"],["#b9b8b0","#285b8f"],["#241a25","#e6d6af"],["#522e23","#3a414c"],
  ["#ad502f","#76508f"],["#d2ac70","#303843"],["#1b1924","#c15341"],["#a6ada5","#687044"],
  ["#764529","#334457"],["#342626","#7a2c42"],["#231922","#89b5c8"],["#653022","#494656"],
  ["#3c3230","#ac3842"],["#403330","#b2a187"],["#24202a","#208b88"],["#593b2b","#624b4f"],
];
function accessories(i,hair) {
  let svg="";
  if([2,16,23].includes(i)) {
    const rim=i===16?"#ffdb7d":ink;
    svg+=line("M23 51H28M48 51Q50 49 53 51M73 51H78",rim,2)+[38,63].map(x=>
      `<circle cx="${x}" cy="52" r="10.3" stroke="${rim}" stroke-width="2.2" fill="#aff7ff18"/>`+
      line(`M${x-6} 50q1 -4 5 -4`,"#fff8",1.3)).join("");
  }
  if([3,11,23].includes(i)) {
    const hat=i===3?"#ea822f":i===11?"#111825":"#2d6171";
    svg+=path("M20 33Q17 5 51 5Q79 5 81 30L22 38Z",hat)+
      box(18,23,65,11,hat,4)+many(10,j=>line(`M${22+j*6} 25v8`,"#ffffff2e",2))+
      line("M21 33H80","#100a1f4d",2);
  }
  if(i===6) svg+=line("M20 43C21 3 81 0 80 43","#a6e17c",6);
  if(i===8) svg+=path("M17 38Q0 21 41 13Q71 1 80 21L83 28Z","#b32f36")+line("M48 13L44 6","#831d31",4);
  if(i===7) svg+=line("M19 54C9 -1 89 -2 81 54",ink,6)+[15,75].map(x=>box(x,42,11,23,ink,5)+box(x+3,45,5,16,"#819698",3)).join("");
  if([9,21].includes(i)) svg+=path("M25 51Q37 73 46 65L56 65Q65 69 75 50Q74 76 52 84Q31 82 25 51Z",hair)+path("M42 70Q51 72 59 70Q54 77 42 70","#c99578");
  if(i===5) svg+=path("M49 61C34 60 43 70 30 66Q35 75 50 66Q64 75 72 66C58 71 65 60 49 61",hair);
  if(i===20) svg+=path("M63 14Q41 13 31 39Q50 28 63 14","#e2dfd0");
  if([4,11,19].includes(i)) svg+=path("M27 81Q49 95 73 81L75 94 57 104 73 120H54L40 100 23 95Z",i===4?"#1b2854":i===11?"#935642":"#f3bf44")+
    (i===11?line("M25 86Q48 100 74 87M25 92Q46 106 75 93M50 110L62 107",gold,3):"");
  if([4,18].includes(i)) svg+=many(7,j=>oval(24+j*.85,58+j*8,9-j*.6,7,hair)+line(`M${19+j} ${56+j*8}l9 5`,"#0e111e33",2));
  if([1,14].includes(i)) svg+=line("M9 99L24 105 13 119M92 101L73 108 83 120",i===1?"#c9b392":"#51b7ba",7);
  if(i===9) svg+=path("M27 89L34 87 36 102H65L70 85 76 89 73 120H26Z","#5490bf");
  return svg;
}

export function harborPortrait(person) {
  const i=Number.isInteger(person.style)&&outfits[person.style]?person.style:0;
  const [hair,jacket]=outfits[i], skin=["#eeb78a","#be805f","#edc19f","#995f49","#daa781","#cc9169","#b27052"][i%7];
  const wide=i%2, curl=[3,6,19,22].includes(i), long=[0,6,8,10,16,20].includes(i);
  const background=["#35646c","#4e5867","#875549","#566254"][i%4];
  const back=long?path(`M17 48Q13 10 51 10Q83 10 83 49L90 ${i===8?75:109}L13 ${i===8?75:108}Z`,hair):"";
  const bun=i===12?oval(38,17,17,14,hair):i===15?oval(76,68,11,25,hair):"";
  const fringe= i===1?"":curl?many(13,j=>oval(21+j*4.8,37-Math.sin(j*.26)*16,10,10+(j*7%5),hair)):
    path([
      "M22 49Q8 10 49 10Q88 4 77 47L64 25Q50 38 29 38Z",
      "M22 53Q9 17 36 13L27 8Q55 13 69 9L63 14Q86 19 77 49L68 29Q54 37 32 30Z",
      "M24 50C6 3 82 -8 78 47Q55 42 38 28Z",
      "M22 52C15 19 26 6 59 11Q83 17 77 51L71 32 25 35Z",
    ][i%4],hair);
  const jaw=wide?"M24 41Q20 11 51 13Q82 16 76 43L73 68 60 80H42L27 69Z":
    "M24 43Q21 14 49 12Q82 10 76 46L72 63Q60 82 50 81Q37 79 27 61Z";
  const brow=i===1?ink:hair;
  const eyes=[38,63].map((x,j)=>at(x,51,1,
    line(j?"M-6 -6Q0 -11 8 -6":"M-8 -6Q0 -10 6 -6",brow,i===17?5:2.6)+
    path("M-7 0Q0 -5 7 0Q0 5 -7 0","#f1e4cb")+oval(j?-1:1,0,3.2,3.3,ink)+oval(j?-2:0,-1,.85,.85,"white")+
    line("M-7 0Q0 -5 7 0",ink,1.3))).join("");
  return `<svg class="harbor-portrait" viewBox="0 0 100 120" aria-hidden="true">
    ${box(0,0,100,120,background)}${path("M0 64L70 0H100V110H0Z","#ffffff0d")}
    ${oval(50,53,43,43,"#f5cb8220")}${bun}${back}
    ${path("M-1 120L4 100Q8 91 37 85H63Q92 91 96 100L102 120Z",jacket)}
    ${path("M35 85L50 120 67 85Z","#1c2a38")}${path("M39 69V87L50 97 61 87V69Z",skin)}
    ${path("M39 70L61 70V84L55 91 39 82Z","#49162c52")}
    ${path("M33 84L20 97 32 101 27 106 48 120Z","#ffffff27")}${path("M67 84L80 97 68 101 73 106 52 120Z","#090f2538")}
    ${oval(25,53,6,9,skin)}${oval(75,53,6,9,skin)}${path(jaw,skin)}
    ${path("M55 20L70 27 75 44 72 62 58 79 50 80 52 69 56 60 51 46Z","#5c223438")}
    ${fringe}${eyes}${path("M49 49L45 61 54 61Z","#65303952")}
    ${line(i%3?"M42 68Q49 66 58 68":"M42 67Q50 71 57 66","#71353c",2)}
    ${accessories(i,hair)}
  </svg>`;
}
