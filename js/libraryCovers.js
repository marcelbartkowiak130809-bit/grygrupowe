import { escapeHtml } from "./utils.js?v=20261208-13";
import { journeyPerson } from "./alexJourney.js?v=20261208-13";

// Backdrop, motion, base color, highlight, and the three pieces of artwork.
const scenes = {
  "minecraft-sprint":["blocks","mine","#354e4e","#6d9868","▪","", "◆"],
  "minecraft-crafting":["craft","craft","#604930","#a78655","▦","", "▣"],
  "minecraft-biome":["terrain","evolve","#326057","#81a76f","▾","","✧"],
};

const pixelArt = {
  "minecraft-sprint":"backpack/iron_pickaxe.png",
  "minecraft-crafting":"backpack/wooden_pickaxe.png",
  "minecraft-biome":"backpack/grass_block_side.png",
};

const mixCoverOptions = [
  ["🎵","#b0449a"], ["🧩","#207f83"], ["💡","#aa641a"], ["🎮","#474faa"], ["⛏️","#438052"],
];

const otherCovers = {
  "znajdz-roznice": `<div class="differences-cover" aria-hidden="true">
    <svg viewBox="0 0 220 96">
      <rect x="7" y="12" width="97" height="72" rx="8" fill="#b5dfeb"/>
      <rect x="116" y="12" width="97" height="72" rx="8" fill="#b5dfeb"/>
      <path d="M7 64q23-19 48-7t49-4v23q0 8-8 8H15q-8 0-8-8zm109 0q23-19 48-7t49-4v23q0 8-8 8h-81q-8 0-8-8z" fill="#74ad87"/>
      <circle cx="80" cy="33" r="10" fill="#ffd68a"/><circle cx="189" cy="33" r="10" fill="#f3a5bf"/>
      <path d="m22 67 19-30 20 30zm109 0 19-30 20 30z" fill="#d58c64"/>
      <circle class="differences-hit" cx="80" cy="33" r="15"/><circle class="differences-hit" cx="189" cy="33" r="15"/>
    </svg>
  </div>`,
  "miks-gier": `<div class="other-cover mix-cover" aria-hidden="true">
    <i class="mix-cover-wave" data-cover-motion></i>
    <div class="mix-cover-icons" data-cover-motion>${mixCoverOptions.map(([icon,color],index)=>
      `<i style="--mix-index:${index};--mix-color:${color}">${icon}</i>`).join("")}</div>
    <i class="mix-cover-cup" data-cover-motion></i>
    <i class="mix-cover-die mix-cover-die-first" data-cover-motion>🎲</i>
    <i class="mix-cover-die mix-cover-die-second" data-cover-motion>🎲</i>
    <i class="mix-cover-pick" data-cover-motion>${mixCoverOptions[0][0]}</i>
  </div>`,
  "co-wolisz": `<div class="other-cover choice-cover" aria-hidden="true">
    <i class="choice-cover-wipe" data-cover-motion></i>
    <i class="choice-cover-a" data-cover-motion>A</i><i class="choice-cover-b" data-cover-motion>B</i>
    <i class="choice-cover-scale" data-cover-motion>⚖️</i>
  </div>`,
  "kto-najpredzej": `<div class="other-cover vote-cover" aria-hidden="true">
    <div class="vote-cover-line">
      <i>😎</i><i class="vote-cover-chosen" data-cover-motion>😇</i><i>😅</i>
    </div>
    <i class="vote-cover-hand" data-cover-motion>👆</i><i class="vote-cover-tick" data-cover-motion>✅</i>
  </div>`,
  "test-znajomosci": `<div class="other-cover friendship-cover" aria-hidden="true">
    <i class="friendship-cover-face friendship-cover-left" data-cover-motion>😄</i>
    <i class="friendship-cover-face friendship-cover-right" data-cover-motion>😉</i>
    <i class="friendship-cover-heart" data-cover-motion>💖</i>
    <i class="friendship-cover-spark friendship-cover-spark-left" data-cover-motion>✨</i>
    <i class="friendship-cover-spark friendship-cover-spark-right" data-cover-motion>✨</i>
  </div>`,
  ranking: `<div class="other-cover ranking-cover" aria-hidden="true">
    <div class="ranking-cover-podium" data-cover-motion><i></i><i></i><i></i></div>
    <i class="ranking-cover-number ranking-cover-second" data-cover-motion>2</i>
    <i class="ranking-cover-number ranking-cover-first" data-cover-motion>1</i>
    <i class="ranking-cover-number ranking-cover-third" data-cover-motion>3</i>
    <i class="ranking-cover-cup" data-cover-motion>🏆</i>
  </div>`,
};

