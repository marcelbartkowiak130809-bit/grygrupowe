import {test} from "node:test";
import assert from "node:assert/strict";
import {createBoardGame,BoardEngine,reconcileChessSeats} from "../js/boardGames.js";
import {squareAt,localSquare,legalFour,attackers} from "../js/fourChess.js";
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
