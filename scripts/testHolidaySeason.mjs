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
import {snowRemaining} from '../js/holidaySeason.js';
test('snow melts in steps through March 20 in Warsaw',()=>{
  for (const year of [2027,2028]){
    const snow = day=>snowRemaining(Date.parse(year+'-'+day+'T00:00:00+01:00'));
    assert.equal(snow('01-06'),1);
    assert.equal(snow('01-07'),snow('01-10'));
    assert.ok(snow('01-07')>snow('01-11'));
    assert.ok(snow('01-31')>snow('02-28') && snow('02-28')>snow('03-20'));
    assert.ok(snow('03-20')>0);
    assert.equal(snow('03-21'),0);
    assert.equal(snow('11-30'),0);
    assert.equal(snow('12-01'),1);
  }
});
