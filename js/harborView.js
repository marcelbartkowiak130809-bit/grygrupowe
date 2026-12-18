import { escapeHtml } from "./utils.js?v=20261217-10";
import { places } from "./harborData.js?v=20261213-1";
import { buildCase, createHarbor, depthOptions, dialogueTopics, guidanceOptions, harborAction, harborDefaults, harborDialogue, harborPlaces, harborRoles, harborStatement, motiveChoices, sanitizeHarbor, soloStoryOptions, storyOptions } from "./harborMystery.js?v=20261214-1";
import { harborPortrait, harborScene } from "./harborScenes.js?v=20261214-11";
import { Audio } from "./audio.js?v=20261213-3";
import { harborCutaway, interiorDetails, propKind, searchFixtures } from "./harborInteriors.js?v=20261217-10";

const stateByRoot=new WeakMap();
const saveKey="grygrupowe-harbor-save-v1";
const modes=[["map","Mapa miasta"],["room","Pomieszczenia"],["people","Rozmowy"],["timeline","Oś czasu"],["report","Raport"]];
const escape=escapeHtml;
const incidentHours=Array.from({length:9},(_,i)=>`21:${10+i*5}`);
const button=(name,action,value="",cls="ghost")=>`<button type="button" class="${cls}" data-harbor-action="${action}" data-value="${escape(value)}">${escape(name)}</button>`;

export function harborSettings(settings, host, shared=false) {
  const config=shared?sanitizeHarbor(settings):{...sanitizeHarbor(settings),harborStory:"mixed"};
  const setting=(key,label,options)=>`<label class="setting-row">${label}<select name="${key}" ${shared?`data-board-setting="${key}"`:""} ${host?"":"disabled"}>
    ${options.map(([id,text])=>`<option value="${id}" ${config[key]===id?"selected":""}>${text}</option>`).join("")}</select></label>`;
  return setting("harborDepth","Zakres śledztwa",depthOptions)+setting("harborStory","Sprawa",shared?storyOptions:soloStoryOptions)+setting("harborGuidance","Podpowiedzi",guidanceOptions);
}

function setupHtml() {
  let saved=false;
  try { saved=Boolean(localStorage.getItem(saveKey)); } catch {}
  return `<section class="harbor-setup">${harborScene("docks",{intro:true})}<h2>Otwórz akta sprawy</h2>
    <p>Wybierz sprawę zabójstwa, zaginięcia osoby lub utraconego dokumentu. Zbieraj ślady, porównuj źródła i przedstaw własne wnioski.</p>
    <form data-harbor-setup>${harborSettings(harborDefaults,true)}<button class="primary">Rozpocznij śledztwo</button></form>
    ${saved?button("Wznów zapisane śledztwo","resume"):""}</section>`;
}

function introHtml(data,index) {
  const frames=[
    [data.scene,data.title,data.opening||`${data.time}. „${data.missing}” znika. ${data.victim}, ${data.job}, nie pojawia się na umówionym spotkaniu.`],
    [data.suspects[0].alibi,"Głosy w porcie",`${data.suspects[0].name} i ${data.suspects[1].name} składają pierwsze zeznania. Każde trzeba potwierdzić.`],
    ["houses","Akta są otwarte","Sprawdź wejścia, rozmowy i prywatną korespondencję. W raporcie połącz dowody z zeznaniami."],
  ];
  const [site,title,description]=frames[index];
  return `<section class="harbor-intro" data-frame="${index}">${harborScene(site,{intro:true})}<div class="harbor-intro-copy">
    ${index===1?`<div class="harbor-intro-cast">${data.suspects.slice(0,2).map(harborPortrait).join("")}</div>`:""}
    <h2>${title}</h2><p>${description}</p><div class="harbor-actions">${button(index===2?"Wejdź do miasta":"Następna scena","advance","", "primary")}${index<2?button("Pomiń wprowadzenie","skip"):""}</div></div></section>`;
}


