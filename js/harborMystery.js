import { motives, people, places, scenarios } from "./harborData.js?v=20261213-1";

export const harborMode="board-mgla-nad-brzegiem";
export const harborDefaults={harborDepth:"standard",harborStory:"random",harborGuidance:"guided"};
export const depthOptions=[["short","Krótka sprawa · 4 osoby"],["standard","Pełne śledztwo · 6 osób"],["deep","Rozszerzone akta · 8 osób"]];
export const storyOptions=[["random","Losowa sprawa"],...scenarios.map(([title],index)=>[String(index),title])];
export const guidanceOptions=[["guided","Z tropami"],["expert","Samodzielna dedukcja"]];
export const harborRoles=["Detektyw","Analityk","Reporter","Archiwistka"];
export const harborInfo={
  id:harborMode,name:"Mgła nad Brzegiem",icon:"🔎",minPlayers:2,maxPlayers:4,
  description:"Śledztwo w portowym mieście. Przesłuchuj świadków, sprawdzaj alibi i składaj dowody w całość. Solo lub współpraca w becie.",
  rules:["Rozmawiaj z podejrzanymi i sprawdzaj ich wersje na osi czasu.","Szukaj materialnych śladów i skonfrontuj z nimi zeznania.","Raport musi wskazać osobę, motyw oraz dowód dostępu, sprzeczności i motywu."],
};

export function sanitizeHarbor(settings={}) {
  const choose=(options,value,fallback)=>options.some(([id])=>id===value)?value:fallback;
  return {
    harborDepth:choose(depthOptions,settings.harborDepth,"standard"),
    harborStory:choose(storyOptions,settings.harborStory,"random"),
    harborGuidance:choose(guidanceOptions,settings.harborGuidance,"guided"),
  };
}

function randomSource(seed) {
  return size=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return Math.floor(seed/4294967296*size);
  };
}

export function createHarbor(players,settings,seed=Math.floor(Math.random()*4294967296)) {
  return {boardMode:harborMode,phase:"playing",players:[...players],config:sanitizeHarbor(settings),seed,moveCount:0};
}

export function buildCase(game) {
  const random=randomSource(game.seed);
  const pick=list=>list.splice(random(list.length),1)[0];
  const [title,scene,victim,job,missing]=scenarios[game.config.harborStory==="random"?random(scenarios.length):Number(game.config.harborStory)];
  const number={short:4,standard:6,deep:8}[game.config.harborDepth];
  const time=`21:${String(10+5*random(9)).padStart(2,"0")}`;
  const routes=Object.keys(places).filter(id=>id!==scene), cast=[...people], reasons=[...motives];
  const culprit=random(number), unreliable=(culprit+1+random(number-1))%number;
  const accessRoom=random(3), accessObject=["karta kontroli dostępu","potwierdzenie portiera","rejestr kluczy"][random(3)];
  const suspects=Array.from({length:number},(_,index)=>{
    const person=pick(cast), alibi=pick(routes), room=random(3), motive=pick(reasons.length?reasons:[...motives]);
    return {...person,id:`p${index}`,alibi,room,motive,culprit:index===culprit,unreliable:index===unreliable};
  });
  const traces=[];
  const add=(site,room,object,label,detail,person="",kind="context")=>{
    traces.push({id:`e${traces.length}`,site,room,object,label,detail,person,kind});
  };
  for(const [id,[name,,rooms,objects]] of Object.entries(places)) {
    rooms.forEach((room,index)=>{
      add(id,index,objects[index],`${name} · ${room}`,id===scene?`Rutynowe wpisy kończą się przed ${time}. Brakuje wpisu o przekazaniu dokumentu.`:
        ["Zapis dotyczy porannej zmiany. Zachowano go jako tło sprawy.","Widoczna jest pieczęć z poprzedniego tygodnia.","Na odwrocie zapisano numer dyżuru, bez nazwisk."][index]);
      add(id,index,["koperta","fotografia","kalendarz"][index],["Korespondencja służbowa","Zdjęcie pomieszczenia","Terminy dyżurów"][index],
        ["Koperta zawiera fakturę za utrzymanie budynku.","Zdjęcie zrobiono podczas zamknięcia poprzedniej zmiany.","Zaznaczono zamknięcia budynku i zamiany dyżurów."][index]);
    });
  }
  const incident=["Zanik zasilania","Fałszywy telefon","Zamiana kopert","Niespodziewana odprawa"][random(4)];
  const incidentTexts={
    "Zanik zasilania":"Obsługa odnotowała przerwę. Rejestr wejść działał niezależnie od oświetlenia.",
    "Fałszywy telefon":"W notatce dyżurnego zaznaczono wezwanie do innego budynku. Placówka nie potwierdziła telefonu.",
    "Zamiana kopert":"W miejscu dokumentu znaleziono kopertę z identycznym numerem i inną zawartością.",
    "Niespodziewana odprawa":"Odprawę przełożono w ostatniej chwili. Kopia zawiadomienia zaginęła razem z dokumentem.",
  };
  add(scene,(accessRoom+1)%3,"notatka dyżurnego",incident,incidentTexts[incident],"","incident");
  for(const person of suspects) {
    const {id,name,alibi,room,motive}=person;
    const location=places[alibi][0];
    add(alibi,room,"zapis obecności",`Weryfikacja alibi · ${name}`,
      person.culprit?`Podpis złożono o 20:15. Brak zapisu obecności o ${time}, mimo że zeznanie wskazuje tę godzinę.`:
      person.unreliable?`Zapis o ${time} wskazuje zaplecze, choć zeznanie mówi o głównej sali. Rejestr wyjść i świadek potwierdzają pobyt w budynku.`:
      `O ${time} potwierdzono obecność w miejscu „${location}”. Zgadza się z zeznaniem.`,id,"alibi");
    add(scene,accessRoom,accessObject,`Kontrola dostępu · ${name}`,
      person.culprit?`Indywidualne potwierdzenie identyfikacji i wejścia o ${time}. Drugi zapis potwierdza przejście tej samej osoby do pomieszczenia z dokumentem.`:
      `Dostęp przysługiwał wcześniej tego dnia. O ${time} karta była zdeponowana u portiera.`,id,"access");
    const motiveSite=person.culprit?(scene==="houses"?"workshop":"houses"):alibi;
    add(motiveSite,(room+1)%3,"prywatna korespondencja",`Korespondencja · ${name}`,
      person.culprit?`${motive[1]} Dopisek dotyczy dokumentu „${missing}” i zapowiada spotkanie z osobą prowadzącą sprawę.`:
      `${motive[1]} Wymienione daty dotyczą starszego, zakończonego sporu.`,id,"motive");
    add(alibi,(room+2)%3,"notatka świadka",`Relacja z drugiej ręki · ${name}`,
      person.unreliable?`Świadek potwierdza pobyt o ${time}, ale prosi o sprawdzenie zaplecza. Wizyta miała osobisty charakter.`:
      person.culprit?"Świadek pamięta podobny strój z wcześniejszej zmiany. Nie potrafi potwierdzić godziny.":
      `Świadek pamięta wygląd: ${person.look}. Godzina zgadza się z dokumentacją obecności.`,id,"witness");
  }
  const [lockerSite,lockerRoom]=[pick(routes),random(3)];
  add(scene,(accessRoom+2)%3,"karteczka z numerem depozytu","Numer depozytu",
    `To numer skrytki w miejscu „${places[lockerSite][0]}”. Pomieszczenie: ${places[lockerSite][2][lockerRoom]}.`,"","locker");
  add(lockerSite,lockerRoom,"zamknięta skrytka","Odzyskany dokument",
    `W skrytce jest „${missing}”. Zgodność potwierdza numer rejestru z odprawy.`,"","recovery");
  return {title,scene,victim,job,missing,time,suspects,traces,culprit:suspects[culprit].id};
}

