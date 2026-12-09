import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {songSpotMobileSummary} from '../js/songSpot.js';
const css=readFileSync(new URL('../css/songSpotMobile.css',import.meta.url),'utf8');
const source=readFileSync(new URL('../js/songSpot.js',import.meta.url),'utf8');
test('collapsed settings show the actual mix and ranked/training status',()=>{
  assert.equal(songSpotMobileSummary({}),'All · Ranking');
  assert.equal(songSpotMobileSummary({era:'classic'}),'< 2000s · Trening');
  assert.equal(songSpotMobileSummary({mode:'artists',artists:['adele','doja cat','sia']}),'3 artystów · Trening');
  assert.equal(songSpotMobileSummary({mode:'playlist'}),'All · Trening');
  assert.match(songSpotMobileSummary({level:'cycle'}),/Cykl.*Trening/);
});
test('active desktop moves region and difficulty under collapsed sidebars',()=>{
  assert.ok(css.indexOf('display:contents')<css.indexOf('@media(max-width:900px)'));
  assert.ok(css.includes('"mix body rank" "region body level"'));
  assert.ok(css.includes('"body body" "mix rank"'));
  assert.match(css,/songspot-mobile-panel:not\(\.is-open\).*display:none/);
  assert.ok(source.includes('aria-expanded="false"'));
  assert.ok(source.includes("classList.toggle('is-open')"));
});
test('answer controls remain full-sized and suggestions use the available viewport space',()=>{
  assert.ok(css.includes('"input input" "submit skip"'));
  assert.match(css,/songspot-answer-input-wrap input\{min-height:44px/);
  assert.ok(!css.includes('overflow:hidden'));
  assert.ok(css.includes('var(--songspot-suggestion-space,0px)'));
  assert.ok(css.includes('.songspot-suggestions.opens-up'));
});
