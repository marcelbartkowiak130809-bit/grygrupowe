import { createKitchenGame, kitchenAction, kitchenBotOptions, kitchenDefaults, kitchenInfo, kitchenMode, kitchenReverseOptions, kitchenStallOptions, kitchenTargets, kitchenTimes, kitchenVariants, sanitizeKitchenSettings } from "./kitchenChase.js?v=20261217-14";
import { renderKitchenChase } from "./kitchenChaseView.js?v=20261217-16";
import { cosmeticSelection } from "./cosmetics.js?v=20261217-16";
import { Audio } from "./audio.js?v=20261213-3";
import { Effects } from "./effects.js?v=20261213-3";
import { guessPeopleBotAction } from "./guessPeopleBot.js?v=20261217-16";
import { GUESS_PEOPLE_MODE, guessPeopleDefaults, sanitizeGuessPeopleSettings, createGuessPeopleGame, reconcileGuessPeople, guessPeopleAction, renderGuessPeopleGame } from "./guessPeople.js?v=20261217-16";
import { boardPlayerStripHtml, escapeHtml, playerMiniHtml, resultPlayerMiniHtml } from "./utils.js?v=20261217-16";
import { gamePassById, hasGamePass, inGamePurchaseById } from "./gamePasses.js?v=20261217-16";
import { serverNow } from "./firebase.js?v=20261217-16";
import { createFour, fourAction, reconcileFour, teamSeats } from "./fourChess.js?v=20261217-20";
import { chessMode, chessInfo, chessDefaults, chessSettings, chessMinutes, chessIncrements, createChessGame, chessGameAction } from "./chessGame.js?v=20261217-20";
import { renderChessGame } from "./chessView.js?v=20261217-22";
import { createLetterTable, letterTableAction, letterTableDefaults, letterTableInfo, letterTableMode } from "./letterTable.js?v=20261123-21";
import { renderLetterTable } from "./letterTableView.js?v=20261217-16";
import { patchRoomView } from "./roomViewPatch.js?v=20261119-15";
import { createSquaresGame, renderSquaresBoard, squaresAction, squaresDefaults, squaresInfo, squaresMode, squaresSizes } from "./squares.js?v=20261217-16";

import { createDotsGame, dotsAction, dotsDefaults, dotsInfo, dotsMode, dotsSizes, renderDotsBoard } from "./dots.js?v=20261217-16";

import { createTicTacToe, renderTicTacToe, ticTacToeAction, ticTacToeDefaults, ticTacToeInfo, ticTacToeMode, ticTacToeSizes } from "./ticTacToe.js?v=20261217-16";

import { bindCaps, capsAction, capsDefaults, capsInfo, capsMode, capsTracks, createCapsGame, renderCaps } from "./caps.js?v=20261217-16";

import { bindCupToss, createCupToss, cupLayouts, cupTossAction, cupTossDefaults, cupTossInfo, cupTossMode, cupTossRounds, renderCupToss } from "./cupToss.js?v=20261217-16";

import { createNoYesGame, noYesAction, noYesDefaults, noYesInfo, noYesMode, noYesRounds, noYesTimes, reconcileNoYes, renderNoYes } from "./noYes.js?v=20261217-16";

import { bindStoryCopy, createFoldedStory, foldedStoryAction, foldedStoryDefaults, foldedStoryInfo, foldedStoryMode, foldedStoryThemes, renderFoldedStory } from "./foldedStory.js?v=20261217-16";

import { createMissingDesk, missingDeskAction, missingDeskDefaults, missingDeskInfo, missingDeskMode, renderMissingDesk } from "./missingDesk.js?v=20261217-16";

import { bindSnakesGame, createSnakesGame, renderSnakesGame, snakesAction, snakesBoards, snakesDefaults, snakesInfo, snakesMode } from "./snakesLadders.js?v=20261217-16";
import { bluffAction, bluffConversationOptions, bluffDefaults, bluffInfo, bluffMode, createBluffGame, sanitizeBluffSettings } from "./objectBluff.js?v=20261209-4";
import { renderObjectBluff } from "./objectBluffView.js?v=20261217-16";
import { createFlashSketch, flashSketchAction, flashSketchDefaults, flashSketchInfo, flashSketchMode, sanitizeSketchSettings, sketchCounts, sketchStyles, sketchTimes } from "./flashSketch.js?v=20261209-5";
import { renderFlashSketch } from "./flashSketchView.js?v=20261217-16";
import { createDistricts, districtsAction, districtsDefaults, districtsInfo, districtsMode, districtsRounds, districtsTimes, sanitizeDistricts } from "./districts.js?v=20261213-7";
import { renderDistricts } from "./districtsView.js?v=20261217-16";
import { createStudio, studioAction, studioDefaults, studioInfo, studioMode, studioRounds, studioTimes, sanitizeStudio } from "./wordStudio.js?v=20261210-11";
import { renderWordStudio } from "./wordStudioView.js?v=20261217-16";
import { createHarbor, depthOptions, guidanceOptions, harborAction, harborDefaults, harborInfo, harborMode, sanitizeHarbor, storyOptions } from "./harborMystery.js?v=20261214-1";

export const boardModeDefinitions = [
  chessInfo,
  letterTableInfo,
  squaresInfo,
  dotsInfo,
  ticTacToeInfo,
  capsInfo,
  cupTossInfo,
  noYesInfo,
  foldedStoryInfo,
  missingDeskInfo,
  snakesInfo,
  kitchenInfo,
  bluffInfo,
  flashSketchInfo,
  districtsInfo,
  studioInfo,
  harborInfo,
  { id:"board-chinczyk", name:"Chińczyk", icon:"🎲", players:"2–4 osoby", minPlayers:2, maxPlayers:4, description:"Rzucaj kostką, wyprowadzaj pionki i zbijaj rywali, zanim oni zrobią to samo.", rules:["Szóstka wyprowadza pionek z bazy.","Po wyrzuceniu szóstki dostajesz dodatkowy rzut.","Pierwszy gracz z czterema pionkami w domu wygrywa."], art:"board-ludo" },
  { id:"board-slowotwor", name:"Słowotwór", icon:"🔤", players:"2–4 osoby", minPlayers:2, maxPlayers:4, description:"Układaj słowa z własnych liter i zbieraj punkty za najciekawsze zagrania.", rules:["Wykorzystuj tylko litery ze swojego stojaka.","Dłuższe słowa i pełny stojak dają więcej punktów.","Jeśli nie masz pomysłu, możesz spasować i dobrać nowe litery."], art:"board-words" },
  { id:"board-statki", name:"Statki", icon:"🚢", players:"2 osoby", minPlayers:2, maxPlayers:2, description:"Ukryj flotę, namierzaj pola przeciwnika i zatop wszystkie jego statki.", rules:["Wybierz dokładnie siedem pól dla swojej floty.","Strzelaj na zmianę — trafione i chybione pola zostają oznaczone.","Zatopienie wszystkich siedmiu pól rywala kończy mecz."], art:"board-ships" },
  { id:"board-reversi", name:"Reversi", icon:"⚫", players:"2 osoby", minPlayers:2, maxPlayers:2, description:"Otaczaj pionki przeciwnika i przejmuj planszę kawałek po kawałku.", rules:["Połóż pionek tak, aby zamknąć linię rywala między swoimi pionkami.","Wszystkie zamknięte pionki zmieniają kolor.","Jeśli nie masz ruchu, pasujesz; wygrywa większa liczba pól."], art:"board-reversi" },
  { id:"board-warcaby", name:"Warcaby", icon:"♟️", players:"2 osoby", minPlayers:2, maxPlayers:2, description:"Planuj bicia, rób damki i zablokuj wszystkie pionki przeciwnika.", rules:["Wybierz pionek i podświetlone pole. Zwykłe pionki ruszają się i biją po skosie do przodu.","Bicie jest obowiązkowe. Jeśli po biciu można zbić jeszcze raz, kontynuuj tym samym pionkiem.","Na końcu planszy pionek zostaje damką. Damka może ruszać się i bić także do tyłu."], art:"board-checkers" },
  { id:"board-cztery", name:"Cztery w rzędzie", icon:"🔴", players:"2 osoby", minPlayers:2, maxPlayers:2, description:"Wrzuć cztery pionki w jednej linii — poziomo, pionowo albo po skosie.", rules:["Wybierz kolumnę, a pionek spadnie na najniższe wolne pole.","Blokuj linie przeciwnika i buduj własną.","Cztery pionki w jednej linii wygrywają; pełna plansza oznacza remis."], art:"board-connect" },
  { id:"board-memory", name:"Memory", icon:"🧠", players:"2–8 osób", minPlayers:2, maxPlayers:8, description:"Odkrywaj pary, zapamiętuj położenie kart i zbuduj największy wynik.", rules:["Odkryj dwie karty w swojej turze.","Trafiona para daje punkt i dodatkową kolejkę.","Po odkryciu wszystkich par wygrywa najwyższy wynik."], art:"board-memory" },
  { id:"board-domino", name:"Domino", icon:"🁫", players:"2–4 osoby", minPlayers:2, maxPlayers:4, description:"Dokładaj kostki do łańcucha, dobieraj sprytnie i pozbądź się ręki jako pierwszy.", rules:["Dopasuj liczbę do lewego albo prawego końca łańcucha.","Gdy nie masz ruchu, dobierz kostkę z talii.","Wygrywa osoba, która skończy rękę albo ma najmniej oczek w blokadzie."], art:"board-domino" },
];

export const boardModeDefaults = {
  [chessMode]:chessDefaults,
  [letterTableMode]:letterTableDefaults,
  [GUESS_PEOPLE_MODE]:guessPeopleDefaults,
  [squaresMode]:squaresDefaults,
  [dotsMode]:dotsDefaults,
  [ticTacToeMode]:ticTacToeDefaults,
  [capsMode]:capsDefaults,
  [cupTossMode]:cupTossDefaults,
  [noYesMode]:noYesDefaults,
  [foldedStoryMode]:foldedStoryDefaults,
  [missingDeskMode]:missingDeskDefaults,
  [snakesMode]:snakesDefaults,
  [kitchenMode]:kitchenDefaults,
  [bluffMode]:bluffDefaults,
  [flashSketchMode]:flashSketchDefaults,
  [districtsMode]:districtsDefaults,
  [studioMode]:studioDefaults,
  [harborMode]:harborDefaults,
  "board-chinczyk": { turnTime:45 },
  "board-slowotwor": { turnTime:45, rounds:6 },
  "board-statki": { turnTime:60 },
  "board-reversi": { turnTime:60 },
  "board-warcaby": { turnTime:60 },
  "board-cztery": { turnTime:30 },
  "board-memory": { turnTime:30, pairs:8 },
  "board-domino": { turnTime:45 },
};

const shuffle = list => [...list].sort(() => Math.random() - .5);
const clamp = (value, min, max, fallback) => Math.max(min, Math.min(max, Number(value) || fallback));
const objectOrEmpty = value => value && typeof value === "object" && !Array.isArray(value) ? value : {};
const arrayOrEmpty = value => Array.isArray(value) ? value : [];
const playersFor = (players, max) => [...new Set(arrayOrEmpty(players).filter(Boolean))].slice(0, max);
const phaseEnd = (seconds, now = Date.now()) => now + Math.max(5, Number(seconds) || 45) * 1000;
const scoreObject = players => Object.fromEntries(players.map(uid => [uid, 0]));
const boardInfo = id => boardModeDefinitions.find(item => item.id === id) || boardModeDefinitions[0];

export function sanitizeBoardSettings(raw = {}, modeId = "") {
  if (modeId === kitchenMode) return sanitizeKitchenSettings(objectOrEmpty(raw));
  if (modeId === chessMode) return { ...objectOrEmpty(raw), ...chessSettings(objectOrEmpty(raw)) };
  if (modeId === GUESS_PEOPLE_MODE) return sanitizeGuessPeopleSettings(raw);
  if (modeId === bluffMode) return sanitizeBluffSettings(objectOrEmpty(raw));
  if (modeId === flashSketchMode) return sanitizeSketchSettings(objectOrEmpty(raw));
  if (modeId === districtsMode) return sanitizeDistricts(objectOrEmpty(raw));
  if (modeId === studioMode) return sanitizeStudio(objectOrEmpty(raw));
  if (modeId === harborMode) return sanitizeHarbor(objectOrEmpty(raw));
  const settings = { ...(boardModeDefaults[modeId] || boardModeDefaults["board-chinczyk"]), ...objectOrEmpty(raw) };
  settings.turnTime = clamp(settings.turnTime, 15, 180, boardModeDefaults[modeId]?.turnTime || 45);
  if (modeId === "board-slowotwor") settings.rounds = clamp(settings.rounds, 3, 12, 6);
  if (modeId === "board-memory") settings.pairs = clamp(settings.pairs, 4, 12, 8);
  if (modeId === squaresMode) settings.boardSize = squaresSizes.includes(Number(settings.boardSize)) ? Number(settings.boardSize) : squaresDefaults.boardSize;
  if (modeId === dotsMode) settings.boardSize = dotsSizes.includes(Number(settings.boardSize)) ? Number(settings.boardSize) : dotsDefaults.boardSize;
  if (modeId === ticTacToeMode) settings.boardSize = ticTacToeSizes.includes(Number(settings.boardSize)) ? Number(settings.boardSize) : ticTacToeDefaults.boardSize;
  if (modeId === capsMode && !Object.hasOwn(capsTracks,settings.capsTrack)) settings.capsTrack = capsDefaults.capsTrack;
  if (modeId === cupTossMode) {
    if (!Object.hasOwn(cupLayouts,settings.cupLayout)) settings.cupLayout = cupTossDefaults.cupLayout;
    settings.rounds = cupTossRounds.includes(Number(settings.rounds)) ? Number(settings.rounds) : cupTossDefaults.rounds;
  }
  if (modeId === noYesMode) {
    settings.noYesCustom = settings.noYesCustom === "preset" ? "preset" : "mixed";
    settings.rounds = noYesRounds.includes(Number(settings.rounds)) ? Number(settings.rounds) : noYesDefaults.rounds;
    settings.turnTime = noYesTimes.includes(Number(raw.turnTime)) ? Number(raw.turnTime) : noYesDefaults.turnTime;
  }
  if (modeId === foldedStoryMode) {
    if (!Object.hasOwn(foldedStoryThemes,settings.storyTheme)) settings.storyTheme = foldedStoryDefaults.storyTheme;
    settings.rounds = Number(settings.rounds) === 1 ? 1 : 2;
  }
  if (modeId === missingDeskMode) {
    for (const [key,allowed] of Object.entries({rounds:[3,5,8],deskSize:[6,9,12],deskChanges:["mixed","missing","swap"],turnTime:[10,15,20,30]})) {
      const value = key === "deskChanges" ? settings[key] : Number(raw[key] ?? settings[key]);
      settings[key] = allowed.includes(value) ? value : missingDeskDefaults[key];
    }
  }
  if (modeId === snakesMode && !Object.hasOwn(snakesBoards,settings.snakesBoard)) settings.snakesBoard = snakesDefaults.snakesBoard;
  return settings;
}

