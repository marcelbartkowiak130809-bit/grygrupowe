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
  const available=[...furnishings[site]];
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

export function harborCutaway(site,room,rooms,placed,open,game,button) {
  const current=room===-1?null:rooms[room];
  if(!current) {
    return `<div class="harbor-entry">
      <div class="harbor-entry-building"><div class="harbor-entry-window"></div>
      ${button(site==="docks"?"Wejdź do chatki przy pomoście":`Wejdź · ${rooms[0]}`,"room","0","harbor-entry-door")}</div></div>`;
  }
  return `<div class="harbor-interior" data-site="${site}" data-room-tone="${room%3}" aria-label="${escapeHtml(current)}">
      <div class="harbor-interior-window" aria-hidden="true"></div><div class="harbor-interior-light" aria-hidden="true"></div>
      ${placed.map(({id,index,contents})=>{
        const [name,label]=fixtures[id];
        const opened=open===id;
        return `<div class="harbor-fixture harbor-fixture-${id} ${opened?"is-open":""}" style="--hm-slot:${index}">
          <div class="harbor-fixture-body" aria-hidden="true"><i></i><b></b></div>
          <button type="button" class="harbor-furniture-hit"
          data-harbor-action="fixture" data-value="${id}" aria-label="${label}" aria-pressed="${open===id}">
          <span class="harbor-fixture-name" aria-hidden="true">${name}</span></button>
          ${opened?`<div class="harbor-compartment" aria-label="${fixtures[id][2]}">
            ${contents.map(trace=>`<button type="button" class="harbor-object harbor-object-${propKind(trace)} ${game.found?.[trace.id]?"is-read":""}"
              data-harbor-action="${game.found?.[trace.id]?"read":"inspect"}" data-value="${trace.id}" title="${escapeHtml(trace.object)}" aria-label="${escapeHtml(trace.object)}"></button>`).join("")}
            ${contents.length?"":'<span class="harbor-empty" role="status">Pusto</span>'}</div>`:""}</div>`;
      }).join("")}</div>`;
}
