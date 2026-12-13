import assert from "node:assert/strict";
import test from "node:test";
import { BoardEngine, createBoardGame, sanitizeBoardSettings } from "../js/boardGames.js";
import { createDistricts, districtsAction, districtsBid, districtsBoardTiles, districtsDefaults, districtsMode, districtsRent, districtsWorth, planDistrictsBot } from "../js/districts.js";

const players=["a","b","c","d"];
const newGame=()=>{
  const game=createDistricts(players,{...districtsDefaults,districtRounds:6},1000,1234);
  // Existing game snapshots keep the original property indices.
  delete game.boardVersion;
  return game;
};
const act=(game,action,payload,uid=game.currentUid,now=game.phaseEndsAt-1,active=players)=>{
  assert.equal(districtsAction(game,uid,action,payload,active,now),undefined);
};

test("board registration, settings and rematch",()=>{
  const settings=sanitizeBoardSettings({districtRounds:"12",districtSeconds:"20"},districtsMode);
  const game=createBoardGame(districtsMode,players,settings);
  assert.deepEqual(game.players,players);
  assert.equal(game.maxRounds,12);
  assert.equal(game.seconds,20);
  game.cash.a=7;
  BoardEngine.restart(game,players,settings);
  assert.equal(game.cash.a,580);
  assert.equal(game.moveCount,0);
});

test("turn gate, deterministic roll, travel timeout and chance-free replay",()=>{
  const game=newGame();
  assert.match(districtsAction(game,"b","district-roll","",players,1001),/innego gracza/);
  const copy=structuredClone(game);
  act(game,"district-roll","", "a",1001);
  act(copy,"district-roll","", "a",1001);
  assert.deepEqual(game,copy);
  assert.equal(game.positions.a,0);
  assert.match(districtsAction(game,"b","timeout","",players,game.phaseEndsAt-1),/jeszcze/);
  act(game,"timeout","", "b",game.phaseEndsAt);
  assert.equal(game.positions.a,game.travel.steps);
  assert.match(game.stage,/^(offer|manage)$/);
});

test("bidding, passing, ownership, upgrades and rent bonuses",()=>{
  const game=newGame();
  Object.assign(game,{stage:"offer",positions:{...game.positions,a:1},cash:{a:580,b:580,c:20,d:21}});
  act(game,"district-auction");
  assert.equal(game.currentUid,"b");
  assert.match(districtsAction(game,"b","district-bid",2.5,players,game.phaseEndsAt-1),/Kwota/);
  act(game,"district-bid",districtsBid(game)+30);
  assert.equal(game.currentUid,"a");
  act(game,"district-pass");
  assert.equal(game.lots[1].owner,"b");
  assert.equal(game.cash.b,500);
  assert.equal(game.stage,"manage");
  assert.equal(game.currentUid,"a");
  act(game,"district-end");
  game.stage="manage";
  game.lots=[null,game.lots[1],{owner:"b",level:0}];
  assert.equal(districtsRent(game,1),18);
  act(game,"district-upgrade",1);
  assert.equal(game.lots[1].level,1);
  game.lots[4]={owner:"b",level:0};
  assert.equal(districtsRent(game,1),30);
  assert.equal(districtsWorth(game,"b"),860);
  assert.match(districtsAction(game,"b","district-upgrade",2,players,game.phaseEndsAt-1),/niedostępna/);
});

test("rent comes from the visitor, and a departure frees their lots",()=>{
  const game=newGame();
  game.lots={1:{owner:"b",level:0},2:{owner:"a",level:0}};
  game.cash.a=0;
  game.stage="travel";
  game.travel={uid:"a",from:0,steps:1};
  act(game,"timeout","", "b",game.phaseEndsAt);
  assert.equal(game.stage,"debt");
  act(game,"district-sell",2);
  act(game,"district-pay");
  assert.equal(game.cash.a,64);
  assert.equal(game.cash.b,594);
  act(game,"timeout","", "a",game.phaseEndsAt,["a","c","d"]);
  assert.equal(game.lots[1],undefined);
  assert.ok(!game.players.includes("b"));
});

