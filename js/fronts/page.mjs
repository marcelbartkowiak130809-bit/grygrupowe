import {cardById,cardText,factions} from './cards.mjs?v=7';
import {activeTactics,applyAction,attackPlays,blockedByBoulder,canReserveCard,cardPlays,createMatch,disruptPlays,factionRules,fieldAttack,hydrateMatch,legalActions,matchView,occupied,openingMs,planningRules,playCost,tableLimit,turnMs} from './engine.mjs?v=10';
import {battlefieldFor,transformationThreshold} from './battlefield.mjs?v=2';
import {botMove} from './bot.mjs?v=10';
import {art,back,battle,cardFace,catalogBody,escape,landing,tacticDetails} from './view.mjs?v=17';
import {replayFrames} from './replay.mjs?v=2';
import {bindCardDrag} from './cardDrag.mjs?v=3';
import {attackImpactMs,attackWindupMs,burst,cardEffect,placementImpactMs,reactRoom,soundUrl,strike} from './effects.mjs?v=7';
import {clearQuickReactions,renderQuickReactions} from '../quickReactions.js?v=20261208-13';

// The former standalone HTML can still be cached at the address ending in a slash.
if (document.getElementById('fronts-dialog')) location.replace('/trzy-fronty');

async function onlineEndpoint() {
  if (['localhost','127.0.0.1'].includes(location.hostname)) return 'http://127.0.0.1:8789/match';
  const config = await fetch('/assets/fronts/live.json',{cache:'no-store',signal:AbortSignal.timeout(6500)});
  return config.ok ? (await config.json()).matchmaker : '';
}

export async function verifyFrontsPreview(preview) {
  const endpoint = await onlineEndpoint();
  if (!endpoint) return false;
  const response = await fetch(endpoint,{
    method:'POST',
    headers:{'Content-Type':'application/json','Authorization':'Bearer '+crypto.randomUUID()},
    body:JSON.stringify({kind:'preview',preview}),
    signal:AbortSignal.timeout(8000)
  });
  return response.status===204;
}