const mapSites={
  observatory:[77,11,"M-17 9v-9a17 17 0 0 1 34 0v9Z M-21 10h42v6h-42Z"],
  greenhouse:[91,24,"M-21 14V-1L0-17 21-1v15Z M0-16v30 M-20 1h40"],
  clinic:[53,20,"M-18-14h36v29h-36Z M0-8V8 M-8 0H8"],
  houses:[36,13,"M-24 13v-24l8-6 8 6v24 M-8 13v-27L0-20l8 6v27 M8 13v-22l8-7 8 7v22"],
  station:[15,14,"M-26 13V-9h52v22Z M-15-9l15-10 15 10 M-18-1h36 M-18 6h36"],
  archives:[48,43,"M-19 14V-4L0-17 19-4v18Z M-11 0v14 M0 0v14 M11 0v14"],
  theater:[23,37,"M-22 14v-26h44v26Z M-15-4q15-9 30 0l-4 14q-11 8-22 0Z"],
  cafe:[35,59,"M-19 14v-19h38v19Z M-21-5l4-9h34l4 9Z M-12 5h8v9 M3 1h10v8H3Z"],
  market:[12,61,"M-24 14V-4L0-17 24-4v18Z M-24-4h48 M-18 1h10v13 M-5 1h10v13 M8 1h10v13"],
  hotel:[69,49,"M-17 14v-30h34v30Z M-11-9h5m5 0h5m5 0h5M-11 0h5m5 0h5m5 0h5M-4 14V7h8v7"],
  workshop:[55,70,"M-24 14V-7l10-7v7l14-7v7l15-7v7h9v21Z M-15 14V0h13v14 M4 0h12v8H4Z"],
  docks:[82,71,"M-18 1h36l-8 10h-20Z M-5 1v-15l14 13 M-24 17q8-5 16 0 8-5 16 0 7-5 16 0"],
};

function harborCityMap(data,local) {
  return `<div class="harbor-city" aria-label="Plan miasta">
    <svg viewBox="0 0 1000 550" preserveAspectRatio="none" aria-hidden="true">
      <defs><pattern id="harbor-city-grid" width="31" height="31" patternUnits="userSpaceOnUse"><path d="M31 0H0V31" fill="none" stroke="#516c68" opacity=".27"/></pattern></defs>
      <rect width="1000" height="550" fill="#263e3c"/>
      <rect width="1000" height="550" fill="url(#harbor-city-grid)"/>
      <path d="M0 480Q153 501 263 461T447 457Q519 487 611 461T788 441Q851 414 879 342T1000 297V550H0Z" fill="#182f44" stroke="#77978d" stroke-width="4"/>
      <path d="M732 52Q822 3 914 37T982 177Q880 168 806 145T732 52ZM420 10Q525 6 671 51L616 129 502 96Z" fill="#3c5446"/>
      <path d="M19 97L168 121 336 111 533 149 793 88 958 181M6 247L237 246 461 268 689 284 928 222M23 406L140 403 267 377 368 343 573 409 825 413M136 13L161 117 228 242 151 397M381 0L337 108 385 206 464 269 366 343M561 0L535 146 463 270 578 408M795 84L694 284 829 414" fill="none" stroke="#15272a" stroke-width="13" stroke-linecap="round"/>
      <path d="M19 97L168 121 336 111 533 149 793 88 958 181M6 247L237 246 461 268 689 284 928 222M23 406L140 403 267 377 368 343 573 409 825 413M136 13L161 117 228 242 151 397M381 0L337 108 385 206 464 269 366 343M561 0L535 146 463 270 578 408M795 84L694 284 829 414" fill="none" stroke="#a49e78" stroke-width="3"/>
      <g fill="#759084" opacity=".48">${Array.from({length:34},(_,i)=>`<rect x="${40+i*173%886}" y="${38+i*139%363}" width="${12+i%4*5}" height="${8+i%3*3}" rx="2" transform="rotate(${i%2?18:-12} ${40+i*173%886} ${38+i*139%363})"/>`).join("")}</g>
      <g fill="#a9c5b4" font-family="Georgia,serif" font-size="16" letter-spacing="3"><text x="330" y="215">CENTRUM</text><text x="744" y="212">WZGÓRZE</text><text x="205" y="488">ZATOKA</text></g>
      <path d="M914 473V445M906 453l8-8 8 8" stroke="#d4cda9" fill="none" stroke-width="2"/><text x="908" y="492" fill="#d4cda9" font-size="14">N</text>
    </svg>
    ${Object.entries(mapSites).map(([id,[x,y,path]])=>{
      const available=!data.roomIds||Object.hasOwn(data.roomIds,id);
      const name=escape(places[id][0]);
      const mark=`<svg viewBox="-28 -22 56 44" aria-hidden="true"><path d="${path}"/></svg>`;
      const pos=`--map-x:${x}%;--map-y:${y}%`;
      return available?`<button type="button" class="harbor-city-pin" style="${pos}" data-harbor-action="site" data-value="${id}" ${local.site===id?'aria-current="location"':""}>${mark}<span>${name}</span></button>`:`<span aria-hidden="true" class="harbor-city-pin is-scenery" style="${pos}">${mark}</span>`;
    }).join("")}
  </div>`;
}

