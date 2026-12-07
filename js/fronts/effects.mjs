const styles = {
  steel: ['#e6eeff','✦','slash'], rush: ['#ffe0a0','➤','arrow'],
  thunder: ['#d9d4ff','ϟ','spark'], purple: ['#df9bfa','✧','spiral'],
  shield: ['#93e9ff','◇','ward'], powder: ['#ffb578','✹','burst'],
  royal: ['#ffe198','✥','ward'], sun: ['#fff0a5','✺','bloom'],
  stone: ['#e5b587','◆','burst'], wing: ['#f8dfaf','✶','spiral'],
  arrow: ['#d8efab','➶','arrow'], thorn: ['#91e88f','✶','slash'],
  slime: ['#abff80','●','bubble'], fire: ['#ff8d55','✹','comet'],
  spores: ['#efcfa7','·','bloom'], fox: ['#ffa873','✦','rush'],
  acorn: ['#e2bf7d','◆','burst'], claw: ['#c5ecff','✦','claw'],
  leaf: ['#9fe771','✿','bloom'], poison: ['#b795ff','●','bubble'],
  frost: ['#a7eaff','❄','shards'], prism: ['#e4b8ff','✦','spark'],
  wind: ['#bbffe5','↬','spiral'], bubble: ['#a8f5ff','○','bubble'],
  page: ['#e8d8ae','▫','flutter'], ghost: ['#b2efff','✧','haze'],
  lantern: ['#ffdc83','✦','bloom'], crystal: ['#eca3ff','◇','shards'],
  river: ['#86d8ff','◌','surge'], fur: ['#c1e9fc','✵','burst'],
  pearl: ['#ccfcf2','◈','ward'], moon: ['#f0e0ff','☾','bloom'],
  hail: ['#d1ecff','❄','rain'], quake: ['#ebbb90','◆','crack'],
  rain: ['#91ffc7','✿','rain'], fog: ['#d2e4e9','·','haze'],
  trap: ['#ffc980','✶','claw'], gust: ['#bcffe0','↬','spiral'],
  cleanse: ['#93e4ff','⋄','rain'], horn: ['#ffcf91','➤','rush'],
  portal: ['#f5abff','◇','spiral'], camp: ['#ffbb73','✹','bloom'],
  meteor: ['#ffa189','✵','comet'], barrier: ['#a5ffe1','◈','ward'],
  boulder: ['#e5c39d','◆','crack'], bolt: ['#fff1a6','ϟ','spark'],
  golem: ['#c9bfa1','▣','crack'], phoenix: ['#ffcf74','✵','spiral'],
  wyvern: ['#ff7568','✷','surge'], vines: ['#7dec62','❧','spiral'],
  egg: ['#ffb16c','◉','bloom'], mini: ['#ceff9a','•','bubble'],
};

export const cardStyles = {
  knight:'steel', lancer:'thunder', duelist:'purple', guard:'shield', runner:'rush',
  sapper:'powder', marshal:'royal', paladin:'sun', dwarf:'stone', griffin:'wing',
  archer:'arrow', ranger:'thorn', slime:'slime', golem:'golem', phoenix:'phoenix',
  mushroom:'spores', fox:'fox', squirrel:'acorn', wolf:'claw', ent:'leaf',
  witch:'poison', frost:'frost', ember:'fire', elemental:'prism', sprite:'wind',
  bubble:'bubble', owl:'page', wyvern:'wyvern', ghost:'ghost', spirit:'lantern',
  spider:'crystal', otter:'river', mammoth:'fur', turtle:'pearl', unicorn:'moon',
  hail:'hail', quake:'quake', rain:'rain', fog:'fog', trap:'trap', gust:'gust',
  cleanse:'cleanse', order:'horn', portal:'portal', camp:'camp', thorns:'vines',
  meteor:'meteor', barrier:'barrier', boulder:'boulder', bolt:'bolt', mini:'mini', egg:'egg',
};

const elementStyles = {fire:'fire',ice:'frost',wind:'wind'};
export function cardEffect(id,element) {
  const [color,glyph,motion] = styles[elementStyles[element] || cardStyles[id]];
  return {color,glyph,motion};
}

export const soundUrl = name => `/assets/fronts/sfx/${name}.wav`;
export const attackWindupMs = 220;
export const attackImpactMs = 520;
export const placementImpactMs = 390;

