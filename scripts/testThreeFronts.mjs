import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {cardEffect,soundUrl} from '../js/fronts/effects.mjs';
import {cards,cardById,factions} from '../js/fronts/cards.mjs';
import {battlefieldFor,chooseBattlefield} from '../js/fronts/battlefield.mjs';
import {replayFrames} from '../js/fronts/replay.mjs';
import {activeTactics,applyAction,attackPlays,cardPlays,createMatch,disruptPlays,fieldAttack,legalActions,matchView,occupied,tableLimit,turnMs} from '../js/fronts/engine.mjs';
import {botMove} from '../js/fronts/bot.mjs';
import {needsUpdate,statusFor,updatePool} from '../js/fronts/queue.mjs';

test('online reactions reach the rival without changing the battle revision',()=>{
  const random=()=>.75;
  const update=(pool,uid,input,now)=>updatePool(pool,uid,input,now,random,'battle');
  let pool=update({},'a',{kind:'join'},100);
  pool=update(pool,'b',{kind:'join'},101);
  const {match, id}=statusFor(pool,'a',102);
  const react=(uid,reaction,now,matchId=id)=> { pool=update(pool,uid,{kind:'reaction',id:matchId,reaction},now); };
  react('spectator','heart',103);
  react('a','heart',104,'other');
  react('a','invalid',105);
  assert.deepEqual(statusFor(pool,'b',106).quickReactions,{});
  react('a','heart',110);
  react('a','fire',111);
  assert.deepEqual(statusFor(pool,'b',112).quickReactions,{[match.you]:{id:'heart',expiresAt:2310}});
  assert.equal(statusFor(pool,'b',112).match.revision,match.revision);
  assert.deepEqual(statusFor(pool,'b',2310).quickReactions,{});
});

const setup = (a=[],b=[]) => {
  const match = createMatch(['Lis','Sowa'],0,()=>.58,2);
  for (const [i, cards] of [a,b].entries()) {
    match.players[i].hand=cards;
    match.players[i].energy=6;
  }
  return match;
};
const play = (state,side,action) => {
  const result=applyAction(state,side,action,1);
  assert.ok(result,`Nielegalny ruch: ${JSON.stringify(action)}`);
  return result;
};
const unit = (card,key=1) => ({card,key,hp:cardById[card].hp,readyAt:1});

test('wspólna talia ma 50 niepowtarzalnych kart i gotowe otwarcie',()=>{
  const state=createMatch(['Lis','Sowa'],11,()=>.48);
  assert.equal(cards.filter(card=>card.type==='unit').length,35);
  assert.equal(cards.filter(card=>card.type==='tactic').length,15);
  assert.equal(new Set([...state.deck,...state.players.flatMap(p=>p.hand)]).size,50);
  for (const player of state.players) {
    assert.equal(player.hand.length,4);
    assert.ok(player.hand.some(id=>cardById[id].type==='unit'&&cardById[id].cost<=2));
  }
  assert.ok(!('deck' in matchView(state,0)));
  assert.deepEqual(matchView(state,0).players[1].hand,[]);
  assert.equal(matchView(state,0).players[1].handCount,4);
});

test('każdą z 50 kart można zagrać zgodnie z jej celowaniem',()=>{
  for (const card of cards) {
    const state=setup([card.id]);
    state.players[0].board={0:unit('ent'),1:unit('golem')};
    state.players[1].board={0:unit('ent'),2:unit('knight')};
    const actions=cardPlays(state,0,0);
    assert.ok(actions.length,card.id);
    for (const action of actions) assert.ok(play(state,0,action).effects.length,card.id);
  }
});

test('kategorie jednostek sterują taktykami wspólnymi i jednostronnymi',()=>{
  assert.ok(cards.filter(card=>card.type==='unit').every(card=>factions[card.faction]));
  let state=setup(['camp','hail']);
  state.players[0].board={1:unit('knight',1),2:unit('wolf',2)};
  state.players[1].board={3:unit('duelist',3),4:unit('mammoth',4)};
  state=play(state,0,{type:'play',index:0,target:-1});
  state=play(state,0,{type:'play',index:0,target:-1});
  assert.equal(fieldAttack(state,0,state.players[0].board[1]),2);
  assert.equal(fieldAttack(state,1,state.players[1].board[3]),3);
  assert.equal(fieldAttack(state,0,state.players[0].board[2]),1);
  assert.equal(fieldAttack(state,1,state.players[1].board[4]),3);
  assert.equal(state.players[1].board[4].hp,5);
  assert.deepEqual(activeTactics(state).map(entry=>entry.card),['camp','hail']);
  for (const side of [0,1,0,1]) state=play(state,side,{type:'end'});
  assert.equal(activeTactics(state).length,0);
  assert.deepEqual(state.discard,['camp','hail']);
  assert.equal(fieldAttack(state,0,state.players[0].board[1]),1);
});