function startTurn(game, index, settings) {
  const players = arrayOrEmpty(game.players);
  if (!players.length) return;
  game.turnIndex = ((Number(index) || 0) + players.length) % players.length;
  game.currentUid = players[game.turnIndex];
  game.phaseEndsAt = phaseEnd(settings.turnTime, ["board-memory",squaresMode,dotsMode,ticTacToeMode,capsMode,cupTossMode,noYesMode,foldedStoryMode,missingDeskMode,snakesMode].includes(game.boardMode) ? serverNow() : Date.now());
}

export function reconcileChessSeats(game,players,now){
  return reconcileFour(game,players,now,finishGame);
}

function finishGame(game, winners = [], finalScores = null) {
  const cleanWinners = [...new Set(arrayOrEmpty(winners).filter(Boolean))];
  game.phase = "result";
  game.finished = true;
  game.finishedAt = Date.now();
  game.phaseEndsAt = 0;
  game.winners = cleanWinners;
  game.winner = cleanWinners[0] || "";
  if (finalScores) game.scores = { ...game.scores, ...finalScores };
  else cleanWinners.forEach(uid => { game.scores[uid] = (Number(game.scores[uid]) || 0) + 1; });
}

function ludoStartIndex(game, uid) { return Math.max(0, game.players.indexOf(uid)) * 10; }
function ludoAbsolute(game, uid, position) { return position >= 0 && position <= 39 ? (ludoStartIndex(game, uid) + position) % 40 : null; }
function ludoLegalMoves(game, uid) {
  const roll = Number(game.roll) || 0;
  return arrayOrEmpty(game.pieces?.[uid]).map((position, index) => {
    if (position < 0) return roll === 6 ? index : -1;
    return position + roll <= 43 ? index : -1;
  }).filter(index => index >= 0);
}
function nextLudoTurn(game, settings) { game.roll = null; startTurn(game, (Number(game.turnIndex) || 0) + 1, settings); }

function createLudo(players, settings) {
  const safePlayers = playersFor(players, 4);
  return { boardMode:"board-chinczyk", phase:"playing", players:safePlayers, currentUid:safePlayers[0] || "", turnIndex:0, roll:null, pieces:Object.fromEntries(safePlayers.map(uid => [uid, [-1,-1,-1,-1]])), scores:scoreObject(safePlayers), phaseEndsAt:phaseEnd(settings.turnTime), finished:false };
}

function createWordGame(players, settings) {
  const safePlayers = playersFor(players, 4), bag = shuffle("aaaaaaaąąąbbbbccććddeeeeeeeeeęęffgghhiiiiiijjkklllłłłmmmnnnnnnńńooóóóóppqrrrssśśśttttuuuwwyyzzźż".split(""));
  const rack = Object.fromEntries(safePlayers.map(uid => [uid, bag.splice(0, 7)]));
  return { boardMode:"board-slowotwor", phase:"playing", players:safePlayers, currentUid:safePlayers[0] || "", turnIndex:0, turnNumber:0, totalTurns:Math.max(1, Number(settings.rounds) || 6) * Math.max(1, safePlayers.length), rounds:Number(settings.rounds) || 6, bag, rack, words:[], scores:scoreObject(safePlayers), phaseEndsAt:phaseEnd(settings.turnTime), finished:false };
}

function createShips(players, settings) {
  const safePlayers = playersFor(players, 2);
  return { boardMode:"board-statki", phase:"placement", players:safePlayers, currentUid:"", turnIndex:0, fleets:{}, placementSubmitted:{}, shots:Object.fromEntries(safePlayers.map(uid => [uid, {}])), scores:scoreObject(safePlayers), phaseEndsAt:phaseEnd(settings.turnTime * 2), finished:false };
}

function createReversi(players, settings) {
  const safePlayers = playersFor(players, 2), cells=Array(64).fill(null);
  cells[27]=safePlayers[1]; cells[28]=safePlayers[0]; cells[35]=safePlayers[0]; cells[36]=safePlayers[1];
  return { boardMode:"board-reversi", phase:"playing", players:safePlayers, currentUid:safePlayers[0] || "", turnIndex:0, cells, scores:scoreObject(safePlayers), phaseEndsAt:phaseEnd(settings.turnTime), finished:false, passCount:0 };
}

function createCheckers(players, settings) {
  const safePlayers = playersFor(players, 2), pieces=[];
  safePlayers.forEach((uid, playerIndex) => {
    const rows = playerIndex === 0 ? [0,1,2] : [5,6,7];
    rows.forEach(row => { for (let col=0; col<8; col += 1) if ((row + col) % 2 === 1) pieces.push({ id:`${playerIndex}-${row}-${col}`, uid, pos:row*8+col, king:false }); });
  });
  return { boardMode:"board-warcaby", phase:"playing", players:safePlayers, currentUid:safePlayers[0] || "", turnIndex:0, pieces, checkersHistory:[], scores:scoreObject(safePlayers), phaseEndsAt:phaseEnd(settings.turnTime), finished:false };
}

function createConnectFour(players, settings) {
  const safePlayers = playersFor(players, 2);
  return { boardMode:"board-cztery", phase:"playing", players:safePlayers, currentUid:safePlayers[0] || "", turnIndex:0, cells:Array(42).fill(null), scores:scoreObject(safePlayers), phaseEndsAt:phaseEnd(settings.turnTime), finished:false };
}

const memoryIcons = ["🍕","🚀","🐸","🎸","🍩","🦊","🌈","⚽","🎮","🌵","🛸","🍉"];
function createMemory(players, settings) {
  const safePlayers=playersFor(players,8), pairs=clamp(settings.pairs,4,12,8), cards=shuffle(Array.from({length:pairs},(_,pair)=>[0,1].map(side=>({id:`${pair}-${side}`,pair,value:memoryIcons[pair%memoryIcons.length],matched:false})) ).flat());
  return { boardMode:"board-memory", phase:"playing", players:safePlayers, currentUid:safePlayers[0] || "", turnIndex:0, cards, flipped:[], memorySeen:{}, scores:scoreObject(safePlayers), pairs, phaseEndsAt:phaseEnd(settings.turnTime,serverNow()), flipLockUntil:0, finished:false };
}

function dominoSet() { return Array.from({length:7},(_,a)=>Array.from({length:7-a},(_,offset)=>{const b=a+offset;return {id:`${a}-${b}`,a,b};})).flat(); }
function createDomino(players, settings) {
  const safePlayers=playersFor(players,4), tiles=shuffle(dominoSet()), hands=Object.fromEntries(safePlayers.map(uid=>[uid,tiles.splice(0,7)]));
  return { boardMode:"board-domino", phase:"playing", players:safePlayers, currentUid:safePlayers[0] || "", turnIndex:0, hands, boneyard:tiles, chain:[], scores:scoreObject(safePlayers), phaseEndsAt:phaseEnd(settings.turnTime), finished:false };
}

export function createBoardGame(modeId, players, rawSettings = {}) {
  const settings=sanitizeBoardSettings(rawSettings,modeId);
  if (modeId === chessMode && players.length===4) return createFour(players,settings,serverNow());
  if (modeId === chessMode) return createChessGame(playersFor(players,2),settings,serverNow());
  if (modeId === letterTableMode) return createLetterTable(playersFor(players,4),settings,serverNow());
  if (modeId === GUESS_PEOPLE_MODE) return createGuessPeopleGame(players,settings);
  let game;
  if(modeId === "board-chinczyk") game=createLudo(players,settings);
  else if(modeId === "board-slowotwor") game=createWordGame(players,settings);
  else if(modeId === "board-statki") game=createShips(players,settings);
  else if(modeId === "board-reversi") game=createReversi(players,settings);
  else if(modeId === "board-warcaby") game=createCheckers(players,settings);
  else if(modeId === "board-cztery") game=createConnectFour(players,settings);
  else if(modeId === "board-memory") game=createMemory(players,settings);
  else if(modeId === squaresMode) game=createSquaresGame(playersFor(players,4),settings,serverNow());
  else if(modeId === dotsMode) game=createDotsGame(playersFor(players,2),settings,serverNow());
  else if(modeId === ticTacToeMode) game=createTicTacToe(playersFor(players,2),settings,serverNow());
  else if(modeId === capsMode) game=createCapsGame(playersFor(players,4),settings,serverNow());
  else if(modeId === cupTossMode) game=createCupToss(playersFor(players,4),settings,serverNow());
  else if(modeId === noYesMode) game=createNoYesGame(playersFor(players,6),settings,serverNow());
  else if(modeId === foldedStoryMode) game=createFoldedStory(playersFor(players,8),settings,serverNow());
  else if(modeId === missingDeskMode) game=createMissingDesk(playersFor(players,8),settings,serverNow());
  else if(modeId === kitchenMode) game=createKitchenGame(playersFor(players,4),settings,serverNow());
  else if(modeId === snakesMode) game=createSnakesGame(playersFor(players,4),settings,serverNow());
  else if(modeId === bluffMode) game=createBluffGame(playersFor(players,2),settings,serverNow());
  else if(modeId === flashSketchMode) game=createFlashSketch(playersFor(players,2),settings,serverNow());
  else if(modeId === districtsMode) game=createDistricts(playersFor(players,4),settings,serverNow());
  else if(modeId === studioMode) game=createStudio(playersFor(players,5),settings,serverNow());
  else if(modeId === harborMode) game=createHarbor(playersFor(players,4),settings);
  else game=createDomino(players,settings);
  return { ...game, passUses:{}, purchaseUses:{} };
}

function ludoAction(game, uid, action, payload, settings) {
  if (game.currentUid !== uid) return "Poczekaj na swoją kolej.";
  if (action === "ludo-roll") {
    if (game.roll != null) return "Najpierw przesuń pionek.";
    game.roll=1+Math.floor(Math.random()*6);
    if (!ludoLegalMoves(game,uid).length) nextLudoTurn(game,settings);
    return;
  }
  if (action !== "ludo-move" || game.roll == null) return "Najpierw rzuć kostką.";
  const pieceIndex=Number(payload), pieces=game.pieces?.[uid] || [], position=pieces[pieceIndex];
  if (!Number.isInteger(pieceIndex) || position === undefined || !ludoLegalMoves(game,uid).includes(pieceIndex)) return "Tym pionkiem nie możesz teraz ruszyć.";
  const roll=Number(game.roll), nextPosition=position < 0 ? 0 : position + roll;
  pieces[pieceIndex]=nextPosition;
  const absolute=ludoAbsolute(game,uid,nextPosition);
  if (absolute !== null && nextPosition < 40) Object.entries(game.pieces || {}).forEach(([otherUid,otherPieces]) => { if(otherUid===uid)return; otherPieces.forEach((otherPosition,index)=>{if(ludoAbsolute(game,otherUid,otherPosition)===absolute&&otherPosition<40)otherPieces[index]=-1;}); });
  if (pieces.every(value=>value>=40)) return finishGame(game,[uid]);
  if (roll === 6 && ludoLegalMoves(game,uid).length) { game.roll=null; game.phaseEndsAt=phaseEnd(settings.turnTime); return; }
  nextLudoTurn(game,settings);
}

const validFleet = fleet => { const cells=[...new Set(arrayOrEmpty(fleet).map(Number))]; return cells.length===7 && cells.every(cell=>Number.isInteger(cell)&&cell>=0&&cell<100); };
function shipAction(game, uid, action, payload, settings) {
  if (game.phase === "placement") {
    if (action !== "ships-place") return "Najpierw ustaw swoją flotę.";
    const fleet=String(payload||"").split(",").filter(Boolean).map(Number);
    if (!validFleet(fleet)) return "Wybierz dokładnie 7 pól dla swojej floty.";
    game.fleets[uid]=fleet; game.placementSubmitted[uid]=true;
    if (game.players.every(player=>validFleet(game.fleets[player]))) { game.phase="playing"; game.currentUid=game.players[0]; game.turnIndex=0; game.phaseEndsAt=phaseEnd(settings.turnTime); }
    return;
  }
  if (action !== "ships-fire") return "Nie możesz teraz wykonać tego ruchu.";
  if (game.currentUid !== uid) return "Poczekaj na swoją kolej.";
  const target=game.players.find(player=>player!==uid), cell=Number(payload), shots=game.shots[uid] || {};
  if (!target || !Number.isInteger(cell) || cell<0 || cell>=100 || shots[cell]) return "To pole było już sprawdzane.";
  const hit=(game.fleets[target] || []).includes(cell); shots[cell]=hit?"hit":"miss"; game.shots[uid]=shots;
  if (hit && (game.fleets[target] || []).every(shipCell=>shots[shipCell]==="hit")) return finishGame(game,[uid]);
  const next=(Number(game.turnIndex)||0)+1; startTurn(game,next,settings);
}

const wordCount = text => { const counts={}; String(text).toLocaleLowerCase("pl-PL").split("").forEach(letter=>counts[letter]=(counts[letter]||0)+1); return counts; };
const wordLetterScores = { a:1,ą:1,b:3,c:2,ć:2,d:2,e:1,ę:1,f:4,g:3,h:3,i:1,j:3,k:2,l:2,ł:3,m:2,n:1,ń:4,o:1,ó:1,p:2,r:1,s:1,ś:4,t:2,u:3,w:1,y:2,z:1,ź:5,ż:5 };
const wordScore = word => [...String(word).toLocaleLowerCase("pl-PL")].reduce((sum,letter)=>sum+(wordLetterScores[letter]||1),0)+([...String(word)].length>=7?10:0);
function wordAction(game, uid, action, payload, settings) {
  if (game.currentUid !== uid) return "Poczekaj na swoją kolej.";
  if (action !== "word-submit" && action !== "word-pass") return "Nieprawidłowy ruch.";
  const rack=game.rack[uid] || [];
  if (action === "word-submit") {
    const word=String(payload||"").trim().toLocaleLowerCase("pl-PL");
    if(!/^[a-ząćęłńóśźż]{2,15}$/iu.test(word)) return "Wpisz jedno słowo złożone z 2–15 liter.";
    const need=wordCount(word), have=wordCount(rack.join(""));
    if(Object.entries(need).some(([letter,count])=>(have[letter]||0)<count)) return "Nie masz wszystkich liter tego słowa.";
    Object.entries(need).forEach(([letter,count])=>{for(let i=0;i<count;i+=1)rack.splice(rack.indexOf(letter),1);});
    while(rack.length<7&&game.bag.length)rack.push(game.bag.pop());
    const points=wordScore(word); game.words.push({uid,word,points,turn:game.turnNumber+1}); game.scores[uid]=(Number(game.scores[uid])||0)+points;
  }
  game.turnNumber+=1;
  if(game.turnNumber>=game.totalTurns){const max=Math.max(...game.players.map(player=>Number(game.scores[player])||0));return finishGame(game,game.players.filter(player=>(Number(game.scores[player])||0)===max));}
  startTurn(game,(Number(game.turnIndex)||0)+1,settings);
}

