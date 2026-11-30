import { escapeHtml } from "./utils.js?v=20261121-8";

// Backdrop, motion, base color, highlight, and the three pieces of artwork.
const scenes = {
  udowodnij:["steps","raise","#343684","#5f8fba","3","↑","5"],
  impostor:["radar","suspect","#382348","#c24961","●","◈","●"],
  "kim-jestem":["paper","flip","#563b66","#af7384","••","?","✦"],
  "inne-pytanie":["speech","offset","#463778","#aa6d9a","?","?","!"],
  "zatruty-cukierek":["stripes","roll","#672c58","#bd6a64","✧","🍬","✦"],
  "dorysuj-wykres":["chart","trace","#254260","#5a7fb1","","↗","·"],
  "zgadnij-cene":["receipt","tag","#614a39","#b5824f","···","29?","··"],
  "guess-the-country":["atlas","flag","#254960","#559d8a","✦","⚑","·"],
  "najblizej-prawdy":["target","aim","#224a58","#558d75","","◎","➤"],
  "5-sekund":["ticks","hand","#633852","#ac6c73","·","⑤","·"],
  zegar:["ticks","hand","#2c3c68","#6285ab","·","◷","·"],
  "pokemon-dex":["tech","scan","#663448","#a75469","▤","◉","✚"],
  "pokemon-last-letter":["paper","offset","#383f75","#7472a6","A","↪","Z"],
  "pokemon-evolution":["energy","evolve","#373d73","#7a69b0","◦","✧","✦"],
  "pokemon-auction":["auction","bid","#583d45","#a97a62","1","⚒","3"],
  "pokemon-types":["energy","orbit","#365076","#7e78a5","🔥","◈","💧"],
  "pokemon-match-type":["split","meet","#333f65","#9b6a8a","⚡","×","💧"],
  "pokemon-type-draw":["prism","roll","#4c3b74","#8576b9","❄","⚄","⚡"],
  wavelength:["waves","balance","#2d4269","#7772b4","","◠","↑"],
  "number-mystery":["ballot","flip","#483b74","#8d77b3","1","?","9"],
  "unique-answer":["sprinkle","offset","#3c3f6a","#80699d","◆","●","★"],
  "polacz-nas":["links","meet","#3f355e","#8d78af","A","↔","A"],
  klamca:["stage","suspect","#492c50","#9d5d89","◌","🎭","?"],
  "falszywa-wiadomosc":["speech","scan","#273e65","#557da9","···","⚠","··"],
  quiz:["ballot","vote","#56334d","#a16f64","A","?","C"],
  mathematics:["paper","raise","#2e4668","#629eaa","×","∑","+"],
  marker:["paper","trace","#4e385e","#a46d9a","╳","✎","◯"],
  sequence:["tech","sequence","#293968","#6f82b7","●","◆","■"],
  family:["ballot","flip","#3b5274","#6b91b4","2","★","4"],
  "word-chain":["links","meet","#4a375d","#9c6e96","A","→","B"],
  charades:["stage","gesture","#573856","#b17783","✦","🎭","✧"],
  hangman:["paper","trace","#443777","#827cc0","_","A","_"],
  "tajna-zasada":["tech","scan","#303958","#7068a3","●","◇","●"],
  "minecraft-sprint":["blocks","mine","#354e4e","#6d9868","▪","", "◆"],
  "minecraft-backpack":["blocks","raise","#594d43","#90805b","▪","🎒","◆"],
  "minecraft-journey":["terrain","offset","#344956","#769372","◆","⌂","✦"],
  "minecraft-crafting":["craft","craft","#604930","#a78655","▦","", "▣"],
  "minecraft-mob":["cave","peek","#333e5e","#6b7596","▪","","▪"],
  "minecraft-biome":["terrain","evolve","#326057","#81a76f","▾","","✧"],
  "minecraft-truth":["blocks","vote","#4d5363","#7b9b85","✓","","✕"],
  "minecraft-redstone":["circuit","sequence","#52313a","#a16066","▪","","◆"],
  "board-zgadnij-kto":["paper","flip","#524974","#ae83a7","••","🔎","?"],
  "board-chinczyk":["ludo","roll","#36496a","#659d8d","●","⚄","●"],
  "board-slowotwor":["paper","offset","#365855","#89a87a","S","Ł","O"],
  "board-statki":["sea","aim","#23455f","#547aa3","×","▰","◯"],
  "board-reversi":["reversi","flip","#294c48","#639079","○","◐","●"],
  "board-warcaby":["checker","slide","#59383f","#ba876c","●","⛀","●"],
  "board-cztery":["connect","drop","#2b466f","#597cbc","●","●","●"],
  "board-domino":["table","domino","#34465b","#74978a","⠿","⠶","⠇"],
  "pojedynek-hitow":["vinyl","spin","#41366f","#9a6aa8","♪","◉","♪"],
  "bitwa-hitow":["equalizer","volume","#44345e","#a477a6","▃","♫","▆"],
  "popularnosc-hitow":["chart","trace","#2c4d66","#698dac","♪","↗","♪"],
  "dokoncz-tekst":["score","offset","#4b386a","#a37eae","♪","✎","…"],
  songspot:["waves","listen","#23435b","#669aaa","·","🎧","·"],
  "playlista-cup":["bracket","raise","#57405b","#ae8663","♪","♛","♫"],
};

const pixelArt = {
  "minecraft-sprint":"backpack/iron_pickaxe.png",
  "minecraft-crafting":"backpack/wooden_pickaxe.png",
  "minecraft-mob":"mob-heads/creeper.png",
  "minecraft-biome":"backpack/grass_block_side.png",
  "minecraft-redstone":"backpack/redstone.png",
};

const mixCoverOptions = [
  ["🎵","#b0449a"], ["🧩","#207f83"], ["💡","#aa641a"], ["🎮","#474faa"], ["⛏️","#438052"],
];

const otherCovers = {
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

export function rollLibraryCover(card) {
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

export function libraryCover(mode) {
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