test('kontra zdejmuje wrogą taktykę, odblokowuje jednostki i zużywa atak',()=>{
  let state=setup(['boulder'],['sapper','wolf']);
  state.players[1].board={3:unit('golem',3),4:unit('witch',4)};
  state=play(state,0,{type:'play',index:0,target:-1});
  state=play(state,0,{type:'end'});
  assert.equal(cardPlays(state,1,0).length,0);
  assert.equal(disruptPlays(state,1,4).length,0);
  assert.equal(applyAction(state,1,{type:'disrupt',from:4,tactic:'boulder'},1),null);
  const [disrupt]=disruptPlays(state,1,3);
  state=play(state,1,disrupt);
  assert.equal(activeTactics(state).length,0);
  assert.deepEqual(state.discard,['boulder']);
  assert.equal(attackPlays(state,1,3).length,0);
  assert.equal(cardPlays(state,1,0).length,1);
});

test('zakryta pułapka trafia na odłożone dopiero po uruchomieniu, kartę z ręki można poświęcić raz',()=>{
  let state=setup(['trap','sapper','fog']);
  state.players[0].maxEnergy=6;
  state.players[1].board={3:unit('duelist',3)};
  state=play(state,0,{type:'play',index:0,target:-1});
  assert.deepEqual(state.discard,[]);
  state=play(state,0,{type:'reserve',index:0});
  assert.equal(state.players[0].energy,5);
  assert.deepEqual(state.discard,['sapper']);
  assert.equal(applyAction(state,0,{type:'reserve',index:0},1),null);
  state=play(state,0,{type:'end'});
  state=play(state,1,{type:'attack',from:3,to:-1});
  assert.deepEqual(matchView(state,1).discard,['sapper','trap','duelist']);
  assert.equal(state.players[0].hp,20);
});

test('starsze partie zachowują zasady, a nowsze klienty wspólnie włączają kategorie',()=>{
  const legacy=setup(['quake']);
  delete legacy.rulesVersion;
  delete legacy.tactics;
  delete legacy.discard;
  legacy.players[0].board={1:unit('golem')};
  assert.equal(play(legacy,0,{type:'play',index:0,target:-1}).players[0].board[1].hp,6);
  assert.equal(play({...legacy,rulesVersion:2},0,{type:'play',index:0,target:-1}).players[0].board[1].hp,7);
  const random=()=>.58;
  for (const version of [undefined,2]) {
    let pool=updatePool({},'a',{kind:'join',rulesVersion:version},100,random,'battle');
    pool=updatePool(pool,'b',{kind:'join',rulesVersion:2},101,random,'battle');
    assert.equal(statusFor(pool,'b',102).match.rulesVersion,version || 1);
  }
});

test('wydarzenie losuje się raz i dostają je obaj gracze z aktualną wersją',()=>{
  assert.deepEqual([.0,.18,.33,.48].map(roll=>chooseBattlefield(()=>roll)),['forest','frost','ember','']);
  const random=()=>.11;
  for (const version of [2,3]) {
    let pool=updatePool({},'a',{kind:'join',rulesVersion:version},100,random,'battle');
    pool=updatePool(pool,'b',{kind:'join',rulesVersion:3},101,random,'battle');
    const first=statusFor(pool,'a',102).match;
    const second=statusFor(pool,'b',102).match;
    assert.equal(first.rulesVersion,version);
    assert.equal(first.battlefield,version===3?'forest':'');
    assert.equal(second.battlefield,first.battlefield);
  }
});

test('las wzmacnia Knieję obu stron, a mróz dodaje osłonę nawet jednostce z własną tarczą',()=>{
  let state={...setup(['knight'],['runner']),rulesVersion:3,battlefield:'forest'};
  state.players[0].board={1:unit('archer',1)};
  state.players[1].board={2:unit('fox',2),3:unit('golem',3)};
  assert.equal(fieldAttack(state,0,state.players[0].board[1]),2);
  assert.equal(fieldAttack(state,1,state.players[1].board[2]),2);
  assert.equal(fieldAttack(state,1,state.players[1].board[3]),2);
  assert.equal(battlefieldFor(play(state,0,{type:'end'})).id,'forest');
  state={...state,unitSerial:3,battlefield:'frost'};
  state=play(state,0,{type:'play',index:0,target:-1});
  assert.equal(state.players[0].board[4].shield,3);
  state=play(state,0,{type:'end'});
  state=play(state,1,{type:'play',index:0,target:-1});
  assert.equal(state.players[1].board[5].shield,1);
});

