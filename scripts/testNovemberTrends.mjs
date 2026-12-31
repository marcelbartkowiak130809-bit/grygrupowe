import {yearEndTracks} from '../js/yearEndMusic.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {novemberTrendTracks} from '../js/novemberTrendMusic.js';
import {americanRapTracks} from '../js/americanRapMusic.js';
import {decemberChartTracks} from '../js/decemberChartMusic.js';
import {tournamentMusicCatalog} from '../js/tournamentMusic.js';
import {cupTrackKey} from '../js/tournamentMusicKey.js';
import {songSpotTrackMetadata} from '../js/songSpotFilters.js';
const report=JSON.parse(readFileSync(new URL('../docs/november-2026-trend-research.json',import.meta.url),'utf8'));
test('both full current Top 100 lists are covered, including alternate release titles',()=>{
 const keys=new Set(tournamentMusicCatalog.map(cupTrackKey)),ids=new Set(tournamentMusicCatalog.map(t=>t.id));
 for(const chart of report.charts){assert.equal(chart.sources[0].tracks,100);assert.equal(chart.sources[0].advertisedTracks,100);assert.equal(chart.unavailable.length,0);
  for(const id of chart.sources[0].trackIds){
   const row=chart.duplicatesFound.find(t=>t.id===id),equivalent=report.result.equivalentReleases.find(t=>t.chartId===`itunes-${id}`);
   assert.ok(ids.has(`itunes-${id}`)||(row&&keys.has(cupTrackKey(row)))||(equivalent&&ids.has(equivalent.existingId||equivalent.addedId)),id);
  }
 }
 for(const row of report.tiktok.observations.filter(t=>['matched','existing'].includes(t.status))){
  if(row.title==='All I Want for Christmas Is You'||row.title==='Last Christmas')assert.ok(tournamentMusicCatalog.some(t=>t.artist.includes(row.artist)&&t.title.startsWith(row.title)));
  else assert.ok(ids.has(row.id||row.existingId),row.title);
 }
});
test('27 valid additions retain the existing 1485 tracks without duplicates',()=>{
 const laterIds=new Set([...americanRapTracks,...decemberChartTracks,...yearEndTracks].map(t=>t.id));
 laterIds.add('sophie-ponyboy');
 const novemberIds=new Set(tournamentMusicCatalog.filter(t=>!laterIds.has(t.id)).map(t=>t.id));
 assert.equal(novemberTrendTracks.length,27);
 assert.equal(novemberIds.size,1485+27);
 for(const track of novemberTrendTracks) assert.ok(novemberIds.has(track.id),track.id);
 assert.equal(new Set(tournamentMusicCatalog.map(cupTrackKey)).size,tournamentMusicCatalog.length);
 assert.equal(new Set(tournamentMusicCatalog.map(t=>t.id)).size,tournamentMusicCatalog.length);
 assert.equal(novemberTrendTracks.filter(t=>t.region==='polish').length,5);
 for(const t of novemberTrendTracks){const meta=songSpotTrackMetadata(t);assert.ok(meta.year>=1900&&meta.year<=2026);assert.ok(meta.artists.length&&meta.genres.length&&meta.source);assert.match(t.coverUrl,/600x600bb/);assert.match(t.previewUrl,/^https:\/\/audio-ssl\.itunes\.apple\.com\//);}
});
