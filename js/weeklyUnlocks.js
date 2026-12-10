const HOUR = 60 * 60 * 1000;
const WEEK = 7 * 24 * HOUR;
const FIRST_SATURDAY = Date.UTC(2026, 10, 21, 20);
const warsawHour = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Warsaw",
  hour: "numeric",
  hourCycle: "h23",
});

// Kolejność premier jest wspólna dla wszystkich graczy.
const releaseOrder = [
  "minecraft-redstone",
  "board-memory",
  "zgadnij-cene",
  "guess-the-country",
  "idealne-kolo",
  "znajdz-roznice",
  "board-kolko-krzyzyk",
  "pokemon-last-letter",
  "board-domino",
  "board-kapsle",
  "board-warcaby",
  "board-cztery",
  "board-kropki",
  "board-statki",
  "board-chinczyk",
  "board-znikajace-biurko",
  "minecraft-sprint",
  "board-szkice-na-czas",
  "pokemon-match-type",
  "board-weze-drabiny",
  "board-bez-tak-nie",
  "board-pudelko-blefu",
  "board-kubki",
  "minecraft-truth",
  "board-reversi",
  "pokemon-evolution",
  "board-kwadraty",
  "pokemon-types",
  "board-skladana-historyjka",
  "board-slowotwor",
  "minecraft-biome",
  "bitwa-hitow",
  "minecraft-crafting",
  "dokoncz-tekst",
];

const releases = releaseOrder.map((modeId, index) => {
  const eveningUtc = FIRST_SATURDAY + index * WEEK;
  const offset = Number(warsawHour.format(eveningUtc)) - 20;
  const unlockAt = eveningUtc - offset * HOUR;
  return Object.freeze({ modeId, unlockAt, celebrationEndsAt: unlockAt + HOUR });
});
const releaseByMode = new Map(releases.map(release => [release.modeId, release]));

export function weeklyModeRelease(modeId) {
  return releaseByMode.get(modeId);
}

export function weeklyUnlockSnapshot(now = Date.now()) {
  const nextIndex = releases.findIndex(release => release.unlockAt > now);
  const index = nextIndex === -1 ? releases.length : nextIndex;
  const latest = releases[index - 1] || null;
  const next = releases[index] || null;
  const celebrating = Boolean(latest && now < latest.celebrationEndsAt);
  return {
    latest, next, celebrating,
    remaining: releases.length - index,
    nextChangeAt: celebrating ? latest.celebrationEndsAt : next?.unlockAt,
  };
}
