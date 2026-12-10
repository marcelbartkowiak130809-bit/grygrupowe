import { studioPuzzles } from "./studioWords.js?v=20261210-11";

export const studioMode="board-studio-hasel";
export const studioInfo={
  id:studioMode,name:"Studio Haseł",icon:"🎙️",minPlayers:2,maxPlayers:5,
  description:"Zakręć podświetlaną tarczą, odsłaniaj litery i rozwiąż hasło przed rywalami.",
  rules:[
    "Zakręć tarczą, by wylosować stawkę za każdą odkrytą spółgłoskę. Trafienie pozwala grać dalej.",
    "Samogłoska kosztuje 100 punktów z tej rundy. Gdy wyczerpią się spółgłoski, samogłoski są bezpłatne. Po błędzie lub upływie czasu ruch przechodzi dalej.",
    "Odgadnij hasło, by zachować dorobek rundy i zdobyć 300 punktów premii. Pole Tarcza chroni przed najbliższym oddaniem tury.",
  ],
};
export const studioDefaults={studioRounds:5,studioSeconds:25};
export const studioRounds=[3,5,7];
export const studioTimes=[15,25,40];
export const studioLetters=[..."AĄBCĆDEĘFGHIJKLŁMNŃOÓPRSŚTUWYZŹŻ"];
export const studioVowels="AĄEĘIOÓUY";
export const studioSpinMs=4900;
export const studioWheel=[
  ["160","#cfa36a",160],["90","#4894a2",90],["Tarcza","#60b6a4",120],["220","#a36295",220],
  ["110","#547cb7",110],["120","#ae6e62",120],["Przerwa","#34435c",0],["280","#b78b49",280],
  ["140","#558eaa",140],["200","#8f71b2",200],["90","#4c9888",90],["Premia","#e1a05b",320],
  ["130","#627db0",130],["Przerwa","#34435c",0],["180","#b86587",180],["100","#4f9eae",100],
];
const ordered=(options,value,fallback)=>options.includes(Number(value))?Number(value):fallback;
export function sanitizeStudio(settings) {
  return {studioRounds:ordered(studioRounds,settings.studioRounds,5),studioSeconds:ordered(studioTimes,settings.studioSeconds,25)};
}
const mapScores=players=>Object.fromEntries(players.map(uid=>[uid,0]));
const random=game=>{
  game.seed=(Math.imul(game.seed,1664525)+1013904223)>>>0;
  return game.seed / 4294967296;
};
const normalize=value=>value.normalize("NFD").replace(/\p{M}/gu,"").replace(/ł/gi,"l").toLowerCase().replace(/[^a-z0-9]/g,"");
export const studioPuzzle=game=>studioPuzzles[game.order[game.round-1]];
export const studioUsed=game=>game.used||[];
export const studioLettersIn=game=>[...studioPuzzle(game).answer.toUpperCase()].filter(letter=>studioLetters.includes(letter));
export const studioVowelPrice=game=>studioLetters.every(letter=>studioVowels.includes(letter)||studioUsed(game).includes(letter))?0:100;
const setStage=(game,stage,now,delay=game.seconds*1000)=>{
  game.stage=stage;
  game.phaseEndsAt=now+delay;
};

export function createStudio(players,settings,now,seed=Math.floor(Math.random()*4294967296)) {
  const game={
    boardMode:studioMode,players:[...players],seats:[...players],currentUid:players[0],turnIndex:0,
    moveCount:0,round:1,totalRounds:settings.studioRounds,seconds:settings.studioSeconds,seed,
    phase:"playing",scores:mapScores(players),bank:mapScores(players),angle:0,misses:0,
    notice:"Na początek zakręć tarczą albo spróbuj rozwiązać hasło.",
  };
  const pool=studioPuzzles.map((_,index)=>index);
  game.order=Array.from({length:game.totalRounds},()=>pool.splice(Math.floor(random(game)*pool.length),1)[0]);
  setStage(game,"choose",now);
  return game;
}

