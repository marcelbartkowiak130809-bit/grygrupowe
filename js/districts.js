export const districtsMode = "board-dzielnice-3d";
export const districtsInfo = {
  id:districtsMode, name:"Dzielnice 3D", icon:"🏙️", minPlayers:2, maxPlayers:4,
  description:"Kupuj działki, licytuj z rywalami i rozwijaj swoje dzielnice na planszy 3D.",
  rules:"Kupuj działki albo wystawiaj je na licytację. Raz na turę możesz rozbudować posesję. Sąsiednia posesja daje +25% do bazowego czynszu, a komplet dzielnicy +50%. Wygrywa najwyższy majątek po odjęciu niedopłat.",
};
export const districtsRounds = [6, 9, 12, 16];
export const districtsTimes = [20, 35, 60];
export const districtsDefaults = {districtRounds:9, districtSeconds:35};

const neighborhood = (name, district, price, rent) => ({name, district, price, rent, type:"lot"});
const civic = (name, type, icon) => ({name,type,icon});
export const districtsGroups = {
  gardens:{name:"Ogrody",color:"#48cf96"},
  docks:{name:"Nabrzeże",color:"#50cdeb"},
  arts:{name:"Kwartał sztuki",color:"#f081ad"},
  tech:{name:"Strefa techniczna",color:"#a998ff"},
};
export const districtsTiles = [
  civic("Rynek","market","✦"), neighborhood("Szklarnia","gardens",100,14), neighborhood("Aleja klonów","gardens",120,18),
  civic("Linia miejska","tram","↗"), neighborhood("Oranżeria","gardens",140,22), civic("Rynek zleceń","grant","◆"),
  civic("Rotunda","rest","◈"), neighborhood("Marina","docks",140,20), neighborhood("Przystań","docks",160,24),
  civic("Opłata miejska","fee","−"), neighborhood("Latarnia","docks",180,28), civic("Plac targowy","grant","◆"),
  civic("Wieża zegarowa","rest","◈"), neighborhood("Kino plenerowe","arts",180,26), neighborhood("Galeria","arts",200,30),
  civic("Linia miejska","tram","↗"), neighborhood("Scena pod chmurką","arts",220,36), civic("Opłata miejska","fee","−"),
  civic("Punkt widokowy","rest","◈"), neighborhood("Pracownia","tech",220,32), neighborhood("Centrum robotyki","tech",240,38),
  civic("Rynek zleceń","grant","◆"), neighborhood("Obserwatorium","tech",260,44), civic("Plac targowy","grant","◆"),
];

export function sanitizeDistricts(settings) {
  const rounds=Number(settings.districtRounds), seconds=Number(settings.districtSeconds);
  return {
    districtRounds:districtsRounds.includes(rounds)?rounds:districtsDefaults.districtRounds,
    districtSeconds:districtsTimes.includes(seconds)?seconds:districtsDefaults.districtSeconds,
  };
}

export const districtsUpgradeCost = (tile, level) => Math.round(tile.price * (level ? .65 : .45));
function lotValue(tile, lot) {
  return tile.price + (lot.level>0 ? districtsUpgradeCost(tile,0) : 0) + (lot.level>1 ? districtsUpgradeCost(tile,1) : 0);
}
export const districtsSale = (tile, lot) => Math.floor(lotValue(tile,lot)*.65);
// Realtime Database can return sparsely populated numeric keys as an array.
export const districtsLots = game => Object.fromEntries(Object.entries(game.lots || {}).filter(([,lot])=>lot));
export function districtsRent(game, index) {
  const tile=districtsTiles[index], lot=game.lots?.[index];
  if (!lot || tile?.type!=="lot") return 0;
  const network=[index-1,index+1].some(other=>districtsTiles[other]?.district===tile.district && game.lots[other]?.owner===lot.owner);
  const fullDistrict=districtsTiles.every((other,i)=>other.district!==tile.district||game.lots[i]?.owner===lot.owner);
  return Math.round(tile.rent*(1+lot.level*.65+(fullDistrict ? .5 : network ? .25 : 0)));
}

