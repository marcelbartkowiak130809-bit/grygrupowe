export const adventStart = Date.parse("2026-12-01T00:00:00+01:00");
const dayMs = 86_400_000;
export const adventEnd = Date.parse("2026-12-31T00:00:00+01:00");

const decoration = (id, type, name, emoji, description, rarity = "epic") =>
  ({ id, type, name, emoji, description, rarity, price:0, exclusive:true, source:"advent" });

export const adventDecorations = [
  decoration("xmasSantaHat", "frame", "Czapka Mikołaja", "🎅", "Czerwona czapka z puszystym białym pomponem."),
  decoration("xmasRibbonNick", "nick", "Świąteczna wstążka", "🎀", "Nick w kolorach czerwonej i złotej wstążki."),
  decoration("xmasPeppermint", "candy", "Miętowa laseczka", "🍬", "Miętowy cukierek w świątecznych barwach."),
  decoration("xmasSnowClock", "clock", "Zegar pierwszego śniegu", "❄️", "Mroźna tarcza z błękitną obwódką."),
  decoration("xmasFirMarker", "marker", "Choinkowy marker", "🎄", "Zielony marker owinięty złotą girlandą."),
  decoration("xmasBaubleBomb", "bomb", "Bombka z lontem", "💣", "Szklana ozdoba z podejrzanie długim lontem."),
  decoration("xmasMemory", "board-memory", "Pocztówki z bieguna", "🧣", "Zielone rewersy i kremowe karty z czerwonymi krawędziami."),
  decoration("xmasLudo", "board-ludo", "Świąteczny jarmark", "🛷", "Plansza chińczyka w kolorach świątecznego jarmarku."),
  decoration("xmasSequence", "sequence", "Lampki na choince", "💡", "Lampki zapalają się, gdy odtwarzasz sekwencję."),
  decoration("xmasBellIdle", "idle", "Dzwoneczek", "🔔", "Mały złoty dzwoneczek kołysze się przy awatarze."),
  decoration("xmasGrinchMask", "frame", "Maska Grincha", "💚", "Zielona maska z charakterystycznie złośliwym uśmiechem.", "legendary"),
  decoration("xmasSnowLose", "lose", "Zasypany śniegiem", "⛄", "Śnieg zasypuje awatar po przegranej.", "legendary"),
  decoration("xmasGiftWin", "win", "Deszcz prezentów", "🎁", "Na zwycięzcę spadają kolorowe prezenty.", "legendary"),
  decoration("xmasStarAura", "aura", "Gwiazda wigilijna", "🌟", "Złota gwiazda i drobne iskry krążą wokół awatara.", "mythic"),
];

export const adventDecorationById = Object.fromEntries(adventDecorations.map(item => [item.id, item]));
export function adventAvatarDecoration(frame) {
  if (frame === "xmasSantaHat") return '<span class="advent-santa-hat" aria-hidden="true"><i></i></span>';
  if (frame === "xmasGrinchMask") return '<span class="advent-grinch-mask" aria-hidden="true"><i></i></span>';
  return "";
}

export function adventResultDecoration(id) {
  if (id === "xmasSnowLose") return '<span class="advent-fx-snow" aria-hidden="true">❄</span>';
  if (id === "xmasGiftWin") return '<span class="advent-fx-present" aria-hidden="true">🎁</span>';
  return "";
}
const cosmetic = id => ({ cosmetic:id });
const potion = (id, quantity = 1) => ({ potions:{ [id]:quantity } });
const door = (day, metric, target, prize) => ({ day, metric, target, prize });

export const adventDoors = [
  door(1, "games", 1, cosmetic("xmasSantaHat")),
  door(2, "games", 1, { coins:300 }),
  door(3, "games", 1, potion("coins-i")),
  door(4, "games", 1, cosmetic("xmasRibbonNick")),
  door(5, "modes", 2, { xp:150 }),
  door(6, "games", 2, cosmetic("xmasPeppermint")),
  door(7, "games", 2, potion("xp-i", 2)),
  door(8, "modes", 2, cosmetic("xmasSnowClock")),
  door(9, "games", 3, { coins:650 }),
  door(10, "games", 3, cosmetic("xmasFirMarker")),
  door(11, "modes", 2, potion("coins-ii", 2)),
  door(12, "games", 3, cosmetic("xmasBaubleBomb")),
  door(13, "games", 4, { xp:350 }),
  door(14, "modes", 3, cosmetic("xmasMemory")),
  door(15, "games", 4, cosmetic("xmasLudo")),
  door(16, "games", 5, potion("xp-ii", 2)),
  door(17, "modes", 3, cosmetic("xmasSequence")),
  door(18, "games", 5, cosmetic("xmasBellIdle")),
  door(19, "games", 6, { coins:1_400, xp:400 }),
  door(20, "modes", 3, cosmetic("xmasGrinchMask")),
  door(21, "games", 6, cosmetic("xmasSnowLose")),
  door(22, "modes", 4, { potions:{ "coins-iii":2, "xp-iii":2 }, xp:600 }),
  door(23, "games", 7, cosmetic("xmasGiftWin")),
  door(24, "games", 8, { ...cosmetic("xmasStarAura"), coins:5_000, xp:1_500, potions:{ "coins-iii":3, "xp-iii":3 } }),
];

export function adventDay(now) {
  return now >= adventStart && now < adventEnd ? Math.floor((now - adventStart) / dayMs) + 1 : 0;
}

export function adventStatus(door, profile, now) {
  const day = adventDay(now);
  const claimed = Boolean(profile?.adventClaims?.[door.day]);
  const locked = !day || door.day > day;
  const requiresQuest = !locked && door.day < day;
  if (!requiresQuest) return { progress:0, claimed, locked, requiresQuest, ready:!claimed && !locked };

  const history = Array.isArray(profile?.gameHistory) ? profile.gameHistory : [];
  const played = history.filter(game => game?.playedAt >= adventStart && game.playedAt <= now);
  const value = door.metric === "modes" ? new Set(played.map(game => game.mode).filter(Boolean)).size
    : new Set(played.map(game => game.id).filter(Boolean)).size;
  const progress = Math.min(value, door.target);
  return { progress, claimed, locked, requiresQuest, ready:!claimed && progress >= door.target };
}

export function grantAdventDoor(door, profile, now, grantProgression) {
  if (!profile || !adventStatus(door, profile, now).ready) return null;
  const { coins, xp, potions, cosmetic } = door.prize;
  const progress = xp ? grantProgression(profile, xp).profile : profile;
  const money = profile.nickOnly ? "sessionMoney" : "money";
  const reward = { ...progress, adventClaims:{ ...progress.adventClaims, [door.day]:now }, updatedAt:now };
  if (coins) reward[money] = (Number(progress[money]) || 0) + coins;
  if (cosmetic) reward.ownedCosmetics = { ...progress.ownedCosmetics, [cosmetic]:true };
  if (potions) reward.potionInventory = { ...progress.potionInventory };
  for (const [id, quantity] of Object.entries(potions || {})) {
    reward.potionInventory[id] = (Number(reward.potionInventory[id]) || 0) + quantity;
  }
  return reward;
}
