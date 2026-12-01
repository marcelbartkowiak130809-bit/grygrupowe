import {cardById} from './cards.mjs?v=7';
import {battlefieldFor} from './battlefield.mjs?v=2';
import {applyAction,matchView} from './engine.mjs?v=10';

function describe(before,after,{side,action},you) {
  const player = side===you ? 'Ty' : before.players[side].name;
  const own = before.players[side];
  const card = cardById[action.index===-1 ? own.clue?.card : own.hand[action.index]];
  const attacker = cardById[own.board[action.from]?.card]?.name;
  const target = action.to===-1 ? 'zamek' : cardById[before.players[1-side].board[action.to]?.card]?.name;
  const labels = {
    play: `Zagranie: ${card?.name}${action.index===-1?' z Poszlaki':''}`,
    attack: `${attacker} → ${target}`,
    end:'Koniec tury', timeout:'Upłynął czas', leave:'Poddanie partii', draw:'Dobranie karty',
    clue:'Położenie Poszlaki', recall:'Zabranie Poszlaki', reserve:`Odłożenie: ${card?.name} (+1 energii)`,
    disrupt:`Rozproszenie: ${cardById[action.tactic]?.name}`,
  };
  const attack = after.effects.find(effect=>effect.type==='attack');
  const damage = attack?.damage;
  const details = [];
  if (damage) details.push(`Siła ciosu: ${damage.base}${damage.modifiers.map(({amount,label})=>
    ` ${amount>0?'+':'−'} ${Math.abs(amount)} (${label})`).join('')}`);
  else if (attack) details.push('Atak przerwany przed uderzeniem.');
  for (const effect of after.effects) {
    const unit = cardById[(before.players[effect.side].board[effect.key] || after.players[effect.side].board[effect.key])?.card];
    const recipient = effect.key===-1 ? `Zamek gracza ${after.players[effect.side].name}` : unit?.name;
    if (recipient && ['hit','base-hit','shield','heal'].includes(effect.type)) {
      const impact = {hit:'obrażenia', 'base-hit':'obrażenia', shield:'tarcza lub osłona', heal:'leczenie'}[effect.type];
      details.push(`${recipient}: ${impact} ${effect.amount}`);
    }
    if (effect.type==='terrain') details.push(`Przemiana stołu: ${battlefieldFor(after).name}`);
  }
  return {title:`${player} · ${labels[action.type]}`,details};
}

export function replayFrames(replay,you) {
  let state = replay.start;
  const frames = [{position:matchView(state,you),title:'Po wymianie kart startowych',details:[]}];
  for (const move of replay.moves) {
    const next = applyAction(state,move.side,move.action,move.now);
    if (!next) break;
    frames.push({position:matchView(next,you),...describe(state,next,move,you)});
    state = next;
  }
  return frames;
}