test('żar dodaje obrażenia tylko przy bezpośrednim ataku Żywiołu na zamek',()=>{
  const state={...setup(),rulesVersion:3,battlefield:'ember'};
  state.players[0].board={1:unit('golem',1)};
  const attack={type:'attack',from:1,to:-1};
  assert.equal(play(state,0,attack).players[1].hp,17);
  assert.equal(play({...state,rulesVersion:2},0,attack).players[1].hp,18);
  state.players[1].board={2:unit('knight',2)};
  assert.equal(play(state,0,{...attack,to:2}).players[1].board[2].hp,1);
});

test('atak wskazuje dowolną jednostkę i dopiero pusty stół odsłania zamek',()=>{
  let state=setup(['knight','lancer']);
  state.players[1].board={8:unit('ent',8),11:unit('knight',11)};
  state=play(state,0,{type:'play',index:0,target:-1});
  assert.deepEqual(attackPlays(state,0,1),[]);
  state=play(state,0,{type:'play',index:0,target:-1});
  assert.deepEqual(attackPlays(state,0,2),[{type:'attack',from:2,to:8},{type:'attack',from:2,to:11}]);
  state=play(state,0,{type:'attack',from:2,to:8});
  assert.equal(state.players[1].board[8].hp,3);
  assert.deepEqual(attackPlays(state,0,2),[]);
  state.players[0].board[3]=unit('archer',3);
  state.players[1].board={};
  assert.deepEqual(attackPlays(state,0,3),[{type:'attack',from:3,to:-1}]);
});

test('nowa tura dobiera raz i natychmiast pozwala zagrać kartę',()=>{
  let state=setup([],['fox']);
  const card=state.deck[0], count=state.deck.length;
  state=play(state,0,{type:'end'});
  assert.equal(state.players[1].hand[1],card);
  assert.equal(state.deck.length,count-1);
  assert.ok(legalActions(state,1).some(action=>action.type==='play'));
  assert.equal(applyAction(state,1,{type:'draw'},1),null);
  assert.deepEqual(matchView(state,0).effects,[{type:'draw',side:1,key:-1,accepted:true}]);
  assert.deepEqual(matchView(state,0).players[1].hand,[]);
  state=play(state,1,{type:'play',index:0,target:-1});
  assert.equal(Object.values(state.players[1].board)[0].card,'fox');
});

test('starsza partia oczekująca na dobranie wznawia się bez podwójnego dobierania',()=>{
  const state=setup();
  state.players[0].pendingDraw=true;
  let pool={matches:{match:{players:['a','b'],state,changed:0}},active:{a:'match',b:'match'}};
  assert.equal(needsUpdate(pool,'b',{kind:'status'},1),true);
  pool=updatePool(pool,'b',{kind:'status'},1);
  const live=pool.matches.match.state;
  assert.equal(live.players[0].hand.length,1);
  assert.equal(live.players[0].pendingDraw,undefined);
  assert.equal(needsUpdate(pool,'a',{kind:'status'},1),false);
  pool=updatePool(pool,'a',{kind:'status'},1);
  assert.equal(pool.matches.match.state.players[0].hand.length,1);
});

test('pułapka, szlam i feniks działają przy wspólnym stole',()=>{
  let state=setup(['trap','bolt']);
  state.unitSerial=10;
  state.players[1].board={5:unit('lancer',5),6:unit('slime',6),7:{...unit('phoenix',7),hp:2}};
  state=play(state,0,{type:'play',index:0,target:-1});
  state=play(state,0,{type:'play',index:0,target:6});
  assert.equal(Object.values(state.players[1].board).filter(unit=>unit.card==='mini').length,2);
  state.players[0].hand=['bolt'];
  state=play(state,0,{type:'play',index:0,target:7});
  assert.equal(Object.values(state.players[1].board).find(unit=>unit.card==='egg').hp,2);
  state=play(state,0,{type:'end'});
  assert.equal(Object.values(state.players[1].board).find(unit=>unit.card==='phoenix').hp,2);
  state=play(state,1,{type:'attack',from:5,to:-1});
  assert.equal(state.players[0].hp,20);
  assert.equal(state.players[1].board[5],undefined);
  assert.equal(state.players[0].trapped,undefined);
});

