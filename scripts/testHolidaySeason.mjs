import test from 'node:test';
import assert from 'node:assert/strict';
import {holidaySeason, seasonalOrder} from '../js/holidaySeason.js';
import {yearEndTracks} from '../js/yearEndMusic.js';

test('holiday schedule repeats on Warsaw dates',()=>{
  for(const year of [2026,2027]){
    const start=Date.parse(year+'-12-01T00:00:00+01:00');
    const end=Date.parse((year+1)+'-01-07T00:00:00+01:00');
    assert.deepEqual([start-1,start,end-1,end].map(holidaySeason),[false,true,true,false]);
  }
});
test('seasonal picks preserve the pool, without duplicating songs',()=>{
  const songs=[{title:'Normal'},{title:'Last Christmas'}];
  assert.deepEqual(seasonalOrder(songs,()=>0,Date.parse('2027-12-15')),[songs[1],songs[0]]);
  assert.deepEqual(seasonalOrder(songs,()=>0,Date.parse('2027-07-15')),songs);
  assert.equal(yearEndTracks.filter(t=>t.artist==='Doja Cat').length,20);
});