const reversiDirections=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
const cellRC=cell=>[Math.floor(cell/8),cell%8];
const rcCell=(row,col)=>row*8+col;
function reversiFlips(game, uid, cell) {
  if(game.cells[cell]!==null)return [];
  const opponent=game.players.find(player=>player!==uid), [row,col]=cellRC(cell), flips=[];
  reversiDirections.forEach(([dr,dc])=>{let r=row+dr,c=col+dc,line=[];while(r>=0&&r<8&&c>=0&&c<8&&game.cells[rcCell(r,c)]===opponent){line.push(rcCell(r,c));r+=dr;c+=dc;}if(line.length&&r>=0&&r<8&&c>=0&&c<8&&game.cells[rcCell(r,c)]===uid)flips.push(...line);});
  return flips;
}
function reversiMoves(game, uid) { return game.cells.map((_,cell)=>({cell,flips:reversiFlips(game,uid,cell)})).filter(item=>item.flips.length).reduce((map,item)=>(map[item.cell]=item.flips,map),{}); }
function finishReversi(game) { const counts=Object.fromEntries(game.players.map(uid=>[uid,game.cells.filter(cell=>cell===uid).length])), max=Math.max(...Object.values(counts)); return finishGame(game,game.players.filter(uid=>counts[uid]===max),counts); }
function reversiAction(game, uid, action, payload, settings) {
  if(game.currentUid!==uid)return "Poczekaj na swoją kolej.";
  const moves=reversiMoves(game,uid);
  if(action === "reversi-pass") { if(Object.keys(moves).length)return "Masz dostępny ruch — nie możesz spasować."; game.passCount=(Number(game.passCount)||0)+1;if(game.passCount>=2)return finishReversi(game);startTurn(game,(Number(game.turnIndex)||0)+1,settings);return; }
  const cell=Number(payload), flips=moves[cell];if(!flips)return "Ten ruch nie otacza żadnego pionka.";
  game.cells[cell]=uid;flips.forEach(index=>game.cells[index]=uid);game.passCount=0;
  if(game.cells.every(Boolean))return finishReversi(game);
  const next=(Number(game.turnIndex)||0)+1, nextUid=game.players[next%game.players.length];if(Object.keys(reversiMoves(game,nextUid)).length)startTurn(game,next,settings);else if(Object.keys(reversiMoves(game,uid)).length){game.phaseEndsAt=phaseEnd(settings.turnTime);game.passCount=(Number(game.passCount)||0)+1;}else return finishReversi(game);
}

function checkersMoves(game, uid) {
  const forced = game.currentUid === uid ? game.checkersChain : null;
  const occupied=Object.fromEntries(game.pieces.map(piece=>[piece.pos,piece]));
  const own=game.pieces.filter(piece=>piece.uid===uid && (!forced || piece.id===forced)), all=[];
  own.forEach(piece=>{
    const [row,col]=cellRC(piece.pos), dirs=piece.king?[[-1,-1],[-1,1],[1,-1],[1,1]]:(uid===game.players[0]?[[1,-1],[1,1]]:[[-1,-1],[-1,1]]);
    for(const [dr,dc] of dirs){
      const r=row+dr,c=col+dc;
      if(r<0||r>=8||c<0||c>=8)continue;
      const simple=rcCell(r,c),jump=occupied[simple];
      if(!jump && !forced) all.push({id:piece.id,to:simple,capture:null});
      else if(jump&&jump.uid!==uid){
        const rr=r+dr,cc=c+dc,landing=rcCell(rr,cc);
        if(rr>=0&&rr<8&&cc>=0&&cc<8&&!occupied[landing])all.push({id:piece.id,to:landing,capture:jump.id});
      }
    }
  });
  const captures=all.filter(move=>move.capture);return captures.length?captures:all;
}
function checkersAction(game, uid, action, payload, settings) {
  if(game.currentUid!==uid)return "Poczekaj na swoją kolej.";
  if(action!=="checkers-move")return "Wybierz ruch pionkiem.";
  const [id,toRaw]=String(payload||"").split("|"), to=Number(toRaw), moves=checkersMoves(game,uid), move=moves.find(item=>item.id===id&&item.to===to);
  if(!move)return "Ten ruch jest niedozwolony.";
  const piece=game.pieces.find(item=>item.id===id);
  const from=piece.pos, promoted=!piece.king&&Math.floor(to/8)===(uid===game.players[0]?7:0);
  piece.pos=to;
  if(promoted)piece.king=true;
  if(move.capture)game.pieces=game.pieces.filter(item=>item.id!==move.capture);
  game.checkersHistory=[...arrayOrEmpty(game.checkersHistory),{uid,from,to,capture:Boolean(move.capture),promoted}].slice(-6);
  game.checkersChain=move.capture?id:"";
  if(game.checkersChain&&checkersMoves(game,uid).length){
    game.phaseEndsAt=phaseEnd(settings.turnTime);
    return;
  }
  game.checkersChain="";
  const opponent=game.players.find(player=>player!==uid);
  if(!opponent||!checkersMoves(game,opponent).length)return finishGame(game,[uid]);
  startTurn(game,(Number(game.turnIndex)||0)+1,settings);
}

function connectAction(game, uid, action, payload, settings) {
  if(game.currentUid!==uid)return "Poczekaj na swoją kolej.";
  if(action!=="connect-drop")return "Wybierz kolumnę.";
  const col=Number(payload);if(!Number.isInteger(col)||col<0||col>6)return "Nieprawidłowa kolumna.";
  if(game.cells[col])return "Ta kolumna jest pełna.";
  const index = dropConnectPiece(game.cells, col, uid);
  if(connectHasFour(game.cells, uid, Math.floor(index / 7), col))return finishGame(game,[uid]);if(game.cells.every(Boolean))return finishGame(game,[],scoreObject(game.players));startTurn(game,(Number(game.turnIndex)||0)+1,settings);
}

function memoryAction(game, uid, action, payload, settings) {
  const now=serverNow();
  const flipped=Array.isArray(game.flipped)?game.flipped:(game.flipped=[]);
  if(action === "memory-resolve") {
    if(!game.flipLockUntil||now<Number(game.flipLockUntil)||flipped.length<2)return;
    const player = game.currentUid;
    const [first,second]=flipped.map(id=>game.cards.find(card=>card.id===id));
    const seen=objectOrEmpty(game.memorySeen);
    [first,second].forEach(card=>{if(card?.id)seen[card.id]=card.value;});
    game.memorySeen=seen;
    if(first&&second&&first.pair===second.pair){game.cards.forEach(card=>{if(flipped.includes(card.id))card.matched=true;});game.scores[player]=(Number(game.scores[player])||0)+1;game.flipped=[];game.flipLockUntil=0;if(game.cards.every(card=>card.matched))return finishGame(game,game.players.filter(uid=>game.scores[uid]===Math.max(...game.players.map(item=>Number(game.scores[item])||0)))) ;game.phaseEndsAt=phaseEnd(settings.turnTime,serverNow());return;}
    game.flipped=[];game.flipLockUntil=0;startTurn(game,(Number(game.turnIndex)||0)+1,settings);return;
  }
  if(game.currentUid!==uid)return "Poczekaj na swoją kolej.";
  if(action!=="memory-flip"||game.flipLockUntil)return "Poczekaj, aż karty się odwrócą.";
  if(now>=Number(game.phaseEndsAt))return "Czas na ten ruch już minął.";
  const id=String(payload||""),card=game.cards.find(item=>item.id===id);if(!card||card.matched||flipped.includes(id)||flipped.length>=2)return "Tej karty nie możesz teraz odkryć.";
  game.flipped.push(id);if(game.flipped.length===2)game.flipLockUntil=now+850;else game.phaseEndsAt=phaseEnd(settings.turnTime,now);
}

function dominoPips(hand){return arrayOrEmpty(hand).reduce((sum,tile)=>sum+Number(tile.a||0)+Number(tile.b||0),0);}
function dominoOrientedTile(tile, chain, side){
  if(!tile)return null;
  if(!chain.length)return {...tile};
  const end=side==="left"?chain[0].a:chain.at(-1).b;
  if(side==="left") {
    if(tile.b===end)return {...tile};
    if(tile.a===end)return {...tile,a:tile.b,b:tile.a};
  } else {
    if(tile.a===end)return {...tile};
    if(tile.b===end)return {...tile,a:tile.b,b:tile.a};
  }
  return null;
}
function dominoFits(tile, chain, side){return Boolean(dominoOrientedTile(tile,chain,side));}
function dominoHasMove(game, uid){return (game.hands[uid]||[]).some(tile=>dominoFits(tile,game.chain,"left")||dominoFits(tile,game.chain,"right"));}
function finishDomino(game){const pips=Object.fromEntries(game.players.map(uid=>[uid,dominoPips(game.hands[uid])]));const min=Math.min(...Object.values(pips));return finishGame(game,game.players.filter(uid=>pips[uid]===min),Object.fromEntries(game.players.map(uid=>[uid,Math.max(0,42-pips[uid])]))) ;}
function dominoAction(game, uid, action, payload, settings) {
  if(game.currentUid!==uid)return "Poczekaj na swoją kolej.";
  if(action==="domino-draw") {if(dominoHasMove(game,uid))return "Masz dostępny ruch — najpierw dołóż kostkę.";if(!game.boneyard.length)return "Nie ma już kostek do dobrania.";game.hands[uid].push(game.boneyard.pop());game.phaseEndsAt=phaseEnd(settings.turnTime);return;}
  if(action!=="domino-play")return "Dobierz kostkę albo zagraj swoją.";
  const [tileId,side]=String(payload||"").split("|"),hand=game.hands[uid]||[],index=hand.findIndex(tile=>tile.id===tileId),tile=hand[index];if(index<0||!["left","right"].includes(side)||!dominoFits(tile,game.chain,side))return "Tej kostki nie możesz tu dołożyć.";
  const placed=dominoOrientedTile(tile,game.chain,side);if(!placed)return "Tej kostki nie możesz tu dołożyć.";
  hand.splice(index,1);if(!game.chain.length)game.chain=[placed];else if(side==="left")game.chain.unshift(placed);else game.chain.push(placed);
  if(!hand.length)return finishDomino(game);if(!game.players.some(player=>dominoHasMove(game,player))&&!game.boneyard.length)return finishDomino(game);startTurn(game,(Number(game.turnIndex)||0)+1,settings);
}

const boardBotPick = (list, difficulty = "normal") => {
  const values = arrayOrEmpty(list);
  if (!values.length) return null;
  const random = Math.random();
  if (difficulty === "expert" || difficulty === "hard") return values[0];
  if (difficulty === "easy") return values[Math.floor(random * values.length)];
  return values[Math.floor(random * Math.min(values.length, 3))];
};

function boardBotFleet(uid) {
  // Statki currently uses seven occupied cells rather than ship shapes. Keep
  // the layout stable between retries, but spread it over the board so a bot
  // does not always hide an obvious horizontal row.
  let seed = [...String(uid || "bot")].reduce((sum, character) => (sum * 31 + character.charCodeAt(0)) >>> 0, 17);
  const cells = Array.from({ length: 100 }, (_, index) => index);
  for (let index = cells.length - 1; index > 0; index -= 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const swap = seed % (index + 1);
    [cells[index], cells[swap]] = [cells[swap], cells[index]];
  }
  return cells.slice(0, 7);
}

const botWords = [
  "dom", "kot", "pies", "las", "most", "park", "sok", "ser", "mleko", "kawa", "lody", "pizza",
  "rower", "motor", "pociag", "samolot", "telefon", "komputer", "muzyka", "film", "gra", "plansza",
  "szkola", "lekcja", "wakacje", "morze", "gory", "rzeka", "chmura", "slonce", "deszcz", "zima",
  "wiosna", "jesien", "lato", "przyjaciel", "rodzina", "zabawa", "przygoda", "historia", "ksiazka",
  "prezent", "impreza", "taniec", "sport", "pilka", "mecz", "druzyna", "smiech", "spokoj", "marzenie",
].map(word => word.normalize("NFD").replace(/[\u0300-\u036f]/g, ""));

function wordFitsRack(word, rack) {
  const need = wordCount(word), have = wordCount(rack.join(""));
  return Object.entries(need).every(([letter, count]) => (have[letter] || 0) >= count);
}

function boardBotWord(game, uid, difficulty) {
  const rack = arrayOrEmpty(game.rack?.[uid]);
  const candidates = botWords
    .filter(word => word.length >= 2 && word.length <= 15 && wordFitsRack(word, rack))
    .map(word => ({ word, score: wordScore(word) + (word.length >= 6 ? 4 : 0) }))
    .sort((first, second) => second.score - first.score);
  if (!candidates.length) return "";
  const choices = difficulty === "easy" ? candidates.map(item => item.word) : candidates.slice(0, difficulty === "normal" ? 4 : 2).map(item => item.word);
  return boardBotPick(choices, difficulty) || choices[0];
}

function boardBotMemoryCard(game, difficulty) {
  const available = arrayOrEmpty(game.cards).filter(card => card && !card.matched && !arrayOrEmpty(game.flipped).includes(card.id));
  if (!available.length) return null;
  const seen = objectOrEmpty(game.memorySeen);
  const seenValue = card => seen[card?.id] || "";
  const knownPair = available.find(card => {
    const value = seenValue(card);
    return value && available.some(other => other !== card && seenValue(other) === value);
  });
  if (knownPair && difficulty !== "easy") return knownPair;
  if (game.flipped?.length === 1) {
    const open = game.cards.find(card => card.id === game.flipped[0]);
    const knownValue = seenValue(open);
    const partner = knownValue ? available.find(card => seenValue(card) === knownValue) : null;
    if (partner && difficulty !== "easy") return partner;
    if (difficulty === "hard" || difficulty === "expert") {
      const peekedPartner = available.find(card => card.pair === open?.pair);
      if (peekedPartner) return peekedPartner;
    }
  }
  if (difficulty === "hard" || difficulty === "expert") {
    const knownPair = available.find(card => available.some(other => other !== card && other.pair === card.pair));
    if (knownPair) return knownPair;
  }
  return available[Math.floor(Math.random() * available.length)];
}

function ludoBotMove(game, uid, difficulty) {
  const moves = ludoLegalMoves(game, uid);
  if (!moves.length) return null;
  const pieces = game.pieces?.[uid] || [];
  const scored = moves.map(index => {
    const position = Number(pieces[index]);
    const nextPosition = position < 0 ? 0 : position + Number(game.roll || 0);
    const absolute = ludoAbsolute(game, uid, nextPosition);
    const capture = absolute !== null && nextPosition < 40 && Object.entries(game.pieces || {}).some(([otherUid, otherPieces]) => otherUid !== uid && arrayOrEmpty(otherPieces).some(otherPosition => Number(otherPosition) < 40 && ludoAbsolute(game, otherUid, Number(otherPosition)) === absolute));
    return { index, score: (nextPosition >= 40 ? 1000 : nextPosition) + (position < 0 ? 55 : 0) + (capture ? 180 : 0) };
  }).sort((first, second) => second.score - first.score);
  return boardBotPick(scored.map(item => item.index), difficulty);
}

