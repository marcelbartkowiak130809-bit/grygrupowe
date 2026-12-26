import { levelBadgeHtml } from "./progression.js?v=20261217-16";
import { adventAvatarDecoration } from "./advent.js?v=20261217-16";
import { escapeHtml, nickScatterHtml, pixelPortraitHtml, playerFxMarkup, resultPortraitLayers } from "./cosmeticEffects.js?v=20261217-16";

export { escapeHtml };

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

export const safeCosmeticClass = value => String(value || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 48);
const safeCosmeticClassList = value => String(value || "").split(/\s+/).map(safeCosmeticClass).filter(Boolean).join(" ");

export function avatarHtml(profile = {}, className = "", options = {}) {
  const idleClass = options.disableIdle ? "" : safeCosmeticClass(profile.selectedIdleAnimation);
  const classes = `avatar ${safeCosmeticClass(profile.selectedAvatarFrame) || "defaultFrame"} ${safeCosmeticClass(profile.selectedAura) || "noAura"} ${idleClass} ${safeCosmeticClass(className)}`.trim();
  const initial = escapeHtml(Array.from(profile.nick || "?")[0].toUpperCase());
  const content = profile.avatarImage
    ? `<img src="${escapeHtml(profile.avatarImage)}" alt="" loading="lazy" decoding="async">`
    : options.pixelBreak || options.resultEffect === "loseAvatarFold" ? `<span class="avatar-original-initial">${initial}</span>` : initial;
  return `<div class="${classes}">${content}${options.pixelBreak ? pixelPortraitHtml(profile, initial) : ""}${resultPortraitLayers(profile, initial, options.resultEffect)}${adventAvatarDecoration(profile.selectedAvatarFrame)}</div>`;
}

function playerFxHtml(profile = {}, effectType = null) {
  return [
    ["win", profile.selectedWinAnimation],
    ["lose", profile.selectedLoseAnimation],
  ].filter(([type, id]) => Boolean(id) && id !== "loseLetters" && (!effectType || type === effectType)).map(([type, id]) => {
    const markup = playerFxMarkup(id);
    return markup ? `<span class="cosmetic-fx-group cosmetic-fx-${type} ${safeCosmeticClass(id)}" aria-hidden="true">${markup}</span>` : "";
  }).join("");
}

export function playerMiniHtml(profile = {}, className = "", options = {}) {
  const win = !options.effectType || options.effectType === "win" ? profile.selectedWinAnimation : "";
  const lose = !options.effectType || options.effectType === "lose" ? profile.selectedLoseAnimation : "";
  const nick = profile.nick || "Gracz";
  const nickText = lose === "loseLetters" ? nickScatterHtml(nick) : escapeHtml(nick);
  return `<div class="mini-player ${safeCosmeticClass(win)} ${safeCosmeticClass(lose)} ${safeCosmeticClassList(className)}">${playerFxHtml(profile, options.effectType)}${avatarHtml(profile, "", { ...options, pixelBreak: lose === "losePixelBreak", resultEffect: options.effectType === "win" ? win : lose })}<span class="nick ${safeCosmeticClass(profile.selectedNickEffect) || "defaultNick"}">${nickText}</span>${levelBadgeHtml(profile)}</div>`;
}

export function resultPlayerMiniHtml(profile = {}, outcome = "lose", className = "") {
  const status = outcome === "win" ? "win" : outcome === "lose" ? "lose" : "static";
  const selectedEffect = status === "win" ? profile.selectedWinAnimation : status === "lose" ? profile.selectedLoseAnimation : "";
  const resultClass = selectedEffect ? `result-player-${status}` : "result-player-static";
  return playerMiniHtml(profile, `${resultClass} ${className}`, { disableIdle: true, effectType: selectedEffect ? status : "none" });
}

export function boardPlayerStripHtml(players = [], accounts = {}, options = {}) {
  const { activeUid = "", scores = null, scoreLabel = "pkt" } = options;
  return `<section class="board-player-strip">${players.map(uid => `<article class="board-player ${uid === activeUid ? "active-board-player" : ""}" data-player-uid="${escapeHtml(uid)}">${playerMiniHtml(accounts[uid])}${scores ? `<small>${Number(scores[uid]) || 0} ${escapeHtml(scoreLabel)}</small>` : ""}</article>`).join("")}</section>`;
}

export function randomGuestNick() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let index = 0; index < 6; index += 1) suffix += chars[Math.floor(Math.random() * chars.length)];
  return `gracz_${suffix}`;
}

export function normalizeNick(nick) {
  return String(nick || "").toLowerCase().trim().replace(/\s+/g, "_")
    .replace(/[^a-z0-9_]/g, "").slice(0, 18);
}

export function normalizeAnswer(value) {
  return String(value || "").toLowerCase().trim().normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l")
    .replace(/[^a-z0-9\s-]/gi, "").replace(/\s+/g, " ");
}

export function formatClock(seconds) {
  const safe = Math.max(0, seconds);
  return `${String(Math.floor(safe / 60)).padStart(2, "0")}:${String(safe % 60).padStart(2, "0")}`;
}

export function uid(prefix = "") {
  return `${prefix}${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

const icons = {
  audio: '<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15 9.5a4 4 0 0 1 0 5"/><path d="M17.5 7a7 7 0 0 1 0 10"/>',
  crown: '<path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7Z"/><path d="M5 20h14"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  lock: '<rect width="16" height="12" x="4" y="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  logout: '<path d="M10 17l5-5-5-5"/><path d="M15 12H3"/><path d="M21 19V5a2 2 0 0 0-2-2h-6"/>',
  play: '<path d="m5 3 14 9-14 9V3Z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
  shop: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/>',
  scroll: '<path d="M8 21h10a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h9"/><path d="M8 21a3 3 0 0 1 0-6h1"/><path d="M18 9a3 3 0 0 0 0-6H7a3 3 0 0 0-3 3v12"/><path d="M7 3a3 3 0 0 1 0 6"/>',
  settings: '<path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"/><path d="m19.4 15 .1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.8 1.8 0 0 0-3.1 1.3v.2a2 2 0 1 1-4 0v-.2a1.8 1.8 0 0 0-3.1-1.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.8 1.8 0 0 0 2.3 12a1.8 1.8 0 0 0 1.3-3.1l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.8 1.8 0 0 0 9.5 4V3.8a2 2 0 1 1 4 0V4a1.8 1.8 0 0 0 3.1 1.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.8 1.8 0 0 0 20.7 12a1.8 1.8 0 0 0-1.3 3Z"/>',
  sparkles: '<path d="m12 3-1.9 5.1L5 10l5.1 1.9L12 17l1.9-5.1L19 10l-5.1-1.9Z"/><path d="m5 18-.7 1.3L3 20l1.3.7L5 22l.7-1.3L7 20l-1.3-.7Z"/><path d="m19 16-.7 1.3L17 18l1.3.7L19 20l.7-1.3L21 18l-1.3-.7Z"/>',
  timer: '<path d="M10 2h4"/><path d="M12 14v-4"/><circle cx="12" cy="14" r="8"/>',
  userPlus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>',
  user: '<path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="7" r="4"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z"/>',
};

export function icon(name, size = 20) {
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || ""}</svg>`;
}