const auctionPokemon = [384,150,249,250,382,383,483,484,487,493];
const spriteRolls = new WeakMap();
const spriteUrl = id => `/assets/pokemon/cover-sprites/${id}.png`;
const coverSprite = id => `<img src="${spriteUrl(id)}" alt="" loading="lazy" decoding="async" width="96" height="96">`;
const typeChip = (type,icon) => `<i class="poke-type-chip poke-type-${type}" data-cover-motion>${icon}</i>`;
const pokemonCovers = {
  "pokemon-auction": `<div class="other-cover poke-cover poke-auction-cover" aria-hidden="true">
    <i class="poke-auction-shock" data-cover-motion></i>
    <div class="poke-auction-coins" data-cover-motion>${Array.from({length:7},()=>"<i>$</i>").join("")}</div>
    <div class="poke-auction-lot" data-cover-motion>${coverSprite(auctionPokemon[0])}</div>
    <i class="poke-auction-bid bid-first" data-cover-motion>$8</i>
    <i class="poke-auction-bid bid-second" data-cover-motion>$16</i>
    <i class="poke-auction-bid bid-top" data-cover-motion>$24</i>
    <i class="poke-auction-gavel" data-cover-motion></i>
    <b class="poke-auction-sold" data-cover-motion>SOLD</b>
  </div>`,
  "pokemon-dex": `<div class="other-cover poke-cover poke-dex-cover" aria-hidden="true">
    <div class="poke-dex-device"><i class="poke-dex-lens"></i><div class="poke-dex-screen">${coverSprite(25)}<i class="poke-dex-scan" data-cover-motion></i></div></div>
    <i class="poke-dex-number" data-cover-motion>#025</i><i class="poke-dex-marker" data-cover-motion>🎯</i>
  </div>`,
  "pokemon-last-letter": `<div class="other-cover poke-cover poke-letter-cover" aria-hidden="true">
    <div class="poke-letter-card">${coverSprite(133)}<b>Eeve<em class="poke-letter-mark" data-cover-motion>e</em></b></div>
    <i class="poke-letter-arrow" data-cover-motion>➜</i>
    <div class="poke-letter-card">${coverSprite(23)}<b><em class="poke-letter-mark poke-letter-next" data-cover-motion>E</em>kans</b></div>
  </div>`,
  "pokemon-evolution": `<div class="other-cover poke-cover poke-evolve-cover" aria-hidden="true">
    <i class="poke-evolve-pulse" data-cover-motion></i>
    <div class="poke-evolve-line">
      ${[147,148,149].map(id=>`<i class="poke-evolve-step" data-cover-motion>${coverSprite(id)}</i>`).join("<b>›</b>")}
    </div>
  </div>`,
  "pokemon-types": `<div class="other-cover poke-cover poke-types-cover" aria-hidden="true">
    <i class="poke-type-burst" data-cover-motion></i>
    <div class="poke-type-figure" data-cover-motion>${coverSprite(6)}</div>
    ${typeChip("fire","🔥")}${typeChip("flying","🪽")}
  </div>`,
  "pokemon-match-type": `<div class="other-cover poke-cover poke-match-cover" aria-hidden="true">
    <div class="poke-match-figure" data-cover-motion>${coverSprite(94)}</div>
    ${typeChip("ghost","👻")}${typeChip("poison","🧪")}<i class="poke-match-tick" data-cover-motion>✓</i>
  </div>`,
  "pokemon-type-draw": `<div class="other-cover poke-cover poke-draw-cover" aria-hidden="true">
    <i class="poke-draw-wheel" data-cover-motion></i><i class="poke-draw-pointer" data-cover-motion></i>
    <div class="poke-draw-figure" data-cover-motion>${coverSprite(131)}</div>
    ${typeChip("water","💧")}${typeChip("ice","❄️")}
  </div>`,
};

const coverMobs = ["creeper","axolotl","bee","enderman","warden","fox","piglin","slime"];
const mobSpriteUrl = id => `/assets/minecraft/mob-heads/${id}.png`;
const minecraftSprite = id => `<img src="/assets/minecraft/backpack/${id}.png" alt="" loading="lazy" decoding="async">`;
const minecraftCovers = {
  "minecraft-backpack": `<div class="other-cover mc-cover mc-pack-cover" aria-hidden="true">
    <i class="mc-pack-glow" data-cover-motion></i>
    <i class="mc-pack-item pack-pick" data-cover-motion>${minecraftSprite("iron_pickaxe")}</i>
    <i class="mc-pack-item pack-diamond" data-cover-motion>${minecraftSprite("diamond")}</i>
    <i class="mc-pack-item pack-compass" data-cover-motion>${minecraftSprite("compass")}</i>
    <i class="mc-pack-item pack-torch" data-cover-motion>${minecraftSprite("torch")}</i>
    <i class="mc-cover-backpack" data-cover-motion>🎒</i>
  </div>`,
  "minecraft-journey": `<div class="other-cover mc-cover mc-journey-cover" aria-hidden="true">
    <i class="mc-cover-sun"></i><i class="mc-cover-cloud"></i><i class="mc-cover-hills"></i>
    <i class="mc-cover-tree"></i><i class="mc-cover-ground"></i>
    <div class="mc-cover-steve" data-cover-motion>${journeyPerson("steve")}</div>
    <div class="mc-cover-alex">${journeyPerson("alex")}</div>
    <i class="mc-cover-log-dust" data-cover-motion></i>
    <i class="mc-cover-log" data-cover-motion></i>
    <i class="mc-cover-bubble mc-steve-bubble" data-cover-motion>😢</i>
  </div>`,
  "minecraft-mob": `<div class="other-cover mc-cover mc-mob-cover" aria-hidden="true">
    <i class="mc-mob-pedestal"></i><i class="mc-mob-sparks" data-cover-motion>✦</i>
    <div class="mc-mob-head" data-cover-motion><img src="${mobSpriteUrl(coverMobs[0])}" alt="" loading="lazy" decoding="async"></div>
    <i class="mc-cover-bubble mc-mob-guess guess-right" data-cover-motion><em data-cover-motion>!</em><em data-cover-motion>❌</em></i>
    <i class="mc-cover-bubble mc-mob-guess guess-left" data-cover-motion><em data-cover-motion>!</em><em data-cover-motion>✅</em></i>
  </div>`,
  "minecraft-redstone": `<div class="other-cover mc-cover mc-redstone-cover" aria-hidden="true">
    <i class="mc-circuit-wire"></i><i class="mc-circuit-power" data-cover-motion></i>
    <i class="mc-circuit-lever" data-cover-motion>${minecraftSprite("lever")}</i>
    <i class="mc-circuit-dust" data-cover-motion>${minecraftSprite("redstone")}</i>
    <i class="mc-circuit-lamp">${minecraftSprite("redstone_lamp")}<b data-cover-motion>${minecraftSprite("redstone_lamp_on")}</b></i>
    <i class="mc-circuit-glow" data-cover-motion></i>
  </div>`,
};