test("bot games reach ranked results without stuck turns",()=>{
  for(let seed=0;seed<100;seed++) {
    const game=createDistricts(players,{...districtsDefaults,districtRounds:6},1000,seed);
    for(let i=0;i<350&&!game.finished;i++) {
      const decision=planDistrictsBot(game,game.currentUid,["easy","normal","hard","expert"][i%4]);
      if(decision) act(game,decision.action,decision.payload);
      else act(game,"timeout","","a",game.phaseEndsAt);
      assert.ok(Object.values(game.cash).every(value=>value>=0));
    }
    assert.equal(game.phase,"result",`seed ${seed}`);
    assert.ok(game.winners.length>0);
    assert.equal(game.scores[game.winners[0]],Math.max(...Object.values(game.scores)));
  }
});

test("expanded games cross the 40th field and retain legacy positions in older rooms",()=>{
  const expanded=createDistricts(players,districtsDefaults,1000,1234);
  assert.equal(districtsBoardTiles(expanded).length,40);
  assert.deepEqual([0,10,20,30].map(index=>districtsBoardTiles(expanded)[index].type),["market","rest","rest","rest"]);
  const legacy=newGame();
  assert.equal(districtsBoardTiles(legacy)[7].name,"Marina");
  assert.equal(districtsBoardTiles(expanded)[11].name,"Marina");
  for(const game of [legacy,expanded]) {
    game.stage="travel";
    game.travel={uid:"a",from:districtsBoardTiles(game).length-1,steps:2};
    act(game,"timeout","", "a",game.phaseEndsAt);
    assert.equal(game.positions.a,1);
    assert.equal(game.cash.a,665);
  }
});

test("only the recipient can accept and both properties and cash change atomically",()=>{
  const game=newGame();
  game.stage="manage";
  game.lots={1:{owner:"a",level:1},2:{owner:"a",level:0},4:{owner:"b",level:0},7:{owner:"a",level:2}};
  const trade={offer:7,request:4,cash:25};
  assert.match(districtsAction(game,"a","district-trade",{...trade,cash:601},players,1001),/dopłatę/);
  act(game,"district-trade",trade);
  assert.match(districtsAction(game,"a","district-trade-accept","",players,game.phaseEndsAt-1),/innego/);
  act(game,"district-trade-accept");
  assert.deepEqual(game.lots[7],{owner:"b",level:2});
  assert.equal(game.lots[4].owner,"a");
  assert.equal(game.cash.a,555);
  assert.equal(game.cash.b,605);
  const rent=districtsRent(game,1);
  act(game,"district-project","gardens");
  assert.equal(districtsRent(game,1),rent+12);
  assert.match(districtsAction(game,"a","district-project","gardens",players,game.phaseEndsAt-1),/Projekt/);
  act(game,"district-sell",4);
  assert.ok(districtsRent(game,1)<rent);
});

test("timed-out and departed trade partners leave ownership and money intact",()=>{
  const game=newGame();
  game.stage="manage";
  game.lots={1:{owner:"a",level:0},7:{owner:"b",level:0}};
  act(game,"district-trade",{offer:1,request:7,cash:10});
  act(game,"timeout","","c",game.phaseEndsAt);
  assert.equal(game.lots[1].owner,"a");
  assert.equal(game.cash.a,580);
  assert.equal(game.stage,"manage");
  game.traded=false;
  act(game,"district-trade",{offer:1,request:7,cash:10});
  act(game,"timeout","","a",game.phaseEndsAt,["a","c","d"]);
  assert.equal(game.stage,"manage");
  assert.equal(game.currentUid,"a");
  assert.equal(game.trade,undefined);
  assert.equal(game.lots[1].owner,"a");
});
