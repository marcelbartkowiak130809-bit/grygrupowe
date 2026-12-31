import {yearEndTracks} from '../js/yearEndMusic.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {musicPreviewCatalog} from '../js/music.js';
import {tournamentExtraTracks} from '../js/tournamentExtraMusic.js';
import {tournamentMusicCatalog,tournamentCatalogForRegion} from '../js/tournamentMusic.js';
import {cupTrackKey} from '../js/tournamentMusicKey.js';
import {randomCupTracks} from '../js/musicCupSettings.js';
import {userPlaylistTracks} from '../js/userPlaylistMusic.js';
import {octoberChartTracks} from '../js/octoberChartMusic.js';
import {novemberTrendTracks} from '../js/novemberTrendMusic.js';
import {americanRapTracks} from '../js/americanRapMusic.js';
import {decemberChartTracks} from '../js/decemberChartMusic.js';
test('shared tournament and quiz pool retains the original 1200 and adds user playlist songs',()=>{
 assert.equal(musicPreviewCatalog.length,867+decemberChartTracks.length+yearEndTracks.length);assert.equal(tournamentExtraTracks.length,367);assert.equal(tournamentMusicCatalog.length,1201+userPlaylistTracks.length+octoberChartTracks.length+novemberTrendTracks.length+americanRapTracks.length+decemberChartTracks.length+yearEndTracks.length);
 const baseIds=new Set(musicPreviewCatalog.map(t=>String(t.id))),baseKeys=new Set(musicPreviewCatalog.map(cupTrackKey));
 for(const track of tournamentExtraTracks){assert.ok(!baseIds.has(track.id),track.title);assert.ok(!baseKeys.has(cupTrackKey(track)),track.title);}
 assert.equal(new Set(tournamentMusicCatalog.map(cupTrackKey)).size,tournamentMusicCatalog.length);
 assert.equal(new Set(tournamentMusicCatalog.map(t=>t.id)).size,tournamentMusicCatalog.length);
 for(const pool of [tournamentMusicCatalog,tournamentCatalogForRegion('polish'),tournamentCatalogForRegion('global')])assert.equal(randomCupTracks(pool,128).length,128);
});
test('new additions belong to existing artists and contain genuine Apple previews and high-resolution artwork',()=>{
 const artists=new Set(musicPreviewCatalog.map(t=>cupTrackKey({...t,title:''})));
 for(const t of tournamentExtraTracks){assert.ok(artists.has(cupTrackKey({...t,title:''})),t.artist);assert.match(t.previewUrl,/^https:\/\/audio-ssl\.itunes\.apple\.com\//);assert.match(t.coverUrl,/\/600x600bb/);assert.match(t.externalUrl,/^https:\/\/music\.apple\.com\//);assert.ok(t.title&&t.artist);}
});
test('all curated US rap songs enter the global Hip-Hop pool without duplicates',async()=>{
 const {filterSongSpotTracks,songSpotArtistOptions}=await import('../js/songSpotFilters.js');
 assert.equal(americanRapTracks.length,97);
 const global=tournamentCatalogForRegion('global');
 const hiphop=new Set(filterSongSpotTracks(global,{genre:'hiphop'}).map(t=>t.id));
 assert.ok(americanRapTracks.every(t=>hiphop.has(t.id)&&t.originalReleaseYear&&t.researchSources.length));
 const artists=new Map(songSpotArtistOptions(global).map(([id,_name,_cover,count])=>[id,count]));
 assert.ok(artists.get('lil uzi vert')>=20);
 assert.ok(artists.get('yeat')>=16);
 assert.ok(artists.get('a$ap rocky')>=24);
});
test('rereleases and guest credits do not duplicate one composition',()=>{
 assert.equal(cupTrackKey({artist:'Taylor Swift',title:'Blank Space'}),cupTrackKey({artist:'Taylor Swift',title:"Blank Space (Taylor's Version)"}));
 assert.equal(cupTrackKey({artist:'Calvin Harris & Ellie Goulding',title:'Outside'}),cupTrackKey({artist:'Calvin Harris',title:'Outside (feat. Ellie Goulding)'}));
});
test('research documents 60 real monthly samples, distinct from monthly aggregated rankings',()=>{
 const report=JSON.parse(readFileSync(new URL('../docs/tournament-music-research.json',import.meta.url),'utf8'));
 assert.equal(report.sources.length,60);assert.equal(new Set(report.sources.map(s=>s.date.slice(0,7))).size,60);
 for(const source of report.sources){assert.ok(!source.error);assert.ok(source.rows>=100);assert.match(source.url,/^https:\/\/www.billboard.com\/charts\/billboard-global-200\//);}
 assert.equal(report.trackResearch.length,367);assert.ok(report.trackResearch.filter(t=>t.method==='billboard-monthly-snapshot').length>300);
 const playlist=readFileSync(new URL('../js/playlistTournament.js',import.meta.url),'utf8');assert.ok(playlist.includes('tournamentCatalogForRegion(selected.region)'));
 assert.ok(readFileSync(new URL('../js/songSpot.js',import.meta.url),'utf8').includes('tournamentMusic.js'));
 for(const file of ['songSpotLibrary.js','popularity.js','lyrics.js'])assert.ok(!readFileSync(new URL('../js/'+file,import.meta.url),'utf8').includes('tournamentMusic.js'));
});