export function mountFronts(container, {accountId, getNick, openAuth, playSound, preloadSound, complete, preview=''}) {
  const scope = document.createElement('div');
  scope.className = 'fronts';
  const root = document.createElement('div');
  const dialog = document.createElement('dialog');
  dialog.className = 'tf-dialog';
  scope.append(root, dialog);
  container.replaceChildren(scope);
  const listeners = new AbortController();
  const storageKey = key => `fronts-v2-${accountId}-${preview && key==='online'?'preview-online':key}`;
  const storage = {
    get(key) { try { return accountId ? localStorage.getItem(storageKey(key)) : null; } catch { return null; } },
    set(key,value) { try { if (accountId) value === null ? localStorage.removeItem(storageKey(key)) : localStorage.setItem(storageKey(key),value); } catch {} },
  };
  const effectsRoot = document.body.appendChild(Object.assign(document.createElement('div'),{className:'tf-fx-layer'}));
  effectsRoot.setAttribute('aria-hidden','true');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (accountId && preloadSound) {
    for (const cue of ['arena-frost','arena-forest','arena-ember','unit-freeze']) preloadSound(soundUrl(cue));
  }

  function restorePractice() {
    const saved = storage.get('practice');
    if (saved) return JSON.parse(saved);
    const legacy = localStorage.getItem('fronts-v1-practice');
    if (!accountId || !legacy) return null;
    const match = JSON.parse(legacy);
    if (!match.players?.[0]?.name || match.players[0].name !== getNick()) return null;
    storage.set('practice',legacy);
    if (storage.get('practice') === legacy) localStorage.removeItem('fronts-v1-practice');
    return match;
  }
  function restoreOnline() {
    if (storage.get('token') || getNick() !== localStorage.getItem('fronts-v1-nick')) return;
    const match = localStorage.getItem('fronts-v1-online');
    const token = localStorage.getItem('fronts-v1-token');
    if (!match || !token) return;
    storage.set('token',token);
    storage.set('online',match);
    if (storage.get('token') === token && storage.get('online') === match) {
      localStorage.removeItem('fronts-v1-online');
      localStorage.removeItem('fronts-v1-token');
    }
  }
  try { if (accountId) restoreOnline(); } catch {}
  let practice;
  try { practice = restorePractice(); } catch { practice=null; }
  let mode = null;
  let view = null;
  let matchId = '';
  let matchStartedAt;
  let offset = 0;
  let searching = '';
  let error = '';
  let selection = null;
  let targets = new Map();
  let options = [];
  let busy = false;
  let generation = 0;
  let lastHeartbeat = 0;
  let queuedRequest;
  let timer;
  let combat;
  let combatTimer;
  const pendingViews = [];
  const cardFlights = new Map();
  const dropSettleMs = 285;
  let announcedResult = false;
  let filter = 'all';
  let rarity = 'all';
  let terrainStartedAt = 0;
  let quakeTransition;
  let thornsTransitions = [];
  const openingSelection = new Set();
  let replay, replayIndex=0;
  let resumeAvailable = Boolean(practice?.phase==='battle');

  const now = () => Date.now()+offset;
  const isMyTurn = () => !combat && !replay && view?.phase==='battle' && !view.opening && view.active===view.you;
  const ownSide = () => view.you;
  const dismissChoice = () => { selection = null; targets = new Map(); options = []; };

  function getStatus() {
    if (combat) return combat.resolved ? combat.result : combat.title;
    if (!isMyTurn()) return view.phase==='finished' ? '' : 'Rywal planuje ruch.';
    if (selection?.type==='attack') return selection.counters.length ?
      'Wybierz cel albo kliknij podświetloną taktykę, by ją rozproszyć.' : 'Wybierz podświetlony cel.';
    if (view.players[view.you].pendingDraw) return 'Talia rozdaje kartę…';
    if (options.length) return selection?.card?.name || '';
    if (selection?.type==='card') return targets.size ? 'Przeciągnij kartę na podświetlony cel albo go kliknij.' : 'Przeciągnij kartę na stół albo wybierz zagranie.';
    const actions = legalActions(view,view.you);
    const canPlay = actions.some(action=>action.type==='play');
    const canAttack = actions.some(action=>action.type==='attack');
    if (canPlay && canAttack) return 'Zagraj kartę z ręki albo wybierz gotową jednostkę do ataku.';
    if (canPlay) return 'Przeciągnij podświetloną kartę na stół.';
    if (canAttack || actions.some(action=>action.type==='disrupt')) return 'Wybierz gotową jednostkę.';
    return 'Brak dostępnych ruchów. Zakończ turę.';
  }

  function render() {
    cancelCardDrag();
    const hand = root.querySelector('.tf-hand');
    const scroll = hand?.scrollLeft || 0;
    const active = root.contains(document.activeElement) ? document.activeElement.dataset : null;
    const focus = active?.do ? {...active} : null;
    if (!view) {
      delete scope.dataset.atmosphere;
      root.innerHTML = landing(searching,error,resumeAvailable);
    }
    else {
      const frame = replay?.[replayIndex];
      const state = frame?.position || view;
      scope.dataset.atmosphere = battlefieldFor(state)?.id || '';
      const actions = isMyTurn() ? legalActions(view,view.you) : [];
      const replayControls = frame && `<section class="tf-review" aria-label="Powtórka partii">
        <div><button class="tf-quiet" data-do="replay-prev" ${replayIndex?'':'disabled'}>← Cofnij ruch</button>
        <button class="tf-quiet" data-do="replay-turn" ${replayIndex?'':'disabled'}>Cofnij turę</button>
        <b>Runda ${Math.ceil(state.turn/2)} · Ruch ${replayIndex}/${replay.length-1}</b>
        <button class="tf-quiet" data-do="replay-next" ${replayIndex<replay.length-1?'':'disabled'}>Następny →</button>
        <button class="tf-quiet" data-do="replay-close">Zamknij powtórkę</button></div>
        <input type="range" min="0" max="${replay.length-1}" value="${replayIndex}" aria-label="Ruch powtórki" data-replay-range>
        <p><strong>${escape(frame.title)}</strong></p>
        ${frame.details.length?`<ul>${frame.details.map(detail=>`<li>${escape(detail)}</li>`).join('')}</ul>`:''}</section>`;
      root.innerHTML = battle(state,{
        now:frame ? state.deadline-turnMs : now(),targets,replay:replayControls,openingSelection,
        quakeTransition:frame ? undefined : quakeTransition,
        thornsTransitions:frame ? undefined : thornsTransitions,
        terrainAge:!frame && terrainStartedAt ? performance.now()-terrainStartedAt : Infinity,
        playable:new Set(actions.filter(action=>action.type==='play').map(action=>action.index)),
        canAttack:isMyTurn() ? occupied(view,view.you).filter(key => attackPlays(view,view.you,key).length || disruptPlays(view,view.you,key).length) : [],
        counterable:new Set((selection?.counters || []).map(action=>action.tactic)),
        canReserve:selection?.type==='card' && isMyTurn() && canReserveCard(view,view.you,selection.index),
        canClue:selection?.type==='card' && actions.some(action=>action.type==='clue' && action.index===selection.index),
        canRecall:selection?.index===-1 && actions.some(action=>action.type==='recall'),
        selected:selection,status:frame?'Przeglądasz zakończoną partię.':getStatus(),choices:options,error,busy:busy || Boolean(combat)
      });
      root.querySelector('.tf-hand').scrollLeft = scroll;
      paintCombatFocus();
    }
    for (const [flight, entry] of cardFlights) {
      const destination = view && !replay && entry.generation===generation &&
        root.querySelector(`[data-flight="${entry.key}"]`);
      if (!destination) {
        entry.cleanup();
        flight.cancel();
      } else {
        entry.destination = destination;
        destination.classList.add('tf-in-flight');
      }
    }
    if (focus && !dialog.open) {
      const replacement = [...root.querySelectorAll('[data-do]')].find(element => ['do','index','side','key']
        .every(key => element.dataset[key] === focus[key]));
      replacement?.focus({preventScroll:true});
    }
  }

  function popup(content) {
    dialog.innerHTML = content;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }

  function showResult() {
    if (announcedResult) return;
    announcedResult = true;
    const won = view.winner === view.you;
    const title = view.winner === -1 ? 'Remis' : won ? 'Fronty zdobyte!' : 'Twój zamek padł';
    const explanation = view.reason === 'timeout' ? 'Dwie tury minęły bez ruchu.' :
      view.reason === 'leave' ? 'Partia zakończona poddaniem.' : won ? 'Zamek przeciwnika został zdobyty.' : 'Bitwa dobiegła końca.';
    popup(`<div class="tf-result"><span class="tf-crest">${won?'✺':'♜'}</span><h2>${title}</h2><p>${explanation}</p>
      <div><button class="tf-primary" data-do="again">Zagraj jeszcze raz</button>${view.replay?.moves.length?'<button class="tf-quiet" data-do="replay">Powtórka partii</button>':''}<button class="tf-quiet" data-do="menu">Menu</button></div></div>`);
    if (won) dialog.querySelector('.tf-result').classList.add('tf-victory');
  }

  const centerOf = box => ({x:box.left+box.width/2,y:box.top+box.height/2});
  const point = element => element ? centerOf(element.getBoundingClientRect()) : null;

  const anchor = (side,key) => root.querySelector(`[data-anchor="${side}:${key}"]`);
  const combatRecoveryMs = 680;

  function paintCombatFocus() {
    if (!combat) return;
    root.querySelector('.tf-battle-room')?.classList.add('tf-combat-focus');
    for (const [side,key,role] of combat.anchors) {
      const node = anchor(side,key);
      if (node) node.dataset.combatFocus = role;
    }
  }

  function clearCombat() {
    clearTimeout(combatTimer);
    pendingViews.length = 0;
    combat = undefined;
  }

  function presentCombat(next, origin, source) {
    const {type,side,key,to,card} = source;
    const attack = type === 'attack';
    const targetSide = attack ? 1-side : side;
    const targetKey = attack ? to : key;
    const targetCard = cardById[view.players[targetSide].board[targetKey]?.card];
    const targetName = targetCard?.name || (targetKey===-1 && attack
      ? (targetSide===view.you ? 'Twój zamek' : 'Zamek rywala') : '');
    const title = attack ? [cardById[card].name,targetName].filter(Boolean).join(' → ') :
      type === 'tactic-break' ? `Rozproszenie · ${cardById[card].name}` :
      type === 'spell' ? cardById[card].name : 'Efekty na stole';
    const outcomeLabels = {hit:'obrażenia', 'base-hit':'obrażenia zamku', heal:'leczenie', shield:'osłona', fall:'pokonane jednostki'};
    const totals = new Map();
    for (const effect of next.effects) {
      const label = outcomeLabels[effect.type];
      if (label) totals.set(label,(totals.get(label) || 0) + (effect.amount ?? 1));
    }
    const outcome = next.effects.some(effect=>effect.type==='spell' && effect.card==='trap') ? ['Pułapka'] : [];
    for (const [label,total] of totals) outcome.push(`${label} ${total}`);
    const anchors = [[targetSide,targetKey,type==='tactic-break' ? 'source' : 'target']];
    if (attack) anchors.push([side,key,'source']);
    combat = {revision:next.revision,title,result:outcome.length ? `${title} · ${outcome.join(' · ')}` : title, anchors,resolved:false};
    error = '';
    dismissChoice();
    render();
    if (attack) windUpAttack(source,next.effects);

    combatTimer = setTimeout(()=>{
      combat.resolved = true;
      for (const effect of next.effects) {
        if (outcomeLabels[effect.type] && !anchors.some(([side,key])=>side===effect.side && key===effect.key)) {
          anchors.push([effect.side,effect.key,'target']);
        }
      }
      commitView(next,origin);
      combatTimer = setTimeout(()=>{
        const {turnStarted} = combat;
        combat = undefined;
        if (!pendingViews.length) {
          render();
          if (turnStarted) announceTurn();
        }
        while (!combat && pendingViews.length) updateView(...pendingViews.shift());
        if (!combat) schedule();
      },combatRecoveryMs);
    },reduced.matches ? 220 : attack ? attackImpactMs : 350);
  }

  function windUpAttack({side,key,to,card}, effects) {
    sound('attack-'+card,reduced.matches ? 0 : attackWindupMs);
    const cell = anchor(side,key);
    const start = point(cell);
    const contact = effects.find(effect=>effect.side===1-side && ['hit','base-hit','shield'].includes(effect.type));
    const end = point(anchor(1-side,contact?.key ?? to));
    if (reduced.matches || !start || !end) return;
    const style = cardEffect(card);
    if (contact) strike(effectsRoot,start,end,style);
    const attacker = cell.querySelector('.tf-card');
    if (!attacker) return;
    const ranged = ['arrow','comet','shards','spark','surge','bubble'].includes(style.motion);
    attacker.style.setProperty('--lunge-x',Math.round((end.x-start.x)*(ranged ? .07 : .28))+'px');
    attacker.style.setProperty('--lunge-y',Math.round((end.y-start.y)*(ranged ? .08 : .36))+'px');
    attacker.style.setProperty('--lunge-duration',attackImpactMs+'ms');
    attacker.classList.add('tf-lunge');
    if (ranged) attacker.classList.add('tf-ranged');
  }
  function sound(name,delay=0) {
    const current = generation;
    if (!delay) return playSound(soundUrl(name));
    setTimeout(()=>{
      if (current === generation) playSound(soundUrl(name));
    },delay);
  }

  function announceTurn() {
    sound('turn');
    announce('Twoja tura','#b1ffe0');
  }

  function particle(className,{x,y},text='',fromArt='',lifetime=1000) {
    const element = document.createElement(fromArt?'img':'i');
    element.className = className;
    element.style.setProperty('--x',x+'px');
    element.style.setProperty('--y',y+'px');
    if (fromArt) element.src = fromArt;
    else element.textContent = text;
    effectsRoot.appendChild(element);
    setTimeout(()=>element.remove(),lifetime);
    return element;
  }

  function flyCard(from,destination,{reveal=false,fromBack=false,delay=0,duration=placementImpactMs,settle=false,onLand}={}) {
    if (reduced.matches || !from?.width || !destination?.animate) return false;
    const to = destination.getBoundingClientRect();
    if (!to.width || !to.height) return false;
    const start = centerOf(from), end = centerOf(to);
    const x = end.x-start.x, y = end.y-start.y;
    const distance = Math.hypot(x,y);
    const arc = Math.min(settle ? 24 : 46,distance*(settle ? .10 : .15));
    const style = getComputedStyle(destination);
    const matrix = new DOMMatrixReadOnly(style.transform==='none' ? undefined : style.transform);
    const endAngle = Math.atan2(matrix.b,matrix.a)*180/Math.PI + (parseFloat(style.rotate) || 0);
    const radians = endAngle*Math.PI/180;
    const sin = Math.abs(Math.sin(radians)), cos = Math.abs(Math.cos(radians));
    const width = (to.width*cos-to.height*sin)/(cos*cos-sin*sin);
    const height = (to.height*cos-to.width*sin)/(cos*cos-sin*sin);
    const visualWidth = width>0 && Number.isFinite(width) ? width : to.width;
    const visualHeight = height>0 && Number.isFinite(height) ? height : to.height;
    const sprite = document.createElement('div');
    sprite.className = 'tf-card-flight';
    if (destination.matches('.tf-slot')) sprite.classList.add('tf-flight-table');
    if (destination.matches('[data-do="hand"]')) sprite.classList.add('tf-flight-hand');
    if (destination.closest('.tf-shelf-slot')) sprite.classList.add('tf-flight-shelf');
    sprite.style.cssText = `left:${start.x-visualWidth/2}px;top:${start.y-visualHeight/2}px;width:${visualWidth}px;height:${visualHeight}px`;
    const face = destination.matches('.tf-card') ? destination : destination.querySelector('.tf-card');
    const visual = face ? `<span class="${face.className} tf-flight-face">${face.innerHTML}</span>` : '';
    sprite.innerHTML = `<div class="tf-flight-inner${fromBack && reveal?' tf-flight-flip':''}">${fromBack?back:''}${visual}</div>`;
    const artImage = sprite.querySelector('.tf-card-image');
    if (artImage) {
      artImage.loading = 'eager';
      artImage.decoding = 'async';
    }
    effectsRoot.append(sprite);
    destination.classList.add('tf-in-flight');
    const sx = from.width/visualWidth, sy = from.height/visualHeight;
    const lean = Math.sign(x)*(settle ? 3 : 10);
    const frames = Array.from({length:13},(_,index)=>{
      const t = index/12;
      const lift = 4*t*(1-t);
      const tilt = endAngle*t + lean*lift;
      return {transform:`translate3d(${x*t}px,${y*t-arc*lift}px,0) rotate(${tilt}deg) scale(${sx+(1-sx)*t},${sy+(1-sy)*t})`};
    });
    const flight = sprite.animate(frames,{duration,delay,easing:'cubic-bezier(.3,.55,.3,1)',fill:'both'});
    if (fromBack && reveal) sprite.firstElementChild.animate(
      [{transform:'rotateY(0deg)'},{transform:'rotateY(180deg)'}],
      {duration:duration*.67,delay:delay+duration*.13,easing:'ease-in-out',fill:'both'}
    );
    const entry = {key:destination.dataset.flight,destination,generation,cleanup};
    cardFlights.set(flight,entry);
    function cleanup() {
      cardFlights.delete(flight);
      sprite.remove();
      entry.destination.classList.remove('tf-in-flight');
    }
    flight.onfinish = ()=>{
      cleanup();
      if (entry.destination.isConnected) onLand?.(point(entry.destination));
    };
    flight.oncancel = cleanup;
    return true;
  }

  function flyDraw(destination,reveal,delay=0) {
    const deck = root.querySelector('[data-deck]');
    sound('draw',delay);
    if (flyCard(deck?.getBoundingClientRect(),destination,{
      reveal,fromBack:true,delay,duration:610,
      onLand:end=>burst(effectsRoot,end,{color:'#ffdea6',glyph:'·',motion:'flutter'},'draw')
    })) {
      deck.animate?.([{translate:'0 0'},{translate:'-2px -3px',offset:.27},{translate:'0 0'}],{duration:245,delay});
    }
  }

  function dealCards() {
    const own = [...root.querySelectorAll('.tf-hand .tf-card')];
    const opposing = [...root.querySelectorAll('.tf-hidden-hand .tf-card-back')];
    own.forEach((card,index)=>flyDraw(card,true,index*155+75));
    opposing.forEach((card,index)=>flyDraw(card,false,index*155));
  }

  function announce(text,color,portrait,detail='') {
    if (reduced.matches && !detail) return;
    const center = point(root.querySelector(detail?'[data-battle-heading]':'[data-scene]'));
    if (!center) return;
    const splash = particle('tf-banner-fx',center,text,'',detail?1900:1000);
    splash.style.setProperty('--banner-color',color);
    if (detail) {
      splash.classList.add('tf-banner-tactic');
      const description = document.createElement('small');
      description.textContent = detail;
      splash.append(description);
    }
    if (portrait) {
      splash.classList.add('tf-banner-legend');
      const face = document.createElement('img');
      face.src = art(portrait);
      face.alt = '';
      splash.prepend(face);
    }
  }

  function animate(effects,origin,oldAnchors,rivalHand) {
    const attacking = effects.some(effect=>effect.type==='attack');
    const summoning = effects.some(effect=>effect.type==='summon');
    const placementDelay = origin?.dropped ? dropSettleMs : placementImpactMs;
    const castDelay = combat ? 0 : summoning ? placementDelay : 100;
    reactRoom(root.querySelector('.tf-battle-room'),effects,view.you,combat ? 0 : 70,placementDelay);
    const heard = new Set();
    const followUp = name => {
      if (heard.has(name)) return;
      heard.add(name);
      sound(name,castDelay);
    };
    if (!attacking && (summoning || effects.some(e=>['spell','trap-set'].includes(e.type)))) {
      sound('place',summoning?placementDelay:0);
    }

    for (const effect of effects) {
      const {type,side,key,amount,card,element} = effect;
      const cell = anchor(side,key);
      const old = oldAnchors.get(`${side}:${key}`);
      const target = type==='spell' && key===-1 ? point(root.querySelector('[data-scene]')) : point(cell) || (old && centerOf(old.bounds));
      if (type==='clue-set') {
        const own = side===view.you;
        const back = root.querySelector(`.tf-clue[data-side="${side}"] .tf-card-back`);
        sound('place',reduced.matches?0:placementImpactMs);
        flyCard(own?origin:rivalHand,back,{fromBack:true});
        continue;
      }
      if (type==='tactic-break') {
        sound('shield');
        if (!combat) announce(`Rozproszono: ${cardById[card].name}`,'#d7f0ff',null,'Jednostka wykorzystała atak na zdjęcie taktyki.');
        if (!reduced.matches && target) burst(effectsRoot,target,cardEffect('barrier'),'impact');
        continue;
      }
      if (type==='reserve') {
        sound('place');
        announce(`Odłożono: ${cardById[card].name}`,'#ffdea6',null,`${side===view.you?'Odzyskujesz':'Rywal odzyskuje'} 1 energii.`);
        continue;
      }
      if (type==='draw') {
        const own = side===view.you;
        const drawn = effect.accepted && root.querySelector(own ? '.tf-hand .tf-card:last-child' : '.tf-hidden-hand .tf-card-back:last-child');
        if (drawn && own && !reduced.matches) {
          const hand = drawn.parentElement;
          if (drawn.offsetLeft+drawn.offsetWidth > hand.scrollLeft+hand.clientWidth) hand.scrollLeft = hand.scrollWidth;
        }
        flyDraw(drawn,own && effect.accepted);
        continue;
      }
      if (type==='attack') {
        const contact = effects.find(item=>item.side===1-side && ['hit','base-hit','shield'].includes(item.type));
        if (!contact) continue;
        const oldTarget = oldAnchors.get(`${1-side}:${contact.key}`);
        const end = point(anchor(1-side,contact.key)) || (oldTarget && centerOf(oldTarget.bounds));
        if (!reduced.matches && end) burst(effectsRoot,end,cardEffect(card),'attack');
        continue;
      }
      if (type==='summon' || type==='spell' || type==='trap-set') {
        if (type==='trap-set') {
          if (side===view.you) {
            sound('trap-set',85);
            if (factionRules(view)) announce(cardById.trap.name,'#ffd899',null,'Pułapka leży zakryta przy stole.');
          }
          if (!reduced.matches && target) burst(effectsRoot,target,cardEffect('trap'),'place',75);
          continue;
        }
        const style = cardEffect(card,element);
        sound(element ? 'element-'+element : 'play-'+card,type==='summon'?placementDelay:castDelay);
        const definition = cardById[card];
        if (type==='spell' && definition.type==='tactic' && factionRules(view)) {
          const entry = activeTactics(view).find(entry=>entry.card===card);
          const field = definition.advanced?.field;
          announce(definition.name,style.color,null,entry ?
            field.attack ? `${factions[field.faction].name} ${field.attack>0?'+':'−'}${Math.abs(field.attack)} ataku · ${field.shared?'obie strony':entry.owner===view.you?'twoje jednostki':'jednostki rywala'}` :
              'Aktywna taktyka · szczegóły na karcie przy stole' : cardText(definition,true,view.rulesVersion));
          if (entry && entry.owner===view.you && origin) {
            const slot = root.querySelector(`[data-do="tactic-info"][data-key="${card}"] .tf-card`);
            flyCard(origin,slot,{settle:origin.dropped,duration:placementDelay});
          }
        }
        if (reduced.matches || !target) continue;
        if (!element && !attacking && definition.rarity===3 && definition.type==='unit' && card!=='egg') {
          announce(definition.name,style.color,definition);
        }
        if (type==='summon') {
          const own = side===view.you;
          const start = own ? origin : rivalHand;
          const land = end=>burst(effectsRoot,end,style,'place');
          if (attacking || !flyCard(start,cell,{reveal:!own,fromBack:!own,settle:Boolean(own && origin?.dropped),duration:placementDelay,onLand:land})) {
            burst(effectsRoot,target,style,'place',castDelay);
          }
        } else {
          const splash = particle('tf-spell-art',target,'',art(cardById[card]));
          splash.style.setProperty('--spell',style.color);
          splash.style.setProperty('--cast-delay',castDelay+'ms');
          splash.dataset.spell = element || card;
          burst(effectsRoot,target,style,'spell',castDelay);
        }
        continue;
      }
      const feedback = {
        hit: ['hit','−'+amount,'#ffb08d'],
        'base-hit': ['castle','−'+amount,'#ff956f'],
        heal: ['heal','+'+amount,'#91ffb2'],
        shield: ['shield','◈','#b8eaff'],
        fall: ['fall','✧','#ddd2ee'],
      }[type];
      if (!feedback) continue;
      const [cue,label,color] = feedback;
      followUp(cue);
      if (cell) {
        cell.dataset.feedback = type;
        cell.style.setProperty('--feedback-color',color);
        cell.style.setProperty('--feedback-delay',castDelay+'ms');
      }
      if (reduced.matches || !target) continue;
      const impact = particle('tf-impact',target,label);
      impact.style.setProperty('--spell',color);
      impact.style.setProperty('--delay',castDelay+'ms');
      if (type==='shield' || type==='heal' || type==='base-hit') {
        const style = cardEffect(type==='shield'?'barrier':type==='heal'?'rain':'quake');
        burst(effectsRoot,target,style,'impact',castDelay);
      }
      if (type==='fall' && old?.face && !cell) {
        const remnant = particle('tf-fallen-card',target);
        remnant.innerHTML = `<span class="${old.face.className}">${old.face.innerHTML}</span>`;
        remnant.style.width = old.bounds.width+'px';
        remnant.style.height = old.bounds.height+'px';
        remnant.style.setProperty('--delay',castDelay+'ms');
        remnant.style.setProperty('--fall-angle',(side===view.you?-15:15)+'deg');
      }
    }
  }

  function updateView(next,origin) {
    if (combat) {
      const latestRevision = pendingViews.at(-1)?.[0].revision ?? combat.revision;
      if (next.revision > latestRevision) pendingViews.push([next,origin]);
      return;
    }
    if (view && next.revision > view.revision && !view.opening) {
      const focus = next.effects.find(effect=>effect.type==='attack') ||
        next.effects.find(effect=>['spell','tactic-break'].includes(effect.type)) ||
        (!next.effects.some(effect=>effect.type==='summon') &&
          next.effects.find(effect=>['hit','base-hit','heal','shield','fall'].includes(effect.type)));
      if (focus) {
        presentCombat(next,origin,focus);
        return;
      }
    }
    commitView(next,origin);
  }

  function commitView(next,origin) {
    const previous = view;
    if (previous && next.revision < previous.revision) return;
    const changed = !view || next.revision !== view.revision || view.phase !== next.phase;
    if (!changed) return;
    const oldAnchors = new Map([...root.querySelectorAll('[data-anchor]')].map(node=>[
      node.dataset.anchor,{bounds:node.getBoundingClientRect(),face:node.querySelector('.tf-card')}
    ]));
    const rivalHand = root.querySelector('.tf-hidden-hand .tf-card-back:last-child')?.getBoundingClientRect();
    const terrain = battlefieldFor(next);
    if (terrain && (previous ? previous.battlefield!==next.battlefield : next.opening || next.revision===0)) {
      terrainStartedAt = performance.now();
      sound('arena-'+terrain.id);
    } else if (!previous) {
      terrainStartedAt = 0;
    }
    const hasQuake = state => activeTactics(state).some(entry=>entry.card==='quake');
    if (!previous) quakeTransition = undefined;
    else if (hasQuake(previous)!==hasQuake(next)) quakeTransition = performance.now();
    thornsTransitions = previous ? next.players.map((player,side)=>{
      const active = player.thornsUntil > next.turn;
      const wasActive = previous.players[side].thornsUntil > previous.turn;
      if (active===wasActive) return thornsTransitions[side];
      return {at:performance.now(),strike:wasActive && next.effects.some(effect=>effect.type==='attack' && effect.side!==side)};
    }) : [];
    view = next;
    error = '';
    dismissChoice();
    render();
    if (previous?.opening && !next.opening && next.phase==='battle') {
      dealCards();
    } else if (previous) {
      if (next.turn !== previous.turn && next.active === next.you && next.phase==='battle') {
        if (combat) combat.turnStarted = true;
        else announceTurn();
      }
      animate(next.effects,origin,oldAnchors,rivalHand);
      const frozen = next.players.flatMap((player,side)=>Object.values(player.board)
        .filter(unit=>unit.freezeUntil>next.turn && !(previous.players[side].board[unit.key]?.freezeUntil>previous.turn))
        .map(unit=>anchor(side,unit.key))).filter(Boolean);
      if (frozen.length) {
        const delay = combat ? 0 :
          next.effects.some(effect=>effect.type==='summon') ? (origin?.dropped?dropSettleMs:placementImpactMs) : 100;
        sound('unit-freeze',delay);
        for (const card of frozen) {
          card.style.setProperty('--freeze-delay',delay+'ms');
          card.classList.add('tf-freeze-impact');
        }
      }
    }
    else if (next.revision===0 && !next.opening) dealCards();
    if (next.phase === 'finished') {
      const id = mode==='online' ? matchId : practice?.runId;
      if (id && next.turn>=3 && !preview) complete?.({id,startedAt:mode==='online'?matchStartedAt:practice.startedAt,finishedAt:Date.now(),rounds:next.turn,score:next.winner===next.you?6:0});
      if (dialog.open) dialog.close();
      const current = generation;
      setTimeout(()=>{
        if (view!==next || generation!==current) return;
        if (next.winner!==-1) sound(next.winner===next.you?'victory':'defeat');
        showResult();
      },combat ? combatRecoveryMs : reduced.matches?0:570);
    }
  }

  let endpoint;
  async function request(input) {
    endpoint ||= await onlineEndpoint();
    if (!endpoint) throw new Error('Nie udało się połączyć. Spróbuj ponownie albo zagraj z botem.');
    let token = storage.get('token');
    if (!token) {
      token = crypto.randomUUID();
      storage.set('token',token);
    }
    const result = await fetch(endpoint,{
      method:'POST',
      headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},
      body:JSON.stringify({name:getNick(),...input,...(preview?{preview}:{})}),
      signal:AbortSignal.timeout(8000)
    });
    if (!result.ok) throw new Error('Połączenie z pojedynkiem nie odpowiada.');
    return result.json();
  }

  function queueRequest(input) {
    const pending = request({...input,rulesVersion:5});
    queuedRequest = pending;
    return pending.finally(()=>{
      if (queuedRequest===pending) queuedRequest=undefined;
    });
  }

  function receive(response,origin) {
    offset = response.now-Date.now();
    if (response.match) {
      searching = '';
      mode = 'online';
      if (matchId!==response.id) {
        clearCombat();
        matchStartedAt=Date.now();
        matchId = response.id;
        view = null;
        announcedResult = false;
      }
      storage.set('online',response.id);
      updateView(response.match,origin);
      if (response.match.phase==='battle' && response.quickReactions) {
        renderQuickReactions(scope,{
          roomId:response.id,game:{quickReactions:response.quickReactions},
        },response.match.players.map(player=>({nick:player.name})),{
          quickReact:async reaction=>{
            const id=matchId;
            const result=await request({kind:'reaction',id,reaction});
            if (mode!=='online' || matchId!==id || result.id!==id || !result.quickReactions) return false;
            receive(result);
            return result.quickReactions[result.match.you]?.id===reaction;
          },
        },response.now);
      } else clearQuickReactions(scope);
      return;
    }
    if (mode==='online' && view) {
      clearCombat();
      clearQuickReactions(scope);
      view = null;
      mode = null;
      storage.set('online',null);
      error = 'Ta partia wygasła.';
      render();
    }
    if (response.stage==='searching' && searching!=='Szukam rywala…') {
      searching = 'Szukam rywala…';
      error = '';
      render();
    }
  }

  function stopTimer() { clearTimeout(timer); timer = undefined; }

  function schedule() {
    stopTimer();
    if (combat) return;
    const current = generation;
    if (mode==='online' && (searching || view?.phase==='battle')) {
      timer = setTimeout(async ()=>{
        if (current!==generation) return;
        if (busy || combat) return schedule();
        try {
          const heartbeat = searching && Date.now()-lastHeartbeat>13000;
          const response = await (heartbeat ? queueRequest({kind:'join'}) : request({kind:'status'}));
          if(current!==generation) return;
          if(heartbeat) lastHeartbeat=Date.now();
          receive(response);
          if(error) { error=''; render(); }
        } catch {
          if(current!==generation) return;
          const message = 'Łączenie ponownie…';
          if(error!==message) { error=message; render(); }
        }
        if(current===generation) schedule();
      }, searching ? 1700 : 1350);
    }
    if (mode==='practice' && view?.phase==='battle' &&
      (view.opening ? !view.opening.ready[1] : view.active!==view.you)) {
      timer = setTimeout(()=>{
        if(current!==generation) return;
        const time = now();
        const action = time>=practice.deadline ? {type:'timeout'} : botMove(practice,1,time);
        applyPractice(1,action);
      },620);
    }
  }

  async function startOnline(resume=false) {
    generation++;
    clearCombat();
    const current = generation;
    stopTimer();
    mode='online';
    view=null;
    openingSelection.clear();
    replay=undefined;
    matchId='';
    announcedResult=false;
    offset=0;
    searching=resume?'Wczytuję pojedynek…':'Szukam rywala…';
    error='';
    render();
    try {
      const result = await (resume ? request({kind:'status'}) : queueRequest({kind:'join'}));
      if(current!==generation) return;
      if (resume && result.stage==='idle') {
        storage.set('online',null);
        return toMenu();
      }
      lastHeartbeat=Date.now();
      receive(result);
      schedule();
    } catch (reason) {
      if(current!==generation) return;
      mode=null;
      searching='';
      error=reason.message;
      render();
    }
  }

  function startPractice(resume=true) {
    generation++;
    clearCombat();
    stopTimer();
    offset=0;
    storage.set('online',null);
    mode='practice';
    view=null;
    openingSelection.clear();
    replay=undefined;
    error='';
    searching='';
    announcedResult=false;
    if (!resume || !resumeAvailable) practice={...createMatch([getNick(),'Strażnik Szlaku'],now()),runId:crypto.randomUUID(),startedAt:Date.now()};
    else {
      practice = hydrateMatch(practice);
      practice.deadline = now()+(practice.opening ? openingMs : turnMs);
      if (practice.players[practice.active].pendingDraw) {
        practice = applyAction(practice,practice.active,{type:'draw'},now()) || practice;
      }
    }
    resumeAvailable=true;
    storePractice();
    updateView(matchView(practice,0));
    schedule();
  }

  function storePractice() {
    resumeAvailable=practice.phase==='battle';
    storage.set('practice',resumeAvailable?JSON.stringify(practice):null);
  }

  function applyPractice(side,action,origin) {
    const result = applyAction(practice,side,action,now());
    if (result) {
      practice=result;
      storePractice();
      updateView(matchView(practice,0),origin);
    }
    schedule();
  }

  function toMenu() {
    clearQuickReactions(scope);
    generation++;
    clearCombat();
    stopTimer();
    mode=null;
    view=null;
    openingSelection.clear();
    replay=undefined;
    searching='';
    error='';
    busy=false;
    matchId='';
    dismissChoice();
    if (dialog.open) dialog.close();
    render();
  }

  async function act(action,dropOrigin) {
    if (!action || busy || combat || replay || !view || (!isMyTurn() && action.type!=='leave' &&
        !(action.type==='mulligan' && view.opening && !view.opening.ready[view.you]))) return;
    const originSelector = selection?.index===-1 ? '[data-do="clue-card"]' : `[data-do="hand"][data-index="${selection?.index}"]`;
    const origin = dropOrigin || (selection?.type==='card' ? root.querySelector(originSelector)?.getBoundingClientRect() : null);
    if (mode==='practice') return applyPractice(0,action,origin);
    const current = generation;
    busy=true;
    stopTimer();
    try {
      const revision = view.revision;
      const response = await request({kind:'act',id:matchId,revision,action});
      if (current!==generation) return;
      busy=false;
      receive(response,origin);
      if ((response.match?.revision ?? view?.revision)===revision) {
        error='Ten ruch nie jest już dostępny.';
        if (dialog.open) dialog.close();
        dismissChoice();
        render();
      }
    } catch {
      if (current!==generation) return;
      busy=false;
      error='Ruch nie został potwierdzony. Sprawdzam planszę…';
      render();
    }
    if (current===generation) schedule();
  }

  function selectCard(index,{force=false}={}) {
    if (!isMyTurn() || busy) return;
    if (view.players[view.you].pendingDraw) return;
    if (!force && selection?.index===index) { dismissChoice(); error=''; return render(); }
    const player = view.players[ownSide()];
    const card = cardById[index===-1 ? player.clue?.card : player.hand[index]];
    const plays = cardPlays(view,view.you,index);
    if (!card) return;
    dismissChoice();
    if (!plays.length) {
      selection={type:'card',index,card};
      const cost = playCost(view,view.you,card,index);
      error = cost > player.energy ? `Ta karta potrzebuje ${cost} energii. Masz ${player.energy}.` :
        card.type==='unit' ? (occupied(view,view.you).length>=tableLimit ? 'Masz już pięć jednostek na stole.' :
          blockedByBoulder(view,view.you,card) ? 'Lawina blokuje wykładanie tej jednostki.' : 'Tej jednostki nie można teraz wyłożyć.') :
        card.id==='trap' && player.trapped ? 'Pułapka już czeka na stole.' : 'Ta karta nie ma teraz celu.';
      return render();
    }
    error='';
    selection={type:'card',index,card,plays};
    if (plays[0].target===-1) {
      options=[{label:card.type==='unit'?'Wyłóż na stół':'Zagraj taktykę',index:0,action:plays[0]}];
    } else {
      const side = card.type==='unit' || card.target==='enemy' ? 1-ownSide() : ownSide();
      for (const play of plays) {
        const key = `${side}:${play.target}`;
        targets.set(key,[...(targets.get(key) || []),play]);
      }
    }
    render();
  }

  function chooseTarget(side,key) {
    const plays = targets.get(`${side}:${key}`);
    if (plays) {
      if (plays.length===1) return act(plays[0]);
      targets.clear();
      options=plays.map((action,index)=>({
        index,action,label:action.element==='fire'?'🔥 Ogień':action.element==='ice'?'❄ Lód':'↬ Wiatr'
      }));
      return render();
    }
    if (side===ownSide() && isMyTurn() && !busy) {
      const attacks=attackPlays(view,view.you,key);
      const counters=disruptPlays(view,view.you,key);
      if ((attacks.length || counters.length) && !(selection?.type==='attack' && selection.from===key)) {
        dismissChoice();
        selection={type:'attack',from:key,counters};
        for (const action of attacks) targets.set(`${1-side}:${action.to}`,[action]);
        error='';
        return render();
      }
    }
    const position = replay?.[replayIndex]?.position || view;
    const unit = position.players[side].board[key];
    if (unit) {
      const card=cardById[unit.card];
      popup(`<header class="tf-dialog-header"><h2>${card.name}</h2><button class="tf-quiet" data-do="close" aria-label="Zamknij">×</button></header>
        <div class="tf-card tf-r${card.rarity}" style="max-width:180px;margin:auto">${cardFace(card,{hp:unit.hp,attack:fieldAttack(position,side,unit),advanced:factionRules(position)})}</div>`);
    }
  }

  const cancelCardDrag = bindCardDrag(root,{
    signal:listeners.signal,layer:effectsRoot,
    startDrag(source) {
      if (!isMyTurn() || busy || dialog.open || source.classList.contains('tf-in-flight')) return null;
      const index = source.dataset.do==='clue-card' ? -1 : Number(source.dataset.index);
      const plays = cardPlays(view,view.you,index);
      if (!plays.length) return null;
      const player = view.players[view.you];
      const card = cardById[index===-1 ? player.clue.card : player.hand[index]];
      if (plays[0].target===-1) {
        const zone = root.querySelector('[data-table]');
        const landing = card.type==='unit' ? root.querySelector('.tf-table-own') : zone;
        return {index,zone,zones:[zone],landing,plays};
      }
      const side = card.type==='unit' || card.target==='enemy' ? 1-view.you : view.you;
      const zones = [...new Set(plays.map(play=>anchor(side,play.target)))].filter(Boolean);
      return {index,side,zones,plays};
    },
    getDrop(plan,element) {
      if (plan.zone) return plan.zone.contains(element) ? {element:plan.landing,plays:plan.plays} : null;
      const target = plan.zones.find(zone=>zone.contains(element));
      return target ? {element:target,plays:plan.plays.filter(play=>play.target===Number(target.dataset.key))} : null;
    },
    playDrop(plan,drop,origin) {
      if (drop.plays.length===1) return act(drop.plays[0],Object.assign(origin,{dropped:true}));
      selectCard(plan.index,{force:true});
      return chooseTarget(plan.side,drop.plays[0].target);
    }
  });

  function refreshCatalog(focusType) {
    popup(catalogBody(filter,rarity,!view || factionRules(view),view?.rulesVersion));
    if (focusType) dialog.querySelector(focusType)?.focus({preventScroll:true});
  }

  function showCard(card,detail='',counter=null) {
    popup(`<header class="tf-dialog-header"><h2>${card.name}</h2><button class="tf-quiet" data-do="close" aria-label="Zamknij">×</button></header>
      <div class="tf-preview"><div class="tf-card tf-r${card.rarity}">${cardFace(card,{advanced:!view || factionRules(view),rulesVersion:view?.rulesVersion})}</div>
      ${detail?`<p>${detail}</p>`:''}
      ${counter?`<button class="tf-primary" data-do="disrupt" data-key="${card.id}">Rozprosz zamiast ataku</button>`:''}</div>`);
  }

  dialog.addEventListener('change',event=>{
    if (event.target.matches('[data-filter]')) { filter=event.target.value; refreshCatalog('[data-filter]'); }
    if (event.target.matches('[data-rarity]')) { rarity=event.target.value; refreshCatalog('[data-rarity]'); }
  },{signal:listeners.signal});
  root.addEventListener('change',event=>{
    if (!replay || !event.target.matches('[data-replay-range]')) return;
    replayIndex = Number(event.target.value);
    render();
    root.querySelector('[data-replay-range]')?.focus({preventScroll:true});
  },{signal:listeners.signal});
  scope.addEventListener('click',async event=>{
    const button=event.target.closest('[data-do]');
    if (!button || button.disabled) return;
    const {do:action,index,side,key}=button.dataset;
    if (combat && ['target','hand','clue-card','leave'].includes(action)) return;
    if (replay && !['replay-prev','replay-next','replay-turn','replay-close','target','terrain','hand','tactic-info','discard','clue-card','clue-rival','trap-info','close'].includes(action)) return;
    const position = replay?.[replayIndex]?.position || view;
    switch(action) {
      case 'online': return accountId ? startOnline() : openAuth();
      case 'practice': return accountId ? startPractice() : openAuth();
      case 'cancel': {
        toMenu();
        const current = generation;
        try {
          await queuedRequest?.catch(()=>{});
          if (current!==generation) return;
          const result=await request({kind:'cancel'});
          if (current===generation && result.stage==='battle') { receive(result); schedule(); }
        } catch { /* An inactive ticket expires after 35 seconds. */ }
        return;
      }
      case 'rules': return popup(`<header class="tf-dialog-header"><h2>Jak grać?</h2><button class="tf-quiet" data-do="close" aria-label="Zamknij">×</button></header>
        <ol class="tf-rules"><li>Na początku tury talia automatycznie dobiera ci kartę. Przeciągnij podświetloną kartę na stół lub na jej cel. Możesz też kliknąć kartę i wybrać zagranie.</li>
        <li>Wyłóż do pięciu jednostek. Gotową jednostką atakujesz dowolnego wroga. Gdy rywal nie ma jednostek, możesz uderzyć w zamek.</li>
        <li>Zagrywaj taktyki, by leczyć, osłaniać, zamrażać albo zastawiać pułapki.</li>
        ${!view || planningRules(view)?'<li>Na otwarcie możesz wymienić do dwóch kart. Odłożone karty wracają na spód wspólnej talii po wymianie obu graczy.</li><li>Raz na turę możesz położyć Poszlakę. W swojej kolejnej turze zagrasz ją o 1 energię taniej albo zabierzesz z powrotem. Rywal widzi tylko, czy to jednostka, czy taktyka. Jeśli jej nie użyjesz, wróci do ręki na koniec tej tury.</li><li>Uśpiony stół zmienia się po trzecim wyłożeniu jednostki wskazanej kategorii, bez względu na to, kto ją zagrał.</li>':''}
        ${!view || factionRules(view)?'<li>Jednostki należą do Gwardii, Kniei, Bestii, Arkanów lub Żywiołów. Taktyka może działać na wybraną kategorię, po jednej stronie lub po obu.</li><li>Taktyki, które trwają dłużej, leżą przy stole. Kliknij kartę, aby sprawdzić zasięg i czas. Gotowa jednostka odpowiedniej kategorii może rozproszyć wrogą taktykę, zużywając swój atak.</li><li>Raz na turę możesz odłożyć kartę z ręki, aby odzyskać 1 wydaną energię. Karta zostaje na wspólnym stosie odłożonych. Pułapka pozostaje zakryta do uruchomienia.</li>':''}
        <li>Wygrywasz, gdy zamek rywala straci 20 HP. Gdy zabraknie kart, dobieranie rani zamek.</li></ol>`);
      case 'catalog': filter='all'; rarity='all'; return refreshCatalog();
      case 'opening-card': {
        const slot = Number(index);
        if (openingSelection.has(slot)) openingSelection.delete(slot);
        else if (openingSelection.size<2) openingSelection.add(slot);
        return render();
      }
      case 'opening-confirm': return act({type:'mulligan',indices:[...openingSelection]});
      case 'clue-set':
        return selection?.type==='card' && act({type:'clue',index:selection.index});
      case 'clue-recall': return act({type:'recall'});
      case 'clue-card': {
        const clue = position.players[position.you].clue;
        if (clue && isMyTurn() && !busy && clue.readyAt<=view.turn) return selectCard(-1);
        if (clue) return showCard(cardById[clue.card],'Możesz zagrać tę kartę o 1 energię taniej w swojej następnej turze.');
        return;
      }
      case 'clue-rival':
        return popup('<header class="tf-dialog-header"><h2>Poszlaka rywala</h2><button class="tf-quiet" data-do="close" aria-label="Zamknij">×</button></header><p>Rywal może zagrać ją w swojej następnej turze o 1 energię taniej.</p>');
      case 'replay':
        if (view?.phase!=='finished' || !view.replay) return;
        dialog.close();
        replay=replayFrames(view.replay,view.you);
        replayIndex=replay.length-1;
        effectsRoot.replaceChildren();
        return render();
      case 'replay-prev': replayIndex=Math.max(0,replayIndex-1); return render();
      case 'replay-next': replayIndex=Math.min(replay.length-1,replayIndex+1); return render();
      case 'replay-turn': {
        const turn=replay[replayIndex].position.turn;
        do { replayIndex--; } while (replayIndex>0 && replay[replayIndex].position.turn===turn);
        return render();
      }
      case 'replay-close':
        replay=undefined;
        render();
        announcedResult=false;
        return showResult();
      case 'terrain': {
        const pending = battlefieldFor(position,{pending:true});
        const terrain = battlefieldFor(position) || pending;
        if (!terrain) return;
        return popup(`<header class="tf-dialog-header"><h2>${terrain.name}</h2><button class="tf-quiet" data-do="close" aria-label="Zamknij">×</button></header>
          <div class="tf-terrain-description"><p>${terrain.description}</p><small>${pending?`Wyłożone jednostki kategorii ${factions[pending.faction].name}: ${position.transformation.count}/${transformationThreshold}. Liczą się zagrania obu graczy.`:'Wydarzenie trwa do końca partii.'}</small></div>`);
      }
      case 'tactic-info': {
        const entry = position && activeTactics(position).find(item=>item.card===key);
        if (!entry) return;
        const counter = cardById[key].advanced.field.counter;
        return showCard(cardById[key],tacticDetails(position,entry) + (counter?`. Rozprasza ją gotowa jednostka rywala z kategorii ${factions[counter].name}.`:''),
          selection?.counters?.find(action=>action.tactic===key));
      }
      case 'disrupt': {
        const counter = selection?.counters?.find(action=>action.tactic===key);
        if (counter) { dialog.close(); return act(counter); }
        return;
      }
      case 'trap-info':
        return Number(side)===view?.you ? showCard(cardById.trap,'Zakryta przed rywalem do uruchomienia.') :
          popup('<header class="tf-dialog-header"><h2>Zakryta karta rywala</h2><button class="tf-quiet" data-do="close" aria-label="Zamknij">×</button></header><p>Odsłoni się, kiedy zadziała.</p>');
      case 'discard':
        return popup(`<header class="tf-dialog-header"><h2>Karty odłożone</h2><button class="tf-quiet" data-do="close" aria-label="Zamknij">×</button></header>
          <div class="tf-catalog">${[...(position?.discard || [])].reverse().map(id=>{
            const card = cardById[id];
            return card ? `<div class="tf-card tf-r${card.rarity}">${cardFace(card)}</div>` : '';
          }).join('')}</div>`);
      case 'hand-info': return selection?.card && showCard(selection.card);
      case 'reserve':
        return selection?.type==='card' && canReserveCard(view,view.you,selection.index) && act({type:'reserve',index:selection.index});
      case 'close': return dialog.close();
      case 'menu': storage.set('online',null); return toMenu();
      case 'again':
        dialog.close();
        return mode==='online' ? startOnline() : startPractice(false);
      case 'end': return act({type:'end'});
      case 'clear': dismissChoice(); error=''; return render();
      case 'target': return chooseTarget(Number(side),Number(key));
      case 'hand': return replay ? showCard(cardById[position.players[position.you].hand[Number(index)]]) : selectCard(Number(index));
      case 'choice': return act(options[Number(index)]?.action);
      case 'leave':
        if (view?.phase==='finished') { storage.set('online',null); return toMenu(); }
        return popup('<div class="tf-result"><h2>Poddać partię?</h2><p>Rywal wygra ten pojedynek.</p><div><button class="tf-primary" data-do="surrender">Poddaj się</button><button class="tf-quiet" data-do="close">Wróć</button></div></div>');
      case 'surrender':
        dialog.close();
        return act({type:'leave'});
    }
  },{signal:listeners.signal});

  const clockInterval = setInterval(()=>{
    if (replay) return;
    const clock=root.querySelector('[data-clock]');
    if (!clock || !view) return;
    const remaining=Math.max(0,Math.ceil((view.deadline-now())/1000));
    clock.textContent=remaining+' s';
    clock.closest('.tf-battle-room')?.classList.toggle('tf-pressure',remaining<=8);
    if (!remaining && mode==='practice' && !combat) applyPractice(view.active,{type:'timeout'});
  },250);

  render();
  if (storage.get('online')) startOnline(true);
  return () => {
    clearQuickReactions(scope);
    const wasSearching = mode === 'online' && Boolean(queuedRequest || searching === 'Szukam rywala…');
    generation++;
    clearCombat();
    stopTimer();
    clearInterval(clockInterval);
    listeners.abort();
    effectsRoot.remove();
    for (const flight of cardFlights.keys()) flight.cancel();
    if (dialog.open) dialog.close();
    if (wasSearching) {
      void Promise.resolve(queuedRequest).catch(()=>{}).then(()=>request({kind:'cancel'})).then(response=>{
        if (response.stage==='battle') storage.set('online',response.id);
      }).catch(()=>{});
    }
  };
}