function boardBotShipShot(game, uid, difficulty) {
  const shots = objectOrEmpty(game.shots?.[uid]);
  const available = Array.from({ length: 100 }, (_, cell) => cell).filter(cell => !(String(cell) in shots));
  if (!available.length) return null;
  const adjacentToHit = Object.entries(shots).filter(([, result]) => result === "hit").flatMap(([cell]) => {
    const row = Math.floor(Number(cell) / 10), col = Number(cell) % 10;
    return [[row - 1, col], [row + 1, col], [row, col - 1], [row, col + 1]]
      .filter(([nextRow, nextCol]) => nextRow >= 0 && nextRow < 10 && nextCol >= 0 && nextCol < 10)
      .map(([nextRow, nextCol]) => nextRow * 10 + nextCol);
  }).filter(cell => available.includes(cell));
  const hunt = available.filter(cell => (Math.floor(cell / 10) + cell % 10) % 2 === 0);
  const pool = adjacentToHit.length && difficulty !== "easy" ? [...new Set(adjacentToHit)] : (difficulty === "easy" || !hunt.length ? available : hunt);
  return boardBotPick(pool, difficulty);
}

function boardBotReversiMove(game, uid, difficulty) {
  const moves = Object.entries(reversiMoves(game, uid));
  if (!moves.length) return null;
  const scored = moves.map(([cell, flips]) => {
    const index = Number(cell), row = Math.floor(index / 8), col = index % 8;
    const corner = (row === 0 || row === 7) && (col === 0 || col === 7);
    const edge = row === 0 || row === 7 || col === 0 || col === 7;
    return { cell, score: (corner ? 1000 : edge ? 35 : 0) + flips.length * (difficulty === "easy" ? 1 : 3) };
  }).sort((first, second) => second.score - first.score);
  return boardBotPick(scored.map(item => item.cell), difficulty);
}

function boardBotCheckersMove(game, uid, difficulty) {
  const moves = checkersMoves(game, uid);
  if (!moves.length) return null;
  const targetRow = game.players?.[0] === uid ? 7 : 0;
  const scored = moves.map(move => {
    const piece = game.pieces.find(item => item.id === move.id);
    const row = Math.floor(Number(move.to) / 8), col = Number(move.to) % 8;
    return { move, score: (move.capture ? 100 : 0) + (row === targetRow && !piece?.king ? 35 : 0) + (3 - Math.abs(3.5 - col)) + (difficulty === "easy" ? Math.random() * 8 : 0) };
  }).sort((first, second) => second.score - first.score);
  return boardBotPick(scored.map(item => item.move), difficulty);
}

function connectHasFour(cells, uid, row, col) {
  const directions = [[0, 1], [1, 0], [1, 1], [1, -1]];
  return directions.some(([dr, dc]) => {
    let total = 1;
    for (const sign of [-1, 1]) {
      let nextRow = row + dr * sign, nextCol = col + dc * sign;
      while (nextRow >= 0 && nextRow < 6 && nextCol >= 0 && nextCol < 7 && cells[nextRow * 7 + nextCol] === uid) { total += 1; nextRow += dr * sign; nextCol += dc * sign; }
    }
    return total >= 4;
  });
}

const connectColumns = [3, 2, 4, 1, 5, 0, 6];
const connectWindows = [];
for (let row = 0; row < 6; row++) {
  for (let column = 0; column < 7; column++) {
    for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
      const lastRow = row + 3 * dr, lastColumn = column + 3 * dc;
      if (lastRow >= 6 || lastColumn < 0 || lastColumn >= 7) continue;
      connectWindows.push(Array.from({ length: 4 }, (_, i) => (row + dr * i) * 7 + column + dc * i));
    }
  }
}

function dropConnectPiece(cells, column, uid) {
  let index = 35 + column;
  while (cells[index]) index -= 7;
  cells[index] = uid;
  return index;
}

function boardBotConnectColumn(game, uid, difficulty) {
  const cells = [...arrayOrEmpty(game.cells)];
  const columns = connectColumns.filter(column => !cells[column]);
  if (!columns.length) return null;
  const opponent = game.players.find(player => player !== uid);
  if (difficulty === "easy" || !opponent) return boardBotPick(columns, difficulty);
  const depth = { normal: 2, hard: 4, expert: 5 }[difficulty] || 2;
  function evaluate() {
    let score = 0;
    for (let row = 0; row < 6; row++) {
      const center = cells[row * 7 + 3];
      score += center === uid ? 3 : center === opponent ? -3 : 0;
    }
    const weights = [0, 1, 9, 42];
    for (const line of connectWindows) {
      let mine = 0, theirs = 0;
      for (const index of line) {
        mine += Number(cells[index] === uid);
        theirs += Number(cells[index] === opponent);
      }
      if (!theirs) score += weights[mine] || 0;
      else if (!mine) score -= weights[theirs] || 0;
    }
    return score;
  }
  function search(player, left, alpha, beta) {
    if (cells.every(Boolean)) return 0;
    if (!left) return evaluate();
    const maximizing = player === uid;
    let best = maximizing ? -Infinity : Infinity;
    for (const column of connectColumns) {
      if (cells[column]) continue;
      const index = dropConnectPiece(cells, column, player);
      const wins = connectHasFour(cells, player, Math.floor(index / 7), column);
      const score = wins ? (maximizing ? 1 : -1) * (10000 + left)
        : search(maximizing ? opponent : uid, left - 1, alpha, beta);
      cells[index] = "";
      if (maximizing) { best = Math.max(best, score); alpha = Math.max(alpha, best); }
      else { best = Math.min(best, score); beta = Math.min(beta, best); }
      if (beta <= alpha) break;
    }
    return best;
  }
  let best = -Infinity, choice = columns[0];
  for (const column of columns) {
    const index = dropConnectPiece(cells, column, uid);
    const win = connectHasFour(cells, uid, Math.floor(index / 7), column);
    const score = win ? 10000 + depth : search(opponent, depth - 1, best, Infinity);
    cells[index] = "";
    if (score > best) { best = score; choice = column; }
  }
  return choice;
}

function boardBotDominoMove(game, uid, difficulty) {
  const hand = arrayOrEmpty(game.hands?.[uid]);
  const moves = hand.flatMap(tile => ["left", "right"].map(side => dominoFits(tile, game.chain, side) ? { tile, side } : null).filter(Boolean));
  if (!moves.length) return null;
  const scored = moves.map(move => ({ move, score: (move.tile.a === move.tile.b ? 12 : 0) + Number(move.tile.a || 0) + Number(move.tile.b || 0) + (game.chain.length ? 2 : 0) })).sort((first, second) => second.score - first.score);
  return boardBotPick(scored.slice(0, difficulty === "easy" ? scored.length : difficulty === "normal" ? 3 : 1).map(item => item.move), difficulty);
}

/**
 * Return one legal action for a bot. The action is deliberately selected here
 * rather than in the UI so every bot move still goes through BoardEngine's
 * normal validation and multiplayer mutation path.
 */
export function boardBotAction(game, uid, difficulty = "normal") {
  if (!game || game.finished || game.phase === "result" || !game.players?.includes(uid)) return null;
  if (game.boardMode === GUESS_PEOPLE_MODE) return guessPeopleBotAction(game, uid, difficulty);
  if (game.boardMode === "board-statki" && game.phase === "placement") {
    if (game.placementSubmitted?.[uid]) return null;
    return { action: "ships-place", payload: boardBotFleet(uid).join(",") };
  }
  if (game.currentUid !== uid) return null;
  if (game.boardMode === "board-chinczyk") {
    if (game.roll == null) return { action: "ludo-roll", payload: "" };
    const move = ludoBotMove(game, uid, difficulty);
    return move === null ? null : { action: "ludo-move", payload: String(move) };
  }
  if (game.boardMode === "board-slowotwor") {
    const rack = arrayOrEmpty(game.rack?.[uid]);
    const word = boardBotWord(game, uid, difficulty);
    return rack.length >= 2 && word ? { action: "word-submit", payload: word } : { action: "word-pass", payload: "" };
  }
  if (game.boardMode === "board-statki") {
    const target = boardBotShipShot(game, uid, difficulty);
    return target === null ? null : { action: "ships-fire", payload: String(target) };
  }
  if (game.boardMode === "board-reversi") {
    const target = boardBotReversiMove(game, uid, difficulty);
    return target === null ? { action: "reversi-pass", payload: "" } : { action: "reversi-move", payload: String(target) };
  }
  if (game.boardMode === "board-warcaby") {
    const move = boardBotCheckersMove(game, uid, difficulty);
    return move ? { action: "checkers-move", payload: `${move.id}|${move.to}` } : null;
  }
  if (game.boardMode === "board-cztery") {
    const target = boardBotConnectColumn(game, uid, difficulty);
    return target === null ? null : { action: "connect-drop", payload: String(target) };
  }
  if (game.boardMode === "board-memory") {
    // The board timer resolves pairs for both humans and bots.
    if (game.flipLockUntil || game.flipped?.length >= 2) return null;
    const card = boardBotMemoryCard(game, difficulty);
    return card ? { action: "memory-flip", payload: card.id } : null;
  }
  if (game.boardMode === "board-domino") {
    const move = boardBotDominoMove(game, uid, difficulty);
    if (move) return { action: "domino-play", payload: `${move.tile.id}|${move.side}` };
    return game.boneyard?.length ? { action: "domino-draw", payload: "" } : null;
  }
  return null;
}

function timeoutBoard(game, uid, settings) {
  if(game.phase!=="playing"&&game.phase!=="placement")return;
  if(game.boardMode==="board-statki"&&game.phase==="placement") { const draft=game.fleets[uid]||[0,1,2,10,11,12,13]; return shipAction(game,uid,"ships-place",draft.join(","),settings); }
  if(game.boardMode==="board-chinczyk") { if(game.currentUid===uid){if(game.roll==null)game.roll=1+Math.floor(Math.random()*6);const moves=ludoLegalMoves(game,uid);if(moves.length)return ludoAction(game,uid,"ludo-move",moves[0],settings);nextLudoTurn(game,settings);} return; }
  if(game.boardMode==="board-slowotwor")return wordAction(game,uid,"word-pass","",settings);
  if(game.boardMode==="board-reversi") { const moves=reversiMoves(game,uid),cells=Object.keys(moves); return cells.length ? reversiAction(game,uid,"reversi-move",cells[0],settings) : reversiAction(game,uid,"reversi-pass","",settings); }
  if(game.boardMode==="board-warcaby") {
    if(game.currentUid!==uid || Date.now()<Number(game.phaseEndsAt))return;
    const move=checkersMoves(game,uid)[0];
    return move ? checkersAction(game,uid,"checkers-move",`${move.id}|${move.to}`,settings)
      : finishGame(game,game.players.filter(player=>player!==uid));
  }
  if(game.boardMode==="board-memory") {
    if(game.flipLockUntil) return memoryAction(game,uid,"memory-resolve","",settings);
    if(serverNow()<Number(game.phaseEndsAt)) return;
    game.flipped=[];
    return startTurn(game,(Number(game.turnIndex)||0)+1,settings);
  }
  if(game.boardMode==="board-domino") {const canPlay=dominoHasMove(game,uid);if(!canPlay&&game.boneyard.length)return dominoAction(game,uid,"domino-draw","",settings);if(canPlay){const tile=(game.hands[uid]||[]).find(item=>dominoFits(item,game.chain,"left")||dominoFits(item,game.chain,"right")),side=dominoFits(tile,game.chain,"left")?"left":"right";return dominoAction(game,uid,"domino-play",`${tile?.id||""}|${side}`,settings);}return startTurn(game,(Number(game.turnIndex)||0)+1,settings);}
  startTurn(game,(Number(game.turnIndex)||0)+1,settings);
}

export const BoardEngine = {
  action(game, uid, action, payload, players, rawSettings = {}) {
    const settings=sanitizeBoardSettings(rawSettings,game.boardMode);
    if(game.boardMode===chessMode && game.fourChess) return fourAction(game,uid,action,payload,players,serverNow(),finishGame);
    if(game.boardMode===districtsMode) return districtsAction(game,uid,action,payload,playersFor(players,4),serverNow());
    if(game.boardMode===kitchenMode) return kitchenAction(game,uid,action,payload,playersFor(players,4),settings,serverNow(),finishGame);
    if(game.boardMode===studioMode) return studioAction(game,uid,action,payload,playersFor(players,5),serverNow());
    if(game.boardMode===harborMode) return harborAction(game,uid,action,payload,playersFor(players,4));
    if (game.boardMode === GUESS_PEOPLE_MODE) {
      if (reconcileGuessPeople(game,players,settings)) return;
      return guessPeopleAction(game,uid,action,payload,settings);
    }
    if(game.finished||game.phase==="result"||!game.players?.includes(uid))return game.finished||game.phase==="result"?"Ten mecz jest już zakończony.":"Nie jesteś już graczem w tym meczu.";
    const info=boardInfo(game.boardMode),activePlayers=playersFor(players,info.maxPlayers),previousPlayers=playersFor(game.players,info.maxPlayers),nextPlayers=previousPlayers.filter(player=>activePlayers.includes(player));
    if(activePlayers.length<info.minPlayers) {
      game.players=activePlayers;
      game.scores=objectOrEmpty(game.scores);
      activePlayers.forEach(player=>{if(!Number.isFinite(Number(game.scores[player])))game.scores[player]=0;});
      finishGame(game,activePlayers.length===1&&game.boardMode!==foldedStoryMode?activePlayers:[],[squaresMode,dotsMode,cupTossMode,noYesMode,foldedStoryMode,missingDeskMode,bluffMode,flashSketchMode].includes(game.boardMode)?game.scores:null);
      return;
    }
    game.players=nextPlayers.length?nextPlayers:previousPlayers;game.scores=objectOrEmpty(game.scores);game.players.forEach(player=>{if(!Number.isFinite(Number(game.scores[player])))game.scores[player]=0;});
    if(game.boardMode===chessMode)return chessGameAction(game,uid,action,payload,serverNow(),finishGame);
    if(game.boardMode===letterTableMode)return letterTableAction(game,uid,action,payload,serverNow(),settings,finishGame);
    if(game.boardMode===bluffMode)return bluffAction(game,uid,action,payload,settings,serverNow(),finishGame);
    if(game.boardMode===flashSketchMode)return flashSketchAction(game,uid,action,payload,serverNow(),finishGame);
    if(game.boardMode===noYesMode&&reconcileNoYes(game,game.players,serverNow()))return;
    if(game.phase==="playing"&&game.currentUid&&!game.players.includes(game.currentUid)){
      startTurn(game,Number(game.turnIndex)||0,settings);
      if([squaresMode,dotsMode,cupTossMode].includes(game.boardMode))return;
    }
    if(action === "board-extend-time") {
      if (game.boardMode===missingDeskMode) return "Czas rundy jest wspólny dla wszystkich.";
      if (game.boardMode===foldedStoryMode) return "Czas na pisanie jest wspólny dla wszystkich.";
      if (game.boardMode===noYesMode && game.stage==="reveal") return "Odpowiedź jest już rozliczona.";
      const placementTurn=game.boardMode==="board-statki"&&game.phase==="placement"&&!game.placementSubmitted?.[uid];
      if(!placementTurn&&(game.phase!=="playing"||game.currentUid!==uid))return "Możesz wydłużyć tylko własny ruch.";
      const currentEnd=Number(game.phaseEndsAt||0);
      if(!Number.isFinite(currentEnd)||currentEnd<=(["board-memory",squaresMode,dotsMode,ticTacToeMode,capsMode,cupTossMode,noYesMode,foldedStoryMode,missingDeskMode,snakesMode].includes(game.boardMode)?serverNow():Date.now()))return "Czas na ten ruch już minął.";
      game.phaseEndsAt=currentEnd+15000;
      return;
    }
    if(game.boardMode===squaresMode)return squaresAction(game,uid,action,payload,settings,serverNow(),finishGame);
    if(game.boardMode===dotsMode)return dotsAction(game,uid,action,payload,settings,serverNow(),finishGame);
    if(game.boardMode===ticTacToeMode)return ticTacToeAction(game,uid,action,payload,settings,serverNow(),finishGame);
    if(game.boardMode===capsMode)return capsAction(game,uid,action,payload,settings,serverNow(),finishGame);
    if(game.boardMode===cupTossMode)return cupTossAction(game,uid,action,payload,settings,serverNow(),finishGame);
    if(game.boardMode===noYesMode)return noYesAction(game,uid,action,payload,settings,serverNow(),finishGame);
    if(game.boardMode===foldedStoryMode)return foldedStoryAction(game,uid,action,payload,settings,serverNow(),finishGame);
    if(game.boardMode===missingDeskMode)return missingDeskAction(game,uid,action,payload,settings,serverNow(),finishGame);
    if(game.boardMode===snakesMode)return snakesAction(game,uid,action,settings,serverNow(),finishGame);
    if(action === "timeout")return timeoutBoard(game,uid,settings);
    if(game.boardMode==="board-chinczyk")return ludoAction(game,uid,action,payload,settings);
    if(game.boardMode==="board-slowotwor")return wordAction(game,uid,action,payload,settings);
    if(game.boardMode==="board-statki")return shipAction(game,uid,action,payload,settings);
    if(game.boardMode==="board-reversi")return reversiAction(game,uid,action,payload,settings);
    if(game.boardMode==="board-warcaby")return checkersAction(game,uid,action,payload,settings);
    if(game.boardMode==="board-cztery")return connectAction(game,uid,action,payload,settings);
    if(game.boardMode==="board-memory")return memoryAction(game,uid,action,payload,settings);
    return dominoAction(game,uid,action,payload,settings);
  },
  restart(game, players, settings) {
    const order=game.boardMode===chessMode && game.chessSeats?.length===2 && game.chessSeats.every(uid=>players.includes(uid))
      ? [...game.chessSeats].reverse() : players;
    if(game.fourChess&&players.length!==4)return;
    const seats = game.fourChess && game.chessSeats.every(uid=>players.includes(uid)) ? [...game.chessSeats.slice(1),game.chessSeats[0]] : game.boardMode === ticTacToeMode && game.seats?.every(uid=>players.includes(uid)) ? [...game.seats].reverse() : order;
    const fresh=createBoardGame(game.boardMode,seats,settings);
    Object.keys(game).forEach(key=>delete game[key]);
    Object.assign(game,fresh);
  },
};

