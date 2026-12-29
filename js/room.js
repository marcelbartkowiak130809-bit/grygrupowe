import { escapeHtml, icon, playerMiniHtml } from "./utils.js?v=20261217-16";
import { getGameMode } from "./games.js?v=20261217-23";
import { soloEntryId } from "./gameCategories.js?v=20261215-6";
import { isModeLocked } from "./upcomingModes.js?v=20261210-9";
import { mixMinCategories, mixMode } from "./mixGames.js?v=20261217-16";
import { cityCountryMode } from "./cityCountry.js?v=20261217-18";
import { cityStopOptions, renderCityCountrySettings } from "./cityCountryView.js?v=20261217-18";
import { pokemonDex } from "./pokemonData.js?v=20260804-2";
import { renderImpostorLobbySettings, bindImpostorLobbySettings } from "./impostor.js?v=20261217-16";
import { renderIdentityLobbySettings } from "./identity.js?v=20261217-16";
import { renderOtherQuestionLobbySettings } from "./otherQuestion.js?v=20261217-16";
import { renderMostLikelyLobbySettings } from "./mostLikely.js?v=20261217-16";
import { renderFriendshipLobbySettings } from "./friendshipTest.js?v=20261217-16";
import { renderPoisonCandyLobbySettings } from "./poisonCandy.js?v=20261217-16";
import { renderBombLobbySettings } from "./bomb.js?v=20261217-16";
import { renderClosestTruthLobbySettings } from "./closestTruth.js?v=20261217-16";
import { priceGuessMode } from "./priceGuess.js?v=20261215-6";
import { renderPriceGuessLobby } from "./priceGuessView.js?v=20261217-16";
import { arenaMode } from "./arena.js?v=20261217-16";
import { arenaLobby } from "./arenaView.js?v=20261217-16";
import { isPhotoGuessMode } from "./countryGuess.js?v=20261217-16";
import { renderCountryGuessLobby } from "./countryGuessView.js?v=20261217-16";
import { renderRankingLobbySettings } from "./ranking.js?v=20261217-16";
import { renderFiveSecondsLobbySettings } from "./fiveSeconds.js?v=20261217-16";
import { renderClockLobbySettings } from "./clock.js?v=20261217-16";
import { renderPokemonLobbySettings } from "./pokemon.js?v=20261217-16";
import { renderWavelengthLobbySettings } from "./wavelength.js?v=20261217-16";
import { chartForecastMode } from "./chartForecast.js?v=20261214-6";
import { renderChartForecastLobby } from "./chartForecastView.js?v=20261217-16";
import { renderQuizLobbySettings } from "./quiz.js?v=20261217-16";
import { musicReflexMode, renderMusicReflexLobby } from "./deferredMusicModes.js?v=20261217-16";
import { renderMathematicsLobbySettings } from "./mathematics.js?v=20261217-16";
import { renderMarkerLobbySettings } from "./marker.js?v=20261217-16";
import { renderSequenceLobbySettings } from "./sequence.js?v=20261217-16";
import { renderFamilyLobbySettingsV2 as renderFamilyLobbySettings } from "./family.js?v=20261217-16";
import { renderWordChainLobbySettings } from "./wordChain.js?v=20261217-16";
import { renderCharadesLobbySettings } from "./charades.js?v=20261217-16";
import { renderHangmanLobbySettings } from "./hangman.js?v=20261217-16";
import { renderNumberMysteryLobbySettings } from "./numberMystery.js?v=20261217-16";
import { renderUniqueAnswerLobbySettings } from "./uniqueAnswer.js?v=20261217-16";
import { renderConnectLobbySettings } from "./connect.js?v=20261217-16";
import { renderLiarLobbySettings } from "./liar.js?v=20261217-16";
import { renderFalseMessageLobbySettings } from "./falseMessage.js?v=20261217-16";
import { renderSecretRuleLobbySettings } from "./secretRule.js?v=20261217-16";
import { adSenseBlock } from "./publicPages.js?v=20261217-23";
import { patchRoomView } from "./roomViewPatch.js?v=20261119-15";
import { BOT_DIFFICULTIES, botTooltip, isBotId, roomAllowsBots } from "./bots.js?v=20261121-8";
import { commerceSummaryHtml } from "./gamePasses.js?v=20261217-16";
import { renderMusicDuelLobbySettings, renderMusicArenaLobbySettings } from "./music.js?v=20261217-16";
import { renderLyricsLobbySettings } from "./lyrics.js?v=20261217-16";
import { renderPopularityLobbySettings } from "./popularity.js?v=20261217-16";
import { renderSongSpotLobbySettings } from "./deferredMusicModes.js?v=20261217-16";
import { renderBoardLobbySettings } from "./boardGames.js?v=20261217-23";
import { minecraftModeIcons, renderMinecraftLobbySettings } from "./minecraft.js?v=20261217-16";