export function harborStatement(person,data) {
  const [location,,rooms]=places[person.alibi];
  const manner=["Proszę zanotować dokładnie.","Nie widzę powodu, by o tym rozmawiać.","Pamiętam zegar przy wejściu.","Już raz to tłumaczyłem.","Jeśli to pomoże, powiem wszystko.","Dobrze, od początku."][person.style%6];
  return `${manner} O ${data.time}? „${location}”, dokładnie: ${rooms[person.unreliable?(person.room+1)%3:person.room]}.`;
}

export function harborAction(game,uid,command,payload,players=game.players) {
  if(game.phase!=="playing"||!players.includes(uid)) return "Śledztwo jest już zamknięte albo nie masz dostępu.";
  const data=buildCase(game);
  if(command==="inspect") {
    const trace=data.traces.find(item=>item.id===payload);
    if(!trace) return "Brak takiego śladu.";
    if(game.found?.[trace.id]) return "Ten ślad jest już w aktach.";
    if(trace.kind==="recovery"&&!data.traces.some(item=>item.kind==="locker"&&game.found?.[item.id])) return "Skrytka wymaga numeru depozytu. Poszukaj go na miejscu zdarzenia.";
    game.found={...game.found,[trace.id]:uid};
  } else if(command==="talk") {
    if(!data.suspects.some(person=>person.id===payload)) return "Brak tej osoby w sprawie.";
    if(game.interviews?.[payload]) return "To zeznanie jest już w aktach.";
    game.interviews={...game.interviews,[payload]:uid};
  } else if(command==="compare") {
    const trace=data.traces.find(item=>item.id===payload);
    if(trace?.kind!=="alibi"||!game.found?.[payload]||!game.interviews?.[trace.person]) return "Najpierw zdobądź zeznanie i dokument.";
    if(game.compared?.[trace.person]) return "Alibi zostało już sprawdzone.";
    game.compared={...game.compared,[trace.person]:true};
  } else if(command==="clue") {
    const trace=data.traces.find(item=>item.id===payload);
    if(!trace||!game.found?.[payload]) return "Najpierw obejrzyj ten przedmiot.";
    game.pins={...game.pins,[payload]:!game.pins?.[payload]};
  } else if(command==="report") {
    const suspect=data.suspects.find(person=>person.id===payload?.suspect);
    if(!suspect||!Array.isArray(payload?.evidence)||payload.evidence.length!==3||!game.compared?.[suspect.id]) return "Wybierz osobę, sprawdź jej alibi i dołącz trzy dowody.";
    const evidence=data.traces.filter(trace=>payload.evidence.includes(trace.id)&&game.found?.[trace.id]);
    if(!["access","alibi","motive"].every(kind=>evidence.some(trace=>trace.kind===kind&&trace.person===suspect.id))) return "Raport wymaga dostępu, alibi i motywu dotyczących tej samej osoby.";
    if(game.config.harborDepth==="deep"&&!data.traces.some(item=>item.kind==="recovery"&&game.found?.[item.id])) return "Odzyskaj dokument z depozytu przed złożeniem raportu.";
    const correct=suspect.culprit&&payload.motive===suspect.motive[0];
    game.report={correct,suspect:suspect.id,motive:typeof payload.motive==="string"?payload.motive.slice(0,60):""};
    game.finished=true;
    game.phase="result";
    game.winners=correct?[...players]:[];
  } else return "Nieznana czynność.";
  game.moveCount++;
}

export const motiveChoices=motives.map(([name])=>name);
