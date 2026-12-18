import { escapeHtml } from "./utils.js?v=20261217-10";
import { harborFurnitureArt, harborRoomArt } from "./harborScenes.js?v=20261214-11";

const fixtures={
  desk:["biurko","Odsuń szufladę biurka","Szuflada biurka"],
  cabinet:["szafka","Otwórz szafkę","Wnętrze szafki"],
  shelf:["regał","Przejrzyj półki","Półki regału"],
  crate:["skrzynia","Podnieś wieko skrzyni","Wnętrze skrzyni"],
  frame:["ramka","Zajrzyj za ramkę","Za ramką"],
  bench:["ławka","Zajrzyj pod ławkę","Pod ławką"],
  locker:["skrytka","Sprawdź skrytkę","Skrytka depozytowa"],
};

const furnishings={
  archives:["shelf desk frame cabinet","crate shelf desk locker","desk cabinet frame shelf"],
  docks:["cabinet desk crate bench","desk shelf cabinet frame","crate bench shelf cabinet"],
  theater:["bench crate frame desk","frame desk cabinet crate","desk locker shelf crate"],
  hotel:["desk locker frame bench","bench crate frame","desk frame cabinet bench"],
  cafe:["bench frame desk shelf","shelf cabinet crate desk","crate shelf cabinet"],
  station:["bench desk frame locker","bench crate frame","desk cabinet shelf frame"],
  houses:["cabinet bench frame desk","frame cabinet desk bench","crate shelf frame","shelf crate locker desk","bench crate frame","desk bench cabinet frame"],
  workshop:["desk shelf cabinet crate","frame desk cabinet shelf","shelf crate locker"],
  clinic:["bench frame shelf desk","desk cabinet shelf","desk shelf locker frame"],
  market:["crate bench shelf","desk frame cabinet","crate shelf locker bench"],
  observatory:["desk cabinet bench frame","bench frame desk shelf","bench crate cabinet"],
  greenhouse:["bench shelf crate","desk shelf crate cabinet","shelf desk cabinet frame"],
};
const roomDetails={
  archives:[["papers","Kartoteka","Karty ułożono według ulic. Brakuje kilku numerów ze starej numeracji."],["clock","Zegar","Wskazówki wyraźnie się spóźniają. Mechanizm tyka nierówno."]],
  docks:[["rope","Zwój liny","Pod liną są mokre ślady po butach i odrobina piasku."],["lamp","Lampa sztormowa","Szkło jest okopcone. Na uchwycie został kawałek ciemnej nici."]],
  theater:[["coat","Kostium","W kieszeni zaszył się bilet z poprzedniego spektaklu."],["lamp","Reflektor prób","Obudowa jeszcze oddaje ciepło. Wtyczka leży obok kabla."]],
  hotel:[["coat","Płaszcz gościa","W środku zaszyto inicjały. Nazwisko skreślono na metce."],["plant","Paprotka","Na ziemi w doniczce wciąż widać krople po podlewaniu."]],
  cafe:[["cup","Filiżanka","Na spodku pozostało pół kostki cukru."],["plant","Zioła w doniczce","Mięta pachnie świeżo. Pod doniczką przyklejono datę przesadzenia."]],
  station:[["clock","Zegar dworcowy","Tarcza jest porysowana. Na obudowie widnieje data ostatniego serwisu."],["papers","Stary rozkład","Arkusz dotyczy wakacyjnego kursu, który wycofano z rozkładu."]],
  houses:[["coat","Płaszcz na wieszaku","W kieszeni został paragon z piekarni sprzed tygodnia."],["plant","Doniczka przy wejściu","Na podłodze obok doniczki jest ślad po przestawieniu. Pod spodem leży tylko stara podstawka."]],
  workshop:[["rope","Pasek napędowy","Na gumie widać białe oznaczenie rozmiaru."],["lamp","Lampa warsztatowa","Klosz jest wyszczerbiony. Stół oświetla tylko z jednej strony."]],
  clinic:[["clock","Zegar ścienny","Pod zegarem została etykieta z numerem wyposażenia."],["plant","Zielistka","Jedna z doniczek stoi na starym arkuszu inwentaryzacji."]],
  market:[["crateprop","Skrzynka po towarze","Między deskami utkwiła zmięta etykieta z ceną pomarańczy."],["papers","Plik cenników","Na wierzchu leży oferta z poprzedniego miesiąca."]],
  observatory:[["clock","Zegar obserwacji","Druga wskazówka jest ustawiona na czas zapisu obserwacji."],["lamp","Lampa z filtrem","Czerwony filtr zasłania pół klosza. Obok leży zapasowa żarówka."]],
  greenhouse:[["plant","Sadzonki","Pod doniczkami są znaczniki z nazwami roślin."],["crateprop","Pojemnik na narzędzia","W środku zostały rękawice i zaschnięta ziemia."]],
};
const extraDetails=[
  ["papers","Luźne kartki","To rachunki z poprzedniej zmiany."],
  ["cup","Kubek","Na brzegu widać wyschnięty ślad po herbacie."],
  ["crateprop","Pudełko","W środku zostały nici i stary guzik."],
];
export function interiorDetails(site,room) {
  const details=roomDetails[site];
  return room%2===0?[...details,extraDetails[room%3]]:[details[1],extraDetails[room%3],details[0]];
}