function roomHtml(data,local,game) {
  const [name,,rooms]=harborPlaces(data)[local.site];
  const traces=data.traces.filter(trace=>trace.site===local.site&&trace.room===local.room);
  const roomIds=data.roomIds?.[local.site];
  const placed=searchFixtures(local.site,local.room,traces);
  const examined=traces.find(trace=>trace.id===local.examined&&game.found?.[trace.id]);
  const detail=local.room>=0?interiorDetails(local.site,local.room)[local.look]:null;
  return `<h2>${name}${local.room>=0?` <small>· ${rooms[local.room]}</small>`:""}</h2>
    ${local.room===-1?`<div class="harbor-exterior">${harborScene(local.site)}${harborCutaway(local.site,-1,rooms,[],null,game,roomIds)}</div>`:
      `${harborCutaway(local.site,local.room,rooms,placed,local.fixture,game,roomIds)}
      ${detail?`<dialog class="harbor-zoom" aria-labelledby="harbor-zoom-name"><div class="harbor-zoom-art"><span class="harbor-set-prop harbor-set-${detail[0]}" aria-hidden="true"><i></i></span></div>
      <div class="harbor-zoom-copy"><h3 id="harbor-zoom-name">${detail[1]}</h3><p>${detail[2]}</p>${button("Odłóż","put-back","","primary")}</div></dialog>`:""}
      ${examined?`<dialog class="harbor-zoom" aria-labelledby="harbor-zoom-name">
        <div class="harbor-zoom-art"><span class="harbor-object harbor-object-${propKind(examined)}" aria-hidden="true"></span></div>
        <div class="harbor-zoom-copy"><h3 id="harbor-zoom-name">${examined.object}</h3><p>${examined.detail}</p><div class="harbor-actions">
        ${button(game.pins?.[examined.id]?"Odepnij":"Przypnij","clue",examined.id)}${button("Odłóż","put-back","","primary")}</div></div></dialog>`:""}`}`;
}

