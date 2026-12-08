import assert from "node:assert/strict";
import test from "node:test";
import { BoardEngine, createBoardGame, sanitizeBoardSettings } from "../js/boardGames.js";
import { squaresMode, squaresSizes, renderSquaresBoard } from "../js/squares.js";

const players = ["alice", "bob"];
const settings = { boardSize:3, turnTime:30 };
const newGame = () => createBoardGame(squaresMode, players, settings);
const play = (game, edge) => BoardEngine.action(game, game.currentUid, "squares-line", edge, players, settings);

test("valid lines alone can change the board, and Firebase can omit the empty maps", () => {
  const game = newGame();
  delete game.edgeOwners;
  delete game.cellOwners;
  assert.match(BoardEngine.action(game, "bob", "squares-line", "h-0-0", players, settings), /niedostępny/);
  assert.match(play(game, "v-3-0"), /poza planszą/);
  assert.equal(game.moveCount, 0);
  assert.equal(play(game, "h-0-0"), undefined);
  assert.equal(game.currentUid, "bob");
  assert.match(play(game, "h-0-0"), /zajęta/);
  assert.equal(game.moveCount, 1);
});

test("one shared edge can claim two squares and gives exactly one extra turn", () => {
  const game = newGame();
  for (const edge of ["h-0-0","h-0-1","h-1-0","h-1-1","v-0-0","v-0-2"]) assert.equal(play(game,edge), undefined);
  assert.equal(game.currentUid, "alice");
  assert.equal(play(game,"v-0-1"), undefined);
  assert.deepEqual(game.lastClosed, ["0-0","0-1"]);
  assert.deepEqual(game.scores, { alice:2, bob:0 });
  assert.equal(game.currentUid, "alice");
  assert.equal(play(game,"h-2-2"), undefined);
  assert.equal(game.currentUid, "bob");
});

test("the automatic move waits for the deadline, then draws once for the current player", () => {
  const game = newGame();
  assert.match(BoardEngine.action(game,"bob","timeout","",players,settings), /jeszcze trwa/);
  game.phaseEndsAt = 1;
  assert.equal(BoardEngine.action(game,"bob","timeout","",players,settings), undefined);
  assert.equal(game.moveCount, 1);
  assert.equal(Object.values(game.edgeOwners)[0], "alice");
  assert.equal(game.currentUid, "bob");
  assert.match(BoardEngine.action(game,"alice","timeout","",players,settings), /jeszcze trwa/);
  assert.equal(game.moveCount, 1);
});

test("every supported size completes with just one point per square and can restart", () => {
  const roster = ["a","b","c","d"];
  for (const size of squaresSizes) {
    const options = { ...settings, boardSize:size };
    const game = createBoardGame(squaresMode,roster,options);
    const html = renderSquaresBoard(game,{},roster[0],"",false);
    const edges = Array.from(html.matchAll(/data-squares-edge="([^"]+)"/g), match => match[1]);
    assert.equal(edges.length,2*size*(size+1));
    for (const edge of edges) assert.equal(BoardEngine.action(game,game.currentUid,"squares-line",edge,roster,options),undefined);
    assert.equal(game.phase,"result");
    assert.equal(Object.values(game.scores).reduce((a,b) => a+b,0),size*size);
    assert.deepEqual(game.winners,roster.filter(uid=>game.scores[uid]===Math.max(...Object.values(game.scores))));
    BoardEngine.restart(game,roster,options);
    assert.equal(game.moveCount,0);
    assert.equal(game.phase,"playing");
  }
  assert.equal(sanitizeBoardSettings({boardSize:"8"},squaresMode).boardSize,4);
});
