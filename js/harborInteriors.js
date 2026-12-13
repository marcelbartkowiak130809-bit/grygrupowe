import { escapeHtml } from "./utils.js?v=20261210-9";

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
  archives:["shelf","desk","cabinet","crate"], docks:["cabinet","desk","crate","bench"],
  theater:["crate","cabinet","desk","frame"], hotel:["desk","cabinet","frame","bench"],
  cafe:["bench","desk","cabinet","shelf"], station:["bench","cabinet","desk","frame"],
  houses:["cabinet","desk","crate","frame"], workshop:["desk","shelf","cabinet","crate"],
  clinic:["cabinet","desk","shelf","bench"], market:["crate","desk","shelf","bench"],
  observatory:["desk","cabinet","bench","shelf"], greenhouse:["bench","shelf","crate","cabinet"],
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
  const group=furnishings[site];
  const offset=room%group.length;
  const available=[...group.slice(offset),...group.slice(0,offset)];
  if(traces.some(trace=>trace.kind==="recovery")) available.push("locker");
  return available.map((id,index)=>({
    id,index,contents:traces.filter(trace=>{
      let preferred=preferredFixture(trace);
      if(site==="docks"&&room===0&&trace.kind==="lead") preferred="cabinet";
      if(available.includes(preferred)) return id===preferred;
      const number=Number(trace.id.slice(1));
      return index===(number+room)%furnishings[site].length;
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

export function harborCutaway(site,room,rooms,placed,open,game) {
  const current=room===-1?null:rooms[room];
  if(!current) {
    return `<div class="harbor-entry">
      <div class="harbor-entry-building"><div class="harbor-entry-window"></div>
      <button type="button" class="harbor-entry-door" data-harbor-action="room" data-value="0" aria-label="${escapeHtml(rooms[0])}"><i></i></button></div></div>`;
  }
  return `<div class="harbor-interior" data-site="${site}" data-room-tone="${room%3}" aria-label="${escapeHtml(current)}">
      <div class="harbor-wall-trim" aria-hidden="true"></div><div class="harbor-interior-window" aria-hidden="true"></div><div class="harbor-interior-light" aria-hidden="true"></div>
      <div class="harbor-room-rug" aria-hidden="true"></div>
      <nav class="harbor-passages" aria-label="Przejścia">
        <button type="button" class="harbor-passage harbor-passage-out" data-harbor-action="room" data-value="-1" aria-label="Na zewnątrz" title="Na zewnątrz"></button>
        ${rooms.map((label,index)=>index===room?"":`<button type="button" class="harbor-passage" data-harbor-action="room" data-value="${index}" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}"></button>`).join("")}
      </nav>
      ${interiorDetails(site,room).map(([kind,label],index)=>`<button type="button" class="harbor-set-prop harbor-set-${kind}" style="--prop-slot:${index}" data-harbor-action="look" data-value="${index}" aria-label="${label}"><i></i></button>`).join("")}
      ${placed.map(({id,index,contents})=>{
        const [,label]=fixtures[id];
        const opened=open===id;
        return `<div class="harbor-fixture harbor-fixture-${id} ${opened?"is-open":""}" style="--hm-slot:${index}">
          <div class="harbor-fixture-body" aria-hidden="true"><i></i><b></b></div>
          <button type="button" class="harbor-furniture-hit"
          data-harbor-action="fixture" data-value="${id}" aria-label="${label}" aria-pressed="${open===id}">
          </button>
          ${opened?`<div class="harbor-compartment" aria-label="${fixtures[id][2]}">
            ${contents.map(trace=>`<button type="button" class="harbor-object harbor-object-${propKind(trace)} ${game.found?.[trace.id]?"is-read":""}"
              data-harbor-action="${game.found?.[trace.id]?"read":"inspect"}" data-value="${trace.id}" title="${escapeHtml(trace.object)}" aria-label="${escapeHtml(trace.object)}"></button>`).join("")}
            </div>`:""}</div>`;
      }).join("")}</div>`;
}