function peopleHtml(data,game,local) {
  const person=data.suspects.find(item=>item.id===local.person)||data.suspects[0];
  const verified=game.compared?.[person.id];
  const alibi=data.traces.find(item=>item.person===person.id&&item.kind==="alibi");
  const dialogue=data.caseType?dialogueTopics.map(([topic,label])=>{
    if(topic==="confront"&&!verified) return "";
    if(game.dialogue?.[`${person.id}-${topic}`]) return `<div><b>${label}</b><blockquote>${harborDialogue(person,data,topic)}</blockquote></div>`;
    return button(label,"question",`${person.id}:${topic}`);
  }).join(""):"";
  return `<h2>Osoby w sprawie</h2><div class="harbor-tabs">${data.suspects.map(item=>button(item.name,"person",item.id,item.id===person.id?"primary":"ghost")).join("")}</div>
    <article class="harbor-card harbor-person">${harborPortrait(person)}<div><h3>${person.name}</h3><p>${person.job} · ${person.trait}</p><p>${person.look}</p>
      ${game.interviews?.[person.id]?`<blockquote>${harborStatement(person,data)}</blockquote>
        <div class="harbor-actions">${button("Idź sprawdzić to miejsce","site",person.alibi)}
        ${game.found?.[alibi.id]&&!verified?button("Skonfrontuj z zapisem","compare",alibi.id,"primary"):""}</div>
        ${verified?`<p class="harbor-evidence">${person.culprit?"Brak potwierdzenia na czas zdarzenia. Wcześniejszy podpis został przedstawiony jako aktualny.":person.unreliable?"Zeznanie pomija wizytę w innym pomieszczeniu. Pobyt w budynku jest potwierdzony.":"Zapis i zeznanie są zgodne."}</p>`:""}
        ${dialogue?`<div class="harbor-list">${dialogue}</div>`:""}`:button("Przesłuchaj","talk",person.id,"primary")}</div></article>`;
}

function timelineHtml(data,game) {
  const rows=data.suspects.filter(person=>game.interviews?.[person.id]);
  return `<h2>Oś czasu${data.caseType?"":` · ${data.time}`}</h2><p>Tu zestawisz zeznania z dokumentacją obecności.</p>
    ${data.leads?`<h3>Tropy do sprawdzenia</h3><div class="harbor-list">${data.leads.map(lead=>{
      const traces=[lead.first,lead.second].map(id=>data.traces.find(trace=>trace.id===id));
      return `<article class="harbor-card"><div><b>${lead.label}</b>${traces.map(trace=>game.found?.[trace.id]?`<p>${trace.object} · ${trace.detail}</p>`:
        `<p>Brak źródła${game.config.harborGuidance==="expert"?"":` · Warto zajrzeć do: ${places[trace.site][0]}.`}</p>`).join("")}
        ${game.linked?.[lead.id]?`<p class="harbor-evidence">Potwierdzono. ${lead.conclusion}</p>`:""}</div>
        ${!game.linked?.[lead.id]&&traces.every(trace=>game.found?.[trace.id])?button("Połącz źródła","link",lead.id,"primary"):""}</article>`;
    }).join("")}</div>`:""}
    <div class="harbor-list">${rows.map(person=>{
      const trace=data.traces.find(item=>item.kind==="alibi"&&item.person===person.id);
      return `<article class="harbor-card"><div><b>${person.name}</b><p>${harborStatement(person,data)}</p>
        ${game.found?.[trace.id]?`<p>${trace.detail}</p>`:"<p>Dokument wciąż w terenie.</p>"}</div><div class="harbor-actions">
        ${game.found?.[trace.id]&&!game.compared?.[person.id]?button("Sprawdź zgodność","compare",trace.id,"primary"):""}
        ${button(places[person.alibi][0],"site",person.alibi)}</div></article>`;
    }).join("")||"<p>Zbierz pierwsze zeznanie.</p>"}</div>`;
}