export function districtsWorth(game, uid) {
  return game.cash[uid]-(game.arrears?.[uid]||0)+Object.entries(districtsLots(game)).reduce((sum,[index,lot])=>sum+(lot.owner===uid?lotValue(districtsTiles[index],lot):0),0);
}

export function createDistricts(players, settings, now, seed=Math.floor(Math.random()*4294967296)) {
  return {
    boardMode:districtsMode, players:[...players], seats:[...players], currentUid:players[0], turnUid:players[0],
    moveCount:0, turnIndex:0, round:1, phase:"playing", stage:"roll", phaseEndsAt:now+settings.districtSeconds*1000,
    maxRounds:settings.districtRounds, seconds:settings.districtSeconds, seed,
    cash:Object.fromEntries(players.map(uid=>[uid,580])), positions:Object.fromEntries(players.map(uid=>[uid,0])),
    lots:{}, scores:{}, notice:"Miasto otwarte. Rzuć kostkami, aby rozpocząć pierwszą turę.",
  };
}

function randomDie(game) {
  game.seed=(Math.imul(game.seed,1664525)+1013904223)>>>0;
  return Math.floor(game.seed/4294967296*6)+1;
}

function stage(game, name, now, milliseconds=game.seconds*1000, actor=game.turnUid) {
  game.stage=name;
  game.currentUid=actor;
  game.phaseEndsAt=now+milliseconds;
}

function finish(game, players=game.players) {
  game.players=players;
  game.scores=Object.fromEntries(players.map(uid=>[uid,districtsWorth(game,uid)]));
  const lead=Math.max(...Object.values(game.scores));
  game.winners=players.filter(uid=>game.scores[uid]===lead);
  game.finished=true;
  game.phase="result";
  game.phaseEndsAt=0;
}

function nextTurn(game, now) {
  const next=game.seats.findIndex((uid,index)=>index>game.turnIndex && game.players.includes(uid));
  if(next<0) {
    if(game.round>=game.maxRounds) return finish(game);
    game.round++;
  }
  game.turnIndex=next<0?game.seats.findIndex(uid=>game.players.includes(uid)):next;
  game.turnUid=game.seats[game.turnIndex];
  delete game.dice;
  delete game.travel;
  delete game.upgraded;
  stage(game,"roll",now);
}

function roll(game, now) {
  const uid=game.turnUid, from=game.positions[uid], dice=[randomDie(game),randomDie(game)];
  const distance=dice[0]+dice[1];
  const tram=districtsTiles[(from+distance)%districtsTiles.length].type==="tram";
  const steps=distance+(tram?2:0);
  game.dice=dice;
  game.travel={uid,from,steps,tram,startedAt:now,duration:540+steps*105};
  stage(game,"travel",now,game.travel.duration);
}

function resolveLanding(game, now) {
  const {uid,from,steps,tram}=game.travel;
  const index=(from+steps)%districtsTiles.length, tile=districtsTiles[index], lot=game.lots[index];
  game.positions[uid]=index;
  let bonus=tram?"Linia miejska przesunęła pionek o 2 pola. ":"";
  if(from+steps>=districtsTiles.length) {
    game.cash[uid]+=85;
    bonus+="Za przejazd przez Rynek dostajesz 85 ₵. ";
  }
  game.notice=bonus+tile.name+".";
  if(tile.type==="grant") {
    const grant=30+10*Math.min(4,Object.values(game.lots).filter(item=>item.owner===uid).length);
    game.cash[uid]+=grant;
    game.notice+=` Zlecenie miejskie daje ${grant} ₵.`;
  }
  let debt=0;
  if(tile.type==="fee") debt=45;
  if(lot && lot.owner!==uid) debt=districtsRent(game,index);
  if(debt>0) {
    game.debt=lot?{amount:debt,creditor:lot.owner}:{amount:debt};
    if(game.cash[uid]<debt) {
      game.notice+=` Do zapłaty ${debt} ₵. Sprzedaj posesję lub rozlicz opłatę z gotówki.`;
      stage(game,"debt",now);
      return;
    }
    return payDebt(game,now);
  }
  stage(game,tile.type==="lot"&&!lot?"offer":"manage",now);
}