export function renderBoardLobbySettings(room, isHost) {
  const mode=room.gameMode,s=sanitizeBoardSettings(room.settings,mode), timeOptions=[15,30,45,60,90,120];
  if(mode===harborMode) return `<div class="board-lobby-settings">${[
    ["harborDepth","Zakres śledztwa",depthOptions],
    ["harborStory","Sprawa",storyOptions],
    ["harborGuidance","Podpowiedzi",guidanceOptions],
  ].map(([key,label,options])=>`<label class="setting-row">${label}<select data-board-setting="${key}" ${isHost?"":"disabled"}>
    ${options.map(([id,text])=>`<option value="${id}" ${s[key]===id?"selected":""}>${text}</option>`).join("")}</select></label>`).join("")}</div>`;
  if ([cupTossMode,noYesMode,foldedStoryMode,missingDeskMode,snakesMode,bluffMode,flashSketchMode,districtsMode,studioMode,kitchenMode].includes(mode)) {
    const select = (key,label,options) => `<label class="setting-row">${label}<select data-board-setting="${key}" ${isHost?"":"disabled"}>${options.map(([value,name])=>`<option value="${value}" ${s[key]===value?"selected":""}>${name}</option>`).join("")}</select></label>`;
    if (mode===kitchenMode) return `<div class="board-lobby-settings">
      ${select("kitchenVariant","Wariant gry",Object.entries(kitchenVariants).map(([id,variant])=>[id,variant.label]))}
      <p class="kc-setting-description">${kitchenVariants[s.kitchenVariant].description}</p>
      ${select("targetScore","Punkty do zwycięstwa",kitchenTargets.map(points=>[points,points]))}
      ${select("turnTime","Czas na ruch",kitchenTimes.map(time=>[time,`${time} s`]))}
      ${select("kitchenStall","Zmiana planszy bez punktu",kitchenStallOptions.map(turns=>[turns,`Po ${turns} ruchach`]))}
      ${select("kitchenReverse","Obroty w lewo na gracza",kitchenReverseOptions.map(count=>[count,count ? `${count} na rundę` : "Wyłączone"]))}
      ${select("kitchenPreview","Podgląd trasy przed ruchem",[["off","Wyłączony"],["on","Włączony"]])}
      ${room.soloPractice ? select("kitchenBot","Poziom bota",Object.entries(kitchenBotOptions)) : ""}
    </div>`;
    if (mode===studioMode) return `<div class="board-lobby-settings">
      ${select("studioRounds","Liczba haseł",studioRounds.map(count=>[count,count]))}
      ${select("studioSeconds","Czas na decyzję",studioTimes.map(time=>[time,`${time} s`]))}
    </div>`;
    if (mode === districtsMode) return `<div class="board-lobby-settings">
      ${select("districtRounds","Liczba rund",districtsRounds.map(count=>[count,count]))}
      ${select("districtSeconds","Czas na decyzję",districtsTimes.map(time=>[time,`${time} s`]))}
    </div>`;
    if (mode === flashSketchMode) return `<div class="board-lobby-settings">
      ${select("sketchStyle","Jak podajecie hasła?",sketchStyles)}
      ${select("sketchCount","Szkice na osobę",sketchCounts.map(count=>[count,count]))}
      ${select("sketchSeconds","Czas rysowania",sketchTimes.map(time=>[time,`${time} s`]))}
    </div>`;
    if (mode === bluffMode) return `<div class="board-lobby-settings">
      ${select("bluffConversation","Jak rozmawiacie?",bluffConversationOptions)}
      ${select("rounds","Rundy",[[2,"2"],[4,"4"],[6,"6"]])}
      ${select("turnTime","Czas na pytania",[60,90,120,180].map(time=>[time,`${time} s`]))}
    </div>`;
    if (mode === snakesMode) return `<div class="board-lobby-settings">
      ${select("snakesBoard","Plansza",Object.entries(snakesBoards).map(([id,board])=>[id,board.name]))}
      ${select("turnTime","Czas na rzut",timeOptions.map(time=>[time,`${time} s`]))}
    </div>`;
    if (mode === missingDeskMode) return `<div class="board-lobby-settings">
      ${select("deskChanges","Co się zmienia?",[["mixed","Znikanie i zamiana"],["missing","Tylko znikanie"],["swap","Tylko zamiana"]])}
      ${select("deskSize","Przedmioty na biurku",[6,9,12].map(count=>[count,count]))}
      ${select("rounds","Rundy",[3,5,8].map(count=>[count,count]))}
      ${select("turnTime","Czas na odpowiedź",[10,15,20,30].map(time=>[time,`${time} s`]))}
    </div>`;
    if (mode === foldedStoryMode) return `<div class="board-lobby-settings">
      ${select("storyTheme","Początki historii",Object.entries(foldedStoryThemes))}
      ${select("rounds","Obiegi kartek",[[1,"Jeden"],[2,"Dwa"]])}
      ${select("turnTime","Czas na fragment",[30,45,60,90].map(time=>[time,`${time} s`]))}
    </div>`;
    if (mode === noYesMode) return `<div class="board-lobby-settings">
      ${select("noYesCustom","Pytania",[["mixed","Gotowe i własne"],["preset","Tylko gotowe"]])}
      ${select("rounds","Odpowiedzi na gracza",noYesRounds.map(count=>[count,count]))}
      ${select("turnTime","Czas na odpowiedź",noYesTimes.map(time=>[time,`${time} s`]))}
    </div>`;
    return `<div class="board-lobby-settings">
      ${select("cupLayout","Ustawienie kubków",Object.entries(cupLayouts).map(([id,layout])=>[id,layout.name]))}
      ${select("rounds","Próby na gracza",cupTossRounds.map(count=>[count,count]))}
      ${select("turnTime","Czas na rzut",timeOptions.map(time=>[time,`${time} s`]))}
    </div>`;
  }
  if (mode === capsMode) return `<div class="board-lobby-settings">
    <label class="setting-row">Tor<select data-board-setting="capsTrack" ${isHost?"":"disabled"}>${Object.entries(capsTracks).map(([id,track])=>`<option value="${id}" ${s.capsTrack===id?"selected":""}>${track.name}</option>`).join("")}</select></label>
    <label class="setting-row">Czas na strzał<select data-board-setting="turnTime" ${isHost?"":"disabled"}>${timeOptions.map(time=>`<option value="${time}" ${s.turnTime===time?"selected":""}>${time} s</option>`).join("")}</select></label>
  </div>`;
  if ([squaresMode,dotsMode,ticTacToeMode].includes(mode)) return `<div class="board-lobby-settings">
    <label class="setting-row">Rozmiar planszy<select data-board-setting="boardSize" ${isHost?"":"disabled"}>${(mode===ticTacToeMode?ticTacToeSizes:mode===dotsMode?dotsSizes:squaresSizes).map(size=>`<option value="${size}" ${s.boardSize===size?"selected":""}>${size} × ${size}${mode === ticTacToeMode ? (size === 3 ? " · klasyczny" : " · na pięć") : " pól"}</option>`).join("")}</select></label>
    <label class="setting-row">Czas na ruch<select data-board-setting="turnTime" ${isHost?"":"disabled"}>${timeOptions.map(time=>`<option value="${time}" ${s.turnTime===time?"selected":""}>${time} s</option>`).join("")}</select></label>
    <p class="tiny">${mode === ticTacToeMode ? "Upływ czasu oznacza przegraną." : mode === dotsMode ? "Upływ czasu liczy się jako pas." : "Po upływie czasu gra dorysuje jedną kreskę."}</p>
  </div>`;
  if (mode === GUESS_PEOPLE_MODE || mode === chessMode) {
    const select = (key, label, options) => `<label class="setting-row"><span>${label}</span><select data-board-setting="${key}" ${isHost ? "" : "disabled"}>${options.map(([value, text]) => `<option value="${value}" ${s[key] === value ? "selected" : ""}>${text}</option>`).join("")}</select></label>`;
    if (mode === chessMode) {
      const four=Number(room.maxPlayers)===4;
      const teams=four&&s.chessVariant==="teams";
      s.chessVariant=teams?"teams":"ffa";
      const seats=teams?teamSeats(room):[];
      const label=id=>escapeHtml(room.playerProfiles?.[id]?.nick||"Gracz");
      const partners=seats.filter(id=>id&&id!==room.hostUid);
      if(!partners.includes(s.chessPartner))s.chessPartner="";
      return `<div class="board-lobby-settings">
      ${four?select("chessVariant","Wariant gry",[["ffa","Każdy na każdego"],["teams","2 na 2 · Drużyny"]]):""}
      ${teams?`${select("chessPartner","Partner gospodarza",[["","Automatycznie"],...partners.map(id=>[escapeHtml(id),label(id)])])}
        <div class="fc-pairs">${[0,1].map(i=>`<div><b>Drużyna ${i+1}</b>${[i,i+2].map(j=>`<span class="fc-${j}"><i class="chess-piece">♚︎</i>${seats[j]?label(seats[j]):"Wolne miejsce"}</span>`).join("")}</div>`).join("")}</div>
        <small>Partnerzy siedzą naprzeciwko siebie. Pierwszy mat wygrywa partię dla pary. Pat oznacza remis.</small>`:
        four?"<small>Liczą się punkty za bicia, szachy kilku królów i maty.</small>":""}
      ${select("chessMinutes","Minuty na gracza",chessMinutes.map(minutes=>[minutes,`${minutes} min`]))}
      ${select("chessIncrement","Dodatek po ruchu",chessIncrements.map(seconds=>[seconds,`+${seconds} s`]))}
    </div>`;
    }
    return `<div class="board-lobby-settings">
      ${select("boardSize","Rozmiar planszy",[[24,"Klasyczna · 24 osoby"],[40,"Duża · 40 osób"]])}
      ${select("targetOrder","Kogo zgadujesz?",[["clockwise","Po kolei · następna osoba w lobby"],["random","Losowo · jeden rywal dla każdego"]])}
      ${select("turnTime","Czas na pytanie lub odpowiedź",timeOptions.map(seconds => [seconds,`${seconds} sekund`]))}
    </div>`;
  }
  return `<div class="board-lobby-settings"><div class="board-setting-intro"><span>🎲</span><div><b>Planszówkowe ustawienia</b><small>Wybierz tempo, reszta zasad jest prosta i gotowa do gry.</small></div></div><label class="setting-row"><span>Czas na ruch</span><select data-board-setting="turnTime" ${isHost?"":"disabled"}>${timeOptions.map(value=>`<option value="${value}" ${Number(s.turnTime)===value?"selected":""}>${value} sekund</option>`).join("")}</select></label>${mode==="board-slowotwor"?`<label class="setting-row"><span>Rundy na gracza</span><select data-board-setting="rounds" ${isHost?"":"disabled"}>${[3,4,6,8,10,12].map(value=>`<option value="${value}" ${Number(s.rounds)===value?"selected":""}>${value}</option>`).join("")}</select></label>`:""}${mode==="board-memory"?`<label class="setting-row"><span>Liczba par kart</span><select data-board-setting="pairs" ${isHost?"":"disabled"}>${[4,6,8,10,12].map(value=>`<option value="${value}" ${Number(s.pairs)===value?"selected":""}>${value} par</option>`).join("")}</select></label>`:""}<p class="tiny">Jeśli ktoś nie wykona ruchu na czas, gra wykona bezpieczne pominięcie albo ruch awaryjny.</p></div>`;
}