function reportHtml(data,game,local) {
  const selected=local.accused||data.suspects[0].id;
  if(data.caseType) {
    const linked=data.leads.filter(lead=>game.linked?.[lead.id]).length;
    return `<h2>Raport końcowy</h2><p>Zweryfikowane tropy: ${linked}/${data.leads.length}. ${data.caseType==="Zabójstwo"?"Sprawdź też alibi wskazanej osoby.":"Odtwórz los zaginionej osoby na podstawie źródeł."}</p>
    <form class="harbor-report" data-harbor-report>
    <label>${data.personQuestion||"Kto odpowiada za zdarzenie?"}<select name="suspect">${data.suspects.map(person=>`<option value="${person.id}" ${person.id===selected?"selected":""}>${person.name}</option>`).join("")}</select></label>
    <label>Co się wydarzyło?<select name="motive" required><option value="">Wybierz wersję</option>${data.explanations.map(item=>`<option ${local.motive===item?"selected":""}>${item}</option>`).join("")}</select></label>
    ${data.destination?`<label>Ostatnie potwierdzone miejsce pobytu<select name="destination" required><option value="">Wybierz miejsce</option>${Object.entries(places).map(([id,[label]])=>`<option value="${id}" ${local.destination===id?"selected":""}>${label}</option>`).join("")}</select></label>`:""}
    ${data.caseType==="Zabójstwo"?`<label>Godzina zdarzenia<select name="time" required><option value="">Wybierz godzinę</option>${incidentHours.map(time=>`<option ${local.time===time?"selected":""}>${time}</option>`).join("")}</select></label>`:""}
    <button class="primary" ${linked<data.leads.length?"disabled":""}>Złóż raport</button></form>`;
  }
  const proof=data.traces.filter(trace=>trace.person===selected&&game.found?.[trace.id]);
  return `<h2>Raport końcowy</h2><p>Po złożeniu raportu sprawa się zamknie. Zweryfikuj alibi i dołącz po jednym śladzie w każdej kategorii.${game.config.harborDepth==="deep"?" W rozszerzonych aktach trzeba również odzyskać dokument.":""}</p>
   <form class="harbor-report" data-harbor-report>
   <label>Podejrzana osoba<select name="suspect">${data.suspects.map(person=>`<option value="${person.id}" ${person.id===selected?"selected":""}>${person.name}</option>`).join("")}</select></label>
   <label>Motyw<select name="motive" required><option value="">Wybierz motyw</option>${motiveChoices.map(name=>`<option ${local.motive===name?"selected":""}>${name}</option>`).join("")}</select></label>
   ${[["access","Dostęp do miejsca"],["alibi","Weryfikacja alibi"],["motive","Ślad motywu"]].map(([kind,label])=>`<label>${label}<select name="e_${kind}" required><option value="">Wybierz dowód</option>${proof.filter(trace=>trace.kind===kind).map(trace=>`<option value="${trace.id}" ${local["e_"+kind]===trace.id?"selected":""}>${trace.label}</option>`).join("")}</select></label>`).join("")}
   <button class="primary">Złóż raport</button></form>`;
}

function closedHtml(data,game,solo,host) {
  if(data.caseType) {
    const subject=data.suspects.find(person=>person.id===data.subject);
    return `<section class="harbor-setup">${harborScene(data.scene,{intro:true})}<h2>${game.report?.correct?"Sprawa rozwiązana":"Raport nie zgadza się z dowodami"}</h2>
    <p><b>${subject.name}</b> · ${data.solution}.${data.destination?` Ostatnie potwierdzone miejsce: ${places[data.destination][0]}.`:` Godzina zdarzenia: ${data.time}.`}</p>
    <div class="harbor-list">${data.leads.map(lead=>`<article class="harbor-card"><div><b>${lead.label}</b><p>${lead.conclusion}</p></div></article>`).join("")}</div>
    ${button("Nowa teczka","reset","","primary")}</section>`;
  }
  const culprit=data.suspects.find(person=>person.culprit);
  return `<section class="harbor-setup">${harborScene(data.scene,{intro:true})}<h2>${game.report?.correct?"Sprawa rozwiązana":"Sprawa zamknięta"}</h2>
    <p><b>${culprit.name}</b> ma potwierdzony dostęp o ${data.time}. Zeznanie o pobycie w miejscu „${places[culprit.alibi][0]}” opierało się na wcześniejszym podpisie.</p>
    <p>Motyw: ${culprit.motive[0]}. ${culprit.motive[1]}</p>
    ${data.traces.some(trace=>trace.kind==="recovery"&&game.found?.[trace.id])?`<p>Odzyskano „${data.missing}”.</p>`:""}
    ${solo?button("Nowa teczka","reset","", "primary"):host?button("Nowa sprawa","restart","", "primary"):""}</section>`;
}

