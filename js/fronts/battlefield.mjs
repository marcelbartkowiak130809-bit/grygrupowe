export const transformationThreshold = 3;
const battlefields = {
  forest:{
    id:'forest', name:'Przebudzenie Boru', glyph:'❧', faction:'grove',
    rule:'Knieja ma +1 ataku',
    description:'Jednostki Kniei obu graczy mają +1 do ataku przez całą partię. Premia nakłada się na taktyki zmieniające atak.',
    attack:1,
  },
  frost:{
    id:'frost', name:'Szron na Murach', glyph:'❄', faction:'guard',
    rule:'Gwardia wchodzi z +1 tarczy',
    description:'Za każdym razem, gdy któryś gracz wykłada jednostkę Gwardii, jednostka dostaje 1 dodatkowy punkt tarczy.',
    shield:1,
  },
  ember:{
    id:'ember', name:'Żar pod Kamieniem', glyph:'✹', faction:'elemental',
    rule:'Żywioły zadają zamkom +1',
    description:'Bezpośredni atak jednostki Żywiołów na zamek zadaje 1 dodatkowe obrażenie. Dotyczy obu graczy.',
    castle:1,
  },
};

export function chooseBattlefield(random) {
  const roll = random();
  if (roll < .18) return 'forest';
  if (roll < .33) return 'frost';
  if (roll < .48) return 'ember';
  return '';
}

export function battlefieldFor(state,{pending=false}={}) {
  const key = pending ? state?.transformation?.id : state?.battlefield;
  return state?.rulesVersion >= 3 && Object.hasOwn(battlefields,key) ? battlefields[key] : null;
}

export function battlefieldBonus(state,faction,stat) {
  const battlefield = battlefieldFor(state);
  return battlefield && battlefield.faction===faction ? battlefield[stat] || 0 : 0;
}
