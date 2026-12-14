import assert from "node:assert/strict";
import test from "node:test";
import { BoardEngine, createBoardGame } from "../js/boardGames.js";
import { places } from "../js/harborData.js";
import { buildCase, createHarbor, harborAction, harborMode } from "../js/harborMystery.js";
import { soloCases } from "../js/harborSoloCases.js";
import { searchFixtures } from "../js/harborInteriors.js";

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

test("short cases hide unrelated sites and retain reachable evidence and claimed alibis",()=>{
  const stories=[...soloCases.map(story=>story.id),...Array.from({length:8},(_,index)=>String(index))];
  for(const harborStory of stories) for(let seed=0;seed<32;seed++) {
    const game=createHarbor(["solo"],{harborStory,harborDepth:"short"},seed);
    const data=buildCase(game);
    assert.ok(Object.keys(data.roomIds).length<12);
    assert.ok(data.roomIds[data.scene].includes(0));
    const previous={...game};
    delete previous.cityEdition;
    const oldData=buildCase(previous);
    assert.equal(oldData.roomIds,undefined);
    if(data.caseType) assert.ok(Object.keys(data.roomIds).length<=7);
    for(const trace of oldData.traces.filter(trace=>trace.kind!=="context"&&(!data.caseType||trace.kind!=="alibi"))) {
      assert.deepEqual(data.traces.find(item=>item.id===trace.id),trace);
    }
    for(const suspect of data.suspects) {
      assert.ok(data.roomIds[suspect.alibi].includes(suspect.unreliable?(suspect.room+1)%3:suspect.room));
    }
    for(const [site,rooms] of Object.entries(data.roomIds)) for(const room of rooms) {
      const local=data.traces.filter(trace=>trace.site===site&&trace.room===room);
      const placed=searchFixtures(site,room,local).flatMap(fixture=>fixture.contents);
      assert.deepEqual(placed.map(trace=>trace.id).sort(),local.map(trace=>trace.id).sort());
    }
    assert.equal(data.traces.filter(trace=>trace.kind==="tip").length%2,0);
  }
});
