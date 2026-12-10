import assert from "node:assert/strict";
import test from "node:test";
import {onRequestPost} from "../functions/api/city-hints.js";
import {applyCityCountryAction, cityCountrySettings, createCityCountryGame} from "../js/cityCountry.js";
import {cityAiCandidates, cityAiHintKey} from "../js/cityCountryHints.js";

const players = ["host","guest"];
const game = {
  ...createCityCountryGame(players,{cityCategoryIds:["country","city","animal"]},0),
  siteGameId:"GAMEABC123", phase:"city-review", round:1, letters:["W"], phaseEndsAt:30000,
  answers:{
    host:{country:"Węgry", city:"W", animal:"Wydra olbrzymia"},
    guest:{country:"Włochy", city:"Europa", animal:"wydra olbrzymia"},
  },
};

function request() {
  return new Request("https://game.test/api/city-hints", {
    method:"POST", headers:{Authorization:"Bearer a.b.c"},
    body:JSON.stringify({roomId:"ABC123", gameId:game.siteGameId, round:game.round}),
  });
}

test("the dictionary, invalid entries and case duplicates stay out of Workers AI", async t=>{
  assert.deepEqual(cityAiCandidates(game,players).map(({value})=>value),["Wydra olbrzymia"]);
  const withLocalHint = {...game, answers:{...game.answers,guest:{animal:"Werweta"}}};
  assert.deepEqual(cityAiCandidates(withLocalHint,players).map(({value})=>value),["Wydra olbrzymia"]);
  const withNewCity = {...game, answers:{...game.answers,guest:{city:"Wąchock"}}};
  assert.deepEqual(cityAiCandidates(withNewCity,players).map(({value})=>value),["Wydra olbrzymia"]);
  t.mock.method(globalThis,"fetch",async url=>String(url).includes("identitytoolkit")
    ? Response.json({users:[{localId:"host"}]})
    : Response.json({gameState:game, status:"playing", gameMode:"panstwa-miasta", hostUid:"host", players:{host:{},guest:{}}}));
  const result = await onRequestPost({request:request(),env:{AI:{run:async (_,params)=>{
    assert.deepEqual(JSON.parse(params.messages[1].content),[{index:0,category:"Zwierzę",answer:"Wydra olbrzymia"}]);
    return {choices:[{message:{content:JSON.stringify({hints:[
      {index:0,status:"fits",profanity:false,description:"Południowoamerykański ssak wodny."},
      {index:999,status:"fits",profanity:false,description:"Pomiń."},
    ]})}}]};
  }}}});
  assert.deepEqual(await result.json(),{hints:{[cityAiHintKey("animal","Wydra olbrzymia")]:{status:"fits",description:"Południowoamerykański ssak wodny."}}});
  const unavailable = await onRequestPost({request:request(),env:{AI:{run:async()=>{throw new Error("Quota");}}}});
  assert.equal(unavailable.status,503);
  assert.deepEqual(await unavailable.json(),{hints:{},reason:"model_unavailable"});
});

test("only the current host can request model inference", async t=>{
  t.mock.method(globalThis,"fetch",async url=>String(url).includes("identitytoolkit")
    ? Response.json({users:[{localId:"guest"}]})
    : Response.json({gameState:game, status:"playing", gameMode:"panstwa-miasta", hostUid:"host", players:{host:{},guest:{}}}));
  const run = t.mock.fn();
  const response = await onRequestPost({request:request(),env:{AI:{run}}});
  assert.equal(response.status,403);
  assert.equal(run.mock.callCount(),0);
});

test("suggestions default on and a saved opt-out disables inference", async t=>{
  assert.equal(cityCountrySettings().cityAiEnabled,true);
  const settings = createCityCountryGame(players,{cityHints:false,cityAiEnabled:false},0);
  assert.equal(settings.cityAiEnabled,false);
  assert.equal(settings.cityHints,false);
  const disabled = {...game, cityAiEnabled:false};
  assert.deepEqual(cityAiCandidates(disabled,players),[]);
  t.mock.method(globalThis,"fetch",async url=>String(url).includes("identitytoolkit")
    ? Response.json({users:[{localId:"host"}]})
    : Response.json({gameState:disabled, status:"playing", gameMode:"panstwa-miasta", hostUid:"host", players:{host:{},guest:{}}}));
  const run = t.mock.fn();
  const response = await onRequestPost({request:request(),env:{AI:{run}}});
  assert.equal(response.status,200);
  assert.deepEqual(await response.json(),{hints:{}});
  assert.equal(run.mock.callCount(),0);
});

test("a negative AI suggestion can score and a positive one can be voted down", ()=>{
  const round = {...structuredClone(game), answers:{host:{city:"Wrocław"},guest:{animal:"Wilk"}}};
  round.cityAiHints = {
    [cityAiHintKey("city","Wrocław")]:{status:"mismatch"},
    [cityAiHintKey("animal","Wilk")]:{status:"fits"},
  };
  applyCityCountryAction(round,players,"guest","review",{},1);
  applyCityCountryAction(round,players,"host","review",{guest:{animal:true}},2);
  assert.equal(round.phase,"city-summary");
  assert.equal(round.points.host.city,10);
  assert.equal(round.points.guest.animal,0);
});