let boardTimerId=0;
const pendingMemoryMoves = new WeakSet();
const pendingPaperMoves = new WeakSet();
export function stopBoardGameTimer(){clearInterval(boardTimerId);boardTimerId=0;}
const safeName=(accounts,uid)=>escapeHtml(accounts[uid]?.nick||"Gracz");
const boardButton=(action,payload,label,disabled=false,extra="")=>`<button class="${disabled?"ghost":"primary"} board-action-button" data-board-action="${action}" data-board-payload="${escapeHtml(String(payload ?? ""))}" ${disabled?"disabled":""} ${extra}>${label}</button>`;
const boardTimer=game=>game.phaseEndsAt?`<div class="board-timer"><span>⏱</span><b data-board-timer>${Math.max(0,Math.ceil((Number(game.phaseEndsAt)-(["board-memory",squaresMode,dotsMode,ticTacToeMode,capsMode,cupTossMode,noYesMode,foldedStoryMode,missingDeskMode,snakesMode].includes(game.boardMode)?serverNow():Date.now()))/1000))}s</b></div>`:"";
const boardScores=(game,accounts)=>`<div class="board-score-row">${game.players.map(uid=>`<article class="${uid===game.currentUid&&game.phase==="playing"?"is-current":""}">${playerMiniHtml(accounts[uid])}<strong>${Number(game.scores?.[uid]||0)} pkt</strong></article>`).join("")}</div>`;
const boardRules=info=>`<details class="board-rules"><summary>Jak grać?</summary><div>${arrayOrEmpty(info.rules).map((rule,index)=>`<p><b>${index+1}</b>${escapeHtml(rule)}</p>`).join("")}</div></details>`;
function boardCommerceHtml(game,room,accounts,currentUser){
  if ([foldedStoryMode,missingDeskMode].includes(game.boardMode) || game.boardMode===noYesMode && game.stage==="reveal") return "";
  const user=accounts?.[currentUser]||{}, pass=gamePassById("board-pace-control"), purchase=inGamePurchaseById("board-timeout-token");
  const ownTurn=(game.phase==="playing"&&game.currentUid===currentUser)||(game.boardMode==="board-statki"&&game.phase==="placement"&&!game.placementSubmitted?.[currentUser]);
  if(!ownTurn||!game.phaseEndsAt)return "";
  const passReady=hasGamePass(user,pass.id)&&!game.passUses?.[currentUser]?.[pass.id];
  const balance=Number(user.money??user.sessionMoney??0),purchaseReady=room.settings?.gamePurchases!==false&&!user.nickOnly&&balance>=purchase.price&&!game.purchaseUses?.[currentUser]?.[purchase.id];
  if(!passReady&&!purchaseReady)return "";
  return `<div class="board-commerce-actions"><span class="board-commerce-label">⏳ Brakuje czasu?</span>${passReady?`<button class="ghost board-commerce-button" data-board-boost="${pass.id}">${pass.icon} +15 s z gamepassa</button>`:""}${purchaseReady?`<button class="primary board-commerce-button" data-board-boost="${purchase.id}">${purchase.icon} +15 s · ${purchase.price.toLocaleString("pl-PL")}$</button>`:""}</div>`;
}
const boardAudioStates=new Map();
function boardAudioSnapshot(game,currentUser){
  const ownShots=Object.entries(game.shots?.[currentUser]||{}).sort(([a],[b])=>Number(a)-Number(b)).map(([cell,value])=>`${cell}:${value}`).join(",");
  const shotState=Object.entries(game.shots||{}).flatMap(([uid,shots])=>Object.entries(shots||{}).map(([cell,value])=>`${uid}:${cell}:${value}`)).sort().join(",");
  const pieceState=Array.isArray(game.pieces)?game.pieces.map(piece=>`${piece?.id||""}:${piece?.uid||""}:${piece?.pos??""}:${piece?.king?1:0}`).sort().join(","):Object.entries(game.pieces||{}).flatMap(([uid,pieces])=>arrayOrEmpty(pieces).map((position,index)=>`${uid}:${index}:${position}`)).sort().join(",");
  const cells=Array.isArray(game.cells)?game.cells.map(value=>value||"").join(","):"";
  const matched=Array.isArray(game.cards)?game.cards.filter(card=>card?.matched).length:0;
  const handCount=Object.values(game.hands||{}).reduce((sum,hand)=>sum+arrayOrEmpty(hand).length,0);
  const pieceCount=arrayOrEmpty(game.pieces).length||Object.values(game.pieces||{}).reduce((sum,pieces)=>sum+arrayOrEmpty(pieces).length,0),ludoHome=game.boardMode==="board-chinczyk"?Object.values(game.pieces||{}).flat().filter(position=>Number(position)<0).length:0;
  return {phase:game.phase,currentUid:game.currentUid||"",roll:game.roll??null,ownShots,shotState,pieceState,pieceCount,ludoHome,cells,words:arrayOrEmpty(game.words).length,flipped:arrayOrEmpty(game.flipped).length,matched,chain:arrayOrEmpty(game.chain).length,boneyard:arrayOrEmpty(game.boneyard).length,handCount};
}
function playBoardAudioTransitions(game,room,currentUser){
  const key=`${room.roomId}:${currentUser}`,next=boardAudioSnapshot(game,currentUser),previous=boardAudioStates.get(key);boardAudioStates.set(key,next);
  if(!previous||previous.phase===next.phase&&previous.currentUid===next.currentUid&&previous.roll===next.roll&&previous.ownShots===next.ownShots&&previous.shotState===next.shotState&&previous.pieceState===next.pieceState&&previous.pieceCount===next.pieceCount&&previous.ludoHome===next.ludoHome&&previous.cells===next.cells&&previous.words===next.words&&previous.flipped===next.flipped&&previous.matched===next.matched&&previous.chain===next.chain&&previous.boneyard===next.boneyard&&previous.handCount===next.handCount)return {finished:false};
  if(next.phase==="result"&&previous.phase!=="result")return {finished:true};
  if(previous.phase!==next.phase){Audio.play("boardTurn");return {finished:false};}
  if(previous.currentUid!==next.currentUid&&next.currentUid===currentUser)Audio.play("boardTurn");
  if(game.boardMode==="board-chinczyk"){
    if(previous.roll==null&&next.roll!=null)Audio.play("boardDice");
    else if(previous.pieceState!==next.pieceState)Audio.play(next.ludoHome>previous.ludoHome?"boardCapture":"boardMove");
  } else if(game.boardMode==="board-statki"&&previous.shotState!==next.shotState){const added=next.shotState.split(",").find(entry=>!previous.shotState.includes(entry));if(added)Audio.play(added.endsWith(":hit")?"boardHit":"boardMiss");}
  else if(game.boardMode==="board-slowotwor"&&previous.words!==next.words)Audio.play("boardWord");
  else if(game.boardMode==="board-warcaby"&&previous.pieceState!==next.pieceState)Audio.play(next.pieceCount<previous.pieceCount?"boardCapture":"boardMove");
  else if(game.boardMode==="board-cztery"&&previous.cells!==next.cells)Audio.play("boardDrop");
  else if(game.boardMode==="board-reversi"&&previous.cells!==next.cells)Audio.play("boardMove");
  else if(game.boardMode==="board-memory"){
    if(next.matched>previous.matched)Audio.play("boardPair");else if(next.flipped>previous.flipped)Audio.play("boardFlip");
  } else if(game.boardMode==="board-domino"){
    if(next.chain>previous.chain)Audio.play("boardDomino");else if(next.boneyard<previous.boneyard)Audio.play("boardDraw");
  }
  return {finished:false};
}

function renderLudo(game,accounts,currentUser){
  const boardSkin=cosmeticSelection(accounts?.[currentUser], "board-ludo");
  const tokenAt=position=>game.players.flatMap(uid=>(game.pieces?.[uid]||[]).map((piece,index)=>ludoAbsolute(game,uid,piece)===position?{uid,index}:null)).filter(Boolean);
  return `<section class="board-stage board-ludo-stage"><div class="board-stage-title"><div><p class="eyebrow">CHIŃCZYK</p><h1>Wyrzuć wszystkie pionki</h1></div>${boardTimer(game)}</div><div class="ludo-board board-ludo-skin-${boardSkin}"><div class="ludo-track">${Array.from({length:40},(_,index)=>`<div class="ludo-cell ludo-cell-${index%4}"><small>${index+1}</small>${tokenAt(index).map(token=>{const canMove=token.uid===currentUser&&game.currentUid===currentUser&&game.roll!=null&&ludoLegalMoves(game,token.uid).includes(token.index);return canMove?`<button class="ludo-token ludo-token-button token-${game.players.indexOf(token.uid)}" title="Przesuń pionek" data-board-action="ludo-move" data-board-payload="${token.index}">${indexOfToken(game,token.uid,token.index)}</button>`:`<span class="ludo-token token-${game.players.indexOf(token.uid)}">${indexOfToken(game,token.uid,token.index)}</span>`;}).join("")}</div>`).join("")}</div><div class="ludo-home-grid">${game.players.map((uid,playerIndex)=>`<article class="ludo-home home-${playerIndex}"><div>${playerMiniHtml(accounts[uid])}</div><div class="ludo-home-pieces">${(game.pieces?.[uid]||[]).map((position,index)=>`<button class="ludo-home-token ${position<0?"at-home":""} ${uid===currentUser&&game.currentUid===uid&&game.roll!=null&&ludoLegalMoves(game,uid).includes(index)?"can-move":""}" data-board-action="ludo-move" data-board-payload="${index}" ${uid!==currentUser||game.currentUid!==currentUser||game.roll==null||!ludoLegalMoves(game,uid).includes(index)?"disabled":""}>${position<0?"●":position>=40?"✓":position}</button>`).join("")}</div></article>`).join("")}</div></div><div class="board-turn-banner"><b>${game.phase==="result"?"Koniec gry":game.currentUid===currentUser?"TWÓJ RUCH":"RUCH: "+safeName(accounts,game.currentUid)}</b>${game.roll!=null?`<span class="dice-result">Wyrzucono <strong>${game.roll}</strong></span>`:""}${game.currentUid===currentUser&&game.roll==null?boardButton("ludo-roll","","🎲 Rzuć kostką"):""}</div></section>`;
}
function indexOfToken(game,uid,index){return (game.pieces?.[uid]||[])[index]>=40?"✓":String(index+1);}

const fleetDrafts=new Map();
function renderShips(game,accounts,currentUser,room){
  const target=game.players.find(uid=>uid!==currentUser),draftKey=`${room.roomId}:${currentUser}`,draft=fleetDrafts.get(draftKey) || game.fleets?.[currentUser] || [],submitted=Boolean(game.placementSubmitted?.[currentUser]);
  if(game.phase==="placement")return `<section class="board-stage board-ships-stage"><div class="board-stage-title"><div><p class="eyebrow">STATKI · PRZYGOTOWANIE</p><h1>Ukryj swoją flotę</h1><p class="muted">Wybierz dokładnie 7 pól. Przeciwnik zobaczy tylko trafienia.</p></div>${boardTimer(game)}</div><div class="ships-placement-layout"><div class="ships-grid">${Array.from({length:100},(_,cell)=>`<button class="ship-cell ${draft.includes(cell)?"is-ship":""}" data-fleet-cell="${cell}" ${submitted?"disabled":""}>${draft.includes(cell)?"🚢":""}</button>`).join("")}</div><aside class="ships-help"><b>${draft.length}/7 pól</b><p>Ułóż je jak chcesz — w tej szybkiej wersji liczy się sprytne ukrycie.</p>${submitted?`<div class="waiting-state"><span>✓</span><b>Flota gotowa</b><small>Czekamy na drugiego kapitana.</small></div>`:`<form id="board-fleet-form">${boardButton("ships-place","", "⚓ Zatwierdź flotę", draft.length!==7)}</form>`}</aside></div></section>`;
  const shots=game.shots?.[currentUser]||{};
  return `<section class="board-stage board-ships-stage"><div class="board-stage-title"><div><p class="eyebrow">STATKI · BITWA</p><h1>Namierz flotę przeciwnika</h1><p class="muted">Każde pole możesz ostrzelać tylko raz.</p></div>${boardTimer(game)}</div><div class="ships-battle-layout"><div class="ships-grid battle-grid">${Array.from({length:100},(_,cell)=>`<button class="ship-cell ${shots[cell]==="hit"?"is-hit":shots[cell]==="miss"?"is-miss":""}" data-board-action="ships-fire" data-board-payload="${cell}" ${game.currentUid!==currentUser||shots[cell]?"disabled":""}>${shots[cell]==="hit"?"✦":shots[cell]==="miss"?"·":""}</button>`).join("")}</div><div class="ships-opponent-card">${playerMiniHtml(accounts[target])}<b>${game.currentUid===currentUser?"🎯 Twój ostrzał":"⏳ Przeciwnik celuje"}</b><small>Trafienia: ${Object.values(shots).filter(value=>value==="hit").length}/7</small></div></div></section>`;
}

function renderWords(game,accounts,currentUser){
  const isMine=game.currentUid===currentUser;
  return `<section class="board-stage board-words-stage"><div class="board-stage-title"><div><p class="eyebrow">SŁOWOTWÓR · RUNDA ${Math.min(Number(game.turnNumber||0)+1,game.totalTurns)}/${game.totalTurns}</p><h1>Ułóż słowo z liter</h1><p class="muted">Każda litera z twojego stojaka może zostać użyta tylko raz. Litery mają różną wartość, a 7-literowe słowo daje bonus.</p></div>${boardTimer(game)}</div><div class="words-score-layout"><div class="words-board"><div class="word-history">${arrayOrEmpty(game.words).length?game.words.map((entry,index)=>`<article style="--delay:${index}"><span>${index+1}</span>${playerMiniHtml(accounts[entry.uid])}<b>${escapeHtml(entry.word)}</b><strong>+${entry.points}</strong></article>`).join(""):`<div class="empty-board-note">Plansza czeka na pierwsze słowo.</div>`}</div><form id="board-word-form" class="board-word-form"><div class="word-rack">${(game.rack?.[currentUser]||[]).map(letter=>`<span title="${wordLetterScores[letter]||1} pkt">${escapeHtml(letter.toUpperCase())}</span>`).join("")}</div><input id="board-word-input" autocomplete="off" maxlength="15" placeholder="Wpisz słowo" ${isMine?"":"disabled"}><button class="primary" ${isMine?"":"disabled"}>Zagraj słowo</button></form>${isMine?boardButton("word-pass","","⏭ Pasuję",false,"type=\"button\""):""}</div><aside>${boardScores(game,accounts)}</aside></div></section>`;
}

function renderReversi(game,accounts,currentUser){
  const moves=reversiMoves(game,game.currentUid),isMine=game.currentUid===currentUser;
  return `<section class="board-stage board-reversi-stage"><div class="board-stage-title"><div><p class="eyebrow">REVERSI</p><h1>Przejmij więcej pól</h1><p class="muted">Kliknij podświetlone pole, aby odwrócić pionki przeciwnika.</p></div>${boardTimer(game)}</div><div class="reversi-layout"><div class="reversi-board">${game.cells.map((uid,cell)=>`<button class="reversi-cell ${uid===game.players[0]?"cell-a":uid===game.players[1]?"cell-b":""} ${isMine&&moves[cell]?"is-legal":""}" data-board-action="reversi-move" data-board-payload="${cell}" ${!isMine||!moves[cell]?"disabled":""}>${uid?"●":""}</button>`).join("")}</div><div class="board-side-card">${boardScores(game,accounts)}${isMine&&!Object.keys(moves).length?boardButton("reversi-pass","","⏭ Pasuj",false):""}<p>${isMine?"TWÓJ RUCH":"RUCH: "+safeName(accounts,game.currentUid)}</p></div></div></section>`;
}

const checkersCoordinate=cell=>`${"abcdefgh"[cell%8]}${8-Math.floor(cell/8)}`;
let checkersSelection={};