const spellAtmospheres = {
  hail:'hail', rain:'rain', cleanse:'rain', fog:'mist', gust:'mist',
  meteor:'ember', camp:'ember', bolt:'lightning', quake:'tremor', boulder:'tremor',
  portal:'ripple', barrier:'ripple', thorns:'ripple',
};
const motionAtmospheres = {
  comet:'ember', surge:'ember', shards:'hail', spark:'lightning',
  haze:'mist', spiral:'ripple', ward:'ripple', crack:'tremor',
};

export function reactRoom(room,effects,ownSide,impactDelay,placementDelay=placementImpactMs) {
  if (!room) return;
  const cast = effects.find(effect=>effect.type==='spell');
  const breach = effects.find(effect=>effect.type==='base-hit');
  const attack = effects.find(effect=>effect.type==='attack');
  const summon = effects.find(effect=>effect.type==='summon');
  const trap = effects.find(effect=>effect.type==='trap-set');
  const source = breach || cast || attack || summon || trap;
  if (!source) return;

  const kind = source.type;
  const style = cardEffect(kind==='base-hit'?'quake':source.card || 'trap',source.element);
  const theme = breach ? 'breach' : cast ?
    spellAtmospheres[cast.card] || motionAtmospheres[style.motion] || 'ripple' :
    attack ? motionAtmospheres[style.motion] || 'strike' : 'arrival';
  const cue = document.createElement('span');
  cue.className = 'tf-room-reaction';
  cue.dataset.theme = theme;
  cue.setAttribute('aria-hidden','true');
  room.style.setProperty('--reaction-color',breach?'#ff8b67':style.color);
  room.style.setProperty('--reaction-origin',source.side===ownSide?'72%':'26%');
  room.style.setProperty('--reaction-delay',(kind==='summon'?placementDelay:impactDelay)+'ms');
  room.prepend(cue);
  setTimeout(()=>cue.remove(),1700);
}

function place(node,point) {
  node.style.left = point.x+'px';
  node.style.top = point.y+'px';
}

export function burst(layer,point,style,phase,delay=0) {
  const burstNode = document.createElement('span');
  burstNode.className = 'tf-fx-burst';
  burstNode.dataset.shape = style.motion;
  burstNode.dataset.phase = phase;
  burstNode.style.setProperty('--fx-color',style.color);
  burstNode.style.setProperty('--fx-delay',delay+'ms');
  place(burstNode,point);
  const ring = document.createElement('i');
  ring.className = 'tf-fx-ring';
  burstNode.append(ring);
  const count = phase === 'spell' ? 18 : phase === 'attack' ? 14 : 8;
  for (let i=0;i<count;i++) {
    const spark = document.createElement('i');
    const angle = (i/count)*2*Math.PI;
    spark.className = 'tf-fx-spark';
    spark.textContent = style.glyph;
    const reach = phase === 'attack' || phase === 'spell' ? 56 : 33;
    spark.style.setProperty('--dx',Math.round(Math.cos(angle)*(reach+i%3*12))+'px');
    spark.style.setProperty('--dy',Math.round(Math.sin(angle)*(reach+i%4*8))+'px');
    spark.style.setProperty('--spin',((i%2?1:-1)*(i+2)*13)+'deg');
    spark.style.animationDelay = delay+i*13+'ms';
    burstNode.append(spark);
  }
  layer.append(burstNode);
  setTimeout(()=>burstNode.remove(),850+delay);
}

export function strike(layer,start,end,style) {
  const trace = document.createElement('i');
  trace.className = 'tf-fx-strike';
  trace.dataset.shape = style.motion;
  trace.textContent = style.glyph;
  trace.style.setProperty('--fx-color',style.color);
  trace.style.setProperty('--dx',(end.x-start.x)+'px');
  trace.style.setProperty('--dy',(end.y-start.y)+'px');
  trace.style.setProperty('--heading',Math.atan2(end.y-start.y,end.x-start.x)+'rad');
  trace.style.setProperty('--travel-delay',attackWindupMs+'ms');
  trace.style.setProperty('--travel-time',(attackImpactMs-attackWindupMs)+'ms');
  place(trace,start);
  layer.append(trace);
  setTimeout(()=>trace.remove(),attackImpactMs);
}