const pokemonCardIds = { "pokemon-dex":25, "pokemon-last-letter":133, "pokemon-evolution":1, "pokemon-auction":149, "pokemon-types":7, "pokemon-match-type":4 };
const modeEmojis = { wavelength:"🌈", quiz:"🎲", mathematics:"🧮", marker:"🖍️", sequence:"🔐", family:"📊", "word-chain":"🔗", charades:"🎭", hangman:"🪢", klamca:"🎭", "falszywa-wiadomosc":"📱", "tajna-zasada":"🧠", "pojedynek-hitow":"🎵", "bitwa-hitow":"🎶", "popularnosc-hitow":"📈", "dokoncz-tekst":"✍️" };
function modeVisual(mode) { const pokemon = mode.audience === "pokemon" && pokemonDex.find(item => item.id === pokemonCardIds[mode.id]); if (pokemon) return `<img class="mode-pokemon-symbol" src="${pokemon.sprite}" alt="${escapeHtml(pokemon.name)}" onerror="this.onerror=null;this.src='${pokemon.spriteFallback}'">`; if (mode.audience === "minecraft" && minecraftModeIcons[mode.id]) return `<img class="mode-minecraft-symbol" src="${minecraftModeIcons[mode.id]}" alt="Minecraft">`; return modeEmojis[mode.id] || mode.symbol; }

export function playerMini(profile = {}, options = {}) {
  return `${profile?.isBot ? `<span class="bot-player-mark" ${botTooltip} aria-label="Bot eksperymentalny">🤖</span>` : ""}${playerMiniHtml(profile, "", options)}`;
}

function lobbyAgeStatus(uid, room, accounts) {
  const status = room.playerProfiles?.[uid]?.adultStatus || accounts[uid]?.adultStatus || "unknown";
  return ["adult", "minor"].includes(status) ? status : "unknown";
}

function lobbyAgeBadge(uid, room, accounts) {
  const status = lobbyAgeStatus(uid, room, accounts);
  if (status === "unknown") return "";
  return `<span class="age-badge age-${status}">${status === "adult" ? "18+" : "&lt;18"}</span>`;
}

