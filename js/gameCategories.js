import { isModeLocked, modeReleaseTime } from "./upcomingModes.js?v=20261210-9";

const tabletopGames = new Set(["bomba", "5-sekund", "wavelength", "hangman", "charades", "word-chain", "kim-jestem"]);

export const libraryCategories = [
  { id:"music", name:"Muzyka", symbol:"♫", path:"/muzyka", screen:"music-select" },
  { id:"tiktok", name:"Hity TikToka", symbol:"♪", path:"/hity-tiktoka", screen:"tiktok-select" },
  { id:"minecraft", name:"Minecraft", symbol:"⛏️", path:"/minecraft", screen:"minecraft-select" },
  { id:"board", name:"Planszówki", symbol:"🎲", path:"/planszowki", screen:"board-select" },
  { id:"pokemon", name:"Pokémon", symbol:"⚡", path:"/pokemony", screen:"pokemon-select" },
  { id:"knowledge", name:"Wiedza", symbol:"💡", path:"/wiedza", screen:"knowledge-select" },
  { id:"other", name:"Inne", symbol:"✦", path:"/inne", screen:"other-select" },
];

const categoryById = new Map(libraryCategories.map(category => [category.id, category]));

export function gameCategory(mode) {
  if (categoryById.has(mode?.libraryCategory)) return mode.libraryCategory;
  if (tabletopGames.has(mode?.id)) return "board";
  if (categoryById.has(mode?.audience)) return mode.audience;
  return mode?.collections?.find(id => categoryById.has(id)) || "other";
}

export function libraryModeCategory(mode) {
  return categoryById.get(gameCategory(mode));
}

export function libraryModesFor(games, category) {
  return games.filter(mode => !mode.hiddenFromLibrary &&
    (gameCategory(mode) === category || mode.collections?.includes(category)));
}

const normalize = value => String(value || "").toLocaleLowerCase("pl-PL").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l").trim();
export const supportsSoloPractice = mode => Boolean(mode?.supportsLobby && !mode.soloModeId && (mode.minPlayers === 1 || mode.soloPractice));
export const soloEntryId = mode => mode?.soloModeId || (supportsSoloPractice(mode) ? mode.id : "");

export function libraryBadgeRanks(games, now = Date.now(), modeCounts = {}) {
  const available = games.filter(mode => !mode.hiddenFromLibrary && !isModeLocked(mode.id, now));
  const newest = available.map(mode => ({ id:mode.id, time:modeReleaseTime(mode) }))
    .filter(({ time }) => Number.isFinite(time) && time <= now)
    .sort((a, b) => b.time - a.time);
  const mostPlayed = available.map(mode => ({
    id:mode.id,
    count:(Number(modeCounts[mode.id]) || 0) +
      (mode.soloModeId && mode.soloModeId !== mode.id ? Number(modeCounts[mode.soloModeId]) || 0 : 0),
  })).filter(({ count }) => count > 0)
    .sort((a, b) => b.count - a.count || a.id.localeCompare(b.id));
  return {
    new:new Set(newest.slice(0, 3).map(({ id }) => id)),
    popular:new Set(mostPlayed.slice(0, 3).map(({ id }) => id)),
  };
}

export function libraryGameBadges(mode, ranks) {
  return [
    ...(ranks?.new.has(mode.id) ? ["new"] : []),
    ...(ranks?.popular.has(mode.id) ? ["popular"] : []),
    ...(mode.badges || []),
  ];
}

export function libraryGameTags(mode, ranks) {
  const audience = ["crew","everyone"].includes(mode.audience)
    ? mode.audience
    : mode.supportsSolo && !mode.supportsLobby ? "" : "everyone";
  return [audience, ...(mode.supportsSolo || soloEntryId(mode) ? ["solo"] : []), ...libraryGameBadges(mode, ranks)].filter(Boolean);
}

export function filterLibraryGames(games, filter, input, ranks) {
  const query = normalize(input);
  if (filter === "category" || (filter === "main" && !query)) return [];
  return games.filter(mode => {
    if (mode.hiddenFromLibrary || (!["all","main"].includes(filter) && !libraryGameTags(mode, ranks).includes(filter))) return false;
    if (!query) return true;
    const categories = libraryCategories
      .filter(category => gameCategory(mode) === category.id || mode.collections?.includes(category.id))
      .map(category => category.name);
    return normalize([mode.name, mode.description, ...categories].join(" ")).includes(query);
  });
}