function finish(game) {
  const best=Math.max(...game.players.map(uid=>game.scores[uid]));
  game.winners=game.players.filter(uid=>game.scores[uid]===best);
  game.finished=true;
  game.phase="result";
  game.phaseEndsAt=0;
}

function nextSeat(game,start) {
  return [...game.seats.slice(start+1),...game.seats.slice(0,start+1)].find(uid=>game.players.includes(uid));
}

function nextPlayer(game, now, shieldAllowed=true) {
  if(shieldAllowed&&game.shield===game.currentUid) {
    delete game.shield;
    game.notice+=" Tarcza zadziałała. Grasz dalej.";
  } else {
    game.currentUid=nextSeat(game,game.seats.indexOf(game.currentUid));
    game.turnIndex=game.seats.indexOf(game.currentUid);
  }
  setStage(game,"choose",now);
}

function endRound(game,now,solver) {
  if(solver) {
    const points=game.bank[solver]+300;
    game.scores[solver]+=points;
    game.roundWinner=solver;
    game.notice=`Hasło rozwiązane! +${points} pkt do wyniku.`;
  } else game.notice="Czas na odsłonięcie całego hasła. Ta runda kończy się bez punktów.";
  setStage(game,"reveal",now,4200);
}

function advanceRound(game,now) {
  if(game.round>=game.totalRounds) return finish(game);
  const start=nextSeat(game,(game.round-1)%game.seats.length);
  game.round++;
  game.currentUid=start;
  game.turnIndex=game.seats.indexOf(start);
  game.bank=mapScores(game.players);
  game.misses=0;
  delete game.used;
  delete game.shield;
  delete game.roundWinner;
  delete game.spin;
  delete game.reveal;
  game.notice="Na tablicy czeka nowe hasło.";
  setStage(game,"choose",now);
}

function spinWheel(game,now) {
  const from=game.angle, index=Math.floor(random(game)*studioWheel.length);
  const step=360/studioWheel.length;
  const destination=(360-index*step+(random(game)-.5)*step*.56+360)%360;
  game.angle=destination;
  game.spin={from,to:from+360*5+(destination-from+360)%360,index,at:now};
  game.notice="Tarcza nabiera prędkości…";
  setStage(game,"spin",now,studioSpinMs);
}

function resolveSpin(game,now) {
  const [label,,stake]=studioWheel[game.spin.index];
  if(!stake) {
    game.misses++;
    if(game.misses>=game.players.length*4) return endRound(game,now);
    game.notice="Przerwa! Zapadka zatrzymała się na pustym polu.";
    setStage(game,"handoff",now,1300);
    return;
  }
  if(label==="Tarcza") game.shield=game.currentUid;
  game.notice=label==="Tarcza"?`Tarcza i ${stake} pkt za spółgłoskę.`:`${stake} pkt za każdą trafioną spółgłoskę.`;
  setStage(game,"consonant",now);
}

function takeLetter(game,action,payload,now) {
  const letter=String(payload).toUpperCase();
  const vowel=action==="studio-vowel";
  if(!studioLetters.includes(letter)||studioVowels.includes(letter)!==vowel||studioUsed(game).includes(letter)) return "Wybierz niewykorzystaną literę właściwego rodzaju.";
  const uid=game.currentUid, stake=vowel?0:studioWheel[game.spin.index][2];
  if(vowel) {
    const price=studioVowelPrice(game);
    if(game.bank[uid]<price) return `Potrzebujesz ${price} pkt z tej rundy.`;
    game.bank[uid]-=price;
  }
  game.used=[...studioUsed(game),letter];
  const count=studioLettersIn(game).filter(item=>item===letter).length;
  if(!count) {
    game.misses++;
    if(game.misses>=game.players.length*4) return endRound(game,now);
    game.notice=`Litery „${letter}” nie ma w haśle.`;
    setStage(game,"handoff",now,1250);
    return;
  }
  game.bank[uid]+=count*stake;
  game.misses=0;
  game.reveal={letter,at:now};
  game.notice=`${letter} · ${count} × na tablicy${stake?` · +${count*stake} pkt`:""}`;
  if(studioLettersIn(game).every(item=>game.used.includes(item))) {
    endRound(game,now,uid);
  } else setStage(game,"letter-reveal",now,480+Math.min(count,9)*145);
}

