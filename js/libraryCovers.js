import { escapeHtml } from "./utils.js?v=20261121-8";
import { journeyPerson } from "./alexJourney.js?v=20261121-8";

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
  "minecraft-crafting":["craft","craft","#604930","#a78655","▦","", "▣"],
  "minecraft-biome":["terrain","evolve","#326057","#81a76f","▾","","✧"],
  "minecraft-truth":["blocks","vote","#4d5363","#7b9b85","✓","","✕"],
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
  "minecraft-biome":"backpack/grass_block_side.png",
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

function rollCoverSprite(card, selector, width, height, pool, source) {
  const image = card.querySelector(selector);
  if (!image) return;
  const sprite = new Image(width,height);
  sprite.alt = "";
  sprite.src = source(pool[Math.floor(Math.random()*pool.length)]);
  spriteRolls.set(card,sprite);
  // Keep the last decoded sprite visible while the new one loads.
  void sprite.decode().then(()=>{
    if (spriteRolls.get(card) === sprite && image.isConnected) image.replaceWith(sprite);
  },()=>{});
}

export function rollLibraryCover(card) {
  if (card.dataset.gameId === "pokemon-auction") {
    rollCoverSprite(card,".poke-auction-lot img",96,96,auctionPokemon,spriteUrl);
    return;
  }
  if (card.dataset.gameId === "minecraft-mob") {
    rollCoverSprite(card,".mc-mob-head img",64,64,coverMobs,mobSpriteUrl);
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

export function libraryCover(mode) {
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