const chartStart = [106,47];
const chartGuesses = [
  {points:[[132,33],[153,39],[178,23],[201,14]], correct:true},
  {points:[[132,36],[153,36],[178,25],[201,19]], correct:true},
  {points:[[132,53],[153,45],[178,69],[201,64]], correct:false},
  {points:[[132,43],[153,64],[178,74],[201,52]], correct:false},
];
const chartFrames = new WeakMap();
const flagCoverOptions = [["jp","Japonia"],["br","Brazylia"],["se","Szwecja"],["ca","Kanada"]];
const flagUrl = code => `/assets/country-flags/${code}.svg`;
const knowledgeCovers = {
  "idealne-kolo": `<div class="circle-cover" aria-hidden="true">
    <svg viewBox="0 0 170 100" fill="none">
      <path d="M37 20v60m24-60v60m24-60v60m24-60v60m24-60v60M37 26h96M37 50h96M37 74h96" stroke="#9aeaff" opacity=".19"/>
      <circle class="cover-guide" cx="85" cy="50" r="34"/>
      <path class="cover-trail" pathLength="100" stroke-width="4" d="M110 27C99 13 79 11 63 23S44 56 60 72s40 16 53 0c9-11 11-27 4-37"/>
      <rect x="14" y="35" width="25" height="25" rx="1" transform="rotate(-12 26 48)" stroke="#bacedf" stroke-width="2"/>
      <path d="M144 33l15 29h-30z" transform="rotate(12 144 48)" stroke="#bacedf" stroke-width="2" stroke-linejoin="round"/>
      <circle class="cover-tip" cx="85" cy="50" r="3"/>
    </svg>
  </div>`,
  "dorysuj-wykres": `<div class="other-cover knowledge-cover knowledge-chart" aria-hidden="true">
    <div class="knowledge-chart-board">
      <svg viewBox="0 0 216 96" preserveAspectRatio="none" aria-hidden="true">
        <rect class="knowledge-chart-zone" x="106" y="8" width="101" height="76"/>
        <path class="knowledge-chart-grid" d="M14 8 V84 H207 M14 65 H207 M14 46 H207 M14 27 H207 M39 8 V84 M63 8 V84 M86 8 V84 M132 8 V84 M157 8 V84 M182 8 V84"/>
        <path class="knowledge-chart-divider" d="M106 8 V84"/>
        <path class="knowledge-chart-known" d="M15 74 L39 63 63 68 86 49 106 47"/>
        <path class="knowledge-chart-actual" data-cover-motion d="M106 47 L132 35 153 38 178 23 201 16"/>
        <path class="knowledge-chart-line" data-cover-motion d="M${chartStart.join(" ")}"/>
        <circle class="knowledge-chart-point" cx="106" cy="47" r="3.8"/>
        <g transform="translate(${chartStart.join(" ")})">
          <g class="knowledge-chart-pencil" data-cover-motion>
            <path d="M0 0 L1 -7 L12 -18 L17 -13 L6 -2 Z" fill="#ffb258" stroke="#92516a" stroke-width=".75"/>
            <path d="M12 -18 L15 -21 Q17 -23 19 -21 L21 -19 Q23 -17 21 -15 L17 -13 Z" fill="#ee7895"/>
            <path d="M12 -18 L17 -13 L15 -11 L10 -16 Z" fill="#f3d9db"/>
            <path d="M0 0 L1 -7 L6 -2 Z" fill="#ffe2a9"/><path d="M0 0 L.45 -3 L2.8 -1 Z" fill="#493552"/>
          </g>
        </g>
      </svg>
      <i class="knowledge-chart-result" data-cover-motion>✓</i>
    </div>
  </div>`,
  "zgadnij-cene": `<div class="other-cover knowledge-cover knowledge-price" aria-hidden="true">
    <i class="knowledge-price-item" data-cover-motion>🎧</i>
    <i class="knowledge-price-guess" data-cover-motion>249 zł</i>
    <div class="knowledge-price-label" data-cover-motion><b data-cover-motion>???</b><b data-cover-motion>259 zł</b></div>
    <i class="knowledge-price-coin" data-cover-motion>🪙</i>
  </div>`,
  "guess-the-country": `<div class="other-cover knowledge-cover knowledge-country" aria-hidden="true">
    <i class="knowledge-world" data-cover-motion>🌍</i>
    <i class="knowledge-pin" data-cover-motion>📍</i>
    <div class="knowledge-flag" data-cover-motion><img src="${flagUrl("jp")}" alt="" loading="lazy" decoding="async"></div>
    <b class="knowledge-country-name" data-cover-motion>Japonia</b>
  </div>`,
  "najblizej-prawdy": `<div class="other-cover knowledge-cover knowledge-nearest" aria-hidden="true">
    <div class="knowledge-ruler"><i class="knowledge-ruler-actual" data-cover-motion>🎯</i><i class="knowledge-ruler-guess far-guess" data-cover-motion>45</i><i class="knowledge-ruler-guess near-guess" data-cover-motion>72</i><b class="knowledge-ruler-target" data-cover-motion>75</b></div>
  </div>`,
  udowodnij: `<div class="other-cover knowledge-cover knowledge-prove" aria-hidden="true">
    <div class="knowledge-prove-table">
      <div class="knowledge-prove-topic"><i>🌍</i><b>Stolice Europy</b></div>
      <div class="knowledge-prove-answers">${["Rzym","Paryż","Berlin"].map((city,index)=>`<i><em>${index+1}</em><b data-cover-motion>${city}</b></i>`).join("")}</div>
      <div class="knowledge-prove-player knowledge-prove-player-left">
        <i>😎</i><b data-cover-motion>Dam 2!</b>
      </div>
      <div class="knowledge-prove-player knowledge-prove-player-right">
        <i>😏</i><b data-cover-motion>Dam 3!</b>
      </div>
      <i class="knowledge-prove-stamp" data-cover-motion>Sprawdzam!</i>
      <i class="knowledge-prove-grade" data-cover-motion>3/3 ✓</i>
    </div>
  </div>`,
  quiz: `<div class="other-cover knowledge-cover knowledge-quiz" aria-hidden="true">
    <i class="knowledge-quiz-question" data-cover-motion>❓</i>
    <div class="knowledge-quiz-options">${["A","B","C","D"].map(letter=>`<i data-cover-motion>${letter}</i>`).join("")}</div>
    <i class="knowledge-quiz-check" data-cover-motion>✅</i>
  </div>`,
  mathematics: `<div class="other-cover knowledge-cover knowledge-math" aria-hidden="true">
    <div class="knowledge-equation"><i data-cover-motion>6</i><em>×</em><i data-cover-motion>4</i><em>=</em><i class="knowledge-math-answer" data-cover-motion><b data-cover-motion>?</b><b data-cover-motion>24</b></i></div>
    <i class="knowledge-math-spark" data-cover-motion>✨</i>
  </div>`,
  family: `<div class="other-cover knowledge-cover knowledge-family" aria-hidden="true">
    <i class="knowledge-family-buzzer" data-cover-motion>🔴</i>
    <div class="knowledge-family-board">${["🍕","🍔","🍟"].map((food,index)=>`<div><i>${index+1}</i><i class="knowledge-family-reveal" data-cover-motion>${food}</i></div>`).join("")}</div>
    <i class="knowledge-family-points" data-cover-motion>+35</i>
  </div>`,
};

