import { animalPhotos } from "./animalGuessData.js?v=20261217-1";
import { countryFlagCodes, currentCountry } from "./countryGuess.js?v=20261217-10";
import { logoGuessEntries } from "./logoGuessData.js?v=20261217-2";
import { normalizeAnswer } from "./utils.js?v=20261217-10";
import { arenaPhotos } from "./arenaPhotos.js?v=20261217-5";

export const arenaMode = "arena-obrazow";
export const arenaSoloMode = "arena-obrazow-solo";
export const arenaDefaults = {arenaSeconds:35,arenaDuels:3};
export const arenaSeconds = [25,35,45,60];
export const arenaDuels = [2,3,5,8];
export const arenaCategories = {
  celebrities:"Znane twarze", animals:"Zwierzęta", flags:"Flagi",
  landmarks:"Zabytki i miejsca", food:"Kuchnie świata", instruments:"Instrumenty",
  logos:"Logotypy", space:"Kosmos",
};
const categories = Object.keys(arenaCategories);
const skipMs = 2200;
const revealMs = 850;
const revealCategoryMs = 2500;
const normalize = text => normalizeAnswer(text).replace(/-/g," ").replace(/\s+/g," ").trim();
const pictures = Object.fromEntries(categories.map(id=>[id,new Map()]));
for (const [id,name,,aliases] of animalPhotos) {
  pictures.animals.set(id,{id,name,answers:[name,...aliases],src:`/assets/animal-guess/${id}.webp`});
}
for (const id of countryFlagCodes) {
  const {name,answers} = currentCountry({flagCodes:[id],round:1});
  pictures.flags.set(id,{id,name,answers:[...answers],src:`/assets/country-flags/${id}.svg`});
}
for (const [category,id,name,aliases,source,author,license] of arenaPhotos) {
  pictures[category].set(id,{id,name,answers:[name,...aliases],src:`/assets/arena/${id}.webp`,source,author,license});
}
for (const [id,name,,aliases,source] of logoGuessEntries) {
  pictures.logos.set(id,{id,name,answers:[name,...aliases],src:`/assets/logo-guess/${id}.webp`,source,author:"Simple Icons"});
}
const surnameCounts = new Map();
const surnameFor = name=>normalize(name).split(" ").at(-1);
for(const image of pictures.celebrities.values()) {
  const surname=surnameFor(image.name);
  surnameCounts.set(surname,(surnameCounts.get(surname)||0)+1);
}
for(const image of pictures.celebrities.values()) {
  const surname=surnameFor(image.name);
  if(surname.length>=4 && surnameCounts.get(surname)===1) image.answers.push(surname);
}
for (const [id,,, ,photoId,author,code] of animalPhotos) {
  const image=pictures.animals.get(id);
  image.source=typeof photoId==="number" ? `https://www.inaturalist.org/photos/${photoId}` : photoId;
  image.author=author;
  image.license=code.startsWith("https") ? code : `https://creativecommons.org/${code==="cc0"?"publicdomain/zero/1.0":"licenses/by/4.0"}/`;
}
for (const collection of Object.values(pictures)) {
  for (const image of collection.values()) image.answers=[...new Set(image.answers.map(normalize))];
}