function settingsHtml(mode, room, isHost, actions) {
  if (mode.id === cityCountryMode) return renderCityCountrySettings(room,isHost);
  if (mode.id === mixMode) {
    const options = actions.mixCategoryOptions(room);
    const activeCount = options.filter(category => category.enabled).length;
    return `<fieldset class="mix-category-settings"><legend>Kategorie w losowaniu</legend>
      <p class="muted">Zostaw co najmniej ${mixMinCategories}. Pełne losowanie korzysta z zaznaczonych kategorii.</p>
      <div class="mix-category-settings-grid">${options.map(({id, name, symbol, enabled}) => `<label class="check mix-category-setting">
        <input type="checkbox" data-mix-category="${id}" ${enabled ? "checked" : ""} ${!isHost || (enabled && activeCount <= mixMinCategories) ? "disabled" : ""}>
        <span><span aria-hidden="true">${symbol}</span> ${escapeHtml(name)}</span></label>`).join("")}</div></fieldset>`;
  }
  if (mode.id === chartForecastMode) return renderChartForecastLobby(room,isHost);
  if (mode.id === "udowodnij") return `<p class="tiny">Czas odpowiedzi</p><div class="time-pills">${[15,30,45,60].map(time => `<button data-room-time="${time}" ${isHost ? "" : "disabled"} class="${Number(room.settings.answerTime) === time ? "active" : ""}">${time}s</button>`).join("")}</div><p class="tiny rounds-setting-label">Liczba rund</p><div class="time-pills">${[3,5,7,10].map(rounds => `<button data-room-rounds="${rounds}" ${isHost ? "" : "disabled"} class="${Number(room.settings.rounds || 5) === rounds ? "active" : ""}">${rounds}</button>`).join("")}</div>`;
  if (mode.id === "impostor") return renderImpostorLobbySettings(room, isHost);
  if (mode.id === "kim-jestem") return renderIdentityLobbySettings(room, isHost);
  if (mode.id === "inne-pytanie") return renderOtherQuestionLobbySettings(room, isHost);
  if (mode.id === "kto-najpredzej") return renderMostLikelyLobbySettings(room, isHost, { adultLocked: actions.roomHasNonAdultPlayer?.(room) });
  if (mode.id === "test-znajomosci") return renderFriendshipLobbySettings(room, isHost);
  if (mode.id === "zatruty-cukierek") return renderPoisonCandyLobbySettings(room, isHost);
  if (mode.id === "bomba") return renderBombLobbySettings(room, isHost);
  if (mode.id === "najblizej-prawdy") return renderClosestTruthLobbySettings(room, isHost);
  if (mode.id === priceGuessMode) return renderPriceGuessLobby(room,isHost);
  if (mode.id===arenaMode) return arenaLobby(room,isHost);
  if (isPhotoGuessMode(mode.id)) return renderCountryGuessLobby(room,isHost);
  if (mode.id === "ranking") return renderRankingLobbySettings(room, isHost);
  if (mode.id === "5-sekund") return renderFiveSecondsLobbySettings(room, isHost);
  if (mode.id === "zegar") return renderClockLobbySettings(room, isHost);
  if (mode.id === "wavelength") return renderWavelengthLobbySettings(room, isHost);
  if (mode.id === "quiz") return renderQuizLobbySettings(room, isHost);
  if (mode.id === "mathematics") return renderMathematicsLobbySettings(room, isHost);
  if (mode.id === "marker") return renderMarkerLobbySettings(room, isHost);
  if (mode.id === "sequence") return renderSequenceLobbySettings(room, isHost);
  if (mode.id === "family") return renderFamilyLobbySettings(room, isHost);
  if (mode.id === "word-chain") return renderWordChainLobbySettings(room, isHost);
  if (mode.id === "charades") return renderCharadesLobbySettings(room, isHost);
  if (mode.id === "hangman") return renderHangmanLobbySettings(room, isHost);
  if (mode.id === "number-mystery") return renderNumberMysteryLobbySettings(room, isHost);
  if (mode.id === "unique-answer") return renderUniqueAnswerLobbySettings(room, isHost);
  if (mode.id === "polacz-nas") return renderConnectLobbySettings(room, isHost);
  if (mode.id === "klamca") return renderLiarLobbySettings(room, isHost);
  if (mode.id === "falszywa-wiadomosc") return renderFalseMessageLobbySettings(room, isHost);
  if (mode.id === "tajna-zasada") return renderSecretRuleLobbySettings(room, isHost);
  if (mode.id === "pojedynek-hitow") return renderMusicDuelLobbySettings(room, isHost);
  if (mode.id === "bitwa-hitow") return renderMusicArenaLobbySettings(room, isHost);
  if (mode.id === "dokoncz-tekst") return renderLyricsLobbySettings(room, isHost);
  if (mode.id === "popularnosc-hitow") return renderPopularityLobbySettings(room, isHost);
  if (mode.id === "songspot") return renderSongSpotLobbySettings(room, isHost);
  if (mode.id === musicReflexMode) return renderMusicReflexLobby(room,isHost);
  if (mode.audience === "board") return renderBoardLobbySettings(room, isHost);
  if (mode.audience === "minecraft") return renderMinecraftLobbySettings(room, isHost);
  if (mode.audience === "pokemon") return renderPokemonLobbySettings(room, isHost);
  return `<p class="muted">Tryb uzyje ustawien domyslnych.</p>`;
}