const songCoverTitles = ["Gnarly","Agora Hills","Nicole Kidman","SaWaDiKa","Shake it off","7 rings","Sports Car","like JENNIE","Dracula","Only Girl (In The World)"];

const tiktokCovers = {
  impostor: `<div class="other-cover tiktok-cover tt-impostor" aria-hidden="true">
    <i class="tt-radar" data-cover-motion></i>
    <div class="tt-lineup">
      <i>😎</i><i class="tt-suspect" data-cover-motion>😇<em data-cover-motion>😈</em></i><i>🤔</i>
    </div>
    <i class="tt-lens" data-cover-motion>🔍</i><i class="tt-alert" data-cover-motion>🚨</i>
  </div>`,
  "inne-pytanie": `<div class="other-cover tiktok-cover tt-question" aria-hidden="true">
    <i class="tt-question-card tt-question-left" data-cover-motion>Na plażę?</i>
    <i class="tt-question-card tt-question-right" data-cover-motion><b>Na plażę?</b><b data-cover-motion>Na pizzę?</b></i>
    <i class="tt-question-reply" data-cover-motion>🍍</i><i class="tt-question-look" data-cover-motion>👀</i>
  </div>`,
  "zatruty-cukierek": `<div class="other-cover tiktok-cover tt-candy" aria-hidden="true">
    <i class="tt-candy-plate"></i><i class="tt-candy-piece candy-left" data-cover-motion>🍬</i>
    <i class="tt-candy-piece candy-right">🍭</i><i class="tt-candy-piece candy-center" data-cover-motion>🍬</i>
    <i class="tt-candy-hand" data-cover-motion>👆</i><i class="tt-candy-cloud" data-cover-motion></i><i class="tt-candy-skull" data-cover-motion>💀</i>
  </div>`,
  zegar: `<div class="other-cover tiktok-cover tt-clock" aria-hidden="true">
    <i class="tt-clock-goal">🎯 7 s</i>
    <i class="tt-clock-face" data-cover-motion><b data-cover-motion></b></i>
    <i class="tt-clock-stop" data-cover-motion>STOP</i><i class="tt-clock-result" data-cover-motion>7,1 s ✓</i>
  </div>`,
  "number-mystery": `<div class="other-cover tiktok-cover tt-number" aria-hidden="true">
    <i class="tt-number-card" data-cover-motion><b>?</b><b data-cover-motion>42</b></i>
    <i class="tt-number-clue" data-cover-motion>Parzysta?</i><i class="tt-number-check" data-cover-motion>✅</i>
  </div>`,
  "unique-answer": `<div class="other-cover tiktok-cover tt-unique" aria-hidden="true">
    <div class="tt-answer-row">
      <i class="tt-duplicate" data-cover-motion>🍎<b data-cover-motion>💔</b></i>
      <i class="tt-original" data-cover-motion>🍍<b data-cover-motion>✅</b></i>
      <i class="tt-duplicate" data-cover-motion>🍎<b data-cover-motion>💔</b></i>
    </div>
    <i class="tt-answer-link" data-cover-motion></i>
  </div>`,
  "polacz-nas": `<div class="other-cover tiktok-cover tt-connect" aria-hidden="true">
    <i class="tt-connect-word tt-connect-left" data-cover-motion>☀️<b>Słońce</b></i>
    <i class="tt-connect-word tt-connect-right" data-cover-motion>🏖️<b>Plaża</b></i>
    <i class="tt-connect-link" data-cover-motion>🔗</i>
    <i class="tt-connect-match" data-cover-motion>🌴 Lato</i>
  </div>`,
  klamca: `<div class="other-cover tiktok-cover tt-liar" aria-hidden="true">
    <i class="tt-liar-question">Lubisz ananasa?</i>
    <i class="tt-liar-reply tt-liar-left" data-cover-motion>😄 Tak</i>
    <i class="tt-liar-reply tt-liar-right" data-cover-motion>😇 Tak<b data-cover-motion>🤥 Tak</b></i>
    <i class="tt-liar-vote" data-cover-motion>👆</i>
  </div>`,
  "falszywa-wiadomosc": `<div class="other-cover tiktok-cover tt-message" aria-hidden="true">
    <div class="tt-phone" data-cover-motion><i>💬</i><b>•••</b></div>
    <i class="tt-message-away" data-cover-motion>„Jadę!”</i>
    <i class="tt-message-pick" data-cover-motion>„Już prawie 😅”</i>
    <i class="tt-message-star" data-cover-motion>⭐</i>
  </div>`,
  marker: `<div class="other-cover tiktok-cover tt-marker" aria-hidden="true">
    <div class="tt-marker-paper">
      <i>×</i><i>×</i><i>×</i><i>×</i><i>×</i><i class="tt-marker-cross"><b data-cover-motion></b><b data-cover-motion></b></i>
    </div>
    <i class="tt-marker-pen" data-cover-motion>🖍️</i>
    <i class="tt-marker-target" data-cover-motion>17<b data-cover-motion>✓</b></i>
  </div>`,
  sequence: `<div class="other-cover tiktok-cover tt-sequence" aria-hidden="true">
    <div class="tt-code-board">
      <div class="tt-code-row"><i></i><i></i><i></i></div>
      <div class="tt-code-row"><i data-cover-motion></i><i data-cover-motion></i><i data-cover-motion></i></div>
    </div>
    <i class="tt-code-lock" data-cover-motion><span data-cover-motion>🔒</span><b data-cover-motion>🔓</b></i>
    <i class="tt-code-result" data-cover-motion>3 / 3</i>
  </div>`,
  charades: `<div class="other-cover tiktok-cover tt-charades" aria-hidden="true">
    <i class="tt-stage-light" data-cover-motion></i><i class="tt-stage-floor"></i>
    <i class="tt-stage-actor" data-cover-motion>🏊</i>
    <i class="tt-stage-ripple" data-cover-motion></i>
    <i class="tt-stage-guess" data-cover-motion>Pływanie! ✓</i>
  </div>`,
  "tajna-zasada": `<div class="other-cover tiktok-cover tt-rule" aria-hidden="true">
    <div class="tt-rule-cards">
      <i>🍓<b data-cover-motion>✓</b></i><i>🍌<b data-cover-motion>×</b></i><i>🍒<b data-cover-motion>✓</b></i>
    </div>
    <i class="tt-cover-result tt-rule-result" data-cover-motion>🔓 Czerwone</i>
  </div>`,
  "minecraft-truth": `<div class="other-cover tiktok-cover tt-mc-truth" aria-hidden="true">
    <i class="tt-mc-ground"></i><div class="tt-creeper" data-cover-motion><img src="${mobSpriteUrl("creeper")}" alt="" loading="lazy" decoding="async"></div>
    <i class="tt-mc-question">Creeper wybucha?</i>
    <i class="tt-mc-choice tt-mc-yes" data-cover-motion>Tak</i><i class="tt-mc-choice tt-mc-no" data-cover-motion>Nie</i>
    <i class="tt-mc-pop" data-cover-motion>💥</i>
  </div>`,
  "pojedynek-hitow": `<div class="other-cover tiktok-cover tt-duel" aria-hidden="true">
    <div class="tt-disc-slot tt-disc-left"><i class="tt-disc" data-cover-motion></i><i class="tt-sleeve">🎵</i></div>
    <div class="tt-disc-slot tt-disc-right"><i class="tt-disc" data-cover-motion></i><i class="tt-sleeve">🎶</i></div>
    <i class="tt-duel-needle" data-cover-motion></i>
    <div class="tt-duel-votes"><i data-cover-motion></i><i data-cover-motion></i><i data-cover-motion></i></div>
    <i class="tt-duel-crown" data-cover-motion>👑</i>
  </div>`,
  "bitwa-hitow": `<div class="other-cover tiktok-cover tt-arena" aria-hidden="true">
    <i class="tt-arena-light" data-cover-motion></i>
    <div class="tt-arena-artists"><i data-cover-motion>🎸</i><i data-cover-motion>🎤</i></div>
    <div class="tt-arena-crowd"><i data-cover-motion>🟣</i><i data-cover-motion>🟣</i><i data-cover-motion>🟠</i><i data-cover-motion>🟣</i><i data-cover-motion>🟠</i></div>
    <i class="tt-arena-winner" data-cover-motion>🏆</i>
  </div>`,
  "popularnosc-hitow": `<div class="other-cover tiktok-cover tt-streams" aria-hidden="true">
    <div class="tt-stream-pair">
      <i class="tt-stream-winner" data-cover-motion>🌆<b><span data-cover-motion>?</span><em data-cover-motion>128 mln</em></b></i>
      <i>🌌<b><span data-cover-motion>?</span><em data-cover-motion>92 mln</em></b></i>
    </div>
    <i class="tt-stream-check" data-cover-motion>✅</i>
  </div>`,
  "dokoncz-tekst": `<div class="other-cover tiktok-cover tt-karaoke" aria-hidden="true">
    <i class="tt-karaoke-mic" data-cover-motion>🎙️</i>
    <i class="tt-karaoke-verse">Miasto zasypia<b data-cover-motion>Miasto zasypia</b></i>
    <div class="tt-karaoke-blanks">${[..."RYTM"].map(letter=>`<i><b data-cover-motion>${letter}</b></i>`).join("")}</div>
    <i class="tt-karaoke-stop" data-cover-motion>⏸</i>
  </div>`,
  songspot: `<div class="other-cover tiktok-cover tt-songspot" aria-hidden="true">
    <i class="tt-song-play" data-cover-motion>▶</i>
    <div class="tt-song-wave">${[20,56,37,84,51,100,69,38,65,24].map(height=>`<i data-cover-motion style="--wave-size:${height}%"></i>`).join("")}</div>
    <i class="tt-song-time"><b data-cover-motion>0,1 s</b><b data-cover-motion>0,5 s</b></i>
    <i class="tt-cover-result tt-song-mystery" data-cover-motion>🎵 ???</i>
    <i class="tt-cover-result tt-song-found" data-cover-motion>🎵 <b>${songCoverTitles[0]}</b> ✓</i>
  </div>`,
};