function preferredFixture(trace) {
  const name=trace.object.toLowerCase();
  if(trace.kind==="recovery") return "locker";
  if(/ram|fotografi|zdjęci/.test(name)) return "frame";
  if(/ław|pod łóż/.test(name)) return "bench";
  if(/skrzyn|karton|paczk/.test(name)) return "crate";
  if(/katalog|akta|księg/.test(name)) return "shelf";
  if(/szuflad|notes|dziennik|protokół|notat/.test(name)) return "desk";
  return "cabinet";
}

export function searchFixtures(site,room,traces) {
  if(room<0) return [];
  const group=furnishings[site][room].split(" ");
  const available=[...group];
  if(!available.includes("locker")&&traces.some(trace=>trace.kind==="recovery")) available.push("locker");
  return available.map((id,index)=>({
    id,index,contents:traces.filter(trace=>{
      let preferred=preferredFixture(trace);
      if(site==="docks"&&room===0&&trace.kind==="lead") preferred="cabinet";
      if(available.includes(preferred)) return id===preferred;
      const number=Number(trace.id.slice(1))||traces.indexOf(trace);
      return index===(number+room)%group.length;
    }),
  }));
}

export function propKind(trace) {
  const name=trace.object.toLowerCase();
  if(/nagran|kaset|radio|głosow/.test(name)) return "tape";
  if(/klucz/.test(name)) return "key";
  if(/album|zdjęci|fotografi/.test(name)) return "photo";
  if(/księg|dziennik|katalog|notes/.test(name)) return "book";
  return "paper";
}

const entries={
  archives:[91,70],docks:[85,78],theater:[93,76],hotel:[91,76],cafe:[91,75],station:[91.3,75],
  houses:[61,79],workshop:[92,77],clinic:[58,72],market:[93,77],observatory:[91,76],greenhouse:[92,75],
};

function passage(label,next,classes,style="") {
  const name=escapeHtml(label);
  return `<button type="button" class="${classes}" style="${style}" data-harbor-action="room" data-value="${next}"
    aria-label="${name}"><i aria-hidden="true"></i><span>${name}</span></button>`;
}

// Scene coordinates use the same 960 × 520 stage as the painted backdrop.
const shapes={
  desk:{width:154,height:127,surface:[.52,.11],inside:[.13,.30,.74,.36]},
  cabinet:{width:102,height:176,inside:[.19,.16,.62,.68]},
  shelf:{width:125,height:174,surface:[.54,.08],inside:[.14,.20,.72,.68]},
  crate:{width:122,height:80,inside:[.13,.28,.74,.50]},
  bench:{width:140,height:77,surface:[.50,.18],inside:[.15,.42,.71,.46]},
  frame:{width:89,height:83,inside:[.11,.16,.72,.66]},
  locker:{width:97,height:177,inside:[.18,.19,.64,.65]},
};
const propSizes={papers:[43,17],clock:[52,52],rope:[51,22],lamp:[35,46],coat:[60,87],plant:[48,65],cup:[31,33],crateprop:[48,34]};
const atStage=(x,y,w,h)=>`left:${x/9.6}%;top:${y/5.2}%;width:${w/9.6}%;height:${h/5.2}%`;

