import { motives, people, places, scenarios } from "./harborData.js?v=20261213-1";
import { soloCases } from "./harborSoloCases.js?v=20261213-2";

export const harborMode="board-mgla-nad-brzegiem";
export const harborDefaults={harborDepth:"standard",harborStory:"random",harborGuidance:"guided"};
export const depthOptions=[["short","Krótka sprawa · 4 osoby"],["standard","Pełne śledztwo · 6 osób"],["deep","Rozszerzone akta · 8 osób"]];
export const storyOptions=[["random","Losowa sprawa"],...scenarios.map(([title],index)=>[String(index),title])];
export const soloStoryOptions=[["mixed","Losowo z całej puli"],["homicide","Losowe zabójstwo"],["missing","Losowe zaginięcie"],
  ...soloCases.map(item=>[item.id,`${item.type} · ${item.title}`]),...storyOptions];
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
  const game={boardMode:harborMode,phase:"playing",players:[...players],config:sanitizeHarbor(settings),seed,moveCount:0,cityEdition:2};
  if(players.length===1) {
    const choice=settings?.harborStory;
    const specific=soloCases.find(item=>item.id===choice);
    const random=randomSource(seed ^ 0x9e3779b9);
    const pool=soloCases.filter(item=>choice==="homicide"?item.type==="Zabójstwo":choice==="missing"?item.type==="Zaginięcie":true);
    const index=random(pool.length+(choice==="mixed"?scenarios.length:0));
    const selected=specific||(["mixed","missing","homicide"].includes(choice)?pool[index]:null);
    if(selected) game.soloCase=selected.id;
    else if(choice==="mixed") game.config.harborStory=String(index-pool.length);
  }
  return game;
}

export function buildCase(game) {
  const data=buildCaseDetails(game);
  if(game.cityEdition!==2) return data;
  const random=randomSource(game.seed ^ 0x52dce729);
  const occupied=new Set(data.traces.filter(trace=>trace.kind!=="context").map(trace=>trace.site));
  occupied.add(data.scene);
  if(data.destination) occupied.add(data.destination);
  const spare=Object.keys(places).filter(site=>!occupied.has(site));
  const detour=spare.length?spare[random(spare.length)]:null;
  if(detour) occupied.add(detour);
  const traces=[...data.traces];
  let falseTip;
  if(random(3)!==0) {
    const author=data.suspects.find(person=>person.unreliable);
    const blamed=data.suspects.find(person=>person.id!==author.id&&person.id!==data.subject&&!person.culprit);
    const site=detour||data.scene;
    const secondRoom=author.room;
    falseTip={author:author.id,blamed:blamed.id};
    traces.push(
      {id:"false-tip",site,room:0,kind:"tip",object:"Anonimowa koperta",label:"Anonimowy donos",
        detail:`Ktoś twierdzi, że widział osobę o nazwisku ${blamed.name} na miejscu zdarzenia o ${data.time}. Kartka ma naderwany prawy róg i nie ma podpisu.`},
      {id:"false-tip-source",site:author.alibi,room:secondRoom,kind:"tip",object:"Kopia notatki",label:"Źródło donosu",
        detail:`W papierach osoby o nazwisku ${author.name} jest brudnopis z tym samym naderwanym rogiem. Na pierwszej wersji widnieje inne nazwisko. Dopisek „niech poszukają u kogoś innego” zdradza próbę zmylenia śledztwa.`},
    );
  }
  const roomIds={};
  for(const [id,[,,rooms]] of Object.entries(harborPlaces(data))) {
    if(!occupied.has(id)) continue;
    const required=new Set(traces.filter(trace=>trace.site===id&&trace.kind!=="context").map(trace=>trace.room));
    required.add(0);
    for(const suspect of data.suspects) {
      if(suspect.alibi===id&&suspect.unreliable) required.add((suspect.room+1)%3);
    }
    if(game.config.harborDepth==="standard"&&id===data.scene) rooms.forEach((_,index)=>required.add(index));
    roomIds[id]=rooms.map((_,index)=>index).filter(index=>game.config.harborDepth==="deep"||required.has(index));
  }
  return {...data,falseTip,roomIds,traces:traces.filter(trace=>roomIds[trace.site]?.includes(trace.room))};
}