function rollCoverSprite(card, selector, width, height, url, onReveal) {
  const image = card.querySelector(selector);
  if (!image) return;
  const sprite = new Image(width,height);
  sprite.alt = "";
  sprite.src = url;
  spriteRolls.set(card,sprite);
  // Keep the last decoded sprite visible while the new one loads.
  void sprite.decode().then(()=>{
    if (spriteRolls.get(card) !== sprite || !image.isConnected) return;
    image.replaceWith(sprite);
    onReveal?.();
  },()=>{});
}

function animateChartCover(card, cover) {
  const {points,correct} = chartGuesses[Math.floor(Math.random()*chartGuesses.length)];
  const line = cover.querySelector(".knowledge-chart-line");
  const pencil = cover.querySelector(".knowledge-chart-pencil");
  const [startX,startY] = chartStart;
  const endX = points.at(-1)[0];
  const startPath = `M${startX} ${startY}`;
  const startTime = performance.now();
  cancelAnimationFrame(chartFrames.get(cover));
  cover.dataset.result = correct ? "hit" : "miss";
  cover.querySelector(".knowledge-chart-result").textContent = correct ? "✓" : "×";
  line.setAttribute("d",startPath);
  pencil.style.removeProperty("--chart-pencil-position");

  const draw = now => {
    if (!cover.isConnected || !card.matches(".is-cover-playing, :hover, :has(:focus-visible)")) return;
    const progress = Math.max(0,Math.min(1,(now-startTime-90)/950));
    const x = startX+(endX-startX)*progress;
    let path = startPath;
    let [lastX,lastY] = chartStart;
    let y = startY;
    for (const [nextX,nextY] of points) {
      if (x <= nextX) {
        y = lastY+(nextY-lastY)*(x-lastX)/(nextX-lastX);
        path += ` L${x.toFixed(2)} ${y.toFixed(2)}`;
        break;
      }
      path += ` L${nextX} ${nextY}`;
      [lastX,lastY] = [nextX,nextY];
    }
    line.setAttribute("d",path);
    pencil.style.setProperty("--chart-pencil-position",`translate(${x-startX}px,${y-startY}px)`);
    if (progress < 1) chartFrames.set(cover,requestAnimationFrame(draw));
  };
  chartFrames.set(cover,requestAnimationFrame(draw));
}

