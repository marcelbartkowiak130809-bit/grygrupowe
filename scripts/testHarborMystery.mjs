import assert from "node:assert/strict";
import test from "node:test";
import { BoardEngine, createBoardGame } from "../js/boardGames.js";
import { places } from "../js/harborData.js";
import { buildCase, createHarbor, harborAction, harborMode } from "../js/harborMystery.js";
import { soloCases } from "../js/harborSoloCases.js";

test("generated cases have distinct casts, time-matched evidence and a single culprit",()=>{
  const culprits=new Set(), scenes=new Set(), motives=new Set(), lockers=new Set();
  for(let seed=0;seed<256;seed++) {
    const game=createHarbor(["a"],{harborDepth:"deep",harborStory:String(seed%8)},seed);
    const data=buildCase(game);
    assert.deepEqual(buildCase(JSON.parse(JSON.stringify(game))),data);
    assert.equal(new Set(data.suspects.map(person=>person.style)).size,8);
    assert.equal(new Set(data.suspects.map(person=>person.alibi)).size,8);
    assert.equal(data.suspects.filter(person=>person.culprit).length,1);
    assert.equal(data.suspects.filter(person=>person.unreliable).length,1);
    const culprit=data.suspects.find(person=>person.culprit);
    const traces=data.traces.filter(trace=>trace.person===culprit.id);
    assert.deepEqual(traces.map(trace=>trace.kind),["alibi","access","motive","witness"]);
    assert.match(traces[1].detail,new RegExp(data.time));
    assert.equal(Object.keys(places).length,12);
    culprits.add(culprit.name);
    scenes.add(data.scene);
    motives.add(culprit.motive[0]);
    lockers.add(data.traces.find(trace=>trace.kind==="recovery").site);
  }
  assert.ok(culprits.size>18);
  assert.equal(scenes.size,8);
  assert.equal(motives.size,6);
  assert.ok(lockers.size>6);
});

test("cooperation shares evidence and submission enforces all proof",()=>{
  const game=createBoardGame(harborMode,["a","b"],{harborDepth:"deep"});
  const data=buildCase(game);
  const culprit=data.suspects.find(person=>person.culprit);
  const evidence=["access","alibi","motive"].map(kind=>data.traces.find(trace=>trace.person===culprit.id&&trace.kind===kind).id);
  const [locker,recovery]=["locker","recovery"].map(kind=>data.traces.find(trace=>trace.kind===kind).id);
  const submit=()=>harborAction(game,"b","report",{suspect:culprit.id,motive:culprit.motive[0],evidence});
  assert.match(submit(),/sprawdź/);
  assert.match(harborAction(game,"a","inspect",recovery),/numeru/);
  assert.equal(harborAction(game,"a","talk",culprit.id),undefined);
  evidence.forEach(id=>assert.equal(harborAction(game,"a","inspect",id),undefined));
  assert.equal(harborAction(game,"b","compare",evidence[1]),undefined);
  assert.match(submit(),/depozytu/);
  assert.equal(harborAction(game,"a","inspect",locker),undefined);
  assert.equal(harborAction(game,"b","inspect",recovery),undefined);
  assert.equal(submit(),undefined);
  assert.deepEqual(game.winners,["a","b"]);
  assert.equal(game.phase,"result");
  BoardEngine.restart(game,["a","b"],{harborDepth:"short"});
  assert.equal(game.phase,"playing");
  assert.equal(buildCase(game).suspects.length,4);
});

test("six solo stories have distinct evidence and enforce the right verdict fields",()=>{
  const proofSignatures=new Set();
  for(const story of soloCases) {
    const game=createHarbor(["solo"],{harborStory:story.id,harborDepth:"deep"},42);
    const data=buildCase(JSON.parse(JSON.stringify(game)));
    const verdict={suspect:data.subject,motive:data.solution,time:data.time,destination:data.destination};
    const act=(command,payload)=>harborAction(game,"solo",command,payload);
    assert.match(act("report",verdict),/tropy/);
    for(const lead of data.leads) {
      assert.equal(act("inspect",lead.first),undefined);
      assert.match(act("link",lead.id),/obie/);
      assert.equal(act("inspect",lead.second),undefined);
      assert.equal(act("link",lead.id),undefined);
    }
    proofSignatures.add(data.leads.map(lead=>lead.label).join("|"));
    const person=data.subject;
    assert.match(act("question",{person,topic:"relationship"}),/Najpierw/);
    assert.equal(act("talk",person),undefined);
    assert.equal(act("question",{person,topic:"relationship"}),undefined);
    assert.match(act("question",{person,topic:"confront"}),/Najpierw/);
    if(story.destination) assert.match(act("report",{...verdict,destination:""}),/miejsce/);
    else {
      assert.match(act("report",verdict),/zeznanie/);
      const alibi=data.traces.find(trace=>trace.person===person&&trace.kind==="alibi");
      assert.equal(act("inspect",alibi.id),undefined);
      assert.equal(act("compare",alibi.id),undefined);
      assert.equal(act("question",{person,topic:"confront"}),undefined);
      assert.match(act("report",{...verdict,time:""}),/godzinę/);
    }
    assert.equal(act("report",verdict),undefined);
    assert.equal(game.report.correct,true);
  }
  assert.equal(proofSignatures.size,6);
});
