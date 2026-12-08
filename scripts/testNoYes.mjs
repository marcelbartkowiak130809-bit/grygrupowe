import assert from "node:assert/strict";
import test from "node:test";
import { BoardEngine, createBoardGame, sanitizeBoardSettings } from "../js/boardGames.js";
import { forbiddenNoYes, noYesMode, noYesRevealMs } from "../js/noYes.js";
import { noYesQuestions } from "../js/noYesQuestions.js";

const players = ["ala","bartek"];
const settings = {rounds:2,turnTime:10,noYesCustom:"mixed"};
const fresh = () => createBoardGame(noYesMode,players,settings);
const action = (game,type,payload="",actor=game.currentUid) => BoardEngine.action(game,actor,type,payload,players,settings);
function expire(game) {
  game.phaseEndsAt = 1;
  assert.equal(action(game,"timeout"),undefined);
}

test("Polish word matching recognizes whole words, punctuation and invisible separators",()=>{
  assert.deepEqual(forbiddenNoYes('„TAK!”, NiE. Tak?'),["tak","nie"]);
  assert.deepEqual(forbiddenNoYes("Ptaki latają. Wcale nienajgorzej."),[]);
  assert.deepEqual(forbiddenNoYes("t\u200Bak, N\u200bIE"),["tak","nie"]);
  assert.deepEqual(forbiddenNoYes("Jednak, także, niebo i taksówki."),[]);
});

test("typed and suggested questions rotate roles and give the point to the appropriate player",()=>{
  const game = fresh();
  assert.match(action(game,"no-yes-question","Czy umiesz latać?","bartek"),/kolejka/);
  assert.equal(action(game,"no-yes-question","Czy umiesz latać?"),undefined);
  assert.equal(game.currentUid,"bartek");
  assert.match(action(game,"no-yes-answer","!?"),/odpowiedź/);
  assert.equal(action(game,"no-yes-answer"," latam   w snach "),undefined);
  assert.equal(game.outcome.text,"latam w snach");
  assert.equal(game.outcome.reason,"clean");
  assert.equal(game.scores.bartek,1);
  assert.ok(game.phaseEndsAt>Date.now()+noYesRevealMs-250);
  assert.match(action(game,"timeout"),/kolejka/);
  expire(game);
  assert.equal(game.currentUid,"bartek");
  assert.equal(action(game,"no-yes-preset","2"),undefined);
  assert.equal(action(game,"no-yes-answer","Chyba nie."),undefined);
  assert.equal(game.outcome.reason,"word");
  assert.deepEqual(game.outcome.forbidden,["nie"]);
  assert.equal(game.scores.bartek,2);
});

test("timeouts use a suggested question, then award a point after an unanswered turn",()=>{
  const game = fresh();
  expire(game);
  assert.ok(noYesQuestions.includes(game.question));
  expire(game);
  assert.equal(game.outcome.reason,"time");
  assert.equal(game.scores.ala,1);
  assert.equal(game.attempts.bartek,1);
});

test("full six-player match gives everyone equal turns and a unique deck of questions",()=>{
  const roster=["a","b","c","d","e","f"], options={rounds:6,turnTime:20,noYesCustom:"preset"};
  const game=createBoardGame(noYesMode,roster,options);
  const submit=(type,text="")=>BoardEngine.action(game,game.currentUid,type,text,roster,options);
  assert.equal(new Set(noYesQuestions).size,noYesQuestions.length);
  assert.ok(game.deck.length>=roster.length*options.rounds*3);
  assert.match(submit("no-yes-question","Czy pada?"),/gotowymi/);
  const seen=new Set(), asks=Object.fromEntries(roster.map(uid=>[uid,0]));
  for(let turn=0;turn<36;turn++){
    asks[game.asker]++;
    assert.equal(submit("no-yes-preset","0"),undefined);
    assert.ok(!seen.has(game.question));
    seen.add(game.question);
    assert.equal(submit("no-yes-answer","Oczywiście."),undefined);
    game.phaseEndsAt=1;
    assert.equal(submit("timeout"),undefined);
  }
  assert.equal(game.phase,"result");
  assert.deepEqual(Object.values(game.attempts),Array(6).fill(6));
  assert.deepEqual(Object.values(asks),Array(6).fill(6));
  assert.deepEqual(Object.values(game.scores),Array(6).fill(6));
  assert.equal(sanitizeBoardSettings({turnTime:"10"},noYesMode).turnTime,10);
});