export function rollLibraryCover(card) {
  if (card.dataset.gameId === "songspot") {
    const title = card.querySelector(".tt-song-found b");
    if (title) title.textContent = songCoverTitles[Math.floor(Math.random()*songCoverTitles.length)];
    return;
  }
  if (card.dataset.gameId === "dorysuj-wykres") {
    const cover = card.querySelector(".knowledge-chart");
    if (cover) animateChartCover(card,cover);
    return;
  }
  if (card.dataset.gameId === "guess-the-country") {
    const [code,name] = flagCoverOptions[Math.floor(Math.random()*flagCoverOptions.length)];
    const cover = card.querySelector(".knowledge-country");
    if (!cover) return;
    rollCoverSprite(card,".knowledge-flag img",72,48,flagUrl(code),()=>{
      cover.querySelector(".knowledge-country-name").textContent = name;
    });
    return;
  }
  if (card.dataset.gameId === "pokemon-auction") {
    const id = auctionPokemon[Math.floor(Math.random()*auctionPokemon.length)];
    rollCoverSprite(card,".poke-auction-lot img",96,96,spriteUrl(id));
    return;
  }
  if (card.dataset.gameId === "minecraft-mob") {
    const id = coverMobs[Math.floor(Math.random()*coverMobs.length)];
    rollCoverSprite(card,".mc-mob-head img",64,64,mobSpriteUrl(id));
    return;
  }
  if (card.dataset.gameId === "co-wolisz") {
    const cover = card.querySelector(".choice-cover");
    if (cover) cover.dataset.winner = Math.random() < 0.5 ? "a" : "b";
    return;
  }
  const cover = card.querySelector(".mix-cover");
  if (!cover) return;
  const [icon,color] = mixCoverOptions[Math.floor(Math.random()*mixCoverOptions.length)];
  cover.style.setProperty("--mix-winner-color",color);
  cover.querySelector(".mix-cover-pick").textContent = icon;
}

const dominoTile = (left,right,incoming=false) =>
  `<i class="bc-domino-tile${incoming?" bc-domino-incoming":""}"${incoming?" data-cover-motion":""}><b class="bc-pips bc-pips-${left}"></b><b class="bc-pips bc-pips-${right}"></b></i>`;