function payDebt(game, now) {
  const uid=game.turnUid, debt=game.debt;
  const paid=Math.min(game.cash[uid],debt.amount);
  game.cash[uid]-=paid;
  if (game.players.includes(debt.creditor)) game.cash[debt.creditor]+=paid;
  game.notice=paid<debt.amount?`Rozliczono ${paid} z ${debt.amount} ₵. Niedopłata zmniejszy majątek końcowy.`:`Opłacono ${paid} ₵.`;
  if (paid<debt.amount) {
    game.arrears ||= {};
    game.arrears[uid]=(game.arrears[uid]||0)+(debt.amount-paid);
  }
  delete game.debt;
  stage(game,"manage",now);
}

function assignLot(game, index, uid, amount) {
  game.lots[index]={owner:uid,level:0};
  game.cash[uid]-=amount;
  game.notice=`${districtsTiles[index].name} sprzedana za ${amount} ₵.`;
}

export function districtsBid(game) {
  const a=game.auction;
  return a.bid ? a.bid+10 : Math.max(20,Math.floor(districtsTiles[a.index].price/20)*10);
}

function advanceAuction(game, now) {
  const a=game.auction, min=districtsBid(game), previous=game.seats.indexOf(game.currentUid);
  const order=[...game.seats.slice(previous+1),...game.seats.slice(0,previous+1)];
  const next=order.find(uid=>game.players.includes(uid)&&uid!==a.leader&&!a.passed?.[uid]&&game.cash[uid]>=min);
  if(next) {
    stage(game,"auction",now,Math.min(game.seconds,14)*1000,next);
    return;
  }
  if(a.leader && game.players.includes(a.leader)) assignLot(game,a.index,a.leader,a.bid);
  else game.notice="Licytacja zakończona bez sprzedaży.";
  delete game.auction;
  stage(game,"manage",now);
}

function startAuction(game, now) {
  game.auction={index:game.positions[game.turnUid],bid:0};
  game.notice="Licytacja otwarta. Rezygnacja obowiązuje do końca licytacji.";
  advanceAuction(game,now);
}

function reconcile(game, players, now) {
  const remaining=game.players.filter(uid=>players.includes(uid));
  if(remaining.length===game.players.length) return false;
  game.players=remaining;
  for(const [index,lot] of Object.entries(game.lots)) if(!remaining.includes(lot.owner)) delete game.lots[index];
  if(remaining.length<2) finish(game);
  else if(!remaining.includes(game.turnUid)) {
    delete game.auction;
    delete game.debt;
    game.notice="Gracz opuścił stół. Jego działki wróciły do miasta.";
    nextTurn(game,now);
  } else if(game.auction) {
    if(game.auction.leader && !remaining.includes(game.auction.leader)) {
      delete game.auction.leader;
      game.auction.bid=0;
    }
    if(!remaining.includes(game.currentUid)) advanceAuction(game,now);
  }
  return true;
}