function furnishRoom(placed,details) {
  const floorFixtures=placed.filter(fixture=>fixture.id!=="frame");
  const hasFrame=floorFixtures.length!==placed.length;
  const rightEdge=hasFrame&&floorFixtures.at(-1)?.id==="shelf" ? 660 : 774;
  const furniture=floorFixtures.map((fixture,index)=>{
    const shape=shapes[fixture.id];
    const center=floorFixtures.length===1 ? 480 : 186+index*(rightEdge-186)/(floorFixtures.length-1);
    const floor=450+Math.round(9*Math.sin(index+1));
    return {...fixture,...shape,x:center-shape.width/2,y:floor-shape.height};
  });
  if(hasFrame) furniture.push({...placed.find(fixture=>fixture.id==="frame"),...shapes.frame,x:701,y:166});
  const occupied=new Map();
  const props=details.map(([kind,label],index)=>{
    const [width,height]=propSizes[kind];
    if(kind==="clock" || kind==="coat") {
      const [x,y]=kind==="clock" ? [720,90] : [140,169];
      return {kind,label,index,width,height,x,y};
    }
    const preferred=kind==="crateprop" || kind==="rope" ? ["bench","desk","shelf"] : ["desk","shelf","bench"];
    const candidates=preferred.map(id=>furniture.find(item=>item.id===id)).filter(Boolean);
    const support=candidates.find(item=>(occupied.get(item)||0)<2) || candidates[0];
    const slot=occupied.get(support)||0;
    occupied.set(support,slot+1);
    return {kind,label,index,width,height,support,slot};
  });
  for(const prop of props.filter(item=>item.support)) {
    const {support,slot}=prop;
    const count=occupied.get(support);
    const [anchorX,anchorY]=support.surface;
    const spacing=count===2 ? .42 : .29;
    const scale=count===3 ? .78 : 1;
    prop.width*=scale;
    prop.height*=scale;
    prop.x=support.x+support.width*(anchorX+(slot-(count-1)/2)*spacing)-prop.width/2;
    prop.y=support.y+support.height*anchorY-prop.height;
  }
  return {furniture,props};
}

export function harborCutaway(site,room,rooms,placed,open,game,roomIds=rooms.map((_,index)=>index)) {
  const current=room===-1?null:rooms[room];
  if(!current) {
    const [x,y]=entries[site];
    return passage(rooms[0],0,`harbor-entry-door${site==="station"?" harbor-station-entry":""}`,`--door-x:${x}%;--door-y:${y}%`);
  }
  const position=roomIds.indexOf(room);
  const previous=roomIds[position-1];
  const next=roomIds[position+1];
  const {furniture,props}=furnishRoom(placed,interiorDetails(site,room));
  const wall={frame:furniture.some(item=>item.id==="frame"),clock:props.some(item=>item.kind==="clock")};
  return `<div class="harbor-interior" data-site="${site}" data-room-tone="${room%3}" aria-label="${escapeHtml(current)}">
      ${harborRoomArt(site,room,wall)}
      <nav class="harbor-passages" aria-label="Przejścia">
        ${passage("Na zewnątrz",-1,"harbor-passage harbor-passage-out","--door-x:11%")}
        ${previous===undefined?"":passage(rooms[previous],previous,"harbor-passage harbor-passage-return","--door-x:25%")}
        ${next===undefined?"":passage(rooms[next],next,"harbor-passage harbor-passage-next","--door-x:88%")}
      </nav>
      ${furniture.map(({id,contents,x,y,width,height,inside})=>{
        const box=atStage(x,y,width,height);
        const [,label]=fixtures[id];
        const opened=open===id;
        const [ix,iy,iw,ih]=inside.map(value=>value*100);
        return `<div class="harbor-fixture harbor-fixture-${id} ${opened?"is-open":""}" style="${box};--opening-x:${ix}%;--opening-y:${iy}%;--opening-w:${iw}%;--opening-h:${ih}%">
          ${harborFurnitureArt(id,opened,site)}
          <button type="button" class="harbor-furniture-hit"
          data-harbor-action="fixture" data-value="${id}" aria-label="${label}" aria-pressed="${open===id}">
          </button>
          ${opened?`<div class="harbor-compartment" aria-label="${fixtures[id][2]}">
            ${contents.map(trace=>`<button type="button" class="harbor-object harbor-object-${propKind(trace)} ${game.found?.[trace.id]?"is-read":""}"
              data-harbor-action="${game.found?.[trace.id]?"read":"inspect"}" data-value="${trace.id}" title="${escapeHtml(trace.object)}" aria-label="${escapeHtml(trace.object)}"></button>`).join("")}
            </div>`:""}</div>`;
      }).join("")}
      ${props.map(({kind,label,index,width,height,support,x,y})=>`<button type="button" class="harbor-set-prop harbor-set-${kind}" style="${atStage(x,y,width,height)}" data-harbor-action="look" data-value="${index}" ${support?`data-support="${support.id}"`:""} aria-label="${escapeHtml(label)}"><i></i></button>`).join("")}
      </div>`;
}