const boardCovers = {
  "kim-jestem": `<div class="other-cover board-cover bc-identity" aria-hidden="true">
    <i class="bc-note" data-cover-motion><b data-cover-motion>?</b><b data-cover-motion>🐱</b></i>
    <i class="bc-person" data-cover-motion>🤔</i>
    <i class="bc-chip bc-identity-question">Mam wąsy?</i>
    <i class="bc-chip bc-identity-yes" data-cover-motion>Tak ✓</i>
  </div>`,
  bomba: `<div class="other-cover board-cover bc-bomb" aria-hidden="true">
    <i class="bc-bomb-player bc-bomb-left" data-cover-motion>😄</i>
    <i class="bc-bomb-player bc-bomb-right" data-cover-motion>😬</i>
    <i class="bc-bomb-pass" data-cover-motion>💣</i>
    <i class="bc-chip bc-bomb-word" data-cover-motion>Kot ✓</i>
    <i class="bc-bomb-burst" data-cover-motion>💥</i>
  </div>`,
  "5-sekund": `<div class="other-cover board-cover bc-five" aria-hidden="true">
    <div class="bc-five-clock"><i data-cover-motion></i><b data-cover-motion>5</b><b data-cover-motion>0</b></div>
    <i class="bc-chip bc-five-prompt">3 zwierzęta</i>
    <div class="bc-five-answers"><i data-cover-motion>🐶</i><i data-cover-motion>🦊</i><i data-cover-motion>🐸</i></div>
    <i class="bc-chip bc-five-score" data-cover-motion>+3 pkt</i>
  </div>`,
  wavelength: `<div class="other-cover board-cover bc-wavelength" aria-hidden="true">
    <div class="bc-dial"><i class="bc-dial-target" data-cover-motion></i><i class="bc-dial-hand" data-cover-motion></i></div>
    <i class="bc-dial-icon bc-dial-cold">❄️</i><i class="bc-dial-icon bc-dial-hot">🔥</i>
    <i class="bc-chip bc-dial-clue" data-cover-motion>Herbata ☕</i>
    <i class="bc-dial-score" data-cover-motion>🎯</i>
  </div>`,
  "word-chain": `<div class="other-cover board-cover bc-chain" aria-hidden="true">
    <div class="bc-chain-row">
      <i>Ko<b>t</b></i><em data-cover-motion>›</em><i data-cover-motion><b>T</b>o<b>r</b></i>
      <em data-cover-motion>›</em><i data-cover-motion><b>R</b>ak</i>
    </div>
    <i class="bc-chain-check" data-cover-motion>🔗</i>
  </div>`,
  hangman: `<div class="other-cover board-cover bc-hangman" aria-hidden="true">
    <i class="bc-rope" data-cover-motion>🪢</i>
    <div class="bc-hangman-word"><i>K</i><i><b data-cover-motion>O</b></i><i>T</i></div>
    <i class="bc-hangman-key" data-cover-motion>O</i><i class="bc-hangman-check" data-cover-motion>✅</i>
  </div>`,
  "board-zgadnij-kto": `<div class="other-cover board-cover bc-guess-who" aria-hidden="true">
    <i class="bc-chip bc-who-question">Ma okulary?</i>
    <div class="bc-who-cards"><i data-cover-motion>🧑‍🦰</i><i data-cover-motion>🤓</i><i data-cover-motion>👩‍🦱</i></div>
    <i class="bc-who-check" data-cover-motion>✅</i>
  </div>`,
  "board-chinczyk": `<div class="other-cover board-cover bc-ludo" aria-hidden="true">
    <div class="bc-ludo-track"><i></i><i></i><i></i><i></i><i></i></div>
    <i class="bc-ludo-pawn bc-ludo-idle"></i><i class="bc-ludo-pawn bc-ludo-runner" data-cover-motion></i>
    <i class="bc-ludo-die" data-cover-motion><b data-cover-motion>⚂</b><b data-cover-motion>⚅</b></i>
    <i class="bc-ludo-star" data-cover-motion>✨</i>
  </div>`,
  "board-slowotwor": `<div class="other-cover board-cover bc-wordcraft" aria-hidden="true">
    <div class="bc-wordcraft-rack">${[..."KAJAK"].map(letter=>`<i data-cover-motion>${letter}</i>`).join("")}</div>
    <i class="bc-chip bc-wordcraft-score" data-cover-motion>+9 pkt</i>
  </div>`,
  "board-statki": `<div class="other-cover board-cover bc-ships" aria-hidden="true">
    <div class="bc-naval-grid"><i class="bc-naval-miss" data-cover-motion>○</i><i class="bc-naval-ship" data-cover-motion>🚢</i>
    <i class="bc-naval-cursor" data-cover-motion></i><i class="bc-naval-hit" data-cover-motion>💥</i></div>
  </div>`,
  "board-reversi": `<div class="other-cover board-cover bc-reversi" aria-hidden="true">
    <div class="bc-reversi-board">
      <i><b class="bc-disc"></b></i><i><b class="bc-disc bc-flip" data-cover-motion></b></i><i><b class="bc-disc bc-flip" data-cover-motion></b></i>
      <i><b class="bc-disc bc-disc-drop" data-cover-motion></b></i>
    </div>
    <i class="bc-chip bc-reversi-score" data-cover-motion>+2 pola</i>
  </div>`,
  "board-warcaby": `<div class="other-cover board-cover bc-checkers" aria-hidden="true">
    <div class="bc-checker-board">
      <i class="bc-checker-piece bc-checker-captured" data-cover-motion></i>
      <i class="bc-checker-piece bc-checker-jump" data-cover-motion><b data-cover-motion>♛</b></i>
    </div>
    <i class="bc-chip bc-checker-result" data-cover-motion>👑 Damka</i>
  </div>`,
  "board-cztery": `<div class="other-cover board-cover bc-connect-four" aria-hidden="true">
    <div class="bc-four-drop" data-cover-motion></div>
    <div class="bc-four-board">${["","","","","","","y","","","y","r","r","r","win","y"].map(cell=>
      `<i class="${cell ? `bc-four-${cell}` : ""}"${cell==="r"||cell==="win"?" data-cover-motion":""}></i>`).join("")}</div>
    <i class="bc-chip bc-four-result" data-cover-motion>Cztery! ✓</i>
  </div>`,
  "board-weze-drabiny": `<div class="other-cover board-cover bc-snakes" aria-hidden="true"><svg viewBox="0 0 145 100">
    <rect x="17" y="6" width="111" height="88" rx="8" fill="#c5daa8"/>
    <path d="M17 35h111M17 64h111M54 6v88M91 6v88" fill="none" stroke="#8da773"/>
    <path d="M82 22C126 28 81 53 114 76" fill="none" stroke="#b4585a" stroke-width="8" stroke-linecap="round"/>
    <path d="M29 77 64 28m-24 55 35-49M35 69l10 6m-2-17 10 6m-2-18 10 6m-2-18 10 6" fill="none" stroke="#486c44" stroke-width="3" stroke-linecap="round"/>
    <circle class="bc-snakes-token" data-cover-motion cx="35" cy="80" r="8" fill="#4fcada" stroke="#25435c" stroke-width="2"/>
  </svg></div>`,
  "board-znikajace-biurko": `<div class="other-cover board-cover bc-desk" aria-hidden="true"><div class="bc-desk-items"><span>📒</span><span class="bc-desk-missing" data-cover-motion>✏️</span><span>🎲</span></div></div>`,
  "board-skladana-historyjka": `<div class="other-cover board-cover bc-folded-story" aria-hidden="true"><svg viewBox="0 0 152 108">
    <path d="M17 25h99v63H17z" fill="#c69d6c" stroke="#e8c89f" stroke-width="2"/>
    <path d="M27 21h105v63H27z" fill="#f3deb7" stroke="#fdf1d5" stroke-width="2"/>
    <path d="M40 36h76m-76 9h52m-52 9h68m-68 9h53" stroke="#a58075" stroke-width="2" opacity=".8"/>
    <path class="bc-story-flap" data-cover-motion d="M27 47h105L79 81Z" fill="#e1bb90" stroke="#ffecc6" stroke-width="2"/>
  </svg></div>`,
  "board-bez-tak-nie": `<div class="other-cover board-cover bc-no-yes" aria-hidden="true"><svg viewBox="0 0 150 102">
    <path d="M7 25q0-12 12-12h63q13 0 13 12v18q0 12-13 12h-42l-16 13 3-13h-8Q7 55 7 43Z" fill="#bce2ef"/>
    <text x="50" y="41" fill="#234260">TAK</text>
    <path d="M63 63q0-11 11-11h57q12 0 12 11v16q0 11-12 11h-7l2 11-14-11H74Q63 90 63 79Z" fill="#ecc5e5"/>
    <text x="103" y="79" fill="#56315b">NIE</text>
    <path class="bc-no-yes-cross" data-cover-motion pathLength="1" d="m25 45 50-21m10 57 42-19" fill="none" stroke="#ad315c" stroke-width="4" stroke-linecap="round"/>
  </svg></div>`,
  "board-kubki": `<div class="other-cover board-cover bc-cup-toss" aria-hidden="true"><svg viewBox="0 0 180 100">
    <path d="M37 68 155 59 176 85 10 92Z" fill="#c09265" stroke="#f1c99b" stroke-width="2"/>
    <path d="M69 40 77 69Q90 76 103 67L109 40Z" fill="#62aabf"/><ellipse cx="89" cy="40" rx="20" ry="6" fill="#3c687d" stroke="#8dc4d3" stroke-width="3"/>
    <path d="M112 46 120 79Q135 86 149 77L155 46Z" fill="#e37376"/><ellipse cx="133.5" cy="46" rx="21.5" ry="7" fill="#913d51" stroke="#f2a0a0" stroke-width="3"/>
    <g class="bc-cup-toss-ball" data-cover-motion><circle cx="41" cy="71" r="13" fill="#dbe366"/><path d="M32 62q11 6 5 20m11-22q-5 9 5 16" fill="none" stroke="#fff9cc" stroke-width="2"/></g>
  </svg></div>`,
  "board-kapsle": `<div class="other-cover board-cover bc-caps" aria-hidden="true"><svg viewBox="0 0 180 100">
    <path d="M22 75h55l47-49h33" fill="none" stroke="#f7edc9" stroke-width="37" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M22 75h55l47-49h33" fill="none" stroke="#343c43" stroke-width="32" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M22 75h55l47-49h33" fill="none" stroke="#f7edc988" stroke-width="1" stroke-dasharray="4 5"/>
    <g class="bc-caps-disc" data-cover-motion><circle cx="34" cy="74" r="13" fill="#58c2d2" stroke="#e1f4dd" stroke-width="4" stroke-dasharray="2 2"/><circle cx="34" cy="74" r="6" fill="#adedef"/></g>
  </svg></div>`,
  "board-kolko-krzyzyk": `<div class="other-cover board-cover bc-tic" aria-hidden="true"><svg viewBox="0 0 115 102" fill="none" stroke-linecap="round">
    <path d="M37 5v92m38-92v92M9 34h94m-94 34h94" stroke="#dacaf178" stroke-width="2"/>
    <g stroke="#c3eaff" stroke-width="5"><path d="m15 13 13 13m0-13L15 26m35 18 13 13m0-13L50 57"/><path class="bc-tic-mark" data-cover-motion pathLength="1" d="m87 77 13 13m0-13L87 90"/></g>
    <g stroke="#ffbad6" stroke-width="4"><circle cx="94" cy="19" r="7"/><circle cx="22" cy="83" r="7"/></g>
    <path class="bc-tic-win" data-cover-motion d="m13 12 88 78" stroke="#ffd277" stroke-width="3"/>
  </svg></div>`,
  "board-kropki": `<div class="other-cover board-cover bc-dots" aria-hidden="true"><svg viewBox="0 0 110 86">
    <path d="M12 12h86M12 34h86M12 56h86M12 78h86M20 5v76M42 5v76M64 5v76M86 5v76" stroke="#fff4"/>
    <path class="bc-dots-path" data-cover-motion d="M42 34 64 12 86 34 86 56 64 78 42 56Z"/>
    <g fill="#7be8d6"><circle cx="42" cy="34" r="5"/><circle cx="42" cy="56" r="5"/><circle cx="64" cy="78" r="5"/><circle cx="86" cy="56" r="5"/><circle cx="86" cy="34" r="5"/><circle class="bc-dots-last" data-cover-motion cx="64" cy="12" r="5"/></g>
    <g fill="#ffd1df"><circle cx="64" cy="34" r="5"/><circle cx="64" cy="56" r="5"/><circle cx="20" cy="56" r="5"/></g>
  </svg></div>`,
  "board-kwadraty": `<div class="other-cover board-cover bc-squares" aria-hidden="true">
    <span class="bc-squares-sheet"><i>K</i><i>W</i><b data-cover-motion></b></span>
  </div>`,
  "board-domino": `<div class="other-cover board-cover bc-domino" aria-hidden="true">
    <div class="bc-domino-row">${dominoTile(1,3)}${dominoTile(3,2)}${dominoTile(2,4,true)}</div>
    <i class="bc-domino-join" data-cover-motion></i><i class="bc-domino-spark" data-cover-motion>✨</i>
  </div>`,
};

