import assert from "node:assert/strict";
import { test } from "node:test";
import { applyPriceGuessAction, createPriceGuessGame, currentPriceGuessItem, parsePriceGuess, priceGuessCategories, priceGuessMode, priceGuessSeenItems } from "../js/priceGuess.js";
import { priceGuessItems } from "../js/priceGuessData.js";
import { gamesList } from "../js/games.js";
import { libraryModesFor } from "../js/gameCategories.js";

const players=["a","b","c"];
const create=()=>createPriceGuessGame(players,{rounds:3,priceSeconds:15},1000);
const guess=(game,uid,value)=>applyPriceGuessAction(game,uid,"guess",value,players,1100);

test("the mode appears in Wiedza and the catalogue provides unique sourced products from every category",()=>{
  assert.ok(libraryModesFor(gamesList,"knowledge").some(mode=>mode.id===priceGuessMode));
  assert.equal(new Set(priceGuessItems.map(item=>item.id)).size,priceGuessItems.length);
  const game=createPriceGuessGame(players,{rounds:20},0);
  assert.equal(new Set(game.itemIds).size,20);
  const all=new Set(priceGuessItems.map(item=>item.category));
  assert.deepEqual(all,new Set(Object.keys(priceGuessCategories)));
  const opening=new Set(game.itemIds.map(id=>priceGuessItems.find(item=>item.id===id).category));
  assert.equal(opening.size,20);
  assert.ok(priceGuessItems.every(item=>item.cents>0 && Number.isInteger(item.cents) && item.source.startsWith("https://") && item.image.startsWith("https://")));
});

test("replays prioritise products the room has never seen, even with one selected category",()=>{
  const category="kitchen";
  const available=priceGuessItems.filter(item=>item.category===category).map(item=>item.id);
  const settings={priceCategories:[category],rounds:20};
  const first=createPriceGuessGame(players,settings,0);
  const history=priceGuessSeenItems({...first,round:20},["unknown",first.itemIds[0]]);
  assert.deepEqual(history,first.itemIds);
  const replay=createPriceGuessGame(players,{...settings,priceSeenItems:history},0);
  const fresh=available.filter(id=>!history.includes(id));
  const freshDraws=replay.itemIds.slice(0,Math.min(fresh.length,replay.itemIds.length));
  assert.ok(freshDraws.every(id=>fresh.includes(id)));
  assert.equal(new Set(replay.itemIds).size,20);
});

test("prices use exact cents and closest guesses split the round point in a tie",()=>{
  assert.equal(parsePriceGuess("12 345,50"),1_234_550);
  assert.equal(parsePriceGuess("0.19"),19);
  for(const input of ["-5","NaN","1e5","1.111","0,","20000000",""]) assert.equal(parsePriceGuess(input),null);
  const game=create();
  const cents=currentPriceGuessItem(game).cents;
  assert.equal(guess(game,"a",(cents+1)/100),undefined);
  assert.ok(guess(game,"a",1));
  assert.equal(guess(game,"b",(cents-1)/100),undefined);
  assert.equal(game.phase,"price-guess");
  assert.equal(guess(game,"c",(cents+900)/100),undefined);
  assert.equal(game.phase,"price-reveal");
  assert.deepEqual(game.scores,{a:1,b:1,c:0});
  assert.deepEqual(game.roundWinners,["a","b"]);
});

test("timeouts count submitted players only and a match with no guesses yields no winners",()=>{
  const game=create();
  guess(game,"a",7);
  assert.ok(applyPriceGuessAction(game,"b","timeout",null,players,2000));
  assert.equal(applyPriceGuessAction(game,"b","timeout",null,players,game.phaseEndsAt),undefined);
  assert.deepEqual(game.roundWinners,["a"]);
  assert.equal(applyPriceGuessAction(game,"b","timeout",null,players,game.phaseEndsAt), "Ta runda już się skończyła.");
  const blank=create();
  for(let n=0;n<3;n++){
    applyPriceGuessAction(blank,"a","timeout",null,players,blank.phaseEndsAt);
    applyPriceGuessAction(blank,"a","next",null,players,17000);
  }
  assert.equal(blank.phase,"result");
  assert.deepEqual(blank.winners,[]);
});

test("solo scores accuracy, including exact prices, missed prices and timeouts", () => {
  const solo = ["a"];
  const game = createPriceGuessGame(solo, {rounds:3}, 1000, true);
  const firstPrice = currentPriceGuessItem(game).cents;
  applyPriceGuessAction(game, "a", "guess", firstPrice/100, solo, 1100);
  assert.equal(game.phase, "price-reveal");
  assert.equal(game.soloRoundPoints, 100);
  applyPriceGuessAction(game, "a", "next", null, solo, 1200);

  const price = currentPriceGuessItem(game).cents;
  const guess = price + Math.ceil(price / 4);
  applyPriceGuessAction(game, "a", "guess", guess/100, solo, 1300);
  const partial = game.soloRoundPoints;
  assert.ok(partial >= 74 && partial <= 75);
  applyPriceGuessAction(game, "a", "next", null, solo, 1400);
  applyPriceGuessAction(game, "a", "timeout", null, solo, game.phaseEndsAt);
  assert.equal(game.soloRoundPoints, 0);
  applyPriceGuessAction(game, "a", "next", null, solo, 50000);
  assert.equal(game.phase, "result");
  assert.equal(game.scores.a, 100 + partial);
  assert.equal(game.soloAttempts, 2);
  assert.deepEqual(game.winners, []);
});