export function renderHarbor(root,{room,accounts={},currentUser="solo"}={},actions) {
  const incoming=room?.game;
  const shared=Boolean(room);
  const key=incoming?.siteGameId||room?.roomId||"solo";
  let local=stateByRoot.get(root);
  if(local?.key!==key) {
    local={key,tab:"room",room:-1,frame:0,notes:""};
    if(shared) try {local.notes=localStorage.getItem(`${saveKey}-notes-${key}-${currentUser}`)||"";} catch {}
    stateByRoot.set(root,local);
  }
  if(shared) local.game=incoming;

  function draw() {
    const game=local.game;
    const data=game?buildCase(game):null;
    if(data&&!local.site) local.site=data.scene;
    const focus=root.querySelector("[data-harbor-action]:focus");
    const active=focus?[focus.dataset.harborAction,focus.dataset.value]:null;
    const expanded=new Set([...root.querySelectorAll("details[open][data-evidence]")].map(node=>node.dataset.evidence));
    const oldNotebook=root.querySelector("[data-harbor-notebook]");
    const caret=oldNotebook&&document.activeElement===oldNotebook?[oldNotebook.selectionStart,oldNotebook.selectionEnd]:null;
    if(oldNotebook) local.notebookOpen=oldNotebook.closest("details").open;
    let panel=game?.finished?closedHtml(data,game,!shared,room?.hostUid===currentUser):"";
    if(!game) panel=setupHtml();
    else if(!game.finished&&local.frame<3) panel=introHtml(data,local.frame);
    else if(!game.finished) {
      const main=local.tab==="map"?harborCityMap(data,local):local.tab==="people"?peopleHtml(data,game,local):local.tab==="timeline"?timelineHtml(data,game):local.tab==="report"?reportHtml(data,game,local):roomHtml(data,local,game);
      const found=data.traces.filter(trace=>game.found?.[trace.id]&&trace.kind!=="context");
      panel=`<div class="harbor-layout">
        <section class="harbor-main"><nav class="harbor-tabs" aria-label="Akta sprawy">${modes.map(([tab,name])=>button(name,"tab",tab,local.tab===tab?"primary":"ghost")).join("")}</nav>${main}</section>
        <aside class="harbor-notes"><h2>Akta i notatki</h2><p>${data.title} · ${data.caseType||data.time}</p><p>${Object.keys(game.interviews||{}).length}/${data.suspects.length} zeznań · ${found.length} dowodów</p>
          <details class="harbor-notebook" ${local.notebookOpen?"open":""}><summary>Własny notatnik</summary>
            <textarea data-harbor-notebook maxlength="8000" rows="6" aria-label="Prywatne notatki ze śledztwa" placeholder="Zapisz pytanie, podejrzenie albo miejsce do sprawdzenia…">${escape(local.notes||"")}</textarea>
            <small>Zapis na tym urządzeniu</small></details>
          ${game.config.harborGuidance!=="expert"?`<details><summary>Tropy z odprawy</summary><p>${data.caseType?`Zacznij od miejsca zdarzenia, potem otwórz oś czasu, żeby zobaczyć, których źródeł brakuje. Temat rozmów: ${data.topic}.`:"Sprawdź rejestry dostępu na miejscu zdarzenia. W sprawie prywatnej korespondencji warto zajrzeć do kamienic i warsztatu."}</p></details>`:""}
          <div class="harbor-list">${found.sort((a,b)=>Number(Boolean(game.pins?.[b.id]))-Number(Boolean(game.pins?.[a.id]))).map(trace=>`<details class="harbor-evidence" data-kind="${trace.kind}" data-evidence="${trace.id}" ${expanded.has(trace.id)?"open":""}><summary>${game.pins?.[trace.id]?"📌 ":""}${trace.label}</summary><p>${trace.detail}</p><small>${places[trace.site][0]}${shared&&accounts[game.found[trace.id]]?.nick?` · ${escape(accounts[game.found[trace.id]].nick)}`:""}</small></details>`).join("")}</div></aside></div>`;
    }
    const playerIndex=game?.players.indexOf(currentUser)??0;
    root.innerHTML=`<section class="harbor-game board-game-page"><header class="harbor-top"><div><h1>Mgła nad Brzegiem</h1>
      ${shared?`<p>Współpraca · beta · ${harborRoles[Math.max(0,playerIndex)]}</p>`:""}</div><div class="harbor-actions">
      ${game&&!game.finished&&local.frame>=3?button("Notatnik","notebook"):""}${button(shared?"Wyjdź z pokoju":"Wróć do gier","leave")}</div></header>
      ${local.message?`<p class="harbor-message" role="status">${escape(local.message)}</p>`:""}${panel}</section>`;
    if(active) [...root.querySelectorAll("[data-harbor-action]")].find(node=>node.dataset.harborAction===active[0]&&node.dataset.value===active[1])?.focus({preventScroll:true});
    const notebook=root.querySelector(".harbor-notebook");
    if(notebook&&caret) {
      const field=notebook.querySelector("textarea");
      field.focus({preventScroll:true});
      field.setSelectionRange(...caret);
    }
    if(local.entryMotion) {
      root.querySelector(".harbor-interior,.harbor-exterior")?.classList.add("is-entering");
      local.entryMotion=false;
    }
    if(local.fixtureMotion) {
      root.querySelector(".harbor-fixture.is-open")?.classList.add("is-opening");
      local.fixtureMotion=false;
    }
    const zoom=root.querySelector(".harbor-zoom");
    if(zoom) {
      zoom.showModal();
      zoom.oncancel=event=>{
        event.preventDefault();
        root.querySelector('[data-harbor-action="put-back"]').click();
      };
    }
    const frame=root.querySelector(".harbor-intro");
    if(frame&&local.frame<2&&!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const expected=local.frame;
      clearTimeout(local.introTimer);
      local.introTimer=setTimeout(()=>{
        if(!frame.isConnected||local.frame!==expected||frame.matches(":focus-within")) return;
        local.frame++;
        save();
        draw();
      },8200);
    }
  }

  const save=()=>{
    try {
      if(shared) localStorage.setItem(`${saveKey}-notes-${key}-${currentUser}`,local.notes||"");
      else localStorage.setItem(saveKey,JSON.stringify({game:local.game,site:local.site,room:local.room,frame:local.frame,notes:local.notes}));
    } catch {}
  };
  const send=async(command,value)=>{
    if(command==="inspect") local.examined=value;
    if(shared) {
      const saved=await actions.boardAction(command,value,{phase:"playing",harborGame:local.game.siteGameId});
      if(saved&&command==="inspect") Audio.play("harborPaper");
      return;
    }
    const wasFinished=local.game.finished;
    local.message=harborAction(local.game,currentUser,command,value)||"";
    if (!wasFinished && local.game.finished) {
      const {soloStartedAt,soloRunId}=local.game;
      actions.completeSoloGame?.(harborMode,soloRunId || `case:${local.game.seed}`,soloStartedAt || Date.now(),Date.now());
    }
    if(!local.message) Audio.play(command==="report"?"roundEnd":command==="inspect"?"harborPaper":"choice");
    save();
    draw();
  };
  // Delegate events to the game shell so replacing location panels does not accumulate listeners.
  root.onclick=event=>{
    const target=event.target.closest("[data-harbor-action]");
    if(!target) return;
    const {harborAction:command,value}=target.dataset;
    local.message="";
    if(command==="leave") return shared?actions.leaveRoom():actions.goLibraryCategory("other");
    if(command==="notebook") {
      const notebook=root.querySelector(".harbor-notebook");
      notebook.open=true;
      notebook.scrollIntoView({block:"nearest"});
      notebook.querySelector("textarea").focus({preventScroll:true});
      return;
    }
    if(command==="restart") return actions.boardRestart();
    if(command==="advance"||command==="skip") {
      local.frame=command==="skip"?3:local.frame+1;
      Audio.play("harborScene");
    }
    else if(command==="site"||command==="room") {
      if(command==="site") Object.assign(local,{site:value,room:-1,tab:"room"});
      else local.room=Number(value);
      Object.assign(local,{fixture:null,examined:null,look:null});
      local.entryMotion=true;
      Audio.play(command==="site"?"harborWalk":"harborDoor");
    }
    else if(command==="fixture") {
      local.fixture=local.fixture===value?null:value;
      local.examined=null;
      local.fixtureMotion=true;
      Audio.play("harborDrawer");
    }
    else if(command==="read") {
      local.examined=value;
      Audio.play("harborPaper");
    }
    else if(command==="look") {
      local.examined=null;
      local.look=Number(value);
      Audio.play("harborPaper");
    }
    else if(command==="put-back") {
      const id=local.examined;
      const prop=local.look;
      local.examined=null;
      local.look=null;
      draw();
      const trigger=id?`.harbor-object[data-value="${id}"]`:`.harbor-set-prop[data-value="${prop}"]`;
      root.querySelector(trigger)?.focus({preventScroll:true});
      return;
    }
    else if(command==="tab") local.tab=value;
    else if(command==="person") local.person=value;
    else if(command==="question") {
      const [person,topic]=value.split(":");
      return send(command,{person,topic});
    }
    else if(command==="reset") {
      Object.assign(local,{game:null,site:null,frame:0,tab:"room",room:-1,notes:"",fixture:null,examined:null,look:null});
      try { localStorage.removeItem(saveKey); } catch {}
      return draw();
    } else if(command==="resume") {
      try {
        const saved=JSON.parse(localStorage.getItem(saveKey));
        if(!saved?.game||!places[saved.site]) throw new Error();
        buildCase(saved.game);
        Object.assign(local,saved);
      } catch { local.message="Zapisu nie udało się otworzyć. Możesz zacząć nową sprawę."; }
    } else return send(command,value);
    save();
    draw();
  };
  root.oninput=event=>{
    if(!event.target.matches("[data-harbor-notebook]")) return;
    local.notes=event.target.value;
    save();
  };
  root.onchange=event=>{
    const form=event.target.closest("[data-harbor-report]");
    if(!form) return;
    const {name,value}=event.target;
    local[name==="suspect"?"accused":name]=value;
    if(name==="suspect") draw();
  };
  root.onsubmit=event=>{
    if(!event.target.matches("[data-harbor-setup],[data-harbor-report]")) return;
    event.preventDefault();
    const fields=Object.fromEntries(new FormData(event.target));
    if(event.target.matches("[data-harbor-setup]")) {
      const game={...createHarbor([currentUser],fields),soloStartedAt:Date.now(),soloRunId:crypto.randomUUID()};
      Object.assign(local,{game,site:null,frame:0,room:-1,tab:"room",message:"",accused:"",motive:"",destination:"",time:"",person:"",fixture:null,examined:null,look:null,notes:""});
      local.site=buildCase(local.game).scene;
      save();
      draw();
    } else return send("report",{suspect:fields.suspect,motive:fields.motive,destination:fields.destination,time:fields.time,evidence:[fields.e_access,fields.e_alibi,fields.e_motive]});
  };
  draw();
}