test('stół mieści do pięciu kart i wczytuje zapis ze starej planszy',()=>{
  let state=setup(['fox']);
  delete state.tableVersion;
  state.players[0].board={0:unit('archer',18),2:unit('ent',19)};
  state.players[0].traps={1:'trap'};
  state.unitSerial=19;
  const migrated=matchView(state,0);
  assert.deepEqual(occupied(migrated,0),[18,19]);
  assert.equal(migrated.players[0].trapped,true);
  assert.equal(migrated.tableVersion,2);
  state=setup(['fox']);
  state.players[0].board=Object.fromEntries(Array.from({length:tableLimit},(_,index)=>[1+index,unit('slime',index+1)]));
  assert.deepEqual(cardPlays(state,0,0),[]);
});

test('kolejka paruje dwóch graczy, odrzuca ponowioną i cudzą akcję',()=>{
  const random=()=>.56;
  const change=(pool,uid,request,now=20)=>updatePool(pool,uid,request,now,random,'m1');
  let pool=change({},'a',{kind:'join',name:'Lis'});
  assert.equal(statusFor(pool,'a',20).stage,'searching');
  pool=change(pool,'b',{kind:'join',name:'Sowa'});
  const alice=statusFor(pool,'a',20);
  const bob=statusFor(pool,'b',20);
  assert.equal(alice.id,bob.id);
  assert.notEqual(alice.match.you,bob.match.you);
  assert.equal(statusFor(pool,'intruder',20).stage,'idle');
  const end={kind:'act',id:'m1',revision:0,action:{type:'end'}};
  pool=change(pool,'b',end);
  assert.equal(statusFor(pool,'a',20).match.turn,1);
  pool=change(pool,'a',end);
  assert.equal(statusFor(pool,'b',20).match.turn,2);
  pool=change(pool,'b',end);
  assert.equal(statusFor(pool,'a',20).match.turn,2);
  pool=change(pool,'b',{kind:'status'},20+turnMs);
  assert.equal(statusFor(pool,'a',20+turnMs).match.turn,3);
});

test('dwadzieścia pełnych partii bota kończy się poprawnym wynikiem',()=>{
  for (let seed=1;seed<=20;seed++) {
    let n=seed;
    const random=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/2**32;};
    let state=createMatch(['Lis','Sowa'],0,random);
    for (const side of [0,1]) state=play(state,side,botMove(state,side,1,random));
    for (let i=0;i<600&&state.phase==='battle';i++) {
      const action=botMove(state,state.active,1,random);
      assert.deepEqual(legalActions(state,state.active).some(candidate=>JSON.stringify(candidate)===JSON.stringify(action)),true);
      state=play(state,state.active,action);
    }
    assert.equal(state.phase,'finished');
    assert.ok([-1,0,1].includes(state.winner));
    assert.ok(state.players.some(player=>player.hp===0));
    const frames=replayFrames(matchView(state,0).replay,0);
    assert.equal(frames.length,state.replay.moves.length+1);
    assert.equal(frames.at(-1).position.winner,state.winner);
  }
});

test('dwie równoczesne wymiany są zapieczętowane i działają mimo wspólnej rewizji',()=>{
  const random=()=>.58;
  const join={kind:'join',rulesVersion:4};
  let pool=updatePool({},'a',join,100,random,'battle');
  pool=updatePool(pool,'b',join,101,random,'battle');
  const starting=structuredClone(pool.matches.battle.state);
  const change=(uid,indices)=>{pool=updatePool(pool,uid,{kind:'act',id:'battle',revision:0,action:{type:'mulligan',indices}},200,random,'unused');};
  change('b',[1,3]);
  change('b',[0]);
  assert.deepEqual(statusFor(pool,'a',200).match.opening,{ready:[false,true]});
  assert.deepEqual(pool.matches.battle.state.players[1].hand,starting.players[1].hand);
  change('a',[2]);
  const state=pool.matches.battle.state;
  assert.equal(state.opening,undefined);
  assert.deepEqual(state.deck.slice(-3),[starting.players[0].hand[2],starting.players[1].hand[1],starting.players[1].hand[3]]);
  assert.equal(state.players[0].hand[2],starting.deck[0]);
  assert.equal(state.players[1].hand[1],starting.deck[1]);
  assert.equal(state.deadline,200+turnMs);
  assert.equal(matchView(state,0).replay,undefined);
  assert.equal(applyAction(starting,0,{type:'mulligan',indices:[0,0]},200),null);
  const timed=applyAction(starting,0,{type:'timeout'},starting.deadline);
  assert.equal(timed.opening,undefined);
  assert.deepEqual(timed.players.map(player=>player.hand),starting.players.map(player=>player.hand));
});

