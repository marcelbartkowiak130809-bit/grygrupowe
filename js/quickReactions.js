import { escapeHtml } from "./utils.js?v=20261208-13";

export const QUICK_REACTIONS = [
  { id:"thumbsUp", label:"👍", text:"👍" },
  { id:"laugh", label:"😂", text:"😂" },
  { id:"surprised", label:"😮", text:"😮" },
  { id:"cry", label:"😭", text:"😭" },
  { id:"clap", label:"👏", text:"👏" },
  { id:"heart", label:"❤️", text:"❤️" },
  { id:"fire", label:"🔥", text:"🔥" },
  { id:"skull", label:"💀", text:"💀" },
  { id:"gg", label:"GG", text:"GG" },
  { id:"xd", label:"XD", text:"XD" },
];

const views = new WeakMap();

function createReactionPicker(send) {
  const panel = document.createElement("section");
  panel.className = "quick-reactions-side";
  const buttons = QUICK_REACTIONS.map(item =>
    `<button type="button" class="quick-reaction-button" data-quick-reaction="${item.id}" aria-label="Reakcja ${item.label}">${item.label}</button>`
  ).join("");
  panel.innerHTML = `<button class="quick-reactions-toggle" type="button" aria-label="Reakcje" aria-expanded="false" aria-controls="quick-reactions-picker" title="Reakcje"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 14a4.5 4.5 0 0 0 8 0M9 10h.01M15 10h.01"/></svg></button>
    <div class="quick-reactions-bar" id="quick-reactions-picker" role="group" aria-label="Szybkie reakcje" inert>${buttons}</div>`;
  const toggle = panel.querySelector(".quick-reactions-toggle");
  const picker = panel.querySelector(".quick-reactions-bar");
  const controller = new AbortController();
  const options = {signal:controller.signal};
  let cooldown, pending = false;
  const setOpen = open => {
    toggle.setAttribute("aria-expanded",String(open));
    panel.classList.toggle("is-open",open);
    picker.inert = !open;
  };
  toggle.onclick = () => setOpen(picker.inert);
  document.addEventListener("pointerdown",event => {
    if (!picker.inert && !panel.contains(event.target)) setOpen(false);
  },options);
  panel.addEventListener("keydown",event => {
    if (event.key !== "Escape" || picker.inert) return;
    event.preventDefault();
    event.stopPropagation();
    setOpen(false);
    toggle.focus();
  });
  const buttonControls = [...picker.querySelectorAll("button")];
  const setCooling = cooling => {
    panel.classList.toggle("is-cooldown",cooling);
    buttonControls.forEach(button => { button.disabled = cooling; });
  };
  picker.onclick = async event => {
    const button = event.target.closest("[data-quick-reaction]");
    if (!button || pending || button.disabled) return;
    pending = true;
    setOpen(false);
    toggle.focus({preventScroll:true});
    setCooling(true);
    try {
      if (await send(button.dataset.quickReaction)) {
        if (controller.signal.aborted) return;
        panel.classList.remove("has-sent");
        void toggle.offsetWidth;
        panel.classList.add("has-sent");
        cooldown = window.setTimeout(() => setCooling(false),2000);
      } else setCooling(false);
    } catch {
      setCooling(false);
    } finally {
      pending = false;
    }
  };
  document.body.append(panel);
  return {panel, dispose:() => { controller.abort(); window.clearTimeout(cooldown); panel.remove(); }};
}

export function clearQuickReactions(root) {
  const current = views.get(root);
  if (!current) return;
  current.dispose();
  current.layer.remove();
  for (const {timer} of current.bubbles.values()) window.clearTimeout(timer);
  views.delete(root);
}

export function renderQuickReactions(root, room, accounts, actions, now = Date.now()) {
  const key = JSON.stringify([room.roomId,room.game?.siteGameId || room.game?.startedAt || room.game?.createdAt || ""]);
  let current = views.get(root);
  if (current?.key !== key || !current.panel.isConnected) {
    clearQuickReactions(root);
    const picker = createReactionPicker(id => actions.quickReact(id));
    const layer = document.createElement("div");
    layer.className = "quick-reaction-bubble-layer";
    layer.setAttribute("aria-live","polite");
    document.body.append(layer);
    current = {key,...picker,layer,bubbles:new Map()};
    views.set(root,current);
  }
  for (const [uid,item] of Object.entries(room.game?.quickReactions || {}).sort(([,a],[,b])=>a?.expiresAt-b?.expiresAt)) {
    if (!(item?.expiresAt > now)) continue;
    const reaction = QUICK_REACTIONS.find(reaction => reaction.id === item.id);
    if (!reaction) continue;
    const previous = current.bubbles.get(uid);
    if (previous?.expiresAt === item.expiresAt) continue;
    if (previous) { window.clearTimeout(previous.timer); previous.bubble.remove(); }
    const bubble = document.createElement("div");
    bubble.className = "quick-reaction-bubble";
    bubble.style.setProperty("--reaction-life",`${Math.min(2200,item.expiresAt-now)}ms`);
    bubble.innerHTML = `<span>${reaction.text}</span><small>${escapeHtml(accounts?.[uid]?.nick || room.playerProfiles?.[uid]?.nick || "Gracz")}</small>`;
    current.layer.append(bubble);
    const timer = window.setTimeout(() => {
      bubble.remove();
      current.bubbles.delete(uid);
    },item.expiresAt-now);
    current.bubbles.set(uid,{bubble,timer,expiresAt:item.expiresAt});
  }
}
