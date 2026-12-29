import {test} from "node:test";
import assert from "node:assert/strict";
import {createBoardGame,BoardEngine,reconcileChessSeats} from "../js/boardGames.js";
import {squareAt,localSquare,legalFour,attackers,teamSeats} from "../js/fourChess.js";
import {scheduleBot} from "../js/botController.js";

const ids=["r","b","y","g"];
const game=()=>createBoardGame("board-szachy",ids);
function move(g,path){
  assert.equal(BoardEngine.action(g,g.currentUid,"chess-move",path,ids),undefined,path);
}
const kings={h1:"0K",a8:"1K",g14:"2K",n7:"3K"};
test("four seats rotate the same cross and keep their own clocks across snapshots",()=>{
  let g=game();
  assert.equal(Object.keys(g.board).length,64);
  assert.equal(squareAt(1,1),"");
  for(const [s,path] of ["h2|h4","b8|d8","g13|g11","m7|k7"].entries()){
    const squares=new Set(Array.from({length:196},(_,i)=>localSquare(i%14,Math.floor(i/14),s)).filter(Boolean));
    assert.equal(squares.size,160);
    assert.ok(Object.keys(g.board).every(k=>squares.has(k)));
    assert.equal(g.currentUid,ids[s]);
    assert.ok(BoardEngine.action(g,ids[(s+1)%4],"chess-move",path,ids));
    move(g,path);
    g=JSON.parse(JSON.stringify(g));
    assert.ok(g.chessClock[s]>600000);
  }
  assert.equal(g.currentUid,"r");
  assert.equal(g.moveCount,4);
});
test("castling is blocked across check, pins protect the king",()=>{
  const g=game();
  g.board={...kings,k1:"0R",i5:"1r"};
  assert.ok(!legalFour(g,0,"h1").some(m=>m.rook));
  delete g.board.i5;
  move(g,"h1|j1");
  assert.equal(g.board.i1,"0r");
  assert.equal(g.board.j1,"0k");
  g.board={...kings,h2:"0r",h5:"1r"};
  assert.ok(!legalFour(g,0,"h2").some(m=>m.to==="i2"));
});
test("en passant stays available until the advancing player returns",()=>{
  const g=game();
  g.board={...kings,h2:"0p",g4:"2p",b9:"1p"};
  move(g,"h2|h4");move(g,"b9|c9");move(g,"g4|h3");
  assert.equal(g.board.h4,undefined);
  assert.equal(g.scores.y,1);
});
test("promotion, multiple checks and neutral captures have distinct point values",()=>{
  const g=game();
  g.board={...kings,g7:"0p",f9:"1b"};
  move(g,"g7|g8");
  assert.equal(g.board.g8,"0q*");
  assert.equal(g.scores.r,1);
  move(g,"f9|g8");
  assert.equal(g.scores.b,1);
  const h=game();
  h.board={...kings,g6:"0r",g8:"3q"};
  h.out={3:"mate"};
  move(h,"g6|g8");
  assert.equal(h.scores.r,5);
});
test("mate is evaluated on the affected player's turn, with points for the attacker",()=>{
  const g=game();
  g.board={...kings,c7:"0q",c8:"0r"};
  g.board.a8="1k";
  move(g,"c7|b8");
  assert.ok(attackers(g,g.board,1).length);
  assert.equal(g.out[1],"mate");
  assert.equal(g.scores.r,20);
  assert.equal(g.currentUid,"y");
});
test("timeouts and departures keep the four original seats and end on points",()=>{
  const g=game();
  g.phaseEndsAt=1;
  BoardEngine.action(g,"b","timeout","",ids);
  assert.equal(g.out[0],"time");
  assert.equal(g.currentUid,"b");
  assert.equal(reconcileChessSeats(g,["b","g"],Date.now()),true);
  assert.equal(g.out[2],"left");
  assert.deepEqual(g.chessSeats,ids);
  g.scores.b=65;
  BoardEngine.action(g,"b","chess-resign","",["b","g"]);
  assert.equal(g.scores.g,60);
  assert.deepEqual(g.winners,["b"]);
  BoardEngine.restart(g,ids,{});
  assert.equal(g.currentUid,"b");
  assert.equal(g.moveCount,0);
});
test("scheduled chess bots can play from all three other sides",async()=>{
  const players=["r","bot:b","bot:y","bot:g"];
  const g=createBoardGame("board-szachy",players);
  const room={roomId:"four",game:g,gameMode:g.boardMode,players,hostUid:"r"};
  BoardEngine.action(g,"r","chess-move","h2|h4",players);
  for(const id of players.slice(1)){
    assert.equal(g.currentUid,id);
    const task=scheduleBot(room,{mutate:fn=>fn(g,room)});
    assert.equal(await task.run(),undefined);
  }
  assert.equal(g.currentUid,"r");
});
test("returning all four knights twice awards the repetition bonus",()=>{
  const g=game();
  for(let n=0;n<2;n++){
    for(const path of ["e1|f3","a5|c6","e14|f12","n5|l6","f3|e1","c6|a5","f12|e14","l6|n5"])move(g,path);
  }
  assert.equal(g.chessEnd,"repetition");
  assert.deepEqual(g.winners,ids);
  assert.deepEqual(Object.values(g.scores),[10,10,10,10]);
});