function shuffled(items,random) {
  const result=[...items];
  for(let i=result.length-1;i>0;i--) {
    const j=Math.floor(random()*(i+1));
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
}
export const arenaAvailableCategories = () => categories.filter(id=>pictures[id].size>=12);

export function arenaSettings(raw={}, solo=false) {
  const seconds=Number(raw.arenaSeconds), duels=Number(raw.arenaDuels);
  const available = arenaAvailableCategories();
  const selected = Array.isArray(raw.arenaCategories) ? [...new Set(raw.arenaCategories)].filter(id=>available.includes(id)) : [];
  return {
    arenaSeconds:arenaSeconds.includes(seconds)?seconds:35,
    arenaDuels:arenaDuels.includes(duels)?duels:3,
    arenaCategories:selected.length ? selected : solo ? ["celebrities"] : available,
  };
}
export function arenaPicture(game) {
  return pictures[game.category]?.get(game.deck?.[game.index]);
}
export const arenaPictureById = (category,id) => pictures[category]?.get(id);
export const arenaPackSizes = () => Object.fromEntries(categories.map(id=>[id,pictures[id].size]));
export function rememberArenaPictures(game,previous=[]) {
  const prior = Array.isArray(previous) ? previous : [];
  const shown = Object.values(game?.history || {}).map(row=>`${row.category}|${row.id}`).reverse();
  return [...new Set([...shown,...prior])].filter(key=>{
    if (typeof key!=="string") return false;
    const [category,id] = key.split("|");
    return pictures[category]?.has(id);
  }).slice(0,240);
}

export function createArena(players,raw,now,random=Math.random) {
  const solo=players.length===1;
  const settings=arenaSettings(raw,solo);
  const available=settings.arenaCategories;
  const recent=new Set(rememberArenaPictures(null,raw?.arenaRecent));
  const prepareDeck=category=>{
    const deck=shuffled(pictures[category].keys(),random);
    return [...deck.filter(id=>!recent.has(`${category}|${id}`)),...deck.filter(id=>recent.has(`${category}|${id}`))];
  };
  const schedule=shuffled(available,random);
  const seats=Object.fromEntries(players.map((uid,index)=>[uid,index]));
  const order=shuffled(players,random);
  const game={mode:arenaMode,solo,seats,settings,phase:"arena-category",round:0,startedAt:now,
    schedule,decks:Object.fromEntries(available.map(id=>[id,prepareDeck(id)])),
    order,history:{},scores:Object.fromEntries(players.map(uid=>[uid,0])),owners:Object.fromEntries(players.map(uid=>[uid,uid])),finished:false};
  startDuel(game,now);
  return game;
}

function startDuel(game,now) {
  const remaining=Object.values(game.order).filter(uid=>Object.values(game.owners).includes(uid));
  const lead=remaining.includes(game.winner) ? game.winner : remaining[0];
  const next=remaining.find(uid=>uid!==lead);
  game.round++;
  const schedule=Object.values(game.schedule||{});
  game.category=schedule[(game.round-1)%schedule.length];
  const used=new Set(Object.values(game.history||{}).filter(row=>row.category===game.category).map(row=>row.id));
  const deck=Object.values(game.decks[game.category]||[]);
  const fresh=deck.filter(id=>!used.has(id));
  game.deck=fresh.length ? fresh : deck;
  game.index=0;
  game.duelists=next?[lead,next]:[lead];
  game.active=game.duelists[0];
  game.clocks=Object.fromEntries(game.duelists.map(uid=>[uid,game.settings.arenaSeconds*1000]));
  game.duelScores=Object.fromEntries(game.duelists.map(uid=>[uid,0]));
  delete game.last;
  game.phase="arena-category";
  game.phaseEndsAt=now+revealCategoryMs;
}
function beginTurn(game,now) {
  game.phase="arena-guess";
  game.phaseEndsAt=now+game.clocks[game.active];
}
function finishDuel(game,winner,now) {
  game.winner=winner;
  game.duelHistory = [...(game.duelHistory || []),{category:game.category,winner,scores:{...game.duelScores}}];
  const loser=game.duelists.find(uid=>uid!==winner);
  if(loser) for(const [tile,owner] of Object.entries(game.owners)) if(owner===loser) game.owners[tile]=winner;
  if((game.solo && game.round>=game.settings.arenaDuels) || (!game.solo && new Set(Object.values(game.owners)).size===1)) {
    game.winners=[winner];
    game.finished=true;
    game.finishedAt=now;
    game.phase="result";
    game.phaseEndsAt=0;
  } else {
    game.phase="arena-duel-result";
    game.phaseEndsAt=now+3500;
  }
}
function near(word,target) {
  if(Math.min(word.length,target.length)<4 || Math.abs(word.length-target.length)>1) return false;
  let index=0;
  while(word[index]===target[index] && index<word.length) index++;
  if(word.length===target.length) return word.slice(index+1)===target.slice(index+1) ||
    (word[index]===target[index+1] && word[index+1]===target[index] && word.slice(index+2)===target.slice(index+2));
  const [short,long]=word.length<target.length?[word,target]:[target,word];
  return short.slice(index)===long.slice(index+1);
}
function accepts(image,category,raw) {
  const guess=normalize(raw);
  if (category==="logos") {
    const compact=guess.replace(/ /g,"");
    const isExact=answer=>answer.replace(/ /g,"")===compact;
    if (image.answers.some(isExact)) return true;
    const others=[...pictures.logos.values()].filter(item=>item!==image);
    const isClose=answer=>near(compact,answer.replace(/ /g,""));
    return !others.some(item=>item.answers.some(isExact)) && image.answers.some(isClose) &&
      !others.some(item=>item.answers.some(isClose));
  }
  if(image.answers.includes(guess)) return true;
  if(guess.length<4 || [...pictures[category].values()].some(item=>item!==image && item.answers.includes(guess))) return false;
  const resembles=answer=>{
    const a=guess.split(" "), b=answer.split(" ");
    if(a.length!==b.length) return false;
    const differences=a.map((word,i)=>word===b[i]?-1:i).filter(i=>i>=0);
    return differences.length===1 && near(a[differences[0]],b[differences[0]]);
  };
  return image.answers.some(resembles) && ![...pictures[category].values()].some(item=>item!==image && item.answers.some(resembles));
}
export function applyArena(game,uid,kind,value,players,now) {
  if(game.finished || !players.includes(uid)) return "Pojedynek się zakończył.";
  if(kind==="tick") {
    if(!game.solo && Object.values(game.owners).some(player=>!players.includes(player))) {
      const survivor=game.duelists.find(player=>players.includes(player)) || players[0];
      for(const [tile,owner] of Object.entries(game.owners)) if(!players.includes(owner)) game.owners[tile]=survivor;
      if(game.duelists.some(player=>!players.includes(player)) || new Set(Object.values(game.owners)).size===1) return finishDuel(game,survivor,now);
      return;
    }
    if(now<game.phaseEndsAt) return "Czas jeszcze trwa.";
    if(game.phase==="arena-category") return beginTurn(game,now);
    if(game.phase==="arena-reveal") {
      game.index++;
      if(game.index>=game.deck.length) return finishDuel(game,[...game.duelists].sort((a,b)=>game.duelScores[b]-game.duelScores[a] || game.clocks[b]-game.clocks[a])[0],now);
      return beginTurn(game,now);
    }
    if(game.phase==="arena-duel-result") return startDuel(game,now);
    if(game.phase==="arena-guess") {
      game.clocks[game.active]=0;
      const image=arenaPicture(game);
      if (image) game.history={...game.history,[`r${game.round}-p${game.index}`]:{
        id:image.id, category:game.category, uid:game.active, correct:false, expired:true,
      }};
      return finishDuel(game,game.duelists.find(player=>player!==game.active)||game.active,now);
    }
    return "Etap się zmienił.";
  }
  if(game.phase!=="arena-guess" || game.active!==uid || now>=game.phaseEndsAt) return "Teraz odpowiada inny gracz.";
  const image=arenaPicture(game);
  if(!image || !["guess","skip"].includes(kind)) return "Obraz jest niedostępny.";
  if(kind==="guess" && !accepts(image,game.category,value)) return "Spróbuj jeszcze raz.";
  const correct=kind==="guess";
  game.clocks[uid]=Math.max(0,game.phaseEndsAt-now-(correct?0:skipMs));
  game.last={id:image.id,category:game.category,uid,correct};
  game.history={...game.history,[`r${game.round}-p${game.index}`]:game.last};
  if(correct) {
    game.scores[uid]++;
    game.duelScores[uid]++;
    if(!game.solo) game.active=game.duelists.find(player=>player!==uid);
  }
  if(game.clocks[uid]===0) return finishDuel(game,game.duelists.find(player=>player!==uid)||uid,now);
  game.phase="arena-reveal";
  game.phaseEndsAt=now+revealMs;
}