function bindRoomSettings(root, actions) {
  root.querySelectorAll("[data-city-setting]").forEach(input=>{
    input.onchange=()=>{
      if (input.type==="number" && (!input.value || !input.checkValidity())) {
        input.reportValidity();
        return;
      }
      actions.setCitySetting(input.dataset.citySetting,input.type==="checkbox"?input.checked:Number(input.value));
    };
  });
  const stopSlider=root.querySelector('[data-city-setting="cityStopMode"]');
  if (stopSlider) {
    const ticks=[...root.querySelectorAll("[data-city-stop-option]")];
    stopSlider.oninput=()=>{
      const selected=Number(stopSlider.value);
      stopSlider.setAttribute("aria-valuetext",cityStopOptions[selected][0]);
      root.querySelector("#city-stop-description").textContent=cityStopOptions[selected][1];
      ticks.forEach((button,index)=>button.setAttribute("aria-pressed",String(index===selected)));
    };
    ticks.forEach((button,index)=>{
      button.onclick=()=>{
        stopSlider.value=index;
        stopSlider.oninput();
        stopSlider.onchange();
      };
    });
  }
  root.querySelectorAll("[data-city-category]").forEach(input=>{
    input.onchange=()=>actions.setCitySetting("cityCategoryIds",[...root.querySelectorAll("[data-city-category]:checked")].map(item=>item.dataset.cityCategory));
  });
  const cityCategoryForm=root.querySelector("[data-city-category-create]");
  if (cityCategoryForm) cityCategoryForm.onsubmit=event=>{
    event.preventDefault();
    const field=cityCategoryForm.elements.category;
    if (actions.addCityCategory(field.value)) field.value="";
  };
  root.querySelectorAll("[data-city-remove-category]").forEach(button=>{
    button.onclick=()=>actions.removeCityCategory(button.dataset.cityRemoveCategory);
  });
  const cityLetters=root.querySelectorAll("[data-city-letter]");
  cityLetters.forEach(button=>{
    button.onclick=()=>actions.setCitySetting("cityLetterPool",[...cityLetters].filter(item=>(item.getAttribute("aria-pressed")==="true")!==(item===button)).map(item=>item.dataset.cityLetter));
  });
  root.querySelectorAll("[data-mix-category]").forEach(input => {
    input.onchange = () => actions.setMixCategory(input.dataset.mixCategory, input.checked);
  });
  root.querySelectorAll("[data-room-time]").forEach(button => { button.onclick = () => actions.setRoomTime(Number(button.dataset.roomTime)); });
  root.querySelectorAll("[data-room-rounds]").forEach(button => { button.onclick = () => actions.setModeSetting("rounds", Number(button.dataset.roomRounds)); });
  bindImpostorLobbySettings(root, actions);
  root.querySelectorAll("[data-impostor-category]").forEach(input => { input.onchange = () => actions.setImpostorSetting("categories", [...root.querySelectorAll("[data-impostor-category]:checked")].map(item => item.dataset.impostorCategory)); });
  root.querySelectorAll("[data-identity-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.identitySetting, input.type === "checkbox" ? input.checked : input.value); });
  root.querySelectorAll("[data-identity-category]").forEach(input => { input.onchange = () => actions.setModeSetting("categories", [...root.querySelectorAll("[data-identity-category]:checked")].map(item => item.dataset.identityCategory)); });
  root.querySelectorAll("[data-other-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.otherSetting, input.type === "checkbox" ? input.checked : input.value); });
  root.querySelectorAll("[data-other-category]").forEach(input => { input.onchange = () => actions.setModeSetting("categories", [...root.querySelectorAll("[data-other-category]:checked")].map(item => item.dataset.otherCategory)); });
  root.querySelectorAll("[data-most-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.mostSetting, input.type === "checkbox" ? input.checked : input.value); });
  root.querySelectorAll("[data-most-category]").forEach(input => { input.onchange = () => actions.setMostCategories([...root.querySelectorAll("[data-most-category]:checked")].map(item => item.dataset.mostCategory)); });
  root.querySelectorAll("[data-friend-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.friendSetting, input.type === "checkbox" ? input.checked : input.value); });
  root.querySelectorAll("[data-friend-category]").forEach(input => { input.onchange = () => actions.setModeSetting("categories", [...root.querySelectorAll("[data-friend-category]:checked")].map(item => item.dataset.friendCategory)); });
  root.querySelectorAll("[data-candy-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.candySetting, input.type === "checkbox" ? input.checked : input.value); });
  root.querySelectorAll("[data-bomb-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.bombSetting, input.type === "checkbox" ? input.checked : input.value); });
  root.querySelectorAll("[data-bomb-category]").forEach(input => { input.onchange = () => actions.setBombCategories([...root.querySelectorAll("[data-bomb-category]:checked")].map(item => item.dataset.bombCategory)); });
  root.querySelectorAll("[data-truth-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.truthSetting, input.type === "checkbox" ? input.checked : input.value); });
  root.querySelectorAll("[data-price-setting]").forEach(input=>{ input.onchange=()=>actions.setModeSetting(input.dataset.priceSetting,Number(input.value)); });
  root.querySelectorAll("[data-arena-category]").forEach(input=>{
    input.onchange=()=>actions.setModeSetting("arenaCategories",[...root.querySelectorAll("[data-arena-category]:checked")].map(item=>item.value));
  });
  root.querySelectorAll("[data-arena-setting]").forEach(input=>{input.onchange=()=>actions.setModeSetting(input.dataset.arenaSetting,input.value);});
  root.querySelectorAll("[data-country-setting]").forEach(input=>{
    input.onchange=()=>actions.setModeSetting(input.dataset.countrySetting,input.type==="checkbox" ? input.checked : input.value);
  });
  root.querySelectorAll("[data-price-category]").forEach(input=>{
    input.onchange=()=>actions.setModeSetting("priceCategories",[...root.querySelectorAll("[data-price-category]:checked")].map(item=>item.dataset.priceCategory));
  });
  root.querySelectorAll("[data-truth-category]").forEach(input => { input.onchange = () => actions.setClosestTruthCategories([...root.querySelectorAll("[data-truth-category]:checked")].map(item => item.dataset.truthCategory)); });
  root.querySelectorAll("[data-ranking-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.rankingSetting, input.type === "checkbox" ? input.checked : input.value); });
  root.querySelectorAll("[data-ranking-category]").forEach(input => { input.onchange = () => actions.setRankingCategories([...root.querySelectorAll("[data-ranking-category]:checked")].map(item => item.dataset.rankingCategory)); });
  root.querySelectorAll("[data-five-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.fiveSetting, input.type === "checkbox" ? input.checked : input.value); });
  root.querySelectorAll("[data-five-category]").forEach(input => { input.onchange = () => actions.setFiveSecondsCategories([...root.querySelectorAll("[data-five-category]:checked")].map(item => item.dataset.fiveCategory)); });
  root.querySelectorAll("[data-clock-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.clockSetting, input.type === "checkbox" ? input.checked : input.value); });
  root.querySelectorAll("[data-pokemon-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.pokemonSetting, input.type === "checkbox" ? input.checked : input.value); });
  const clearTypeRace = root.querySelector("[data-type-race-clear]");
  if (clearTypeRace) clearTypeRace.onclick = actions.clearTypeRaceHistory;
  const clearQuizQuestionCache = root.querySelector("[data-quiz-question-cache-clear]");
  if (clearQuizQuestionCache) clearQuizQuestionCache.onclick = actions.clearQuizQuestionCache;
  root.querySelectorAll("[data-pokemon-generation]").forEach(input => { input.onchange = () => actions.setModeSetting("generations", [...root.querySelectorAll("[data-pokemon-generation]:checked")].map(item => Number(item.dataset.pokemonGeneration))); });
  root.querySelectorAll("[data-wavelength-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.wavelengthSetting, input.value); });
  root.querySelectorAll("[data-chart-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.chartSetting, Number(input.value)); });
  root.querySelectorAll("[data-quiz-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.quizSetting, input.type === "checkbox" ? input.checked : input.value); });
  root.querySelectorAll("[data-math-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.mathSetting, input.type === "checkbox" ? input.checked : input.value); });
  root.querySelectorAll("[data-math-category]").forEach(input => { input.onchange = () => actions.setModeSetting("categories", [...root.querySelectorAll("[data-math-category]:checked")].map(item => item.dataset.mathCategory)); });
  root.querySelectorAll("[data-marker-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.markerSetting, input.value); });
  root.querySelectorAll("[data-sequence-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.sequenceSetting, input.type === "checkbox" ? input.checked : input.value); });
  root.querySelectorAll("[data-family-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.familySetting, input.type === "checkbox" ? input.checked : input.value); });
  root.querySelectorAll("[data-word-chain-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.wordChainSetting, input.type === "checkbox" ? input.checked : input.value); });
  root.querySelectorAll("[data-charades-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.charadesSetting, input.value); });
  root.querySelectorAll("[data-hangman-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.hangmanSetting, input.value); });
  root.querySelectorAll("[data-number-mystery-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.numberMysterySetting, input.value); });
  root.querySelectorAll("[data-unique-answer-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.uniqueAnswerSetting, input.type === "checkbox" ? input.checked : input.value); });
  root.querySelectorAll("[data-connect-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.connectSetting, input.value); });
  root.querySelectorAll("[data-liar-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.liarSetting, input.value); });
  root.querySelectorAll("[data-false-message-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.falseMessageSetting, input.value); });
  root.querySelectorAll("[data-false-message-category]").forEach(input => { input.onchange = () => actions.setModeSetting("categories", [...root.querySelectorAll("[data-false-message-category]:checked")].map(item => item.dataset.falseMessageCategory)); });
  root.querySelectorAll("[data-secret-rule-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.secretRuleSetting, input.value); });
  root.querySelectorAll("[data-secret-rule-category]").forEach(button => { button.onclick = () => actions.setModeSetting("category", button.dataset.secretRuleCategory); });
  root.querySelector("#secret-rule-random-category")?.addEventListener("click", () => actions.randomSecretRuleCategory());
  root.querySelectorAll("[data-music-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.musicSetting, input.value); });
  root.querySelectorAll("[data-lyrics-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.lyricsSetting, input.type === "checkbox" ? input.checked : input.value); });
  root.querySelectorAll("[data-popularity-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.popularitySetting, input.type === "checkbox" ? input.checked : input.value); });
  root.querySelectorAll("[data-songspot-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.songspotSetting, input.type === "checkbox" ? input.checked : input.value); });
  root.querySelectorAll("[data-reflex-setting]").forEach(input => { input.onchange=()=>actions.setModeSetting(input.dataset.reflexSetting,input.value); });
  root.querySelectorAll("[data-board-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.boardSetting, input.value); });
  root.querySelectorAll("[data-minecraft-setting]").forEach(input => { input.onchange = () => actions.setModeSetting(input.dataset.minecraftSetting, input.value); });
}

function roomSettingsHtml(mode, room, isHost, actions) {
  return `<h2>Ustawienia</h2>${settingsHtml(mode, room, isHost, actions)}${commerceSummaryHtml(room.gameMode, room.settings, { readOnly:true })}`;
}

function roomPlayerRow(uid, room, accounts, currentUser, isHost, canReport) {
  const key = escapeHtml(uid);
  const profile = {...accounts[uid], ...room.playerProfiles?.[uid], uid};
  const host = uid === room.hostUid;
  const friend = uid !== currentUser && accounts[currentUser]?.friends?.includes(uid);
  const canManageBot = isHost && room.status === "lobby" && isBotId(uid);
  return `<li class="room-player-row" data-player-uid="${key}">
    <div class="room-player-identity">${playerMini(profile, { disableIdle:true })}
      ${host ? `<span class="room-host-mark" title="Host" aria-label="Host">${icon("crown", 14)}</span>` : ""}
      ${lobbyAgeBadge(uid, room, accounts)}
      ${friend ? '<span class="friend-lobby-mark" title="Znajomy" aria-label="Znajomy">♥</span>' : ""}
    </div>
    ${uid !== currentUser && (isHost || canReport) ? `<div class="room-player-tools">
      ${canReport ? `<button class="ghost room-icon-action" data-report-player="${key}" aria-label="Zgłoś gracza" title="Zgłoś gracza">⚠️</button>` : ""}
      ${isHost ? `<button class="danger room-icon-action" data-kick="${key}" aria-label="Wyrzuć z pokoju" title="Wyrzuć z pokoju">${icon("x", 15)}</button>` : ""}
    </div>` : ""}
    ${canManageBot ? `<select class="room-bot-difficulty" data-bot-difficulty="${key}" aria-label="Poziom trudności bota" title="Poziom trudności bota">
      ${BOT_DIFFICULTIES.map(item => `<option value="${item.id}" ${item.id === (profile.botDifficulty || "normal") ? "selected" : ""}>${item.label}</option>`).join("")}
    </select>` : ""}
  </li>`;
}

export function renderSoloPracticeSettings(root, room, actions) {
  const mode = getGameMode(room.gameMode);
  patchRoomView(root, room.roomId, `<main class="page room-page compact-room enter" data-solo-settings-mode="${escapeHtml(mode.id)}">
    <section class="panel room-header">
      <div class="room-heading"><p class="eyebrow">TRYB SOLO</p><h1>${escapeHtml(mode.name)}</h1></div>
      <button class="ghost" type="button" data-exit-practice>Wróć do biblioteki</button>
    </section>
    <section class="panel lobby-settings">
      <h2>Ustawienia gry</h2>
      ${settingsHtml(mode, room, true, actions)}
      <button class="primary" type="button" data-start-practice>${icon("play", 16)} Zagraj solo</button>
    </section>
  </main>`);
  bindRoomSettings(root, actions);
  root.querySelector("[data-start-practice]").onclick = actions.startGame;
  root.querySelector("[data-exit-practice]").onclick = () => actions.leaveRoom();
}

export function renderRoom(root, { room, accounts, currentUser }, actions) {
  const mode = getGameMode(room.gameMode);
  const isHost = room.hostUid === currentUser;
  const competitiveQuiz = mode.id === "quiz" && room.settings?.quizVariant === "competitive";
  const canReport = Boolean(mode.allowReports);
  const canAddBots = roomAllowsBots(room, mode) && isHost;
  const roomCapacity = Math.max(mode.minPlayers, Math.min(mode.maxPlayers, Number(room.maxPlayers) || mode.maxPlayers));
  const hasSpace = room.status === "lobby" && room.players.length < roomCapacity;
  const required = mode.id==="board-szachy" && roomCapacity===4 ? 4 : mode.minPlayers;
  const canStart = room.players.length >= required;
  const soloMode = soloEntryId(mode);
  const showSolo = isHost && room.status === "lobby" && room.players.length === 1 && soloMode && !isModeLocked(soloMode);
  const activity = Array.isArray(room.activity) ? room.activity.slice().reverse() : [];
  const activityPanel = `<details class="panel room-activity-panel compact-room-activity" ${activity.length ? "" : "hidden"}><summary>Aktywność <span class="badge">${activity.length}</span></summary><div class="room-activity-list">${activity.map(item => `<div class="room-activity-item"><i></i><span>${escapeHtml(item.text)}</span><time>${new Date(Number(item.createdAt)||Date.now()).toLocaleTimeString("pl-PL",{hour:"2-digit",minute:"2-digit"})}</time></div>`).join("")}</div></details>`;
  room.viewerUid = currentUser;
  const mounted = patchRoomView(root, JSON.stringify([room.roomId, mode.id, currentUser]), `<main class="page room-page compact-room enter">
    <section class="panel room-header">
      <div class="room-heading"><p class="eyebrow">${modeVisual(mode)} ${mode.name}</p><h1>${escapeHtml(room.name)}</h1>
        ${room.roomType === "betting" ? `<span class="room-type-badge is-betting">◈ Zakład · ${Number(room.entryFee || 0).toLocaleString("pl-PL")}$</span>` : ""}
      </div>
      <div class="room-header-actions">
        <code class="compact-room-code" title="Kod pokoju" aria-label="Kod pokoju ${escapeHtml(room.roomId)}">${escapeHtml(room.roomId)}</code>
        <button class="ghost room-icon-action" id="copy-invite-link" aria-label="Kopiuj link zaproszenia" title="Kopiuj link zaproszenia">${icon("copy", 17)}</button>
        <button class="ghost room-icon-action" id="share-invite-link" aria-label="Udostępnij zaproszenie" title="Udostępnij zaproszenie">${icon("share", 17)}</button>
        <button class="ghost room-icon-action info-button" id="mode-info" aria-label="Jak grać" title="Jak grać">i</button>
        <div class="host-announcement-anchor" data-host-announcement-anchor ${isHost && room.status === "lobby" ? "" : "hidden"}></div>
        <button class="ghost compact-room-leave" id="leave-room" aria-label="Wyjdź" title="Wyjdź">${icon("logout", 17)} <span>Wyjdź</span></button>
      </div>
    </section>
    <section class="lobby-layout">
      <section class="panel compact-room-roster" aria-labelledby="room-players-title">
        <div class="room-roster-head"><h2 id="room-players-title">Gracze</h2><span class="badge" title="Gracze w pokoju">${room.players.length}/${roomCapacity}</span>
          <div class="room-roster-tools">
            ${hasSpace && canAddBots ? `<button class="ghost room-icon-action compact-add-bot" data-add-bot ${botTooltip} aria-label="Dodaj bota">🤖 <span aria-hidden="true">+</span></button>` : ""}
            ${hasSpace && !competitiveQuiz ? `<button class="ghost room-icon-action" id="invite-friend" aria-label="Zaproś znajomego" title="Zaproś znajomego">${icon("userPlus", 18)}</button>` : ""}
          </div>
        </div>
        <ul class="room-player-list">${room.players.map(uid => roomPlayerRow(uid, room, accounts, currentUser, isHost, canReport)).join("")}</ul>
        <div class="compact-room-start">${isHost ? `<button class="primary" id="start-game" ${canStart ? "" : "disabled"}>${icon("play", 16)} Start gry</button>${canStart ? "" : `<small>Min. ${required} graczy</small>`}` : '<small>Czekamy na hosta</small>'}</div>
        ${showSolo ? '<button class="compact-room-solo" type="button" id="room-try-solo">Wypróbuj też solo ↗</button>' : ""}
      </section>
      <section class="panel lobby-settings">${roomSettingsHtml(mode, room, isHost, actions)}</section>
    </section>
    ${activityPanel}
    ${adSenseBlock("Reklama", "lobby")}
  </main>`);
  root.querySelector("#leave-room").onclick = () => actions.leaveRoom();
  root.querySelector("#mode-info").onclick = () => actions.showGameInfo(mode.id);
  if (mounted && mode.id === "ranking") actions.showRankingIntro?.();
  { const button = root.querySelector("#copy-invite-link"); if (button) button.onclick = () => actions.copyInviteLink(room.roomId); }
  { const button = root.querySelector("#share-invite-link"); if (button) button.onclick = () => actions.shareInviteLink(room.roomId); }
  { const button = root.querySelector("#invite-friend"); if (button) button.onclick = () => actions.openFriends({ inviteMode:true }); }
  bindRoomSettings(root, actions);
  { const button = root.querySelector("#save-identity-words"); if (button) button.onclick = () => actions.saveIdentityWords(root.querySelector("#identity-custom-words").value); }
  root.querySelectorAll("[data-kick]").forEach(button => { button.onclick = () => actions.kickPlayer(button.dataset.kick); });
  root.querySelectorAll("[data-add-bot]").forEach(button => { button.onclick = () => actions.addBot(); });
  root.querySelectorAll("[data-bot-difficulty]").forEach(select => { select.onchange = event => actions.setBotDifficulty(select.dataset.botDifficulty, event.target.value); });
  root.querySelectorAll("[data-report-player]").forEach(button => { button.onclick = () => actions.openReportModal(button.dataset.reportPlayer); });
  { const button = root.querySelector("#start-game"); if (button) button.onclick = actions.startGame; }
  { const button = root.querySelector("#room-try-solo"); if (button) button.onclick = () => actions.tryRoomSolo(room.roomId); }
}