function checkersCells(game,currentUser,moves,selected){
  const occupied=new Map(game.pieces.map(piece=>[piece.pos,piece]));
  const sources=new Set(moves.map(move=>move.id));
  const targets=new Set(moves.filter(move=>move.id===selected).map(move=>move.to));
  const last=arrayOrEmpty(game.checkersHistory).at(-1);
  const reversed=game.players[0]===currentUser;
  return Array.from({length:64},(_,offset)=>{
    const cell=reversed?63-offset:offset, piece=occupied.get(cell);
    const source=piece&&sources.has(piece.id), target=targets.has(cell);
    const kind=(Math.floor(cell/8)+cell%8)%2?"dark":"light";
    const classes=`checkers-cell ${kind}${source?" is-source":""}${target?" is-target":""}${piece&&piece.id===selected?" is-selected":""}${last&&(last.from===cell||last.to===cell)?" is-last":""}`;
    const token=piece?`<span class="checkers-piece ${piece.uid===game.players[0]?"piece-a":"piece-b"} ${piece.king?"is-king":""}" aria-hidden="true">${piece.king?"♛":""}</span>`:"";
    const label=`${checkersCoordinate(cell)}${piece?`, ${piece.uid===currentUser?"twój pionek":"pionek przeciwnika"}${piece.king?", damka":""}`:target?", ruch":""}`;
    if(source)return `<button type="button" class="${classes}" data-checkers-piece="${escapeHtml(piece.id)}" aria-pressed="${piece.id===selected}" aria-label="${label}">${token}</button>`;
    if(target)return `<button type="button" class="${classes}" data-checkers-to="${cell}" aria-label="${label}"><span aria-hidden="true"></span></button>`;
    return `<div class="${classes}" role="img" aria-label="${label}">${token}</div>`;
  }).join("");
}

function renderCheckers(game,accounts,currentUser,selected){
  const isMine=game.currentUid===currentUser;
  const moves=isMine?checkersMoves(game,currentUser):[];
  const turn=isMine?(game.checkersChain?"Kontynuuj bicie":moves.some(move=>move.capture)?"Bicie obowiązkowe":"Twój ruch"):`Ruch gracza ${safeName(accounts,game.currentUid)}`;
  const history=arrayOrEmpty(game.checkersHistory).slice().reverse();
  const players=game.players.map((uid,index)=>`<div class="checkers-player ${uid===game.currentUid?"is-current":""}"><i class="checkers-color ${index?"piece-b":"piece-a"}" aria-hidden="true"></i><span>${safeName(accounts,uid)}</span><b aria-label="Pozostałe pionki">${game.pieces.filter(piece=>piece.uid===uid).length}</b></div>`).join("");
  return `<section class="board-stage board-checkers-stage"><div class="board-stage-title"><div><h1>Warcaby</h1><p class="checkers-turn" role="status">${turn}</p></div>${boardTimer(game)}</div>
    <div class="checkers-layout"><div class="checkers-board" aria-label="Plansza warcabów">${checkersCells(game,currentUser,moves,selected)}</div>
    <aside class="checkers-sidebar"><div class="checkers-players">${players}</div><div class="checkers-history"><h2>Ostatnie ruchy</h2>
    ${history.length?`<ol>${history.map(entry=>`<li><i class="checkers-color ${entry.uid===game.players[0]?"piece-a":"piece-b"}" aria-hidden="true"></i><span>${checkersCoordinate(entry.from)} ${entry.capture?"×":"→"} ${checkersCoordinate(entry.to)}</span><span aria-label="${entry.promoted?"Damka":""}">${entry.promoted?"♛":""}</span></li>`).join("")}</ol>`:'<p>—</p>'}</div></aside></div></section>`;
}

function bindCheckers(root,game,currentUser,actions,expected){
  const board=root.querySelector(".checkers-board");
  if(!board || game.currentUid!==currentUser)return;
  const moves=checkersMoves(game,currentUser);
  let pending=false;
  board.onclick=async event=>{
    const source=event.target.closest("[data-checkers-piece]");
    const target=event.target.closest("[data-checkers-to]");
    if(pending || (!source && !target))return;
    if(source){
      checkersSelection.piece=source.dataset.checkersPiece;
      board.innerHTML=checkersCells(game,currentUser,moves,checkersSelection.piece);
      board.querySelector("[data-checkers-to]")?.focus({preventScroll:true});
      return;
    }
    pending=true;
    target.disabled=true;
    try { await actions.boardAction("checkers-move",`${checkersSelection.piece}|${target.dataset.checkersTo}`,expected); }
    finally { pending=false;target.disabled=false; }
  };
}

function renderConnect(game,accounts,currentUser){
  const isMine=game.currentUid===currentUser;
  return `<section class="board-stage board-connect-stage"><div class="board-stage-title"><div><p class="eyebrow">CZTERY W RZĘDZIE</p><h1>Zbuduj linię z czterech</h1></div>${boardTimer(game)}</div><div class="connect-column-buttons">${Array.from({length:7},(_,col)=>boardButton("connect-drop",col,"↓",!isMine||game.cells[col])) .join("")}</div><div class="connect-board">${game.cells.map(uid=>`<span class="connect-cell ${uid===game.players[0]?"cell-a":uid===game.players[1]?"cell-b":""}">${uid?"●":""}</span>`).join("")}</div><div class="board-turn-banner"><b>${isMine?"TWÓJ RUCH":"RUCH: "+safeName(accounts,game.currentUid)}</b>${boardScores(game,accounts)}</div></section>`;
}

function renderMemory(game,accounts,currentUser){
  const isMine=game.currentUid===currentUser;
  const boardSkin=cosmeticSelection(accounts?.[currentUser], "board-memory");
  const cards=arrayOrEmpty(game.cards),flipped=arrayOrEmpty(game.flipped);
  return `<section class="board-stage board-memory-stage"><div class="board-stage-title"><div><p class="eyebrow">MEMORY · ${game.pairs} PAR</p><h1>Znajdź pary</h1><p class="muted">Zapamiętaj odkryte karty. Trafiona para daje punkt i dodatkową kolejkę.</p></div>${boardTimer(game)}</div>
    <div class="memory-board board-memory-skin-${boardSkin}">${cards.map((card, index) => {
      const open = card.matched || flipped.includes(card.id);
      const label = open ? `${card.matched ? "Para" : "Odkryta karta"} ${card.value}` : `Odkryj kartę ${index + 1}`;
      return `<button type="button" class="memory-card${open ? " is-open" : ""}${card.matched ? " is-matched" : ""}" data-board-action="memory-flip" data-board-payload="${escapeHtml(card.id)}" aria-label="${escapeHtml(label)}" ${!isMine || open || game.flipLockUntil ? "disabled" : ""}>
        <span class="memory-card-flip" aria-hidden="true"><span class="memory-card-back">?</span><span class="memory-card-front"><span class="memory-card-symbol">${escapeHtml(card.value)}</span></span></span></button>`;
    }).join("")}</div>
    <div class="board-turn-banner"><b>${isMine?"TWÓJ RUCH":"RUCH: "+safeName(accounts,game.currentUid)}</b>${boardScores(game,accounts)}</div></section>`;
}

export const memoryMomentKey = game => JSON.stringify([game.siteGameId || game.startedAt || null,
  game.currentUid, Number(game.phaseEndsAt), Number(game.flipLockUntil) || 0, arrayOrEmpty(game.flipped)]);

function bindMemory(root, game, actions, expected) {
  for (const card of root.querySelectorAll("[data-board-action='memory-flip']")) {
    card.onclick = async () => {
      if (card.disabled || pendingMemoryMoves.has(root)) return;
      pendingMemoryMoves.add(root);
      try {
        await actions.boardAction("memory-flip", card.dataset.boardPayload, expected);
      } finally {
        pendingMemoryMoves.delete(root);
      }
    };
  }
  const timer = root.querySelector("[data-board-timer]");
  if (!timer) return;
  const deadline = Number(game.phaseEndsAt);
  const revealEndsAt = Number(game.flipLockUntil) || 0;
  let nextAttempt = revealEndsAt || deadline;
  const tick = () => {
    if (!timer.isConnected) return clearInterval(timerId);
    const now = serverNow();
    const label = `${Math.max(0, Math.ceil((deadline - now) / 1000))}s`;
    if (timer.textContent !== label) timer.textContent = label;
    if (now < nextAttempt || pendingMemoryMoves.has(root)) return;
    nextAttempt = now + 1500;
    pendingMemoryMoves.add(root);
    void Promise.resolve(actions.boardAction(revealEndsAt ? "memory-resolve" : "timeout", "", expected))
      .then(ok => { if (ok) clearInterval(timerId); })
      .finally(() => pendingMemoryMoves.delete(root));
  };
  const timerId = boardTimerId = window.setInterval(tick, 125);
  tick();
}

function renderDomino(game,accounts,currentUser){
  const hand=game.hands?.[currentUser]||[],isMine=game.currentUid===currentUser;
  return `<section class="board-stage board-domino-stage"><div class="board-stage-title"><div><p class="eyebrow">DOMINO · ${game.boneyard.length} W TALII</p><h1>Dokładaj do łańcucha</h1><p class="muted">Wybierz kostkę i stronę, do której chcesz ją dołożyć. Dobieranie jest dostępne dopiero, gdy nie masz legalnego ruchu.</p></div>${boardTimer(game)}</div><div class="domino-chain">${game.chain.length?game.chain.map(tile=>`<span class="domino-tile"><b>${tile.a}</b><i></i><b>${tile.b}</b></span>`).join(""):`<span class="empty-board-note">Pierwsza kostka może być dowolna.</span>`}</div><div class="domino-hand">${hand.map(tile=>`<article><span class="domino-tile"><b>${tile.a}</b><i></i><b>${tile.b}</b></span><div>${boardButton("domino-play",`${tile.id}|left`,"←",!isMine||!dominoFits(tile,game.chain,"left"),"type=\"button\"")}${boardButton("domino-play",`${tile.id}|right`,"→",!isMine||!dominoFits(tile,game.chain,"right"),"type=\"button\"")}</div></article>`).join("")}</div>${isMine&&game.boneyard.length&&!dominoHasMove(game,currentUser)?boardButton("domino-draw","","🎴 Dobierz kostkę",false,"type=\"button\""):""}<div class="board-turn-banner"><b>${isMine?"TWÓJ RUCH":"RUCH: "+safeName(accounts,game.currentUid)}</b>${boardScores(game,accounts)}</div></section>`;
}

function renderBoardResult(game,accounts){
  const winners=arrayOrEmpty(game.winners),max=Math.max(...game.players.map(uid=>Number(game.scores?.[uid])||0));
  return `<section class="board-stage board-result-stage"><p class="eyebrow">PLANSZÓWKA · KONIEC MECZU</p><div class="board-result-icon">🏆</div><h1>${winners.length?`Wygrywa ${winners.map(uid=>safeName(accounts,uid)).join(", ")}`:"Remis!"}</h1><p class="muted">Dobra partia. Możecie od razu zagrać jeszcze raz.</p><div class="board-final-ranking">${game.players.slice().sort((a,b)=>(Number(game.scores?.[b])||0)-(Number(game.scores?.[a])||0)).map((uid,index)=>`<article class="${winners.includes(uid)?"is-winner":""}"><b>#${index+1}</b>${resultPlayerMiniHtml(accounts[uid], winners.includes(uid) ? "win" : "lose")}<strong>${Number(game.scores?.[uid]||0)} pkt</strong></article>`).join("")}</div></section>`;
}