export function districtsAction(game, uid, action, payload, players, now) {
  if(game.finished) return "Partia dobiegła końca.";
  if(!players.includes(uid)) return "Nie grasz przy tym stole.";
  game.lots=districtsLots(game);
  if(reconcile(game,players,now)) {
    game.moveCount++;
    return;
  }
  const stageName=game.stage, expired=now>=game.phaseEndsAt;
  if(action==="timeout") {
    if(!expired) return "Czas jeszcze nie minął.";
    if(stageName==="travel") resolveLanding(game,now);
    if(stageName==="roll") roll(game,now);
    if(stageName==="offer") startAuction(game,now);
    if(stageName==="manage") nextTurn(game,now);
    if(stageName==="debt") payDebt(game,now);
    if(stageName==="auction") {
      game.auction.passed ||= {};
      game.auction.passed[game.currentUid]=true;
      advanceAuction(game,now);
    }
    game.moveCount++;
    return;
  }
  if(uid!==game.currentUid) return "Teraz ruch należy do innego gracza.";
  if(expired) return "Czas na ten ruch minął.";
  const index=Number(payload), tile=districtsTiles[index], lot=game.lots[index];
  if(stageName==="roll" && action==="district-roll") roll(game,now);
  else if(stageName==="offer" && action==="district-buy") {
    const landed=game.positions[uid], price=districtsTiles[landed].price;
    if(game.cash[uid]<price) return "Za mało gotówki na tę posesję.";
    assignLot(game,landed,uid,price);
    stage(game,"manage",now);
  } else if(stageName==="offer" && action==="district-auction") startAuction(game,now);
  else if(stageName==="auction" && action==="district-bid") {
    const min=districtsBid(game);
    if(!Number.isSafeInteger(index)||index<min||index>game.cash[uid]) return "Kwota nie mieści się w granicach licytacji.";
    game.auction.bid=index;
    game.auction.leader=uid;
    advanceAuction(game,now);
  } else if(stageName==="auction" && action==="district-pass") {
    game.auction.passed ||= {};
    game.auction.passed[uid]=true;
    advanceAuction(game,now);
  } else if(stageName==="manage" && action==="district-upgrade") {
    if(!lot || lot.owner!==uid || lot.level>=2 || game.upgraded) return "Ta rozbudowa jest niedostępna.";
    const price=districtsUpgradeCost(tile,lot.level);
    if(game.cash[uid]<price) return "Za mało gotówki na rozbudowę.";
    game.cash[uid]-=price;
    lot.level++;
    game.upgraded=true;
    game.notice=`${tile.name} · poziom ${lot.level+1}. Nowy czynsz ${districtsRent(game,index)} ₵.`;
  } else if(["manage","debt"].includes(stageName) && action==="district-sell") {
    if(!lot || lot.owner!==uid) return "Możesz sprzedać wyłącznie swoją posesję.";
    const refund=districtsSale(tile,lot);
    game.cash[uid]+=refund;
    delete game.lots[index];
    game.notice=`${tile.name} wraca do miasta. Otrzymujesz ${refund} ₵.`;
  } else if(stageName==="debt" && action==="district-pay") payDebt(game,now);
  else if(stageName==="manage" && action==="district-end") nextTurn(game,now);
  else return "Ta akcja jest niedostępna na tym etapie.";
  game.moveCount++;
}

export function planDistrictsBot(game, uid, level) {
  const cash=game.cash[uid], strength={easy:1,normal:2,hard:3,expert:4}[level]||2, reserve=strength>=3?90:65;
  const index=game.positions[uid], tile=districtsTiles[index];
  const holdings=Object.entries(districtsLots(game)).filter(([,lot])=>lot.owner===uid);
  const neighbors=i=>[i-1,i+1].filter(j=>districtsTiles[j]?.district===districtsTiles[i].district&&game.lots[j]?.owner===uid).length;
  const pick=(action,payload)=>({action,payload});
  if(game.stage==="roll") return pick("district-roll");
  if(game.stage==="offer") {
    return pick(cash-tile.price>=reserve-(neighbors(index)*45)?"district-buy":"district-auction");
  }
  if(game.stage==="auction") {
    const lot=districtsTiles[game.auction.index], min=districtsBid(game);
    const ceiling=Math.min(cash-reserve,Math.round(lot.price*(.7+strength*.06+neighbors(game.auction.index)*.15)));
    return min<=ceiling?pick("district-bid",min):pick("district-pass");
  }
  if(game.stage==="debt") {
    const cheapest=holdings.sort(([a],[b])=>districtsTiles[a].price-districtsTiles[b].price)[0];
    return cash<game.debt.amount&&cheapest?pick("district-sell",cheapest[0]):pick("district-pay");
  }
  if(game.stage==="manage") {
    const target=holdings.filter(([i,lot])=>lot.level<2&&cash-districtsUpgradeCost(districtsTiles[i],lot.level)>=reserve+70)
      .sort(([a],[b])=>districtsRent(game,b)-districtsRent(game,a))[0];
    return !game.upgraded&&target&&game.round<game.maxRounds?pick("district-upgrade",target[0]):pick("district-end");
  }
  return null;
}
