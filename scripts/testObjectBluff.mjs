import assert from "node:assert/strict";
import test from "node:test";
import { bluffObjects } from "../content/objectBluff.js";
import { bluffAction, createBluffGame, sanitizeBluffSettings } from "../js/objectBluff.js";

const players = ["ala","bartek"];
const settings = sanitizeBluffSettings({rounds:2,turnTime:60});
const finish = (game, winners) => Object.assign(game,{finished:true,winners,phase:"result"});
const act = (game, uid, action, payload, now = 1200) => bluffAction(game,uid,action,payload,settings,now,finish,() => 0);

test("the 200 prompts are unique and each round deals a new set of 20", () => {
  assert.equal(new Set(bluffObjects.map(item => item.name)).size,200);
  const game = createBluffGame(players,settings,1000,() => 0);
  const offer = [...game.offer];
  assert.equal(new Set(offer).size,20);
  assert.match(act(game,"bartek","bluff-lock",{actual:0,claim:1}),/opowiadający/);
  assert.match(act(game,"ala","bluff-lock",{actual:0,claim:100}),/pudełka/);
  assert.equal(act(game,"ala","bluff-lock",{actual:0,claim:1}),undefined);
  assert.equal(act(game,"bartek","bluff-ask","Jaki kolor?"),undefined);
  assert.match(act(game,"bartek","bluff-ask","Drugie pytanie"),/wiadomości/);
  assert.equal(act(game,"ala","bluff-answer","Zielony."),undefined);
  assert.equal(act(game,"bartek","bluff-judge","truth"),undefined);
  assert.deepEqual(game.scores,{ala:1,bartek:0});
  assert.equal(act(game,"ala","timeout","",game.phaseEndsAt),undefined);
  assert.equal(game.narrator,"bartek");
  assert.equal(game.detective,"ala");
  assert.ok(game.offer.every(id => !offer.includes(id)));
  const [id] = game.offer;
  assert.equal(act(game,"bartek","bluff-lock",{actual:id,claim:id},game.phaseEndsAt-2),undefined);
  assert.equal(act(game,"ala","bluff-judge","truth",game.phaseEndsAt-2),undefined);
  act(game,"bartek","timeout","",game.phaseEndsAt);
  assert.deepEqual(game.winners,["ala"]);
});

test("voice mode skips the chat and uses a separate verdict timer", () => {
  const game = createBluffGame(players,{...settings,bluffConversation:"externalVoice"},1000,() => 0);
  assert.match(act(game,"bartek","timeout",""),/nie minął/);
  act(game,"ala","bluff-lock",{actual:0,claim:0});
  assert.match(act(game,"bartek","bluff-ask","Co to?"),/wiadomość/);
  const discussionEnd = game.phaseEndsAt;
  act(game,"bartek","timeout","",discussionEnd);
  assert.equal(game.phase,"bluff-verdict");
  assert.equal(game.phaseEndsAt,discussionEnd + 20000);
  act(game,"ala","timeout","",game.phaseEndsAt);
  assert.equal(game.phase,"object-reveal");
  assert.equal(game.roundScorer,"");
});
