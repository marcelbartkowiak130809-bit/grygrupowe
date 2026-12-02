import assert from "node:assert/strict";
import { test } from "node:test";
import { onlinePresenceIds, presenceActivity, presenceTtlMs } from "../js/presenceActivity.js";

const now = 1_800_000_000_000;
const live = { heartbeat:{ online:true, seenAt:now - 1000 } };
const auction = (players, presence, status = "playing") => ({ id:"pokemon-auction", status, players, presence });

test("two connected auction players are included even when the site heartbeat misses one", () => {
  const room = auction(["alice", "bob"], { alice:live, bob:live });
  assert.deepEqual(presenceActivity([room], ["alice"], now), {
    online:2, modes:{ "pokemon-auction":{ players:2, lobbies:0 } },
  });
});

test("stale, disconnected and unverified seats do not inflate auction activity", () => {
  const room = auction(["alice", "bob", "chris", "dana"], {
    alice:live,
    bob:{ departed:{ online:false, seenAt:now } },
    chris:{ stale:{ online:true, seenAt:now - presenceTtlMs } },
  }, "lobby");
  assert.deepEqual(presenceActivity([room], ["alice", "bob"], now), {
    online:2, modes:{ "pokemon-auction":{ players:1, lobbies:1 } },
  });
  assert.deepEqual(presenceActivity([auction(["dana"], {}, "lobby")], [], now), { online:0, modes:{} });
});

test("multiple tabs and multiple room entries are deduplicated per player", () => {
  const site = { alice:{ clients:{ ...live, second:{ seenAt:now } } },
    bob:{ clients:{ last:{ seenAt:now - presenceTtlMs } } } };
  const ids = onlinePresenceIds(site, now);
  assert.deepEqual(ids, ["alice"]);
  const room = auction(["alice"], { alice:live });
  assert.deepEqual(presenceActivity([room, room], ids, now), {
    online:1, modes:{ "pokemon-auction":{ players:1, lobbies:0 } },
  });
});
