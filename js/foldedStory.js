import { escapeHtml } from "./utils.js?v=20261208-13";
import { foldedStoryPrompts } from "./foldedStoryPrompts.js?v=20261208-21";

export const foldedStoryMode = "board-skladana-historyjka";
export const foldedStoryDefaults = {storyTheme:"mixed",rounds:2,turnTime:45};
export const foldedStoryThemes = {
  mixed:"Mieszane", absurd:"Absurd", adventure:"Przygoda", everyday:"Codzienne", blank:"Pusta kartka",
};
export const foldedStoryInfo = {
  id:foldedStoryMode, name:"Składana historyjka", icon:"📜", art:foldedStoryMode,
  players:"2–8 osób", minPlayers:2, maxPlayers:8,
  description:"Dopisuj po zdaniu, złóż kartkę i podaj ją dalej. Po ostatnim obiegu rozłóżcie wszystkie historie.",
  rules:[
    "Każdy zaczyna od osobnej kartki. Możecie dostać gotowy początek albo zacząć od zera.",
    "Po wysłaniu zdania kartka się składa. Gdy wszyscy skończą, każdy dostaje następną kartkę i widzi tylko ostatni fragment.",
    "Po ustalonej liczbie obiegów otwórzcie kartki i przeczytajcie całe historie.",
  ],
};

function chooseOpeners(theme, count, random) {
  if (theme === "blank") return Array(count).fill("");
  const pool = [...(foldedStoryPrompts[theme] || Object.values(foldedStoryPrompts).flat())];
  return Array.from({length:count},()=>pool.splice(Math.floor(random()*pool.length),1)[0]);
}

export function createFoldedStory(players,settings,now,random=Math.random) {
  const openers = chooseOpeners(settings.storyTheme,players.length,random);
  return {
    boardMode:foldedStoryMode, phase:"playing", players, seats:[...players],
    moveCount:0, steps:settings.rounds*players.length, phaseEndsAt:now+settings.turnTime*1000,
    pages:players.map((uid,index)=>({uid,opener:openers[index],parts:{}})),
    submitted:{}, finished:false,
  };
}

export function foldedPageFor(game,uid) {
  const position = game.seats.indexOf(uid);
  if (position < 0) return null;
  const page = (position-game.moveCount%game.seats.length+game.seats.length)%game.seats.length;
  return game.pages[page];
}

function visibleParts(page) {
  return Object.values(page.parts || {}).sort((a,b)=>a.step-b.step);
}

export function foldedStoryAction(game,uid,action,payload,settings,now,finish) {
  const expired = now >= game.phaseEndsAt;
  const submitted = game.submitted ||= {};
  if (action === "story-write") {
    if (expired || submitted[uid]) return "Ta kartka została już przekazana.";
    const text = String(payload ?? "").trim().replace(/\s+/gu," ");
    const page = foldedPageFor(game,uid);
    if (!page || text.length>220 || !/[\p{L}\p{N}]/u.test(text)) return "Wpisz fragment do 220 znaków.";
    page.parts ||= {};
    page.parts[`step-${game.moveCount}`] = {step:game.moveCount,uid,text};
    submitted[uid] = true;
  } else if (action !== "timeout" || !expired) return "Czas na pisanie jeszcze trwa.";

  if (!expired && !game.players.every(id=>submitted[id])) return;
  game.moveCount++;
  if (game.moveCount >= game.steps) return finish(game,[],{});
  game.phaseEndsAt = now + settings.turnTime * 1000;
  game.submitted = {};
}

function renderFinalStory(game,accounts) {
  const cards = game.pages.map((page,index)=>{
    const parts = visibleParts(page);
    const author = uid => escapeHtml(accounts[uid]?.nick || `Gracz ${Math.max(0,game.seats.indexOf(uid))+1}`);
    const body = `${page.opener ? `<p class="story-opener">${escapeHtml(page.opener)}</p>` : ""}${parts.map(part=>
      `<figure><blockquote>${escapeHtml(part.text)}</blockquote><figcaption>${author(part.uid)}</figcaption></figure>`).join("")}`;
    return `<details class="story-result">
      <summary><span aria-hidden="true">✉️</span><strong>Kartka gracza ${author(page.uid)}</strong><small>${parts.length} / ${game.steps} dopisków</small></summary>
      <div class="story-unfold">${body || "<p>Ta kartka została pusta.</p>"}
        ${body ? `<button class="ghost" type="button" data-story-copy="${index}">Kopiuj historyjkę</button>` : ""}<span class="story-copy-status" role="status"></span>
      </div>
    </details>`;
  }).join("");
  return `<section class="board-stage folded-story" data-paper-move="${game.moveCount}">
    <header class="squares-heading"><div><h1>Rozłóż kartki</h1><p>Otwórz każdą kartkę, żeby przeczytać całą historię.</p></div></header>
    <div class="story-results">${cards}</div>
  </section>`;
}

export function renderFoldedStory(game,accounts,currentUser,timer) {
  if (game.finished) return renderFinalStory(game,accounts);
  const page = foldedPageFor(game,currentUser);
  const ready = Boolean(game.submitted?.[currentUser]);
  const waiting = game.players.filter(uid=>!game.submitted?.[uid]).length;
  const previous = page && (visibleParts(page).at(-1)?.text || page.opener);
  const title = game.moveCount === 0 ? "Zacznij historię" : game.moveCount === game.steps-1 ? "Dopisz zakończenie" : "Dopisz ciąg dalszy";
  return `<section class="board-stage folded-story" data-paper-move="${game.moveCount}">
    <header class="squares-heading"><div><p>Kartka w obiegu · ${game.moveCount+1}/${game.steps}</p><h1>${title}</h1></div>${timer}</header>
    <div class="story-paper${ready?" is-folded":""}" data-story-step="${game.moveCount}">
      ${ready || !page ? `<p class="story-folded" role="status"><span aria-hidden="true">✉️</span> Złożona. Czekamy na ${waiting}/${game.players.length}.</p>` :
        `<div class="story-last"><small>${game.moveCount===0?"Początek":"Ostatni fragment"}</small><p>${previous ? escapeHtml(previous) : "Kartka jest pusta. Zacznij własnym zdaniem."}</p></div>
        <form data-story-form>
          <label for="folded-story-text">Twój fragment</label>
          <textarea id="folded-story-text" rows="3" maxlength="220" required spellcheck="true"></textarea>
          <div class="story-submit"><span data-story-length>0 / 220</span><button class="primary" type="submit">Złóż i przekaż</button></div>
        </form>`}
    </div>
    <div class="story-progress" aria-label="Gotowe kartki" role="status">${game.players.map(uid=>
      `<span class="${game.submitted?.[uid] ? "is-ready" : ""}">${game.submitted?.[uid] ? "✓ " : ""}${escapeHtml(accounts[uid]?.nick || "Gracz")}</span>`).join("")}</div>
  </section>`;
}

export function bindStoryCopy(root,game) {
  root.querySelectorAll("[data-story-copy]").forEach(button=>{
    button.onclick = async () => {
      const page = game.pages[Number(button.dataset.storyCopy)];
      const status = button.nextElementSibling;
      try {
        await navigator.clipboard.writeText([page.opener,...visibleParts(page).map(part=>part.text)].filter(Boolean).join("\n"));
        status.textContent = "Skopiowano";
      } catch {
        status.textContent = "Nie udało się skopiować tekstu.";
      }
    };
  });
}