const teamGame=()=>createBoardGame("board-szachy",ids,{chessVariant:"teams"});
test("team preview and seats are stable across different roster orders",()=>{
  const room={hostUid:"r",joinedAt:{r:1,b:2,y:3,g:4},players:["g","r","y","b"]};
  assert.deepEqual(teamSeats(room),ids);
  room.settings={chessPartner:"g"};
  assert.deepEqual(teamSeats(room,[...ids].reverse()),["r","b","g","y"]);
  assert.deepEqual(teamSeats(room,["r","b","y"]),["r","b","y",undefined]);
});
test("partners cannot capture, check or move one another's pieces",()=>{
  const g=teamGame();
  g.board={...kings,h4:"2r",g4:"0q"};
  assert.deepEqual(attackers(g,g.board,0),[]);
  assert.ok(BoardEngine.action(g,"r","chess-move","g4|h4",ids));
  assert.ok(BoardEngine.action(g,"r","chess-move","h4|h3",ids));
  assert.equal(g.moveCount,0);
  delete g.teams;
  assert.deepEqual(attackers(g,g.board,0),["h4"]);
});
test("team promotion is on rank 11, captures do not score",()=>{
  const g=teamGame();
  g.board={...kings,g7:"0p",d10:"0p",e11:"1b"};
  assert.ok(!legalFour(g,0,"g7").find(m=>m.to==="g8").promote);
  move(g,"d10|e11");
  assert.equal(g.board.e11,"0q*");
  assert.equal(g.scores.r,0);
});
test("team mate awards both partners and rematch rotates the same pairs",()=>{
  const g=teamGame();
  g.board={...kings,c7:"0q",c8:"2r"};
  move(g,"c7|b8");
  assert.equal(g.chessEnd,"mate");
  assert.deepEqual(g.winners,["r","y"]);
  assert.deepEqual(g.scores,{r:1,y:1,b:0,g:0});
  BoardEngine.restart(g,ids,{chessVariant:"teams"});
  assert.deepEqual(g.chessSeats,["b","y","g","r"]);
  assert.equal(g.teams,true);
});
test("team stalemate draws the whole match",()=>{
  const g=teamGame();
  g.board={...kings,c7:"0r",c9:"2r",d11:"2r",b10:"0r"};
  move(g,"b10|b11");
  assert.equal(g.chessEnd,"stalemate");
  assert.deepEqual(g.winners,[]);
});
test("resignation, flag fall and leaving each award the opposite pair",()=>{
  for(const reason of ["resign","time","left"]){
    const g=teamGame();
    if(reason==="left")reconcileChessSeats(g,["b","y","g"],Date.now());
    else if(reason==="time"){g.phaseEndsAt=1;BoardEngine.action(g,"b","timeout","",ids);}
    else BoardEngine.action(g,"y","chess-resign","",ids);
    assert.equal(g.chessEnd,reason);
    assert.deepEqual(g.winners,["b","g"]);
  }
});

test("team marks and arrows from the same square toggle independently",async()=>{
  const {toggleChessHint}=await import("../js/chessArrows.js");
  const both=toggleChessHint(["h2-h4"],"h2","h2");
  assert.deepEqual(both,["h2-h4","h2-h2"]);
  assert.deepEqual(toggleChessHint(both,"h2","h2"),["h2-h4"]);
  assert.deepEqual(toggleChessHint(both,"h2","h4"),["h2-h2"]);
});

test("partner arrows reverse on the opposite board and never point at the source",async()=>{
  const {arrowGeometry}=await import("../js/chessArrows.js");
  const point=(sq,seat)=>{
    for(let x=0;x<14;x++)for(let y=0;y<14;y++)if(localSquare(x,y,seat)===sq)return [x+.5,13.5-y];
  };
  for(const seat of [0,1]){
    const from=point("g13",seat),to=point("g11",seat);
    const a=arrowGeometry(from,to),b=arrowGeometry(point("g13",seat+2),point("g11",seat+2));
    assert.equal(a.length,2);
    assert.equal(a.length,b.length);
    assert.equal(Math.abs(a.angle-b.angle),180);
    assert.equal(a.x+b.x,14);
    assert.equal(a.y+b.y,14);
    assert.equal(arrowGeometry(from,from),"");
  }
});