function buildCaseDetails(game) {
  const selected=soloCases.find(item=>item.id===game.soloCase);
  if(selected) return buildSoloCase(game,selected);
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

export function harborPlaces(data) {
  if(!data.caseType) return places;
  return {...places,houses:["Kamienice przy Siennej","Północ",
    ["Klatka schodowa","Mieszkanie","Strych","Piwnica","Podwórko","Pokój do wynajęcia"]]};
}

function buildSoloCase(game,story) {
  const random=randomSource(game.seed ^ 0x7ab41);
  const count={short:4,standard:6,deep:8}[game.config.harborDepth];
  const time=`21:${String(10+5*random(9)).padStart(2,"0")}`;
  const cast=[...people];
  const nearbySites=new Set(story.leads.flatMap(([,site,,,,referenceSite])=>[site,referenceSite]));
  if(story.destination) nearbySites.add(story.destination);
  nearbySites.delete(story.scene);
  const routes=Object.keys(places).filter(site=>site!==story.scene);
  const localRoutes=game.cityEdition===2&&game.config.harborDepth==="short"?[...nearbySites]:[];
  const subject=random(count), liar=(subject+1+random(count-1))%count;
  const suspects=Array.from({length:count},(_,index)=>{
    const person=cast.splice(random(cast.length),1)[0];
    const originalSite=routes.splice(random(routes.length),1)[0];
    const alibi=localRoutes.length?localRoutes[index%localRoutes.length]:originalSite;
    return {...person,id:`p${index}`,alibi,room:random(3),unreliable:index===liar,culprit:index===subject&&story.type==="Zabójstwo"};
  });
  const person=suspects[subject];
  const explanations=[...story.explanations];
  const offset=random(explanations.length);
  const data={...story,time,suspects,caseType:story.type,subject:person.id,
    explanations:[...explanations.slice(offset),...explanations.slice(0,offset)],solution:story.explanations[0]};
  const traces=[];
  const add=(site,room,object,label,detail,kind="context",personId="")=>{
    traces.push({id:`n${traces.length}`,site,room,object,label,detail,kind,person:personId});
    return traces.at(-1).id;
  };
  const domestic=[
    [["skrzynki pocztowe","W przegródce znajduje się zwrot do nadawcy, ostemplowany trzy dni temu."],["kartka administratora","Administrator uprzedzał lokatorów o wymianie żarówek nad wejściem."],["dzwonek z nazwiskami","Jedno nazwisko zaklejono po wyprowadzce lokatora w zeszłym miesiącu."]],
    [["pudełko pod łóżkiem","Są w nim programy teatralne i podziękowania dla obsługi."],["pocztówki przy lustrze","Nadawca opisuje wyjazd na drugi brzeg. Wszystkie kartki wysłano latem."],["notes na parapecie","Ktoś zapisał porę karmienia kota sąsiadki."],["kaseta magnetofonowa","Etykieta opisuje domową próbę chóru sprzed roku."]],
    [["skrzynia po przeprowadzce","Zachowano papier pakowy i cennik nieczynnego przewoźnika."],["album rodzinny","Na zdjęciu widać dziedziniec przed postawieniem bramy."],["pęk kluczy","Na zawieszce zapisano numer dawnego pomieszczenia gospodarczego."]],
    [["księga liczników","Ostatni odczyt wykonano w obecności administratora dwa dni temu."],["przemoczony karton","W środku są katalogi papiernicze z poprzedniego sezonu."],["stara tabliczka z numerem","Numer odpowiada dawnej numeracji mieszkań."]],
    [["plan wywozu odpadów","Na rozpisce zmieniono termin odbioru na sobotę."],["paczka pod ławką","Na liście przewozowym widnieje zwrot książek do biblioteki."],["zeszyt dozorcy","Wpisano koszt naprawy furtki oraz nazwisko osoby odbierającej fakturę."]],
    [["kwit za wynajem","Poprzedni najemca rozliczył opłatę w ubiegłym tygodniu."],["plan podróży","Odręczne strzałki prowadzą do muzeum. Data na planie jest sprzed miesiąca."],["kubek z inicjałami","Inicjały zgadzają się z podpisem na dawnym kwicie najmu."],["zapasowy klucz","Kartka przypomina o oddaniu klucza po wymeldowaniu."]],
  ];
  const descriptions=["Powiązanie sprawdzono w aktach. Przedmiot pochodzi sprzed zdarzenia.","Wpis podaje nazwisko sąsiada i datę z poprzedniego tygodnia.","Na odwrocie jest adnotacja o zwrocie właścicielowi.","Nie zgadza się numer adresu. To rzecz z sąsiedniej klatki."];
  for(const [id,[name,,rooms,objects]] of Object.entries(harborPlaces(data))) {
    rooms.forEach((room,index)=>{
      const props=id==="houses"?domestic[index]:[objects[index],"dziennik zamknięcia"].map((object,i)=>[object,descriptions[(i+index)%descriptions.length]]);
      props.forEach(([object,description])=>add(id,index,object,`${name} · ${room}`,description));
    });
  }
  for(const suspect of suspects) {
    add(suspect.alibi,suspect.room,"dziennik obecności",`Obecność · ${suspect.name}`,
      suspect.unreliable?`Wpis potwierdza ${time}, lecz wskazuje pomieszczenie „${places[suspect.alibi][2][suspect.room]}”.`:
      suspect.culprit?`Wpis jest z wcześniejszej zmiany. O ${time} nie zarejestrowano obecności.`:
      `Niezależny wpis potwierdza zeznanie z godziny ${time}.`,"alibi",suspect.id);
  }
  const fill=line=>line.replaceAll("${time}",time).replaceAll("${who}",person.name).replaceAll("${look}",person.look);
  const leads=story.leads.map(([label,site,room,object,detail,referenceSite,referenceRoom,referenceObject,reference])=>{
    const first=add(site,room,object,label,fill(detail),"lead");
    const second=add(referenceSite,referenceRoom,referenceObject,`Weryfikacja · ${label}`,fill(reference),"lead");
    return {id:first,first,second,label,conclusion:fill(reference)};
  });
  if(game.config.harborDepth==="deep") {
    const first=add("houses",5,"Odpis zeznania w szufladzie","Korekta pierwszej relacji",`W odpisie podpisano uwagę, że pierwsza relacja o ${time} zawiera skrót myślowy.`,"lead");
    const conclusion=`Potwierdzono poprawkę oraz tożsamość osoby wymienionej w aktach: ${person.name}.`;
    const second=add("houses",3,"Teczka lokatorska","Podpisana korekta",conclusion,"lead");
    leads.push({id:first,first,second,label:"Korekta pierwszej relacji",conclusion});
  }
  return {...data,traces,leads};
}

export const dialogueTopics=[["relationship","O znajomości"],["incident","O zdarzeniu"],["confront","O sprzecznościach"]];
export function harborDialogue(person,data,topic) {
  if(topic==="relationship") {
    const responses=["Znamy się z pracy. Rozmawialiśmy wtedy tylko chwilę.","Widywaliśmy się na odprawach. Tego wieczoru padło kilka ostrych słów.","Sąsiedzi prosili mnie o przekazanie wiadomości. Wciąż pamiętam, jak zareagowano.","Ostatnio rozmawialiśmy przy wejściu. Padła prośba o zachowanie dyskrecji."];
    return `${responses[person.style%4]} Chodzi o osobę: ${data.victim}.`;
  }
  if(topic==="incident") {
    if(data.falseTip?.author===person.id) {
      const blamed=data.suspects.find(suspect=>suspect.id===data.falseTip.blamed);
      return `Widziałem tam kogoś podobnego do tej osoby: ${blamed.name}. Mogę się mylić. Został po tym jakiś ślad w papierach?`;
    }
    if(person.unreliable) return "W pierwszej chwili uznałem, że chodzi o inną sprawę. O tej godzinie z nikim się nie umawiałem.";
    if(person.culprit) return "Słyszałem o tym dopiero po zamknięciu budynku. Proszę zapytać kogoś z nocnej zmiany.";
    return data.rumor;
  }
  if(person.unreliable) return "Chodziło o pobyt na zapleczu. Nie chciałem mieszać do protokołu sprawy osobistej. Godzina się zgadza.";
  if(person.culprit) return "Nie potwierdzę już tej godziny. W pierwszej rozmowie powołałem się na wcześniejszy wpis.";
  return "Po obejrzeniu dokumentu podtrzymuję zeznanie. Wpis odpowiada temu, co pamiętam.";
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
  } else if(command==="question") {
    const {person,topic}=payload||{};
    if(!data.caseType||!game.interviews?.[person]||!dialogueTopics.some(([id])=>id===topic)||
      (topic==="confront"&&!game.compared?.[person])) return "Najpierw zbierz zeznanie i dokumenty.";
    const key=`${person}-${topic}`;
    if(game.dialogue?.[key]) return "Ta odpowiedź jest już w aktach.";
    game.dialogue={...game.dialogue,[key]:true};
  } else if(command==="link") {
    const lead=data.leads?.find(item=>item.id===payload);
    if(!lead||!game.found?.[lead.first]||!game.found?.[lead.second]) return "Znajdź obie części tropu.";
    if(game.linked?.[lead.id]) return "Trop został już sprawdzony.";
    game.linked={...game.linked,[lead.id]:true};
  } else if(command==="clue") {
    const trace=data.traces.find(item=>item.id===payload);
    if(!trace||!game.found?.[payload]) return "Najpierw obejrzyj ten przedmiot.";
    game.pins={...game.pins,[payload]:!game.pins?.[payload]};
  } else if(command==="report") {
    if(data.caseType) {
      if(!data.leads.every(lead=>game.linked?.[lead.id])) return "Zweryfikuj wszystkie tropy z akt.";
      if(!data.suspects.some(item=>item.id===payload?.suspect)||!data.explanations.includes(payload?.motive)) return "Wybierz osobę i wyjaśnienie zdarzenia.";
      if(data.caseType==="Zabójstwo"&&!game.compared?.[payload.suspect]) return "Porównaj zeznanie wskazanej osoby z dokumentacją obecności.";
      if(data.caseType==="Zabójstwo"&&!/^21:(?:[1234][05]|50)$/.test(payload.time)) return "Wskaż godzinę zdarzenia na osi czasu.";
      if(data.destination&&!Object.hasOwn(places,payload.destination)) return "Wskaż ostatnie potwierdzone miejsce pobytu.";
      const correct=payload.suspect===data.subject&&payload.motive===data.solution&&
        (data.destination?payload.destination===data.destination:payload.time===data.time);
      game.report={correct,suspect:payload.suspect,motive:payload.motive};
      game.finished=true;
      game.phase="result";
      game.winners=correct?[...players]:[];
      game.moveCount++;
      return;
    }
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
