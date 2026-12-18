// Modes using the extended catalogue load it on entry.
export const musicReflexMode = "muzyczny-refleks";
export const musicReflexSoloMode = "muzyczny-refleks-solo";
export const musicReflexDefaults = { region:"global", rounds:7, choiceTime:15 };
export const songSpotDefaults = { region:"global", rounds:5, answerTime:20, enabledTimes:[0.1,0.5,2,8,15] };
let songSpot, cup, reflex, songSpotRequest, cupRequest, reflexRequest;
let songSpotRetries = 0, cupRetries = 0, reflexRetries = 0;
export let SongSpotEngine, SongSpotSoloEngine;

export function musicModeReady(mode) {
  if ([musicReflexMode,musicReflexSoloMode].includes(mode)) return Boolean(reflex);
  if (mode === "playlista-cup") return Boolean(cup);
  if (mode === "songspot" || mode === "songspot-solo") return Boolean(songSpot);
  return true;
}

export function loadMusicMode(mode) {
  if ([musicReflexMode,musicReflexSoloMode].includes(mode)) {
    const path = "./musicReflexView.js?v=20261217-10";
    reflexRequest ||= import(reflexRetries ? `${path}&retry=${reflexRetries}` : path)
      .then(module => { reflex = module; })
      .catch(error => { reflexRequest = null; reflexRetries++; throw error; });
    return reflexRequest;
  }
  if (mode === "playlista-cup") {
    const path = "./playlistTournament.js?v=20261217-10";
    cupRequest ||= import(cupRetries ? `${path}&retry=${cupRetries}` : path)
      .then(module => { cup = module; })
      .catch(error => { cupRequest = null; cupRetries++; throw error; });
    return cupRequest;
  }
  if (mode === "songspot" || mode === "songspot-solo") {
    const path = "./songSpot.js?v=20261217-10";
    songSpotRequest ||= import(songSpotRetries ? `${path}&retry=${songSpotRetries}` : path)
      .then(module => {
        songSpot = module;
        ({ SongSpotEngine, SongSpotSoloEngine } = module);
      })
      .catch(error => { songSpotRequest = null; songSpotRetries++; throw error; });
    return songSpotRequest;
  }
  return Promise.resolve();
}

export const createSongSpotGame = (...args) => songSpot.createSongSpotGame(...args);
export const renderSongSpotGame = (...args) => songSpot.renderSongSpotGame(...args);
export const renderSongSpotSolo = (...args) => songSpot.renderSongSpotSolo(...args);
export const renderSongSpotLobbySettings = (...args) => songSpot.renderSongSpotLobbySettings(...args);
export const sanitizeSongSpotSettings = (...args) => songSpot.sanitizeSongSpotSettings(...args);
export const stopSongSpotTimer = () => songSpot?.stopSongSpotTimer();
export const stopSongSpotGameTimer = () => songSpot?.stopSongSpotGameTimer();
export const stopSongSpotSharing = () => songSpot?.stopSongSpotSharing();
export const renderPlaylistTournament = (...args) => cup.renderPlaylistTournament(...args);
export const stopPlaylistTournament = () => cup?.stopPlaylistTournament();
export const createMusicReflexGame = (...args) => reflex.createMusicReflexGame(...args);
export const rememberMusicReflexRounds = (...args) => reflex.rememberMusicReflexRounds(...args);
export const applyMusicReflexAction = (...args) => reflex.applyMusicReflexAction(...args);
export const renderMusicReflexLobby = (...args) => reflex.renderMusicReflexLobby(...args);
export const renderMusicReflexGame = (root, context, actions) => reflex.renderMusicReflexGame(root,context,{
  reflexAction:actions.reflexAction, exit:()=>actions.leaveRoom("music-select"), restart:actions.returnToRoom,
});
export const renderMusicReflexSolo = (...args) => reflex.renderMusicReflexSolo(...args);
export const stopMusicReflexView = () => reflex?.stopMusicReflexView();
export const closeMusicReflexSolo = () => reflex?.closeMusicReflexSolo();
