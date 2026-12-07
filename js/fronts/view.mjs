import {cards, cardById, cardText, factions, rarities, tacticField} from './cards.mjs?v=7';
import {activeTactics, effectiveCost, factionRules, fieldAttack, playCost} from './engine.mjs?v=10';
import {battlefieldFor,transformationThreshold} from './battlefield.mjs?v=2';

export const escape = value => String(value ?? '').replace(/[&<>"']/g,char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export const art = card => `/assets/fronts/${card.art}.webp?v=3`;
const logo = '/assets/icons/game-icon-180.png';
const cardBack = (flight='') => `<span class="tf-card-back" aria-hidden="true"${flight?` data-flight="${flight}"`:''}><img src="${logo}" alt=""></span>`;
export const back = cardBack();

export function cardFace(card,{cost=card.cost, hp=card.hp, attack=card.attack, compact=false, advanced=true,rulesVersion=5} = {}) {
  const faction = advanced && factions[card.faction];
  const powerClass = attack>card.attack?'tf-attack-up':attack<card.attack?'tf-attack-down':'';
  return `<span class="tf-card-name">${card.name}</span>
    <span class="tf-artwork" style="--illustration:url('${art(card)}')">
      <img class="tf-card-image" src="${art(card)}" alt="" ${compact?'':'loading="lazy"'} draggable="false">
      ${cost === undefined ? '' : `<i class="tf-cost" aria-label="Koszt ${cost}">${cost}</i>`}
      ${faction?`<span class="tf-faction" data-faction="${card.faction}" title="${faction.name}">${faction.glyph}<span>${faction.name}</span></span>`:''}
    </span>
    ${card.type === 'unit' ? `<span class="tf-card-stats"><b class="${powerClass}" title="Atak">⚔ ${attack}</b><b title="Życie">♥ ${hp}</b></span>` : `<span class="tf-card-stats tf-tactic-stat">✦ ${advanced && tacticField(card,rulesVersion)?'Trwała taktyka':'Taktyka'}</span>`}
    ${compact ? '' : `<span class="tf-card-text">${cardText(card,advanced,rulesVersion)}</span>`}`;
}

export function landing(status,error,canResume=false) {
  return `<main class="tf-lobby">
    <div class="tf-lobby-copy">
      <p class="tf-crest" aria-hidden="true">✶</p>
      <h1>Trzy<br><em>Fronty</em></h1>
      <p class="tf-pitch">Wezwij jednostki, zastaw pułapki i przełam obronę zamku.</p>
      <div class="tf-lobby-actions">
        ${status ? `<div class="tf-searchbox" role="status"><span class="tf-spinner"></span><strong>${status}</strong><button type="button" class="tf-quiet" data-do="cancel">Anuluj</button></div>` :
        `<button type="button" class="tf-primary" data-do="online">Szukaj rywala <span aria-hidden="true">↗</span></button>`}
        <div class="tf-secondary"><button type="button" class="tf-quiet" data-do="practice" ${status?'disabled':''}>${canResume?'Wróć do treningu':'Trening z botem'}</button><button type="button" class="tf-quiet" data-do="catalog">Katalog kart <span>50</span></button></div>
        ${error ? `<p class="tf-error" role="alert">${escape(error)}</p>` : ''}
      </div>
    </div>
    <div class="tf-lobby-fan" aria-hidden="true">${['slime','knight','elemental'].map(id => `<div class="tf-card tf-r${cardById[id].rarity}">${cardFace(cardById[id],{compact:true})}</div>`).join('')}</div>
  </main>
  <footer class="tf-lobby-footer"><span>35 jednostek</span><span>15 taktyk</span><button type="button" data-do="rules">Jak grać? <b>ⓘ</b></button></footer>`;
}

function castle(state,side,now,targets) {
  const player = state.players[side];
  const own = side === state.you;
  const energy = Array.from({length:6},(_,i) => `<i class="${i<player.energy?'lit':i<player.maxEnergy?'spent':''}"></i>`).join('');
  return `<button type="button" class="tf-castle ${state.active === side?'tf-active':''} ${player.hp<=7?'tf-castle-critical':''} ${targets.has(`${side}:-1`)?'tf-target':''}" data-anchor="${side}:-1" data-do="target" data-side="${side}" data-key="-1" aria-label="${own?'Twój zamek':'Zamek rywala'} · ${player.hp} HP">
    <span class="tf-fort ${player.hp<=7?'tf-fort-damaged':''}" aria-hidden="true"><i></i></span>
    <div class="tf-castle-label"><strong>${own?'Ty':escape(player.name)}</strong><span title="Życie zamku" class="tf-hp">♥ <b>${player.hp}</b><small>/20</small></span><span class="tf-hp-track" style="--health:${player.hp*5}%" aria-hidden="true"></span></div>
    <div class="tf-energy" title="Energia ${player.energy} z ${player.maxEnergy}" aria-label="Energia ${player.energy} z ${player.maxEnergy}">${energy}</div>
    ${state.active === side && state.phase==='battle' ? `<time class="tf-clock" data-clock>${Math.max(0,Math.ceil((state.deadline-now)/1000))} s</time>` : ''}
  </button>`;
}

const tilts = [-4, 2, -1, 4, -3];

function tableCard(state,side,key,targets,canAttack,selected) {
  const unit = state.players[side].board[key];
  const card = cardById[unit.card];
  const advanced = factionRules(state);
  const attack = fieldAttack(state,side,unit);
  const own = side === state.you;
  const ready = own && canAttack.includes(key);
  const target = targets.has(`${side}:${key}`);
  const selectedUnit = own && selected?.type==='attack' && selected.from===key;
  const shields = (unit.shield || 0)+(unit.temporaryShield || 0);
  const conditions = [shields && 'shield', unit.poison && 'poison', unit.freezeUntil>state.turn && 'frost'].filter(Boolean).join(' ');
  return `<button type="button" class="tf-slot tf-occupied ${ready?'tf-ready':''} ${target?'tf-target':''} ${selectedUnit?'tf-selected':''}"
    style="--tilt:${tilts[key%tilts.length]}deg;--lift:${key%3*4}px" data-anchor="${side}:${key}" data-flight="unit-${side}-${key}" data-side="${side}" data-key="${key}" data-do="target" data-conditions="${conditions}"
    aria-label="${card.name}${advanced?', '+factions[card.faction].name:''}, atak ${attack}, życie ${unit.hp}" aria-pressed="${selectedUnit}">
    <span class="tf-card tf-r${card.rarity}">${cardFace(card,{hp:unit.hp,attack,compact:true,advanced})}</span>
    <span class="tf-unit-conditions">${shields?`<i title="Tarcza ${shields}">◈ ${shields}</i>`:''}${unit.poison?'<i title="Trucizna">☠</i>':''}${unit.freezeUntil>state.turn?'<i title="Zamrożenie">❄</i>':''}${unit.mark||unit.exposedUntil>state.turn?'<i title="Oznaczenie">◎</i>':''}${unit.readyAt>state.turn?'<i title="Odpoczywa">zZ</i>':''}</span>
  </button>`;
}

function tabletop(state,side,targets,canAttack,selected,thornsTransition) {
  const player = state.players[side];
  const own = side === state.you;
  const label = own?'Twoje jednostki':'Jednostki rywala';
  const field = [player.fogUntil>state.turn && 'fog',player.barrierUntil>state.turn && 'boulder'].filter(Boolean).join(' ');
  const thorns = player.thornsUntil>state.turn;
  const age = thornsTransition ? Math.max(0,performance.now()-thornsTransition.at) : Infinity;
  const moving = age<1050;
  const motion = !moving ? '' : thorns ? 'tf-thorns-grow' : thornsTransition.strike ? 'tf-thorns-strike' : 'tf-thorns-wither';
  return `<div class="tf-table-row ${own?'tf-table-own':'tf-table-rival'}" data-field="${field}" aria-label="${label}">
    ${thorns || moving ? `<div class="tf-thorns ${motion}" aria-hidden="true"${moving?` style="--thorns-seek:-${Math.round(age)}ms"`:''}><i></i></div>` : ''}
    ${Object.keys(player.board).map(key=>tableCard(state,side,Number(key),targets,canAttack,selected)).join('')}
  </div>`;
}

function tableMarkers(player,turn) {
  const markers = [['❧','Ciernie',player.thornsUntil>turn],['☁','Mgła',player.fogUntil>turn],['⬢','Lawina',player.barrierUntil>turn]];
  return `<span class="tf-table-markers">${player.trapped?`<span class="tf-trap-mark" title="Zakryta pułapka">${back}</span>`:''}${markers.filter(([, ,active])=>active).map(([icon,label])=>`<i title="${label}" aria-label="${label}">${icon}</i>`).join('')}</span>`;
}

export function tacticDetails(state,entry) {
  const field = cardById[entry.card].advanced.field;
  const remaining = entry.until-state.turn-1;
  const owner = entry.owner===state.you?'Twoja taktyka':'Taktyka rywala';
  const territory = field.attached?'Wybrana jednostka':field.shared?'Obie strony stołu':field.enemy?'Strona przeciwnika':'Strona właściciela';
  return `${owner} · ${territory} · ${remaining?`Tury po bieżącej: ${remaining}`:'Wygasa po tej turze'}`;
}

function cardShelf(state,counterable) {
  const tactics = activeTactics(state);
  const discard = state.discard || [];
  const last = cardById[discard.at(-1)];
  return `<aside class="tf-card-shelf" aria-label="Karty przy stole">
    <div class="tf-shelf-header"><strong>Karty przy stole</strong><span>${tactics.length + state.players.filter(player=>player.trapped || player.clue).length}</span></div>
    <div class="tf-shelf-slots">
      ${tactics.map(entry=>{
        const card = cardById[entry.card];
        const canDisrupt = counterable.has(card.id);
        return `<button class="tf-shelf-slot ${canDisrupt?'tf-can-disrupt':''}" type="button" data-do="tactic-info" data-key="${card.id}"
          aria-label="${card.name}. ${tacticDetails(state,entry)}${canDisrupt?' · Możesz rozproszyć':''}">
          <span class="tf-card tf-r${card.rarity}" data-flight="tactic-${card.id}"><img src="${art(card)}" alt=""><b>${card.name}</b></span>
          <small>${entry.owner===state.you?'Twoja':'Rywala'} · ${entry.until-state.turn===1?'ostatnia':`${entry.until-state.turn} tur.`}</small>
        </button>`;
      }).join('')}
      ${[state.you,1-state.you].filter(side=>state.players[side].trapped).map(side=>`<button type="button" class="tf-shelf-slot tf-shelf-trap" data-do="trap-info" data-side="${side}"
        aria-label="${side===state.you?'Twoja zakryta karta':'Zakryta karta rywala'}">${back}<small>${side===state.you?'Twoja':'Rywala'}</small></button>`).join('')}
      ${[state.you,1-state.you].map(side=>{
        const clue = state.players[side].clue;
        if (!clue) return '';
        const own = side===state.you;
        const card = cardById[clue.card];
        const kind = (card?.type || clue.type)==='unit'?'Jednostka':'Taktyka';
        const ready = own && state.active===side && clue.readyAt<=state.turn;
        const label = own?`Twoja Poszlaka: ${card.name}`:`Poszlaka rywala: ${kind}`;
        return `<button type="button" class="tf-shelf-slot tf-shelf-trap tf-clue ${ready?'tf-can-disrupt':''}" data-do="${own?'clue-card':'clue-rival'}" data-side="${side}"
          aria-label="${label}">${cardBack(`clue-${side}`)}<small>${kind}${ready?' · −1':''}</small></button>`;
      }).join('')}
      ${!tactics.length && !state.players.some(player=>player.trapped || player.clue)?'<span class="tf-shelf-empty" aria-hidden="true"></span>':''}
    </div>
    <button class="tf-discard" type="button" data-do="discard" ${last?'':'disabled'} aria-label="Karty odłożone, ${discard.length}">
      <span class="tf-discard-stack">${last?`<img src="${art(last)}" alt="">`:''}</span>
      <span>Odłożone <b>${discard.length}</b></span>
    </button>
  </aside>`;
}

export function battle(state,{now,targets,canAttack,playable,selected,status,choices,error,busy,canReserve,canClue,canRecall,openingSelection=new Set(),replay,terrainAge=Infinity,quakeTransition,thornsTransitions,counterable=new Set()}){
  const you = state.you;
  const rival = state.players[1-you];
  const yours = state.players[you];
  const active = state.active === you;
  const done = state.phase === 'finished';
  const advanced = factionRules(state);
  const terrain = battlefieldFor(state);
  const pending = battlefieldFor(state,{pending:true});
  const shownTerrain = terrain || pending;
  const entering = Boolean(terrain && terrainAge<2450);
  const intro = {frost:'Nadciąga mróz', forest:'Bór budzi się do życia', ember:'Kamień zaczyna się żarzyć'}[terrain?.id];
  const quakeActive = activeTactics(state).some(entry=>entry.card==='quake');
  const quakeAge = quakeTransition===undefined ? Infinity : Math.max(0,performance.now()-quakeTransition);
  const quakeMoving = quakeAge<900;
  const underPressure = !done && state.deadline-now<=8000;
  const deckName = `Wspólna talia, kart: ${state.deckCount}`;
  return `<div class="tf-battle-room${underPressure?' tf-pressure':''}${entering?' tf-terrain-entering':''}" data-terrain="${terrain?.id || ''}" ${entering?`style="--terrain-seek:-${Math.round(terrainAge)}ms"`:''} data-critical="${yours.hp<=7?'own':rival.hp<=7?'rival':''}" data-outcome="${done?(state.winner===-1?'draw':state.winner===you?'win':'loss'):''}">
    ${terrain?`<div class="tf-terrain-landscape" aria-hidden="true"></div>
    ${entering?`<div class="tf-terrain-sweep" aria-hidden="true"></div><div class="tf-terrain-intro" aria-hidden="true"><i>${terrain.glyph}</i><span>${intro}</span></div>`:''}
    ${terrain.id==='forest'?'<div class="tf-terrain-flora" aria-hidden="true"><i></i><i></i></div>':''}`:''}
    <div class="tf-room-light" aria-hidden="true"></div>
    <header class="tf-top tf-battle-top" data-battle-heading><strong class="tf-wordmark">Trzy <i>Fronty</i></strong>
      ${shownTerrain?`<button class="tf-terrain-chip" type="button" data-do="terrain" aria-label="${shownTerrain.name}. Szczegóły wydarzenia.">
        <i aria-hidden="true">${shownTerrain.glyph}</i><span><strong>${shownTerrain.name}</strong><small>${pending?`Uśpione · ${state.transformation.count}/${transformationThreshold}`:terrain.rule}</small></span>
      </button>`:''}
      ${replay?'':`<div><button type="button" class="tf-quiet" data-do="rules" aria-label="Jak grać?" title="Jak grać?">?</button> <button type="button" class="tf-quiet" data-do="catalog">Karty</button> <button type="button" class="tf-quiet" data-do="leave">${done?'Menu':'Wyjdź'}</button></div>`}</header>
    ${state.opening?`<section class="tf-opening">
      <h2>Ręka na otwarcie</h2><p>${state.opening.ready[you]?'Wybór zapisany. Czekasz na rywala.':'Zaznacz do dwóch kart do wymiany albo zatrzymaj całą rękę.'}</p>
      <div class="tf-opening-line"><time class="tf-clock" data-clock>${Math.max(0,Math.ceil((state.deadline-now)/1000))} s</time><span>${state.opening.ready[1-you]?'Rywal gotowy':'Rywal wybiera'}</span></div>
      <div class="tf-hand">${yours.hand.map((id,index)=>{
        const card=cardById[id];
        return `<button class="tf-card tf-r${card.rarity} ${openingSelection.has(index)?'tf-selected':''}" type="button" data-do="opening-card" data-index="${index}" aria-pressed="${openingSelection.has(index)}" ${busy||state.opening.ready[you]?'disabled':''}>${cardFace(card,{rulesVersion:state.rulesVersion})}</button>`;
      }).join('')}</div>
      <button class="tf-primary" type="button" data-do="opening-confirm" ${busy||state.opening.ready[you]?'disabled':''}>${openingSelection.size?`Wymień karty (${openingSelection.size})`:'Zatrzymaj karty'}</button>
      ${error?`<p class="tf-error" role="alert">${escape(error)}</p>`:''}
    </section>`:`<main class="tf-arena" aria-label="Stół do gry" aria-busy="${busy}">
        ${replay || ''}
        <div class="tf-rival">
          <div class="tf-hidden-hand" role="img" aria-label="Karty rywala: ${rival.handCount}">${Array.from({length:rival.handCount},(_,index)=>cardBack(`rival-${index}`)).join('')}</div>
          ${castle(state,1-you,now,targets)}
          ${tableMarkers(rival,state.turn)}
        </div>
        <div class="tf-stage">
        <div class="tf-arena-clearing" data-table>
        ${terrain?'<div class="tf-terrain-board" aria-hidden="true"></div>':''}
        ${quakeActive||quakeMoving?`<div class="tf-quake ${quakeMoving?(quakeActive?'tf-quake-opening':'tf-quake-healing'):''}" aria-hidden="true"
          ${quakeMoving?`style="--quake-seek:-${Math.round(quakeAge)}ms"`:''}><i></i><i></i><i></i></div>`:''}
        <div class="tf-table-fittings" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
        <div class="tf-field" data-scene>
          <div class="tf-inlay" aria-hidden="true"><span>♜</span></div>
          <div class="tf-table-cards">
            ${tabletop(state,1-you,targets,canAttack,selected,thornsTransitions?.[1-you])}
            ${tabletop(state,you,targets,canAttack,selected,thornsTransitions?.[you])}
          </div>
          <div class="tf-deck ${state.deckCount?'':'tf-deck-empty'}" role="img" aria-label="${deckName}" title="${deckName}">
            <span class="tf-deck-stack" data-deck>${back}${back}${back}</span>
            <span class="tf-deck-count">Talia <b>${state.deckCount}</b></span>
          </div>
        </div>
        </div>
        ${advanced?cardShelf(state,counterable):''}
        </div>
        <div class="tf-own">${tableMarkers(yours,state.turn)}${castle(state,you,now,targets)}
          <button type="button" class="tf-end" data-do="end" ${replay||!active||done||busy||yours.pendingDraw?'disabled':''}>Zakończ turę <span aria-hidden="true">→</span></button>
        </div>
      <div class="tf-command" ${error?'role="alert"':'aria-live="polite"'}>
        <span class="tf-turn">${done?'Koniec':active?'Twoja tura':'Tura rywala'} <b>· ${Math.ceil(state.turn/2)}</b></span>
        <span class="tf-energy-text">❖ <b>${yours.energy}/${yours.maxEnergy}</b> energii</span>
        <span class="tf-status">${escape(error || status)}</span>
        ${choices.map(({label,index})=>`<button type="button" class="tf-end tf-confirm-card" data-do="choice" data-index="${index}">${label}</button>`).join('')}
        ${selected?.type==='card'?'<button type="button" class="tf-quiet" data-do="hand-info">Powiększ kartę</button>':''}
        ${canReserve?'<button type="button" class="tf-quiet" data-do="reserve">Odłóż · +1 energii</button>':''}
        ${canClue?'<button type="button" class="tf-quiet" data-do="clue-set">Połóż Poszlakę</button>':''}
        ${canRecall?'<button type="button" class="tf-quiet" data-do="clue-recall">Weź z powrotem</button>':''}
        ${done && state.replay?.moves.length && !replay?'<button type="button" class="tf-quiet" data-do="replay">Powtórka partii</button>':''}
        ${selected ? '<button type="button" class="tf-clear" data-do="clear" aria-label="Anuluj wybór">×</button>' : ''}
      </div>
      <div class="tf-hand" aria-label="Twoje karty">${yours.hand.map((id,index)=>{
        const card = cardById[id];
        const cost = effectiveCost(state,you,card);
        return `<button type="button" data-do="hand" data-index="${index}" data-flight="hand-${index}-${id}" ${playable.has(index)?'data-drag-card':''} style="--tilt:${(index-(yours.hand.length-1)/2)*2}deg;--lift:${Math.abs(index-(yours.hand.length-1)/2)*2.7}px" class="tf-card tf-r${card.rarity} ${playable.has(index)?'tf-affordable':''} ${selected?.index===index?'tf-selected':''}" aria-pressed="${selected?.index===index}" aria-label="${card.name}, koszt ${cost}. ${cardText(card,advanced,state.rulesVersion)}">${cardFace(card,{cost,advanced,rulesVersion:state.rulesVersion})}</button>`;
      }).join('')}</div>
    </main>`}
    </div>`;
}

export function catalogBody(filter='all',rarity='all',advanced=true,rulesVersion=5) {
  const filtered = cards.filter(card=>(filter==='all'||card.type===filter||card.faction===filter) && (rarity==='all'||card.rarity===Number(rarity)));
  return `<header class="tf-dialog-header"><h2>Katalog kart</h2><button type="button" class="tf-quiet" data-do="close" aria-label="Zamknij katalog">×</button></header>
    <div class="tf-filters">
      <label>Rodzaj <select data-filter><option value="all" ${filter==='all'?'selected':''}>Wszystkie</option><option value="unit" ${filter==='unit'?'selected':''}>Jednostki</option><option value="tactic" ${filter==='tactic'?'selected':''}>Taktyki</option>${advanced?Object.entries(factions).map(([id,faction])=>`<option value="${id}" ${filter===id?'selected':''}>${faction.name}</option>`).join(''):''}</select></label>
      <label>Rzadkość <select data-rarity><option value="all">Wszystkie</option>${rarities.map((item,i)=>`<option value="${i}" ${rarity===String(i)?'selected':''}>${item}</option>`).join('')}</select></label>
      <b>${filtered.length} / 50</b>
    </div>
    <div class="tf-catalog">${filtered.map(card=>`<article class="tf-catalog-entry">
      <div class="tf-card tf-r${card.rarity}" data-card="${card.id}">${cardFace(card,{advanced,rulesVersion})}</div><span>${rarities[card.rarity]}</span></article>`).join('')}</div>`;
}