export function studioAction(game,uid,action,payload,players,now) {
  if(game.finished||!players.includes(uid)) return "Ten ruch jest niedostępny.";
  const remaining=game.players.filter(player=>players.includes(player));
  if(remaining.length!==game.players.length) {
    game.players=remaining;
    if(remaining.length<2) finish(game);
    else if(!remaining.includes(game.currentUid)&&game.stage!=="reveal") nextPlayer(game,now,false);
    game.moveCount++;
    return;
  }
  const stage=game.stage, expired=now>=game.phaseEndsAt;
  if(action==="timeout") {
    if(!expired) return "Czas jeszcze nie minął.";
    if(stage==="reveal") advanceRound(game,now);
    else if(stage==="spin") resolveSpin(game,now);
    else if(stage==="letter-reveal") setStage(game,"choose",now);
    else if(stage==="handoff") nextPlayer(game,now);
    else {
      game.misses++;
      if(game.misses>=game.players.length*4) endRound(game,now);
      else {
        game.notice="Czas na ruch minął.";
        nextPlayer(game,now);
      }
    }
  } else {
    if(uid!==game.currentUid) return "Poczekaj na swoją kolej.";
    if(expired) return "Czas na ruch minął.";
    if(stage==="choose"&&action==="studio-spin") {
      if(studioVowelPrice(game)===0) return "Wybierz samogłoskę albo rozwiąż hasło.";
      spinWheel(game,now);
    } else if((stage==="choose"&&action==="studio-vowel")||(stage==="consonant"&&action==="studio-letter")) {
      const error=takeLetter(game,action,payload,now);
      if(error) return error;
    } else if(["choose","consonant"].includes(stage)&&action==="studio-solve") {
      if(typeof payload!=="string"||payload.length>100||!normalize(payload)) return "Wpisz całe hasło.";
      if(normalize(studioPuzzle(game).answer)===normalize(payload)) endRound(game,now,uid);
      else {
        game.misses++;
        if(game.misses>=game.players.length*4) endRound(game,now);
        else {
          game.notice="To nie jest szukane hasło.";
          setStage(game,"handoff",now,1300);
        }
      }
    } else return "Ta akcja jest niedostępna na tym etapie.";
  }
  game.moveCount++;
}

export function planStudioBot(game,level) {
  const used=studioUsed(game), hidden=studioLettersIn(game).filter(letter=>!used.includes(letter));
  const threshold={easy:.82,normal:.68,hard:.55,expert:.47}[level]||.68;
  if(used.length&&1-hidden.length/studioLettersIn(game).length>=threshold) {
    const pattern=answer=>[...answer.toUpperCase()].map(letter=>studioLetters.includes(letter)&&!used.includes(letter)?"_":letter).join("");
    const puzzle=studioPuzzle(game), visible=pattern(puzzle.answer);
    const candidates=studioPuzzles.filter(item=>item.category===puzzle.category&&pattern(item.answer)===visible);
    if(candidates.length===1) return {action:"studio-solve",payload:candidates[0].answer};
  }
  if(game.stage==="choose") {
    const vowel=[..."AEIOUYĄĘÓ"].find(letter=>!used.includes(letter));
    if(vowel&&(studioVowelPrice(game)===0||game.bank[game.currentUid]>=270&&used.length%3===2)) return {action:"studio-vowel",payload:vowel};
    return {action:"studio-spin"};
  }
  const consonants=[..."RZNSCTKPWDMŁLJBGHFŚĆŻŹŃ"].filter(letter=>!used.includes(letter));
  const offset=(({easy:9,normal:6,hard:3,expert:0}[level]||0)+(game.seed%4))%Math.max(1,consonants.length);
  const letter=consonants[offset];
  if(letter) return {action:"studio-letter",payload:letter};
  return null;
}