const boardCharadesCover = `<div class="other-cover board-cover bc-charades" aria-hidden="true">
  <i class="bc-spotlight" data-cover-motion></i>
  <div class="bc-mime" data-cover-motion><i>😄</i><b></b><em data-cover-motion></em><em data-cover-motion></em></div>
  <i class="bc-chip bc-mime-guess" data-cover-motion>Pingwin! ✓</i><i class="bc-mime-penguin" data-cover-motion>🐧</i>
</div>`;

const tournamentCover = `<div class="other-cover tiktok-cover tt-tournament" aria-hidden="true">
  <div class="tt-tournament-bracket">
    <svg viewBox="0 0 200 100" preserveAspectRatio="none">
      <path d="M25 25 H54 V50 H88 M25 75 H54 V50 M175 25 H146 V50 H112 M175 75 H146 V50"/>
      <path class="tt-bracket-route" data-cover-motion pathLength="1" d="M25 25 H54 V50 H100 M175 75 H146 V50 H100"/>
    </svg>
    <i class="tt-bracket-album bc-music-left-top" data-cover-motion>🌆</i>
    <i class="tt-bracket-album bc-music-left-bottom" data-cover-motion>🌴</i>
    <i class="tt-bracket-album bc-music-right-top" data-cover-motion>🌙</i>
    <i class="tt-bracket-album bc-music-right-bottom" data-cover-motion>🌊</i>
    <i class="tt-bracket-final" data-cover-motion>🎵</i>
    <i class="tt-bracket-trophy" data-cover-motion>🏆</i>
  </div>
</div>`;

export function libraryCover(mode, context) {
  if (mode.id === "playlista-cup") return tournamentCover;
  if (mode.id === "charades" && context === "board") return boardCharadesCover;
  if (boardCovers[mode.id]) return boardCovers[mode.id];
  if (tiktokCovers[mode.id]) return tiktokCovers[mode.id];
  if (knowledgeCovers[mode.id]) return knowledgeCovers[mode.id];
  if (minecraftCovers[mode.id]) return minecraftCovers[mode.id];
  if (pokemonCovers[mode.id]) return pokemonCovers[mode.id];
  if (otherCovers[mode.id]) return otherCovers[mode.id];
  const scene = scenes[mode.id];
  if (!scene) return null;
  const [pattern,motion,base,accent,left,center,right] = scene;
  const side = (name, value) => value ? `<i class="cover-piece cover-side cover-${name}">${escapeHtml(value)}</i>` : "";
  return `<div class="cover-scene cover-pattern-${pattern} cover-motion-${motion}" style="--cover-base:${base};--cover-accent:${accent}" aria-hidden="true">
    <div class="cover-pattern"></div><div class="cover-objects">
      ${side("left",left)}<i class="cover-piece cover-center">${pixelArt[mode.id] ? `<img src="/assets/minecraft/${pixelArt[mode.id]}" alt="" loading="lazy" decoding="async">` : escapeHtml(center || mode.symbol)}</i>${side("right",right)}
    </div></div>`;
}