export function renderBoardGame(root,{room,accounts,currentUser},actions){
  stopBoardGameTimer();
  if (room.gameMode === kitchenMode) {
    const game = room.game;
    const tick = renderKitchenChase(root,{room,accounts,currentUser},actions,serverNow);
    if (!game.finished) {
      const expected = {phase:game.phase,phaseEndsAt:game.phaseEndsAt,kitchenMove:game.moveCount};
      const advance = () => {
        if (!tick()) return;
        stopBoardGameTimer();
        void actions.boardAction("timeout","",expected);
      };
      boardTimerId = window.setInterval(advance,100);
      advance();
    }
    return;
  }
  if(room.gameMode===studioMode) {
    const tick=renderWordStudio(root,{room,accounts,currentUser},actions,serverNow);
    if(!room.game.finished&&!tick()) boardTimerId=window.setInterval(()=>{if(tick()) stopBoardGameTimer();},100);
    return;
  }
  if (room.gameMode === districtsMode) {
    const tick=renderDistricts(root,{room,accounts,currentUser},actions,serverNow);
    if (!room.game.finished && !tick()) boardTimerId=window.setInterval(()=>{if(tick()) stopBoardGameTimer();},100);
    return;
  }
  if (room.gameMode === flashSketchMode) {
    const tick = renderFlashSketch(root,{room,accounts,currentUser},actions,serverNow);
    if (!room.game.finished && !tick()) boardTimerId = window.setInterval(() => { if (tick()) stopBoardGameTimer(); },100);
    return;
  }
  if (room.gameMode === bluffMode) {
    const tick = renderObjectBluff(root,{room,accounts,currentUser},actions,serverNow);
    if (!room.game.finished && !tick()) boardTimerId = window.setInterval(() => { if (tick()) stopBoardGameTimer(); },250);
    return;
  }
  const game=room.game, info=boardInfo(game.boardMode||room.gameMode), expected={phase:game.phase,phaseEndsAt:game.phaseEndsAt};
  const squares = game.boardMode === squaresMode;
  const dots = game.boardMode === dotsMode;
  const tic = game.boardMode === ticTacToeMode;
  const paper = squares || dots || tic;
  const caps = game.boardMode === capsMode;
  const cups = game.boardMode === cupTossMode;
  const snakes = game.boardMode === snakesMode;
  const animatedMove = caps || cups || snakes;
  const noYes = game.boardMode === noYesMode;
  const story = game.boardMode === foldedStoryMode;
  const previousStoryStep = story ? root.querySelector(".folded-story")?.dataset.paperMove : undefined;
  const desk = game.boardMode === missingDeskMode;
  const keepBoard = paper || animatedMove || noYes || story || desk;
  if (keepBoard) {
    expected.paperMove = game.moveCount;
    expected.paperGame = game.siteGameId;
  }
  if (room.gameMode === chessMode) {
    const tick=renderChessGame(root,{room,accounts,currentUser},actions);
    if (game.phase==="playing") boardTimerId=window.setInterval(tick,200);
    return;
  }
  if (room.gameMode === letterTableMode) {
    const tick=renderLetterTable(root,{room,accounts,currentUser},actions);
    if(game.phase==="playing") {boardTimerId=window.setInterval(tick,250);tick();}
    return;
  }
  if (room.gameMode === GUESS_PEOPLE_MODE) {
    renderGuessPeopleGame(root,{room,accounts,currentUser},actions);
    if (!game.finished) {
      const turn = root.querySelector(".gp-turn");
      const timer = turn.querySelector("[data-board-timer]");
      const meter = turn.querySelector(".gp-timer-meter i");
      const duration = sanitizeBoardSettings(room.settings, GUESS_PEOPLE_MODE).turnTime * 1000;
      const tick = () => {
        if (!timer.isConnected) return stopBoardGameTimer();
        const remaining = Math.max(0, game.phaseEndsAt - Date.now());
        const seconds = Math.ceil(remaining / 1000);
        const label = `${seconds}s`;
        if (timer.textContent !== label) timer.textContent = label;
        meter.style.transform = `scaleX(${Math.min(1, remaining / duration)})`;
        turn.classList.toggle("gp-time-low", seconds <= 10);
        if (!seconds) {
          stopBoardGameTimer();
          actions.boardAction("timeout","",expected);
        }
      };
      boardTimerId = window.setInterval(tick,250);
      tick();
    }
    return;
  }
  const boardAudio=playBoardAudioTransitions(game,room,currentUser);
  const memory=game.boardMode==="board-memory";
  const checkers=game.boardMode==="board-warcaby";
  if(checkers){
    const key=JSON.stringify([room.roomId,currentUser,game.siteGameId||game.startedAt,game.currentUid,game.phaseEndsAt]);
    if(checkersSelection.key!==key)checkersSelection={key,piece:game.checkersChain||""};
  }
  const oldSquares = squares && root.querySelector(".squares-stage");
  const squaresAnimation = oldSquares && game.moveCount > 0 &&
    (Number(oldSquares.dataset.squaresMove) < game.moveCount || Boolean(oldSquares.querySelector(".is-new")));
  const oldGrid = (dots || tic) && root.querySelector(".dots-stage,.tic-stage");
  const gridAnimation = oldGrid && game.moveCount > 0 &&
    (Number(oldGrid.dataset.paperMove) < game.moveCount || Boolean(oldGrid.querySelector(".is-new")));
  let body=snakes?renderSnakesGame(game,accounts,currentUser,boardTimer(game)):desk?renderMissingDesk(game,accounts,currentUser,boardTimer(game)):story?renderFoldedStory(game,accounts,currentUser,boardTimer(game)):noYes?renderNoYes(game,sanitizeBoardSettings(room.settings,noYesMode),accounts,currentUser,boardTimer(game)):cups?renderCupToss(game,accounts,currentUser,boardTimer(game)):caps?renderCaps(game,accounts,currentUser,boardTimer(game)):tic?renderTicTacToe(game,accounts,currentUser,boardTimer(game),gridAnimation):dots?renderDotsBoard(game,accounts,currentUser,boardTimer(game),gridAnimation):squares?renderSquaresBoard(game,accounts,currentUser,boardTimer(game),squaresAnimation):game.phase==="result"?renderBoardResult(game,accounts):game.boardMode==="board-chinczyk"?renderLudo(game,accounts,currentUser):game.boardMode==="board-statki"?renderShips(game,accounts,currentUser,room):game.boardMode==="board-slowotwor"?renderWords(game,accounts,currentUser):game.boardMode==="board-reversi"?renderReversi(game,accounts,currentUser):game.boardMode==="board-warcaby"?renderCheckers(game,{...room.playerProfiles,...accounts},currentUser,checkersSelection.piece):game.boardMode==="board-cztery"?renderConnect(game,accounts,currentUser):game.boardMode==="board-memory"?renderMemory(game,accounts,currentUser):renderDomino(game,accounts,currentUser);
  if (keepBoard && !story && game.phase === "result") body += renderBoardResult(game,accounts);
  const html=`<main class="page board-game-page board-shell enter${memory ? " memory-game-page" : ""}">${checkers?"":`${keepBoard?"":boardPlayerStripHtml(room.players,accounts,{scores:game.scores})}<section class="board-game-heading"><span class="board-game-heading-icon">${info.icon}</span><div><p class="eyebrow">PLANSZÓWKI · ${escapeHtml(info.name.toUpperCase())}</p><h2>${escapeHtml(info.description)}</h2></div></section>${boardRules(info)}`}${body}${checkers?boardRules(info):""}${boardCommerceHtml(game,room,accounts,currentUser)}${game.phase==="result"?`<div class="board-result-actions"><button class="primary" id="board-restart" ${room.hostUid===currentUser?"":"disabled"}>🔄 Zagraj ponownie</button><button class="ghost" id="board-lobby">Wróć do lobby</button></div>`:""}<button class="ghost leave-game" id="leave-room">Wyjdź z pokoju</button></main>`;
  if(memory || keepBoard) {
    const key=JSON.stringify([room.roomId, currentUser, game.siteGameId || game.startedAt || game.cards?.map(card=>card.id), keepBoard ? game.boardMode : game.phase]);
    patchRoomView(root,key,html);
  } else {
    root.innerHTML=html;
  }
  if(checkers)bindCheckers(root,game,currentUser,actions,expected);
  for(const [selector,handler] of [["#leave-room",actions.leaveRoom],["#board-lobby",actions.returnToRoom],["#board-restart",actions.boardRestart]]){
    const button=root.querySelector(selector);
    if(button) button.onclick=handler;
  }
  root.querySelectorAll("[data-board-boost]").forEach(button=>{button.onclick=()=>{
    if(button.disabled||button.dataset.boardPending)return;
    button.dataset.boardPending="1";button.disabled=true;button.classList.add("is-pending");
    actions.boardUseTimeBoost(button.dataset.boardBoost);
  };});
  if(memory && game.phase==="playing") {
    bindMemory(root,game,actions,{phase:expected.phase,memoryMoment:memoryMomentKey(game)});
    return;
  }
  if (caps) bindCaps(root,game,currentUser,serverNow,(action,payload) => actions.boardAction(action,payload,expected));
  const updateCupControls = cups ? bindCupToss(root,game,currentUser,serverNow,(action,payload) => actions.boardAction(action,payload,expected)) : null;
  if (desk && !game.finished) {
    const stage = root.querySelector(".desk-stage");
    const timer = stage.querySelector("[data-board-timer]");
    const progress = stage.querySelector("progress");
    const confirm = stage.querySelector("[data-desk-confirm]");
    const submit = async payload => {
      if (pendingPaperMoves.has(root)) return;
      pendingPaperMoves.add(root);
      try { await actions.boardAction("desk-answer",payload,expected); }
      finally { pendingPaperMoves.delete(root); }
    };
    stage.onclick = event => {
      const cell = event.target.closest("[data-desk-slot]");
      const choice = event.target.closest("[data-desk-answer]");
      const selected = () => [...stage.querySelectorAll('[data-desk-slot][aria-pressed="true"]')];
      if (cell) {
        const on = cell.getAttribute("aria-pressed") === "true";
        if (!on && selected().length === 2) selected()[0].setAttribute("aria-pressed","false");
        cell.setAttribute("aria-pressed",String(!on));
        confirm.disabled = selected().length !== 2;
      } else if (choice) void submit(choice.dataset.deskAnswer);
      else if (event.target.closest("[data-desk-confirm]") && !confirm.disabled) {
        void submit(selected().map(item=>item.dataset.deskSlot).join(","));
      }
    };
    const tick = () => {
      if (!timer.isConnected) return stopBoardGameTimer();
      const remaining = Math.max(0,game.phaseEndsAt-serverNow());
      const label = `${Math.ceil(remaining/1000)}s`;
      if (timer.textContent !== label) timer.textContent = label;
      if (progress) progress.value = remaining;
      if (remaining > 0) return;
      stopBoardGameTimer();
      void actions.boardAction("timeout","",expected);
    };
    boardTimerId=window.setInterval(tick,100);
    tick();
    return;
  }
  if (story) {
    if (game.finished) { bindStoryCopy(root,game); return; }
    const form = root.querySelector("[data-story-form]");
    if (form) {
      const field = form.querySelector("textarea"), length = form.querySelector("[data-story-length]");
      const submit = form.querySelector("button");
      if (previousStoryStep !== String(game.moveCount)) {
        field.value = "";
        length.textContent = "0 / 220";
        const paper = form.closest(".story-paper");
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          paper.animate([{opacity:.55,transform:"translateY(8px)"},{opacity:1,transform:"translateY(0)"}],{duration:270,easing:"ease-out"});
        }
      }
      form.oninput = () => { length.textContent = `${field.value.length} / 220`; };
      form.onsubmit = async event => {
        event.preventDefault();
        if (pendingPaperMoves.has(root)) return;
        pendingPaperMoves.add(root);
        submit.disabled = true;
        try { await actions.boardAction("story-write",field.value,expected); }
        finally { pendingPaperMoves.delete(root); submit.disabled = false; }
      };
    }
    const timer = root.querySelector("[data-board-timer]");
    const tick = () => {
      if (!timer.isConnected) return stopBoardGameTimer();
      const remaining = Math.max(0,game.phaseEndsAt-serverNow());
      const label = `${Math.ceil(remaining/1000)}s`;
      if (timer.textContent !== label) timer.textContent = label;
      if (remaining > 0) return;
      stopBoardGameTimer();
      void actions.boardAction("timeout","",expected);
    };
    boardTimerId=window.setInterval(tick,200);
    tick();
    return;
  }
  if (noYes && game.phase === "playing") {
    const stage = root.querySelector(".no-yes-stage");
    const form = stage.querySelector("[data-no-yes-form]");
    const timer = stage.querySelector("[data-board-timer]");
    const progress = stage.querySelector("[data-no-yes-progress]");
    const submit = async (action,payload) => {
      if (pendingPaperMoves.has(root)) return;
      pendingPaperMoves.add(root);
      try { await actions.boardAction(action,payload,expected); }
      finally { pendingPaperMoves.delete(root); }
    };
    if (form) form.onsubmit = event => {
      event.preventDefault();
      return submit(`no-yes-${form.dataset.noYesForm}`,form.querySelector("input").value);
    };
    stage.onclick = event => {
      const preset = event.target.closest("[data-no-yes-preset]");
      if (preset) void submit("no-yes-preset",preset.dataset.noYesPreset);
    };
    const tick = () => {
      if (!timer.isConnected) return stopBoardGameTimer();
      const remaining = Math.max(0,game.phaseEndsAt-serverNow());
      const label = `${Math.ceil(remaining/1000)}s`;
      if (timer.textContent !== label) timer.textContent = label;
      if (progress) progress.value = remaining;
      if (remaining > 0) return;
      stopBoardGameTimer();
      void actions.boardAction("timeout","",expected);
    };
    boardTimerId=window.setInterval(tick,100);
    tick();
    return;
  }
  if (snakes) bindSnakesGame(root,game,currentUser,serverNow,(action,payload) => actions.boardAction(action,payload,expected));
  if (animatedMove && game.phase === "playing") {
    const timer = root.querySelector("[data-board-timer]");
    const dice = root.querySelector("[data-snakes-roll]");
    const tick = () => {
      if (!timer.isConnected) return stopBoardGameTimer();
      const now = serverNow();
      updateCupControls?.();
      if (dice) dice.disabled = game.currentUid !== currentUser || now < (game.turnOpensAt || 0);
      const remaining = game.phaseEndsAt-now;
      const label = `${Math.max(0,Math.ceil((game.phaseEndsAt-Math.max(now,game.turnOpensAt || 0))/1000))}s`;
      if (timer.textContent !== label) timer.textContent = label;
      if (remaining > 0) return;
      stopBoardGameTimer();
      actions.boardAction("timeout","",expected);
    };
    boardTimerId = window.setInterval(tick,250);
    tick();
    return;
  }
  if (paper && game.phase === "playing") {
    const board = root.querySelector(squares ? ".squares-board" : ".dots-grid,.tic-grid");
    const timer = root.querySelector("[data-board-timer]");
    const submit = async (control, action, payload, keyboard) => {
      if (!control || control.disabled || pendingPaperMoves.has(root)) return;
      pendingPaperMoves.add(root);
      try {
        await actions.boardAction(action,payload,expected);
        if (keyboard && document.activeElement === document.body) {
          board.querySelector('button[tabindex="0"]:not(:disabled)')?.focus({preventScroll:true});
        }
      }
      finally { pendingPaperMoves.delete(root); }
    };
    board.onclick = event => {
      const control = event.target.closest(squares ? "[data-squares-edge]" : "[data-paper-place]");
      if (control) void submit(control,squares ? "squares-line" : dots ? "dots-place" : "tic-tac-toe-place",control.dataset.squaresEdge ?? control.dataset.paperPlace,event.detail === 0);
    };
    const pass = root.querySelector("[data-paper-pass]");
    if (pass) pass.onclick = () => submit(pass,"dots-pass","",false);
    board.onkeydown = event => {
      const verticalStep = !squares ? game.size : 1;
      const delta = {ArrowLeft:-1, ArrowUp:-verticalStep, ArrowRight:1, ArrowDown:verticalStep}[event.key];
      if (!delta) return;
      const available = [...board.querySelectorAll("button:not(:disabled)")];
      if (!available.length) return;
      event.preventDefault();
      let next;
      if (!squares) {
        const total = game.size ** 2, position = Number(event.target.dataset.paperPlace);
        for (let distance = 1; distance < total && !next; distance++) {
          const target = (position + delta * distance + total ** 2) % total;
          next = available.find(point => Number(point.dataset.paperPlace) === target);
        }
      }
      next ||= available[(available.indexOf(event.target)+Math.sign(delta)+available.length)%available.length];
      for (const edge of available) edge.tabIndex = edge === next ? 0 : -1;
      next.focus({preventScroll:true});
    };
    const tick = () => {
      if (!timer.isConnected) return stopBoardGameTimer();
      const remaining = game.phaseEndsAt - serverNow();
      timer.textContent = `${Math.max(0,Math.ceil(remaining/1000))}s`;
      if (remaining > 0) return;
      stopBoardGameTimer();
      actions.boardAction("timeout","",expected);
    };
    boardTimerId = window.setInterval(tick,250);
    tick();
    return;
  }
  root.querySelectorAll("[data-board-action]").forEach(button=>button.addEventListener("click",()=>{
    if(button.disabled||button.dataset.boardPending)return;
    button.dataset.boardPending="1";button.disabled=true;button.classList.add("is-pending");
    window.setTimeout(()=>{if(button.isConnected){button.disabled=false;delete button.dataset.boardPending;button.classList.remove("is-pending");}},900);
    actions.boardAction(button.dataset.boardAction,button.dataset.boardPayload||"",expected);
  }));
  root.querySelector("#board-word-form")?.addEventListener("submit",event=>{event.preventDefault();actions.boardAction("word-submit",root.querySelector("#board-word-input").value,expected);});
  root.querySelectorAll("[data-fleet-cell]").forEach(button=>button.addEventListener("click",()=>{const key=`${room.roomId}:${currentUser}`,draft=new Set(fleetDrafts.get(key)||game.fleets?.[currentUser]||[]),cell=Number(button.dataset.fleetCell);if(draft.has(cell))draft.delete(cell);else if(draft.size<7)draft.add(cell);fleetDrafts.set(key,[...draft]);renderBoardGame(root,{room,accounts,currentUser},actions);}));
  root.querySelector("#board-fleet-form")?.addEventListener("submit",event=>{event.preventDefault();const key=`${room.roomId}:${currentUser}`;actions.boardAction("ships-place",(fleetDrafts.get(key)||[]).join(","),expected);});
  if(game.phase==="playing"||game.phase==="placement") {
    const timerTarget=Number(game.phaseEndsAt||0);
    const tick=()=>{const node=root.querySelector("[data-board-timer]");if(node)node.textContent=`${Math.max(0,Math.ceil((timerTarget-Date.now())/1000))}s`;if(Date.now()>=timerTarget){stopBoardGameTimer();actions.boardAction("timeout","",expected);}};
    boardTimerId=window.setInterval(tick,250);tick();
  }
  if(game.phase==="result"&&boardAudio.finished)Effects.play("boardWin",`${room.roomId}:board:${game.boardMode}:${game.finishedAt||"result"}`);
}
