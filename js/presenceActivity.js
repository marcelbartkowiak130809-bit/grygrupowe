export const presenceTtlMs = 45_000;

export function isPresent(client, now) {
  const seenAt = Number(client?.seenAt);
  return seenAt > 0 && now - seenAt < presenceTtlMs;
}

export function onlinePresenceIds(users, now) {
  return Object.entries(users || {}).filter(([, user]) =>
    Object.values(user?.clients || {}).some(client => isPresent(client, now))).map(([uid]) => uid);
}

export function presenceActivity(rooms, siteIds, now) {
  const siteOnline = new Set(siteIds || []);
  const online = new Set(siteOnline);
  const modes = new Map();
  for (const { id, status, players, presence } of rooms) {
    let mode = modes.get(id);
    const active = players.filter(uid => {
      const clients = Object.values(presence?.[uid] || {});
      if (!clients.length) return siteIds === null || siteOnline.has(uid);
      return clients.some(client => client?.online !== false && isPresent(client, now));
    });
    if (!active.length) continue;
    if (!mode) {
      mode = { players:new Set(), lobbies:0 };
      modes.set(id, mode);
    }
    for (const uid of active) {
      mode.players.add(uid);
      online.add(uid);
    }
    if (status === "lobby") mode.lobbies++;
  }
  return {
    online:online.size,
    modes:Object.fromEntries([...modes].map(([id, mode]) => [id, { players:mode.players.size, lobbies:mode.lobbies }])),
  };
}
