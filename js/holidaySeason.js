const calendar = new Intl.DateTimeFormat("en", {year:"numeric", month:"numeric", day:"numeric", timeZone:"Europe/Warsaw"});

// Four-day steps, using local calendar dates rather than elapsed hours.
export function snowRemaining(now = Date.now()) {
  const [month, day, year] = calendar.format(now).split("/").map(Number);
  if (month === 12) return 1;
  const start = Date.UTC(year, 0, 7);
  const end = Date.UTC(year, 2, 21);
  const date = Date.UTC(year, month - 1, day);
  if (date >= end) return 0;
  if (date < start) return 1;
  const step = 4 * 86400000;
  return 1 - (1 + Math.floor((date - start) / step)) / (1 + Math.ceil((end - start) / step));
}

export function holidaySeason(now = Date.now()) {
  const [month, day] = calendar.format(now).split("/").map(Number);
  return month === 12 || (month === 1 && day <= 6);
}

export function festiveSong(track) {
  return /^(holiday|christmas)$/i.test(track.genre) ||
    /christmas|navidad|jingle bell|sleigh ride|winter wonderland|santa claus|let it snow|świąt|święta|kolęd|mikołaj|dzwoneczk/i.test(track.title);
}

// Keep the existing random order within each group, without duplicating songs.
export function seasonalOrder(shuffled, random = Math.random, now = Date.now()) {
  if (!holidaySeason(now)) return shuffled;
  const festive = shuffled.filter(festiveSong);
  if (!festive.length) return shuffled;
  const ordinary = shuffled.filter(t => !festiveSong(t));
  let f = 0, o = 0;
  return shuffled.map(() => o === ordinary.length || (f < festive.length && random() < .2)
    ? festive[f++] : ordinary[o++]);
}
export function pickSeasonalSong(pool, random = Math.random) {
  const holiday = holidaySeason() ? pool.filter(festiveSong) : [];
  const draw = holiday.length && random() < .2 ? holiday : pool;
  return draw[Math.floor(random() * draw.length)] || null;
}
