import {cardById} from './cards.mjs?v=7';
import {battlefieldBonus,battlefieldFor} from './battlefield.mjs?v=2';
import {activeTactics,applyAction,effectiveCost,fieldAttack,legalActions} from './engine.mjs?v=10';

function value(state,side) {
  const player = state.players[side];
  const exposed = !Object.keys(state.players[1-side].board).length;
  const prepared = cardById[player.clue?.card];
  return player.hp*1.4 + player.hand.length*.7 + (prepared ? .65+Math.min(prepared.cost,4)*.1 : 0) + Object.values(player.board).reduce((sum,unit) => {
    const attack = fieldAttack(state,side,unit);
    const castle = battlefieldBonus(state,cardById[unit.card].faction,'castle');
    const shield = (unit.shield || 0)+(unit.temporaryShield || 0);
    return sum+1+attack*.85+unit.hp*.51+shield*.38+(exposed ? (attack+castle)*.3 : 0)
      -(unit.poison ? .35 : 0)-(unit.freezeUntil > state.turn ? .8 : 0);
  },0) + (player.trapped ? 1.35 : 0)+(player.thornsUntil > state.turn ? .9 : 0)
    +(player.fogUntil > state.turn ? 1.25 : 0)-(player.barrierUntil > state.turn ? 1.15 : 0)
    +activeTactics(state).reduce((sum,entry)=>{
      const field = cardById[entry.card].advanced.field;
      if ((!field.shared && entry.owner!==side) || !field.attack) return sum;
      return sum+Math.min(3,player.hand.filter(id=>cardById[id]?.faction===field.faction).length)*field.attack*.4;
    },0);
}

export function botMove(state,side,now,random=Math.random) {
  if (state.opening) {
    const terrain = battlefieldFor(state) || battlefieldFor(state,{pending:true});
    const indices = state.players[side].hand.map((id,index)=>({index,card:cardById[id]}))
      .filter(({card})=>card.cost>=4 && card.faction!==terrain?.faction)
      .sort((a,b)=>b.card.cost-a.card.cost).slice(0,2).map(({index})=>index);
    return {type:'mulligan',indices};
  }
  if (state.players[side].pendingDraw) return {type:'draw'};
  const score = match => value(match,side)-value(match,1-side);
  const baseline = score(state);
  let best = {type:'end'};
  let max = .12;
  for (const action of legalActions(state,side)) {
    if (action.type === 'end') continue;
    const result = applyAction(state,side,action,now);
    if (!result) continue;
    const cost = state.players[side].energy-result.players[side].energy;
    let opportunity = 0;
    if (action.type === 'reserve') {
      for (const followUp of legalActions(result,side)) {
        if (followUp.type !== 'play' || followUp.index===-1 ||
          effectiveCost(result,side,cardById[result.players[side].hand[followUp.index]]) <= state.players[side].energy) continue;
        const next = applyAction(result,side,followUp,now);
        const spent = result.players[side].energy-next.players[side].energy;
        opportunity = Math.max(opportunity,score(next)-score(result)-spent*.43);
      }
    }
    const setup = action.type==='clue' && effectiveCost(state,side,cardById[state.players[side].hand[action.index]])>state.players[side].energy ? .19 : 0;
    const rank = result.phase === 'finished' ? result.winner === side ? 100 : -100 :
      score(result)-baseline-cost*.43+opportunity*.78+setup+random()*.2+(action.type === 'attack' ? .25 : 0);
    if (rank > max) {
      max = rank;
      best = action;
    }
  }
  return best;
}
