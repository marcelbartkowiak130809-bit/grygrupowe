import { bluffObjects } from "../content/objectBluff.js?v=20261209-4";

export const bluffMode = "board-pudelko-blefu";
export const bluffInfo = {
  id:bluffMode, name:"Pudełko blefu", icon:"📦", art:"board-object-bluff",
  players:"2 osoby", minPlayers:2, maxPlayers:2,
  description:"Otwórz pudełko z dziwnym przedmiotem. Opowiedz prawdę albo wymyśl blef i przetrwaj pytania rywala.",
  rules:[
    "Opowiadający wybiera jeden z 20 przedmiotów. Może opisać go zgodnie z prawdą albo przedstawić inny przedmiot ze swojej puli.",
    "Detektyw zadaje pytania i decyduje, czy opis pasuje do zawartości pudełka. Trafny werdykt daje mu punkt, pudło daje punkt opowiadającemu.",
    "Po odkryciu pudełka zamieniacie się rolami. Po wszystkich rundach wygrywa osoba z większą liczbą punktów.",
  ],
};

export const bluffDefaults = { rounds:4, turnTime:90, bluffConversation:"text" };
export const bluffConversationOptions = [
  ["text","Wiadomości w grze"],
  ["externalVoice","Rozmowa poza grą"],
  ["browserVoice","Mikrofon w grze"],
];
const pickSeconds = 45;
const verdictSeconds = 20;
const revealSeconds = 7;
export const bluffQuestionLimit = 5;

export function sanitizeBluffSettings(raw = {}) {
  const rounds = Number(raw.rounds), turnTime = Number(raw.turnTime);
  return {
    ...raw,
    rounds:[2,4,6].includes(rounds) ? rounds : bluffDefaults.rounds,
    turnTime:[60,90,120,180].includes(turnTime) ? turnTime : bluffDefaults.turnTime,
    bluffConversation:bluffConversationOptions.some(([id]) => id === raw.bluffConversation) ? raw.bluffConversation : bluffDefaults.bluffConversation,
  };
}

export function bluffObject(id) { return Number.isInteger(id) ? bluffObjects[id] : undefined; }

function openRound(game, now, random) {
  const available = bluffObjects.map((_, id) => id).filter(id => !(game.used ?? []).includes(id));
  const offer = Array.from({length:20}, () => available.splice(Math.floor(random() * available.length), 1)[0]);
  const narrator = (game.round - 1) % 2;
  Object.assign(game, {
    phase:"object-choice", phaseEndsAt:now + pickSeconds * 1000, narrator:game.players[narrator], detective:game.players[1 - narrator],
    offer, actual:-1, claim:-1, exchange:[], verdict:"", missed:"", used:[...(game.used ?? []), ...offer],
  });
}

export function createBluffGame(players, raw, now, random = Math.random) {
  const settings = sanitizeBluffSettings(raw);
  const game = {
    boardMode:bluffMode, players, round:1, rounds:settings.rounds, conversation:settings.bluffConversation,
    scores:Object.fromEntries(players.map(uid => [uid, 0])), moveCount:0, finished:false,
  };
  openRound(game, now, random);
  return game;
}

function reveal(game, verdict, now, missed = "") {
  const trueClaim = game.actual === game.claim;
  const scorer = verdict ? (trueClaim === (verdict === "truth") ? game.detective : game.narrator) : missed === "choice" ? game.detective : "";
  if (scorer) game.scores[scorer]++;
  game.phase = "object-reveal";
  game.phaseEndsAt = now + revealSeconds * 1000;
  game.verdict = verdict;
  game.missed = missed;
  game.roundScorer = scorer;
}

function nextRound(game, now, finish, random) {
  if (game.round === game.rounds) {
    const best = Math.max(...game.players.map(uid => game.scores[uid]));
    finish(game, game.players.filter(uid => game.scores[uid] === best), game.scores);
    return;
  }
  game.round++;
  openRound(game, now, random);
}

export function bluffAction(game, uid, action, payload, settings, now, finish, random = Math.random) {
  if (game.finished || !game.players.includes(uid)) return "Ta rozgrywka już się zakończyła.";
  if (action === "timeout") {
    if (now < game.phaseEndsAt) return "Czas jeszcze nie minął.";
    switch (game.phase) {
      case "object-choice": reveal(game, "", now, "choice"); break;
      case "interrogation":
        game.phase = "bluff-verdict";
        game.phaseEndsAt = now + verdictSeconds * 1000;
        break;
      case "bluff-verdict": reveal(game, "", now, "verdict"); break;
      case "object-reveal": nextRound(game, now, finish, random); break;
      default: return "Ten etap już się skończył.";
    }
    game.moveCount++;
    return;
  }
  if (now >= game.phaseEndsAt) return "Czas na tę akcję minął.";
  switch (action) {
    case "bluff-lock": {
      if (game.phase !== "object-choice" || uid !== game.narrator) return "Teraz przedmiot wybiera opowiadający.";
      const { actual, claim } = payload ?? {};
      if (!game.offer.includes(actual) || !game.offer.includes(claim)) return "Wybierz przedmiot z tego pudełka.";
      Object.assign(game, {actual, claim, phase:"interrogation", phaseEndsAt:now + settings.turnTime * 1000});
      break;
    }
    case "bluff-ask":
    case "bluff-answer": {
      if (game.phase !== "interrogation" || game.conversation !== "text") return "To nie jest moment na wiadomość.";
      const exchange = game.exchange ?? [];
      const asking = action === "bluff-ask";
      if (asking !== (exchange.length % 2 === 0) || uid !== (asking ? game.detective : game.narrator) || exchange.length >= bluffQuestionLimit * 2) {
        return "Nie możesz teraz wysłać wiadomości.";
      }
      const line = String(payload ?? "").trim();
      if (!line || line.length > 240) return "Wpisz wiadomość do 240 znaków.";
      game.exchange = [...exchange, line];
      break;
    }
    case "bluff-judge":
      if (!["interrogation","bluff-verdict"].includes(game.phase) || uid !== game.detective || !["truth","lie"].includes(payload)) return "Werdykt należy do detektywa.";
      reveal(game, payload, now);
      break;
    default: return "Ta akcja już nie jest dostępna.";
  }
  game.moveCount++;
}