test('Poszlaka ukrywa kartę do zagrania, daje rabat w następnej turze i wraca na koniec tej tury',()=>{
  let state={...setup(['archer','camp']),rulesVersion:4};
  state=play(state,0,{type:'clue',index:0});
  assert.deepEqual(matchView(state,1).players[0].clue,{type:'unit',readyAt:3});
  assert.equal(applyAction(state,0,{type:'clue',index:0},1),null);
  assert.equal(applyAction(state,0,{type:'play',index:-1,target:-1},1),null);
  state=play(state,0,{type:'end'});
  state=play(state,1,{type:'end'});
  const returned=play(state,0,{type:'end'});
  assert.equal(returned.players[0].clue,undefined);
  assert.ok(returned.players[0].hand.includes('archer'));
  state=play(state,0,{type:'play',index:-1,target:-1});
  assert.equal(state.players[0].energy,2);
  assert.equal(state.players[0].clue,undefined);
  assert.equal(state.players[0].board[1].card,'archer');
});

test('trzecia jednostka wspólnie budzi stół, a powtórka pokazuje źródło premii do ataku',()=>{
  let state={...setup(['archer','ranger'],['fox']),rulesVersion:4,transformation:{id:'forest',count:0}};
  state=play(state,0,{type:'play',index:0,target:-1});
  state=play(state,0,{type:'end'});
  state=play(state,1,{type:'play',index:0,target:-1});
  state=play(state,1,{type:'end'});
  assert.equal(state.transformation.count,2);
  state.replay={start:structuredClone(state),moves:[]};
  state=play(state,0,{type:'play',index:0,target:-1});
  assert.equal(state.battlefield,'forest');
  assert.equal(state.transformation,undefined);
  state=play(state,0,{type:'attack',from:1,to:2});
  state=play(state,1,{type:'leave'});
  const frames=replayFrames(matchView(state,0).replay,0);
  assert.match(frames[1].details.join(' '),/Przemiana stołu: Przebudzenie Boru/);
  assert.match(frames[2].details.join(' '),/Siła ciosu: 1 \+ 1 .*obrażenia 2/);
  assert.equal(frames.at(-1).position.winner,0);
});

test('pęknięcie ziemi zadaje obrażenia tylko raz i leży na stole przez następną turę',()=>{
  const starting={...setup(['quake']),rulesVersion:5};
  starting.players[0].board={1:unit('knight',1)};
  starting.players[1].board={2:unit('golem',2),3:unit('mammoth',3)};
  let state=play(starting,0,{type:'play',index:0,target:-1});
  assert.deepEqual(activeTactics(state).map(entry=>entry.card),['quake']);
  assert.equal(state.players[0].board[1].hp,1);
  assert.equal(state.players[1].board[2].hp,7);
  assert.equal(state.players[1].board[3].hp,6);
  state=play(state,0,{type:'end'});
  assert.equal(activeTactics(state).length,1);
  state=play(state,1,{type:'end'});
  assert.equal(activeTactics(state).length,0);
  assert.ok(state.discard.includes('quake'));
  assert.equal(state.players[1].board[3].hp,6);
  assert.equal(activeTactics(play({...starting,rulesVersion:4},0,{type:'play',index:0,target:-1})).length,0);
});

test('każda karta ma własny efekt i komplet oryginalnych próbek',()=>{
  const all = [...cards,cardById.mini,cardById.egg];
  assert.equal(new Set(all.map(card=>JSON.stringify(cardEffect(card.id)))).size,all.length);
  const names = [
    ...all.map(card=>'play-'+card.id),
    ...all.filter(card=>card.attack>0).map(card=>'attack-'+card.id),
    ...['fire','ice','wind'].map(element=>'element-'+element),
    'draw','place','hit','castle','heal','shield','fall','turn','victory','defeat','trap-set',
  ];
  const signatures = new Set();
  for (const name of names) {
    const sample = readFileSync(new URL('..'+soundUrl(name),import.meta.url));
    assert.equal(sample.toString('ascii',0,4),'RIFF',name);
    assert.equal(sample.toString('ascii',8,12),'WAVE',name);
    assert.ok(sample.length > 2000,name);
    signatures.add(createHash('sha256').update(sample).digest('hex'));
  }
  assert.equal(signatures.size,names.length);
});
