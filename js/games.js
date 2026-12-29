import { kitchenInfo, kitchenMode } from "./kitchenChase.js?v=20261217-14";
import { renderGame } from "./game.js?v=20261217-16";
import { impostorDefaults, renderImpostorGameStable as renderImpostorGame } from "./impostor.js?v=20261217-16";
import { identityDefaults, renderIdentityGame } from "./identity.js?v=20261217-16";
import { otherQuestionDefaults, renderOtherQuestionGame } from "./otherQuestion.js?v=20261217-16";
import { renderWouldYouRather } from "./wouldYouRather.js?v=20261217-16";
import { mostLikelyDefaults, renderMostLikelyGame } from "./mostLikely.js?v=20261217-16";
import { friendshipDefaults, renderFriendshipTestGame } from "./friendshipTest.js?v=20261217-16";
import { poisonCandyDefaults, renderPoisonCandyGame } from "./poisonCandy.js?v=20261217-16";
import { bombDefaults, renderBombGame } from "./bomb.js?v=20261217-16";
import { closestTruthDefaults, renderClosestTruthGame } from "./closestTruth.js?v=20261217-16";
import { priceGuessMode, priceGuessDefaults } from "./priceGuess.js?v=20261215-6";
import { renderPriceGuessGame } from "./priceGuessView.js?v=20261217-16";
import { arenaDefaults, arenaMode, arenaSoloMode } from "./arena.js?v=20261217-16";
import { renderArenaRoom } from "./arenaView.js?v=20261217-16";
import { animalGuessMode, animalGuessSoloMode, countryGuessDefaults, countryGuessMode, countryGuessSoloMode, logoGuessMode, logoGuessSoloMode } from "./countryGuess.js?v=20261217-16";
import { renderCountryGuessGame } from "./countryGuessView.js?v=20261217-16";
import { rankingDefaults, renderRankingGame } from "./ranking.js?v=20261217-16";
import { fiveSecondsDefaults, renderFiveSecondsGame } from "./fiveSeconds.js?v=20261217-16";
import { clockDefaults, renderClockGame } from "./clock.js?v=20261217-16";
import { pokemonDefaults, renderPokemonGame } from "./pokemon.js?v=20261217-16";
import { wavelengthDefaults, renderWavelengthGame } from "./wavelength.js?v=20261217-16";
import { chartForecastDefaults, chartForecastMode } from "./chartForecast.js?v=20261214-6";
import { chartForecastSoloMode, renderChartForecastGame } from "./chartForecastView.js?v=20261217-16";
import { quizDefaults, renderQuizGame } from "./quiz.js?v=20261217-16";
import { mathematicsDefaults, renderMathematicsGame } from "./mathematics.js?v=20261217-16";
import { markerDefaults, renderMarkerGame } from "./marker.js?v=20261217-16";
import { sequenceDefaults, renderSequenceGame } from "./sequence.js?v=20261217-16";
import { familyDefaults, renderFamilyGame } from "./family.js?v=20261217-16";
import { wordChainDefaults, renderWordChainGame } from "./wordChain.js?v=20261217-16";
import { numberMysteryDefaults, renderNumberMysteryGame } from "./numberMystery.js?v=20261217-16";
import { uniqueAnswerDefaults, renderUniqueAnswerGame } from "./uniqueAnswer.js?v=20261217-16";
import { connectDefaults, renderConnectGame } from "./connect.js?v=20261217-16";
import { liarDefaults, renderLiarGame } from "./liar.js?v=20261217-16";
import { falseMessageDefaults, renderFalseMessageGame } from "./falseMessage.js?v=20261217-16";
import { secretRuleDefaults, renderSecretRuleGame } from "./secretRule.js?v=20261217-16";
import { musicDuelDefaults, musicArenaDefaults, renderMusicDuelGame, renderMusicArenaGame } from "./music.js?v=20261217-16";
import { lyricsDefaults, renderLyricsGame, renderLyricsSolo } from "./lyrics.js?v=20261217-16";
import { popularityDefaults, renderPopularityGame, renderPopularitySolo } from "./popularity.js?v=20261217-16";
import { musicReflexDefaults, musicReflexMode, musicReflexSoloMode, renderMusicReflexGame, renderSongSpotGame, renderSongSpotSolo, songSpotDefaults, renderPlaylistTournament } from "./deferredMusicModes.js?v=20261217-16";

import { boardModeDefaults, renderBoardGame } from "./boardGames.js?v=20261217-20";
import { snakesInfo, snakesMode } from "./snakesLadders.js?v=20261217-16";
import { bluffInfo, bluffMode } from "./objectBluff.js?v=20261209-4";
import { flashSketchInfo, flashSketchMode } from "./flashSketch.js?v=20261209-5";
import { districtsInfo, districtsMode } from "./districts.js?v=20261213-7";
import { studioInfo, studioMode } from "./wordStudio.js?v=20261210-11";
import { harborInfo, harborMode } from "./harborMystery.js?v=20261214-1";
import { missingDeskInfo, missingDeskMode } from "./missingDesk.js?v=20261217-16";
import { foldedStoryInfo, foldedStoryMode } from "./foldedStory.js?v=20261217-16";
import { noYesInfo, noYesMode } from "./noYes.js?v=20261217-16";
import { cupTossInfo, cupTossMode } from "./cupToss.js?v=20261217-16";
import { capsInfo, capsMode } from "./caps.js?v=20261217-16";
import { ticTacToeInfo, ticTacToeMode } from "./ticTacToe.js?v=20261217-16";
import { dotsInfo, dotsMode } from "./dots.js?v=20261217-16";
import { squaresInfo, squaresMode } from "./squares.js?v=20261217-16";
import { chessInfo, chessMode } from "./chessGame.js?v=20261217-20";
import { letterTableInfo, letterTableMode } from "./letterTable.js?v=20261123-21";
import { minecraftDefaults, renderMinecraftGame } from "./minecraft.js?v=20261217-16";
import { renderLastBackpack } from './lastBackpack.js?v=20261217-16';
import { mixMode, renderMixGame } from "./mixGames.js?v=20261217-16";
import { cityCountryMode, cityCountryDefaults } from "./cityCountry.js?v=20261217-18";
import { renderCityCountry } from "./cityCountryView.js?v=20261217-18";
import { renderAlexJourney } from './alexJourney.js?v=20261217-16';
import { charadesDefaults, renderCharadesGame } from "./charades.js?v=20261217-16";
import { hangmanDefaults, renderHangmanGame } from "./hangman.js?v=20261217-16";

export const gamesRegistry = {
  [mixMode]: {
    id:mixMode, name:"Miks gier", description:"Głosujcie na kategorię lub losujcie z całej puli. Każda wygrana gra to punkt. Kto pierwszy zdobędzie trzy?",
    help:["Przed rundą zagłosujcie na kategorię albo wybierzcie pełne losowanie.", "Wylosowaną grę rozgrywacie w tym samym pokoju.", "Jeden zwycięzca zdobywa punkt. Przy remisie nikt go nie dostaje.", "Pierwszy gracz z trzema punktami wygrywa."],
    players:"2–4 osoby", minPlayers:2, maxPlayers:4, supportsLobby:true, supportsSolo:false, supportsBots:false,
    symbol:"🎲", art:"mix-games", audience:"other", releasedAt:"2026-11-29T19:37:03+01:00", render:renderMixGame, defaultSettings:{},
  },
  udowodnij: {
    id: "udowodnij",
    name: "Udowodnij!",
    description: "Licytuj liczbę odpowiedzi, podbijaj stawkę i sprawdzaj, kto tylko blefuje.",
    help: ["Gracz deklaruje, ile poprawnych odpowiedzi poda na temat.", "Kolejni gracze podbijają wynik albo sprawdzają deklarację.", "Sprawdzany gracz wpisuje odpowiedzi przed końcem czasu.", "Da radę - wygrywa rundę. Nie da rady - przegrywa rundę."],
    allowReports: true,
    players: "2-8 osób",
    minPlayers: 2,
    maxPlayers: 8,
    supportsLobby: true,
    supportsSolo: false,
    symbol: "⚡",
    art: "prove",
    featured: true,
    collections: ["knowledge"],
    render: renderGame,
    defaultSettings: { answerTime: 30, rounds: 5 },
  },
  impostor: {
    id: "impostor",
    name: "Impostor",
    description: "Jedna osoba nie zna sekretnego hasła. Rozmawiajcie i znajdźcie impostora.",
    help: ["Większość graczy dostaje to samo słowo, impostor inne albo gorszą podpowiedź.", "Po kolei piszecie wskazówki tak, żeby nie zdradzić słowa zbyt łatwo.", "Po rundach głosujecie, kto jest impostorem.", "Obywatele wygrywają, gdy wyrzucą impostora. Impostor wygrywa, gdy się ukryje."],
    allowReports: true,
    players: "3-8 osób",
    minPlayers: 3,
    maxPlayers: 8,
    supportsLobby: true,
    supportsSolo: false,
    symbol: "🕵️",
    art: "impostor",
    audience: "everyone",
    collections: ["tiktok"],
    render: renderImpostorGame,
    defaultSettings: impostorDefaults,
  },
  "kim-jestem": {
    id: "kim-jestem",
    name: "Kim jestem?",
    description: "Odgadnij swoją postać, zadając znajomym pytania, na które odpowiedzą tak lub nie.",
    help: ["Każdy widzi hasła innych graczy, ale nie swoje.", "W swojej turze zadajesz pytanie albo próbujesz zgadnąć, kim jesteś.", "Reszta odpowiada zgodnie z ustawieniami pokoju.", "Gra kończy się po rundach albo gdy gracze zdobędą wymagane trafienia."],
    allowReports: true,
    players: "2-8 osób",
    minPlayers: 2,
    maxPlayers: 8,
    supportsLobby: true,
    supportsSolo: false,
    symbol: "❓",
    art: "identity",
    audience: "everyone",
    badges: ["newQuestions"],
    render: renderIdentityGame,
    defaultSettings: identityDefaults,
  },
  "inne-pytanie": {
    id: "inne-pytanie",
    name: "Inne pytanie",
    description: "Odpowiedz tak, żeby pasować do grupy, ale uważaj: ktoś dostał zupełnie inne pytanie.",
    help: ["Prawie wszyscy dostają jedno pytanie, jedna osoba inne.", "Każdy pisze odpowiedź tak, żeby brzmiała naturalnie.", "Czytacie odpowiedzi i głosujecie, kto miał inne pytanie.", "Grupa wygrywa, gdy złapie tę osobę. Osoba z innym pytaniem wygrywa, gdy się ukryje."],
    allowReports: true,
    players: "3-8 osób",
    minPlayers: 3,
    maxPlayers: 8,
    supportsLobby: true,
    supportsSolo: false,
    symbol: "🤔",
    art: "question",
    audience: "everyone",
    collections: ["tiktok"],
    render: renderOtherQuestionGame,
    defaultSettings: otherQuestionDefaults,
  },
  "co-wolisz": {
    id: "co-wolisz",
    name: "Co wolisz?",
    description: "Wybieraj jedną z dwóch opcji i porównuj swoje odpowiedzi z innymi graczami.",
    adult: false,
    help: ["Dostajesz pytanie z dwiema opcjami.", "Wybierasz jedną odpowiedź.", "Od razu widzisz wynik głosowania.", "To tryb solo, bez pokoju."],
    players: "Tryb solo",
    minPlayers: 1,
    maxPlayers: 12,
    supportsLobby: false,
    supportsSolo: true,
    symbol: "⚖️",
    art: "choice",
    render: renderWouldYouRather,
    defaultSettings: {},
  },
  "kto-najpredzej": {
    id: "kto-najpredzej",
    name: "Kto najprędzej...?",
    description: "Głosujcie, kto z was najpewniej zrobi daną rzecz. Wyniki potrafią zaskoczyć.",
    adultBySettings: true,
    help: ["Pojawia się pytanie typu: kto najprędzej coś zrobi.", "Każdy głosuje na jednego gracza.", "Po rundzie widzicie wyniki i punkty.", "Tryb najlepiej działa w ekipie, która się zna."],
    allowReports: false,
    players: "2-8 osób",
    minPlayers: 2,
    maxPlayers: 8,
    supportsLobby: true,
    supportsSolo: false,
    symbol: "☝",
    art: "vote",
    audience: "crew",
    render: renderMostLikelyGame,
    defaultSettings: mostLikelyDefaults,
  },
  "test-znajomosci": {
    id: "test-znajomosci",
    name: "Test znajomości",
    description: "Sprawdźcie, kto naprawdę zna ekipę najlepiej. Każda odpowiedź ma znaczenie.",
    help: ["Gracze odpowiadają na pytania o sobie.", "Potem reszta zgaduje, kto dał którą odpowiedź.", "Za trafienia wpadają punkty.", "Tryb wymaga znajomości graczy, więc najlepiej grać ze swoją ekipą."],
    allowReports: false,
    players: "3-8 osób",
    minPlayers: 3,
    maxPlayers: 8,
    supportsLobby: true,
    supportsSolo: false,
    symbol: "❤️",
    art: "friends",
    audience: "crew",
    render: renderFriendshipTestGame,
    defaultSettings: friendshipDefaults,
  },
  "zatruty-cukierek": {
    id: "zatruty-cukierek",
    name: "Zatruty cukierek!",
    description: "Zatruj swoje cukierki po cichu, a potem jedzcie po kolei, az przy stole zostanie jedna osoba.",
    help: ["Każdy po cichu wybiera cukierki, które zatruwa.", "Potem gracze po kolei jedzą po jednym cukierku ze stołu.", "Nie możesz zjeść własnego zatrutego cukierka.", "Kto trafi na cudzy zatruty cukierek, odpada. Wygrywa ostatni żywy gracz."],
    allowReports: true,
    players: "2-8 osob",
    minPlayers: 2,
    maxPlayers: 8,
    supportsLobby: true,
    supportsSolo: false,
    symbol: "🍬",
    art: "candy",
    audience: "everyone",
    collections: ["tiktok"],
    render: renderPoisonCandyGame,
    defaultSettings: poisonCandyDefaults,
  },
  bomba: {
    id: "bomba",
    name: "Bomba",
    description: "Podawajcie odpowiedzi po kolei, zanim ukryty timer wysadzi bombe na stole.",
    help: ["Host wybiera rundy, punkty, czas odpowiedzi i minimum trzy kategorie.", "Gra losuje kategorie, a gracze po kolei wpisuja odpowiedzi.", "Nie wolno powtarzac odpowiedzi ani oddawac pustej tury.", "Po wybuchu gracz z bomba przegrywa runde, a pozostali dostaja punkty."],
    allowReports: true,
    players: "2-8 osob",
    minPlayers: 2,
    maxPlayers: 8,
    supportsLobby: true,
    supportsSolo: false,
    symbol: "💣",
    art: "bomb",
    audience: "crew",
    render: renderBombGame,
    defaultSettings: bombDefaults,
  },
  [chartForecastMode]: {
    id:chartForecastMode, name:"Dorysuj wykres",
    description:"Przewiduj dalszy ciąg prawdziwych danych i porównuj swój wykres z liniami znajomych.",
    help:["Przeciągnij od punktu startowego do końca wykresu.","Każdy fragment możesz przerysować albo cofnąć ostatnią zmianę.","Najwyższa średnia trafność ze wszystkich rund wygrywa."],
    players:"2–8 osób", minPlayers:2, maxPlayers:8, allowReports:true,
    supportsLobby:true, supportsSolo:true, soloModeId:chartForecastSoloMode, supportsBots:true, symbol:"📈", art:"chart-forecast", audience:"knowledge",
    render:renderChartForecastGame, defaultSettings:chartForecastDefaults,
  },
  [chartForecastSoloMode]: {
    id:chartForecastSoloMode, name:"Dorysuj wykres · Solo",
    description:"Dorysuj pięć wykresów i sprawdź swoją średnią trafność.",
    players:"Tryb solo", minPlayers:1, maxPlayers:1, supportsLobby:false, supportsSolo:true,
    symbol:"📈", art:"chart-forecast", audience:"knowledge", hiddenFromLibrary:true,
  },
  "idealne-kolo": {
    id:"idealne-kolo", name:"Idealne figury",
    description:"Narysuj koło, kwadrat lub trójkąt jednym ruchem i pobij rekord dla każdej figury.",
    players:"Tryb solo", minPlayers:1, maxPlayers:1, supportsLobby:false, supportsSolo:true,
    symbol:"◎", art:"perfect-circle", audience:"other",
  },
  "znajdz-roznice": {
    id:"znajdz-roznice", name:"Znajdź różnice",
    description:"Porównaj dwie ilustracje i zaznacz wszystkie szczegóły, które się zmieniły.",
    players:"Tryb solo", minPlayers:1, maxPlayers:1, supportsLobby:false, supportsSolo:true,
    symbol:"🔍", art:"spot-differences", audience:"other",
  },
  [priceGuessMode]: {
    id:priceGuessMode,name:"Zgadnij cenę",
    description:"Ile kosztuje ten samochód, kubek albo zestaw LEGO? Zgaduj ceny w złotówkach.",
    help:["Każdy podaje jeden strzał w złotówkach.","Po rundzie zobaczysz cenę referencyjną i źródło.","W pokoju punkt zdobywa każdy, kto był najbliżej ceny. Solo zdobywasz do 100 punktów za dokładność."],
    players:"2–8 osób",minPlayers:2,maxPlayers:8,allowReports:true,
    supportsLobby:true,supportsSolo:true,soloPractice:true,symbol:"🏷️",art:"price-guess",audience:"knowledge",
    render:renderPriceGuessGame,defaultSettings:priceGuessDefaults,
  },
  [countryGuessMode]: {
    id:countryGuessMode,name:"Guess the Country",
    description:"Zgadnij kraj po fladze. Pierwsza poprawna odpowiedź zdobywa punkt.",
    help:["Wpisz nazwę kraju po polsku lub angielsku. Gra rozpoznaje też popularne nazwy, skróty i drobne literówki.","Jeśli nie trafisz, próbuj dalej do końca rundy.","Wygrywa osoba z największą liczbą odgadniętych flag."],
    players:"2–8 osób",minPlayers:2,maxPlayers:8,allowReports:true,
    supportsLobby:true,supportsSolo:true,soloModeId:countryGuessSoloMode,symbol:"🌍",art:"country-guess",audience:"knowledge",
    render:renderCountryGuessGame,defaultSettings:countryGuessDefaults,
  },
  [countryGuessSoloMode]: {
    id:countryGuessSoloMode,name:"Guess the Country · Solo",players:"Tryb solo",minPlayers:1,maxPlayers:1,
    supportsLobby:false,supportsSolo:true,hiddenFromLibrary:true,symbol:"🌍",audience:"knowledge",defaultSettings:countryGuessDefaults,
  },
  [arenaMode]: {
    id:arenaMode,name:"Arena obrazów",description:"Rozpoznawaj zdjęcia na zmianę z rywalem. Wygraj pojedynek i przejmij jego pola. Wybieraj kategorie i sprawdź, ile obrazów rozpoznasz solo lub w pojedynku.",
    help:["Przed każdym pojedynkiem losuje się kategorię.","Każdy gracz ma własny zegar. Trafienie oddaje kolej rywalowi, a pominięcie kosztuje 2,2 sekundy.","Gdy skończy Ci się czas, rywal przejmuje Twoje pola. Wygrywa gracz, który zbierze wszystkie."],
    players:"2–6 osób",minPlayers:2,maxPlayers:6,supportsLobby:true,supportsSolo:true,soloModeId:arenaSoloMode,
    supportsBots:false,standardRoomOnly:true,symbol:"📸",art:"image-arena",audience:"knowledge",releasedAt:"2026-12-15",
    render:renderArenaRoom,defaultSettings:arenaDefaults,
  },
  [arenaSoloMode]: {
    id:arenaSoloMode,name:"Arena obrazów · Solo",players:"Tryb solo",minPlayers:1,maxPlayers:1,
    supportsLobby:false,supportsSolo:true,hiddenFromLibrary:true,symbol:"📸",audience:"knowledge",defaultSettings:arenaDefaults,
  },
  [animalGuessMode]: {
    id:animalGuessMode,name:"Zgadnij zwierzę",description:"Rozpoznawaj zwierzęta na zdjęciach. Pierwsza poprawna odpowiedź zdobywa punkt.",
    help:["Wpisz nazwę zwierzęcia po polsku lub angielsku.","Wybierz poziom trudności lub zagraj ze wszystkimi zdjęciami.","Po partii zobaczysz zdjęcia z nazwami i wynikiem każdej rundy."],
    players:"2–8 osób",minPlayers:2,maxPlayers:8,supportsLobby:true,supportsSolo:true,soloModeId:animalGuessSoloMode,supportsBots:true,symbol:"🐾",art:"animal-guess",audience:"knowledge",
    releasedAt:"2026-12-14",render:renderCountryGuessGame,defaultSettings:countryGuessDefaults,
  },
  [animalGuessSoloMode]: {
    id:animalGuessSoloMode,name:"Zgadnij zwierzę · Solo",players:"Tryb solo",minPlayers:1,maxPlayers:1,
    supportsLobby:false,supportsSolo:true,hiddenFromLibrary:true,symbol:"🐾",audience:"knowledge",defaultSettings:countryGuessDefaults,
  },
  [logoGuessMode]: {
    id:logoGuessMode,name:"Guess the Logo",description:"Rozpoznawaj marki po logotypach. Pierwsza poprawna odpowiedź zdobywa punkt.",
    help:["Wpisz nazwę marki. Popularne skróty i drobne literówki są akceptowane.","Wybierz jeden z trzech poziomów trudności lub zagraj ze wszystkimi logotypami.","Po partii zobaczysz, które logotypy udało Ci się rozpoznać."],
    players:"2–8 osób",minPlayers:2,maxPlayers:8,supportsLobby:true,supportsSolo:true,soloModeId:logoGuessSoloMode,
    supportsBots:true,symbol:"🔍",art:"logo-guess",audience:"knowledge",releasedAt:"2026-12-17",
    render:renderCountryGuessGame,defaultSettings:countryGuessDefaults,
  },
  [logoGuessSoloMode]: {
    id:logoGuessSoloMode,name:"Guess the Logo · Solo",players:"Tryb solo",minPlayers:1,maxPlayers:1,
    supportsLobby:false,supportsSolo:true,hiddenFromLibrary:true,symbol:"🔍",audience:"knowledge",defaultSettings:countryGuessDefaults,
  },
  "najblizej-prawdy": {
    id: "najblizej-prawdy",
    name: "Najbliżej prawdy",
    description: "Strzelajcie liczby i sprawdzajcie, kto byl najblizej prawdziwej odpowiedzi.",
    help: ["Gra pokazuje pytanie liczbowe z wybranej kategorii.", "Kazdy wpisuje jedna liczbe, bez podgladania odpowiedzi innych.", "Po komplecie odpowiedzi widzicie prawidlowa liczbe, roznice i ranking rundy.", "Najblizsza odpowiedz dostaje najwiecej punktow, kolejne miejsca mniej."],
    allowReports: true,
    players: "2-8 osob",
    minPlayers: 2,
    maxPlayers: 8,
    supportsLobby: true,
    supportsSolo: false,
    symbol: "🎯",
    art: "truth",
    audience: "everyone",
    collections: ["knowledge"],
    render: renderClosestTruthGame,
    defaultSettings: closestTruthDefaults,
  },
  ranking: {
    id: "ranking",
    name: "Ranking",
    description: "Ukladajcie listy po swojemu i sprawdzajcie, kto mysli najbardziej jak grupa.",
    help: ["Kazdy dostaje te sama liste elementow.", "Przeciagacie elementy, ukladajac ranking od najlepszego do najslabszego.", "Po rundzie gra tworzy ranking grupowy ze srednich pozycji.", "Im bardziej twoja lista pasuje do grupowej, tym wiecej punktow dostajesz."],
    allowReports: true,
    players: "3-8 osob",
    minPlayers: 3,
    maxPlayers: 8,
    supportsLobby: true,
    supportsSolo: false,
    symbol: "🏆",
    art: "ranking",
    audience: "crew",
    render: renderRankingGame,
    defaultSettings: rankingDefaults,
  },
  "5-sekund": {
    id: "5-sekund",
    name: "5 sekund",
    description: "Masz kilka sekund, zeby wymienic trzy rzeczy z podanej kategorii.",
    help: ["Gra pokazuje zadanie typu: wymien 3 zwierzeta.", "Aktywny gracz ma 5, 10 albo 15 sekund na wpisanie odpowiedzi.", "Po czasie odpowiedz blokuje sie i tura przechodzi dalej.", "Pelna odpowiedz daje 3 punkty, czesciowa mniej."],
    allowReports: true,
    players: "2-8 osob",
    minPlayers: 2,
    maxPlayers: 8,
    supportsLobby: true,
    supportsSolo: false,
    symbol: "⏱️",
    art: "five",
    audience: "everyone",
    render: renderFiveSecondsGame,
    defaultSettings: fiveSecondsDefaults,
  },
  zegar: {
    id: "zegar",
    name: "Zegar",
    description: "Wyczuj czas bez patrzenia na licznik i zatrzymaj zegar najblizej celu.",
    help: ["Gra losuje czas od 3 do 15 sekund.", "Kazdy widzi swoj stylowy zegar, ale nie widzi aktualnego czasu.", "Gdy czujesz, ze cel minal, naciskasz STOP.", "Po komplecie stopow widzicie wspolna os czasu i roznice od wyniku."],
    allowReports: true,
    players: "1-8 osob",
    minPlayers: 1,
    maxPlayers: 8,
    supportsLobby: true,
    supportsSolo: true,
    symbol: "⌚",
    art: "clock",
    audience: "everyone",
    collections: ["tiktok"],
    render: renderClockGame,
    defaultSettings: clockDefaults,
  },
  "pokemon-dex": {
    id: "pokemon-dex", name: "Najbliższy numer Pokédex", description: "Wpisz Pokémona z numerem jak najbliższym wylosowanemu celowi.", help: ["Gra losuje numer National Dex.", "Wpisz nazwę Pokémona, bez podawania numeru.", "Najmniejsza różnica wygrywa rundę."], allowReports:true, players:"2-8 osób", minPlayers:2, maxPlayers:8, supportsLobby:true, supportsSolo:false, symbol:"#", art:"pokemon-dex", audience:"pokemon", render:renderPokemonGame, defaultSettings:pokemonDefaults["pokemon-dex"],
  },
  "pokemon-last-letter": {
    id: "pokemon-last-letter", name: "Ostatnia litera", description: "Budujcie łańcuch Pokémonów, pilnując ostatniej litery.", help: ["Pierwszy gracz podaje dowolnego Pokémona.", "Następny musi zacząć od ostatniej litery poprzedniej nazwy.", "Powtórki są niedozwolone."], allowReports:true, players:"2-8 osób", minPlayers:2, maxPlayers:8, supportsLobby:true, supportsSolo:false, symbol:"↗", art:"pokemon-letter", audience:"pokemon", render:renderPokemonGame, defaultSettings:pokemonDefaults["pokemon-last-letter"],
  },
  "pokemon-evolution": {
    id: "pokemon-evolution", name: "Evolution Race", description: "Znajdź kolejną lub końcową ewolucję szybciej od innych.", help: ["Gra pokazuje bazowego Pokémona.", "Wpisz nazwę Pokémona z tej samej linii ewolucji.", "Każda odpowiedź ma limit czasu."], allowReports:true, players:"2-8 osób", minPlayers:2, maxPlayers:8, supportsLobby:true, supportsSolo:false, symbol:"↻", art:"pokemon-evolution", audience:"pokemon", render:renderPokemonGame, defaultSettings:pokemonDefaults["pokemon-evolution"],
  },
  "pokemon-auction": {
    id: "pokemon-auction", name: "Licytacja teamu", description: "Licytuj Pokémony i zbuduj drużynę z najwyższym BST.", help: ["Każdy gracz dostaje ten sam budżet.", "Podbijaj cenę o jedną monetę. Po każdym ruchu rywale mają 7 sekund na przebicie.", "Pas zamyka udział w bieżącej aukcji. BST poznasz po jej zakończeniu."], allowReports:true, players:"2-8 osób", minPlayers:2, maxPlayers:8, supportsLobby:true, supportsSolo:false, symbol:"$", art:"pokemon-auction", audience:"pokemon", render:renderPokemonGame, defaultSettings:pokemonDefaults["pokemon-auction"],
  },
  "pokemon-types": {
    id: "pokemon-types", name: "Typy na start", description: "Wybierzcie typy i znajdźcie Pokémona pasującego do kombinacji.", help: ["Każdy gracz wybiera jeden typ.", "Po ujawnieniu kombinacji wpisujecie poprawnego Pokémona.", "Brakująca kombinacja odblokowuje ponowny wybór."], allowReports:true, players:"2-8 osób", minPlayers:2, maxPlayers:8, supportsLobby:true, supportsSolo:false, symbol:"✦", art:"pokemon-types", audience:"pokemon", render:renderPokemonGame, defaultSettings:pokemonDefaults["pokemon-types"],
  },
  "pokemon-match-type": {
    id: "pokemon-match-type", name: "Dopasuj typ", description: "Rozpoznaj wszystkie typy pokazanego Pokémona szybciej od innych.", help: ["Wszyscy widzą tego samego Pokémona.", "Zaznacz wszystkie jego typy.", "Błędna odpowiedź zabiera serce."], allowReports:true, players:"2-8 osób", minPlayers:2, maxPlayers:8, supportsLobby:true, supportsSolo:false, symbol:"◈", art:"pokemon-types", audience:"pokemon", render:renderPokemonGame, defaultSettings:pokemonDefaults["pokemon-match-type"],
  },
  "pokemon-type-draw": {
    id:"pokemon-type-draw", name:"Losowanie typów", description:"Jeden lub dwa losowe typy. Kto pierwszy wpisze pasującego Pokémona?",
    help:["Poczekaj na zatrzymanie losowania.", "Wpisz Pokémona, który ma wszystkie wylosowane typy. Błędną odpowiedź możesz poprawić.", "Pierwsza poprawna odpowiedź daje punkt i kończy rundę."],
    allowReports:true, players:"2–8 osób", minPlayers:2, maxPlayers:8, supportsLobby:true, supportsSolo:false, symbol:"🎲", art:"pokemon-types", audience:"pokemon",
    render:renderPokemonGame, defaultSettings:pokemonDefaults["pokemon-type-draw"],
  },
  wavelength: {
    id: "wavelength", name: "Wavelength", description: "Naprowadź ekipę na ukryty punkt między dwoma przeciwieństwami.", help: ["Opisujący widzi ukryty cel i podaje jedno słowo lub krótkie zdanie.", "Pozostali wspólnie ustawiają wskaźnik na skali.", "Host zatwierdza ustawienie, a wynik zależy od odległości od celu."], allowReports:true, players:"2-8 osób", minPlayers:2, maxPlayers:8, supportsLobby:true, supportsSolo:false, symbol:"◌", art:"wavelength", audience:"everyone", render:renderWavelengthGame, defaultSettings:wavelengthDefaults,
  },
  "number-mystery": {
    id: "number-mystery", name: "Tajemnicza liczba", description: "Zadawaj nieoczywiste pytania i spróbuj odgadnąć swój ukryty numer.", help: ["Każdy gracz dostaje losowy numer od 1 do 150 i widzi numer przeciwnika, ale nie swój.", "Pytania są pośrednie — nie wpisuj w nich liczb ani ich nazw.", "Wybierz własne pytania, gotową bazę albo oba sposoby naraz.", "Możesz wygrać od razu po trafieniu albo po ustalonej liczbie rund."], allowReports:true, players:"2 osoby", minPlayers:2, maxPlayers:2, supportsLobby:true, supportsSolo:false, symbol:"🔢", art:"number-mystery", audience:"everyone", collections: ["tiktok"], render:renderNumberMysteryGame, defaultSettings:numberMysteryDefaults,
  },
  "unique-answer": {
    id: "unique-answer", name: "Bez powtórek", description: "Odpowiedz na wspólne pytanie tak, żeby nikt nie podał tego samego.", help: ["Wszyscy dostają jedno pytanie i wpisują po jednej odpowiedzi.", "Każda powtórzona odpowiedź zabiera życie wszystkim, którzy jej użyli.", "Po utracie wszystkich żyć gracz odpada, a ostatnia osoba w grze wygrywa.", "Przy 5–8 graczach host może sam wymyślać pytania."], allowReports:true, players:"3-8 osób", minPlayers:3, maxPlayers:8, supportsLobby:true, supportsSolo:false, symbol:"🧩", art:"unique-answer", audience:"everyone", collections: ["tiktok"], render:renderUniqueAnswerGame, defaultSettings:uniqueAnswerDefaults,
  },
  "polacz-nas": {
    id: "polacz-nas", name: "Połącz nas", description: "Podajcie po słowie i szukajcie wspólnego skojarzenia, aż oboje wpiszecie to samo.", help: ["W pierwszej rundzie każde z was wpisuje dowolne słowo w tajemnicy.", "Po odsłonięciu oboje wpisujecie po jednym słowie, które łączy poprzednią parę.", "Różne odpowiedzi tworzą nową parę. Gdy wpiszecie to samo, oboje wygrywacie."], allowReports:true, players:"2 osoby", minPlayers:2, maxPlayers:2, supportsLobby:true, supportsSolo:false, symbol:"🔗", art:"connect", audience:"everyone", collections:["tiktok"], render:renderConnectGame, defaultSettings:connectDefaults,
  },
  klamca: {
    id: "klamca", name: "Kłamca", description: "Wszyscy odpowiadają na to samo pytanie, ale jedna osoba musi skłamać. Znajdźcie kłamcę.", help: ["Wszyscy dostają to samo pytanie o opinię albo doświadczenie.", "Jedna osoba widzi tajną instrukcję i musi odpowiedzieć kłamstwem.", "Po odpowiedziach czytacie wypowiedzi i głosujecie, kto jest Kłamcą.", "Trafiony gracz daje głosującym punkt, a niewykryty Kłamca dostaje 2 punkty."], allowReports: true, players: "3-8 osób", minPlayers: 3, maxPlayers: 8, supportsLobby: true, supportsSolo: false, symbol: "🎭", art: "impostor", audience: "everyone", collections: ["tiktok"], render: renderLiarGame, defaultSettings: liarDefaults,
  },
  "falszywa-wiadomosc": {
    id: "falszywa-wiadomosc", name: "Fałszywa wiadomość", description: "Co napisałby twój znajomy w absurdalnej sytuacji? Podszyj się pod niego i daj się nabrać.", help: ["W każdej rundzie jeden gracz zostaje bohaterem sytuacji.", "Pozostali piszą anonimowe wiadomości, które bohater może wysłać.", "Bohater wybiera wiadomość najbardziej pasującą do niego, a jej autor zdobywa punkt.", "Każdy dostaje swoją rundę bohatera, a na końcu wygrywa najlepszy autor wiadomości."], allowReports: true, players: "3-8 osób", minPlayers: 3, maxPlayers: 8, supportsLobby: true, supportsSolo: false, symbol: "📱", art: "chat", audience: "everyone", collections: ["tiktok"], render: renderFalseMessageGame, defaultSettings: falseMessageDefaults,
  },
  quiz: {
    id: "quiz", name: "Quiz", description: "Sprawdźcie wiedzę w trybie Casual albo zmierzcie się w teleturniejowej rywalizacji.", help: ["Najpierw wybierzcie wariant Casual albo Rywalizacja.", "Casual pozwala hostowi ustawić liczbę i czas pytań.", "Rywalizacja dobiera graczy do szybkiego meczu 2–4 osób."], allowReports:true, players:"2-8 osób", minPlayers:2, maxPlayers:8, supportsLobby:true, supportsSolo:false, symbol:"?", art:"quiz", audience:"everyone", collections:["knowledge"], render:renderQuizGame, defaultSettings:quizDefaults,
  },
  mathematics: {
    id: "mathematics", name: "Matematyka", description: "Rozwiązujcie proceduralnie generowane zadania i ścigajcie się o poprawne odpowiedzi.", help: ["Host wybiera liczbę pytań, czas, sposób odpowiedzi i typy zadań.", "Pytania rosną z poziomem trudności wraz z numerem pytania.", "Każda poprawna odpowiedź daje punkt."], allowReports:true, players:"2-8 osób", minPlayers:2, maxPlayers:8, supportsLobby:true, supportsSolo:true, soloPractice:true, symbol:"∑", art:"mathematics", audience:"everyone", collections:["knowledge"], render:renderMathematicsGame, defaultSettings:mathematicsDefaults,
  },
  marker: {
id: "marker", name: "Marker", description: "Rysuj krzyżyki, zanim przeciwnik znajdzie liczbę. Zapełnij swoją planszę jako pierwszy.", help: ["Wybierz liczbę na planszy. Przeciwnik od razu zaczyna jej szukać.", "W tym samym czasie rysuj po dwie duże, przecinające się kreski w pustych polach swojej planszy. Krzyżyki zapisują się automatycznie.", "Znalezienie liczby zamienia role. Każdy zachowuje swoje krzyżyki. Wygrywa pierwszy, który zapełni całe własne pole."], allowReports:true, players:"2 osoby", minPlayers:2, maxPlayers:2, supportsLobby:true, supportsSolo:false, symbol:"✎", art:"marker", audience:"everyone", collections:["tiktok"], render:renderMarkerGame, defaultSettings:markerDefaults,
  },
  sequence: {
    id: "sequence", name: "Zgadnij sekwencję", description: "Twórzcie tajne sekwencje kolorów i łamcie kod przeciwnika.", help: ["Każdy gracz tworzy własną sekwencję dla przeciwnika.", "Po każdej próbie widzicie tylko liczbę kolorów na poprawnym miejscu.", "Nie pokazujemy, które pozycje są prawidłowe."], allowReports:true, players:"2 osoby", minPlayers:2, maxPlayers:2, supportsLobby:true, supportsSolo:false, symbol:"◎", art:"sequence", audience:"everyone", collections:["tiktok"], render:renderSequenceGame, defaultSettings:sequenceDefaults,
  },
  family: {
    id: "family", name: "Familiada", description: "Odgadujcie najpopularniejsze odpowiedzi i zdobywajcie punkty z tablicy.", help: ["Gra losuje pytanie i odpowiedzi z ukrytej tablicy.", "Po każdej odpowiedzi pokazujemy tylko miejsce i wartość trafienia.", "Host wybiera sposób zmiany gracza oraz liczbę rund."], allowReports:true, players:"2-8 osób", minPlayers:2, maxPlayers:8, supportsLobby:true, supportsSolo:false, symbol:"★", art:"family", audience:"everyone", collections:["knowledge"], render:renderFamilyGame, defaultSettings:familyDefaults,
  },
  "word-chain": {
    id: "word-chain", name: "Łańcuch słów", description: "Budujcie łańcuch słów, pilnując ostatniej litery.", help: ["Pierwsze słowo jest losowane z dużego słownika.", "Każde kolejne słowo zaczyna się ostatnią literą poprzedniego.", "Host może włączyć język angielski oraz kontrolowane powtórki."], allowReports:true, players:"2-8 osób", minPlayers:2, maxPlayers:8, supportsLobby:true, supportsSolo:false, symbol:"↔", art:"word-chain", audience:"everyone", render:renderWordChainGame, defaultSettings:wordChainDefaults,
  },
  charades: {
    id: "charades", name: "Kalambury", description: "Pokazuj hasła gestami, a reszta ekipy niech zgaduje, zanim skończy się czas.", help: ["W każdej rundzie jedna osoba dostaje tajne hasło i pokazuje je bez słów.", "Pozostali gracze wpisują swoje typy — każdy ma jedną próbę na rundę.", "Poprawna odpowiedź daje punkty zgadującemu i osobie pokazującej.", "Role zmieniają się po każdym haśle, a wynik zobaczycie na wspólnym podium."], allowReports: true, players: "3–8 osób", minPlayers: 3, maxPlayers: 8, supportsLobby: true, supportsSolo: false, symbol: "🎭", art: "charades", audience: "crew", collections: ["tiktok"], render: renderCharadesGame, defaultSettings: charadesDefaults,
  },
  hangman: {
    id: "hangman", name: "Wisielec", description: "Odkrywajcie ukryte hasła. Trafiona litera pozwala zgadywać dalej.", help: ["W każdej rundzie zgadujecie jedno wspólne hasło.", "Po trafieniu litery dostajesz pełny czas na kolejny ruch. Pomyłka lub upływ czasu przekazuje kolejkę.", "Za odgadnięcie hasła przed szóstą pomyłką zdobywasz punkty.", "Po ustalonej liczbie haseł wygrywa osoba z najwyższym wynikiem."], allowReports: true, players: "2–8 osób", minPlayers: 2, maxPlayers: 8, supportsLobby: true, supportsSolo: false, symbol: "🪢", art: "hangman", audience: "crew", render: renderHangmanGame, defaultSettings: hangmanDefaults,
  },
  "tajna-zasada": {
    id: "tajna-zasada", name: "Tajna zasada", description: "Podawaj przykłady, odkrywaj wzór i odgadnij tajną zasadę przeciwnika jako pierwszy.", help: ["Obaj gracze widzą wspólną kategorię, ale każdy zapisuje własną tajną zasadę.", "Na zmianę podawajcie przykłady i zatwierdzajcie ręcznie, czy pasują do Waszej zasady.", "Możesz zgadywać zasadę według ustawionego harmonogramu albo wtedy, gdy jesteś gotowy.", "Wygrywa osoba, której zgadywanie zostanie zaakceptowane."], allowReports: true, players: "2 osoby", minPlayers: 2, maxPlayers: 2, supportsLobby: true, supportsSolo: false, symbol: "🧠", art: "secret-rule", audience: "everyone", collections: ["tiktok"], render: renderSecretRuleGame, defaultSettings: secretRuleDefaults,
  },
  "minecraft-sprint": {
    id: "minecraft-sprint", name: "Minecraft Sprint", description: "Szybkie pytania o Minecrafta. Odpowiadaj pierwszy, zanim czas zniknie.", help: ["W każdej rundzie jeden gracz dostaje pytanie o Minecrafta.", "Pytania rosną od prostych mechanik do zaawansowanych szczegółów.", "Poprawna odpowiedź daje punkt, a po krótkim ujawnieniu kolej przechodzi dalej."], allowReports: true, players: "1–8 osób", minPlayers: 1, maxPlayers: 8, supportsLobby: true, supportsSolo: true, symbol: "⛏️", art: "minecraft-sprint", audience: "minecraft", render: renderMinecraftGame, defaultSettings: minecraftDefaults["minecraft-sprint"],
  },
  "minecraft-backpack": {
    id:"minecraft-backpack", name:"Ostatni plecak", description:"70 graficznych łamigłówek: buduj, craftuj, steruj tłokami, odkrywaj skarby, ulepszaj ekwipunek i otwórz portal Endu.",
    majorUpdateAt: Date.parse("2026-11-19T12:45:00+01:00"),
    help:["Wybierz przedmiot z plecaka i przeciągnij na planszę albo do craftingu 3×3.","Na telefonie możesz też dotknąć przedmiotu, a potem pola.","Zbuduj przejście, oświetl kopalnię i przywróć zasilanie. Błędne ruchy nie zużywają przedmiotów.","Składniki można odzyskać. Receptury znajdziesz pod warsztatem."],
    players:"Tryb solo",minPlayers:1,maxPlayers:1,supportsLobby:false,supportsSolo:true,symbol:"⛏️",art:"minecraft-crafting",audience:"minecraft",render:renderLastBackpack,soloRender:renderLastBackpack,defaultSettings:{},
  },
  "minecraft-journey": {
    id:"minecraft-journey",name:"Droga do Alex",description:"Poprowadź Steve’a przez kopalnię, zbrojownię i Wieżę Kruków. Rozwiązuj zagadki i znajdź Alex.",
    help:["Klikaj surowce na planszy. Wybrany przedmiot użyjesz kliknięciem w świat.","Zawartość plecaka i wszystkie zmiany świata zostają między sceneriami.","Craftuj narzędzia, buduj i rozwiązuj problemy. Możesz wracać do odkrytych miejsc.","Dodatkowe skrzynie, drewno i prowiant ułatwią dalszą podróż."],
    players:"Przygoda solo",minPlayers:1,maxPlayers:1,supportsLobby:false,supportsSolo:true,symbol:"⛏️",art:"minecraft-biome",audience:"minecraft",render:renderAlexJourney,soloRender:renderAlexJourney,defaultSettings:{},
  },
  "minecraft-crafting": {
    id: "minecraft-crafting", name: "Crafting Rush", description: "Rozpoznaj recepturę albo składniki szybciej niż reszta ekipy.", help: ["Gra pokazuje przedmiot i pytanie o jego recepturę albo składniki.", "Wpisujesz krótką odpowiedź, a system akceptuje również popularne polskie i angielskie nazwy.", "Każdy poprawny crafting daje punkt."], allowReports: true, players: "1–8 osób", minPlayers: 1, maxPlayers: 8, supportsLobby: true, supportsSolo: true, symbol: "🛠️", art: "minecraft-crafting", audience: "minecraft", render: renderMinecraftGame, defaultSettings: minecraftDefaults["minecraft-crafting"],
  },
  "minecraft-mob": {
    id: "minecraft-mob", name: "Zgadnij Moba", description: "Poznaj moba po zachowaniu, ataku i miejscu występowania.", help: ["Rozpoznaj moba po opisie.", "Wpisz nazwę po polsku albo angielsku — działają najczęstsze warianty.", "Trudniejsze poziomy sięgają Netheru, Endu i najnowszych mobów."], allowReports: true, players: "1–8 osób", minPlayers: 1, maxPlayers: 8, supportsLobby: true, supportsSolo: true, symbol: "👾", art: "minecraft-mob", audience: "minecraft", render: renderMinecraftGame, defaultSettings: minecraftDefaults["minecraft-mob"],
  },
  "minecraft-biome": {
    id: "minecraft-biome", name: "Jaki to biom?", description: "Odczytaj klimat, roślinność i bloki — zgadnij biom Minecrafta.", help: ["Opis i ikona bloku prowadzą cię od Overworldu do Netheru i Endu.", "Akceptowane są polskie nazwy oraz angielskie nazwy biomów.", "Ekspert dorzuca rzadsze biomy, takie jak Deep Dark i Dripstone Caves."], allowReports: true, players: "1–8 osób", minPlayers: 1, maxPlayers: 8, supportsLobby: true, supportsSolo: true, symbol: "🌍", art: "minecraft-biome", audience: "minecraft", render: renderMinecraftGame, defaultSettings: minecraftDefaults["minecraft-biome"],
  },
  "minecraft-truth": {
    id: "minecraft-truth", name: "Minecraft czy kłamstwo?", description: "Oceń minecraftowe ciekawostki i sprawdź, kto zna prawdziwe mechaniki.", help: ["Wszyscy odpowiadają jednocześnie: Prawda albo Fałsz.", "Po zebraniu odpowiedzi pokazujemy właściwą odpowiedź i krótkie wyjaśnienie.", "To dobry tryb solo z wynikiem, ale działa też jako szybka rywalizacja."], allowReports: true, players: "1–8 osób", minPlayers: 1, maxPlayers: 8, supportsLobby: true, supportsSolo: true, symbol: "📖", art: "minecraft-truth", audience: "minecraft", collections: ["tiktok"], render: renderMinecraftGame, defaultSettings: minecraftDefaults["minecraft-truth"],
  },
  "minecraft-redstone": {
    id: "minecraft-redstone", name: "Awaria Redstone", description: "Napraw obwód, rozgryź mechanikę i zostań inżynierem ekipy.", help: ["W każdej rundzie dostajesz jedno pytanie logiczne o redstone.", "Wybierasz rozwiązanie spośród odpowiedzi, od podstawowych po eksperckie.", "Po odpowiedzi pokazujemy wyjaśnienie, żeby gra uczyła, a nie tylko punktowała."], allowReports: true, players: "1–8 osób", minPlayers: 1, maxPlayers: 8, supportsLobby: true, supportsSolo: true, symbol: "🔴", art: "minecraft-redstone", audience: "minecraft", render: renderMinecraftGame, defaultSettings: minecraftDefaults["minecraft-redstone"],
  },
  "board-zgadnij-kto": {
    id:"board-zgadnij-kto", name:"Zgadnij kto?", description:"Zadawaj pytania o zdjęcie, odwracaj karty i odkryj, kogo wylosował rywal.",
    help:["Każdy widzi swoją tajną kartę i zgaduje kartę przypisanego rywala.","W swojej turze zadaj pytanie, na które można odpowiedzieć tak lub nie. Jeśli szczegółu nie widać na zdjęciu, rywal może to zaznaczyć.","Klikaj karty, żeby odkładać wykluczone osoby. Możesz też powiększyć zdjęcie.","Pierwsze trafienie wygrywa mecz. Błędny typ kończy turę."],
    allowReports:true, players:"2–4 osoby", minPlayers:2, maxPlayers:4, supportsLobby:true, supportsSolo:false,
    symbol:"🕵️", art:"board-guess-people", audience:"board", render:renderBoardGame, defaultSettings:boardModeDefaults["board-zgadnij-kto"],
  },
  "board-chinczyk": {
    id:"board-chinczyk", name:"Chińczyk", description:"Rzucaj kostką, wyprowadzaj pionki i zbijaj rywali, zanim oni zrobią to samo.", help:["Rzuć kostką i wyprowadź pionek po wyrzuceniu szóstki.","Zbijaj pionki rywali, wracając je do bazy.","Wszystkie cztery pionki w domu oznaczają zwycięstwo."], allowReports:true, players:"2–4 osoby", minPlayers:2, maxPlayers:4, supportsLobby:true, supportsSolo:false, symbol:"🎲", art:"board-ludo", audience:"board", render:renderBoardGame, defaultSettings:boardModeDefaults["board-chinczyk"],
  },
  "board-slowotwor": {
    id:"board-slowotwor", name:"Słowotwór", description:"Układaj słowa z własnych liter i zbieraj punkty za najciekawsze zagrania.", help:["W swojej turze ułóż słowo wyłącznie z liter na stojaku.","Dłuższe słowa dają więcej punktów.","Po ustalonej liczbie kolejek wygrywa najlepszy słowny strateg."], allowReports:true, players:"2–4 osoby", minPlayers:2, maxPlayers:4, supportsLobby:true, supportsSolo:false, symbol:"🔤", art:"board-words", audience:"board", render:renderBoardGame, defaultSettings:boardModeDefaults["board-slowotwor"],
  },
  "board-statki": {
    id:"board-statki", name:"Statki", description:"Ukryj flotę, namierzaj pola przeciwnika i zatop wszystkie jego statki.", help:["Najpierw wybierz siedem pól dla swojej floty.","Następnie strzelaj naprzemiennie w planszę rywala.","Pierwszy kapitan, który trafi wszystkie pola, wygrywa."], allowReports:true, players:"2 osoby", minPlayers:2, maxPlayers:2, supportsLobby:true, supportsSolo:false, symbol:"🚢", art:"board-ships", audience:"board", render:renderBoardGame, defaultSettings:boardModeDefaults["board-statki"],
  },
  "board-reversi": {
    id:"board-reversi", name:"Reversi", description:"Otaczaj pionki przeciwnika i przejmuj planszę kawałek po kawałku.", help:["Kładź pionki tak, aby zamknąć linię pionków przeciwnika.","Zamknięte pionki zmieniają kolor.","Na koniec wygrywa osoba z większą liczbą pól."], allowReports:true, players:"2 osoby", minPlayers:2, maxPlayers:2, supportsLobby:true, supportsSolo:false, symbol:"⚫", art:"board-reversi", audience:"board", render:renderBoardGame, defaultSettings:boardModeDefaults["board-reversi"],
  },
  [chessMode]: {
    ...chessInfo, help:chessInfo.rules, symbol:"♞", audience:"board",
    allowReports:true, supportsLobby:true, supportsSolo:false, supportsBots:true,
    render:renderBoardGame, defaultSettings:boardModeDefaults[chessMode],
  },
  [letterTableMode]: {
    ...letterTableInfo, help:letterTableInfo.rules, symbol:letterTableInfo.icon, audience:"board",
    allowReports:true, supportsLobby:true, supportsSolo:false, supportsBots:false,
    render:renderBoardGame, defaultSettings:boardModeDefaults[letterTableMode],
  },
  "board-warcaby": {
    id:"board-warcaby", name:"Warcaby", description:"Planuj bicia, rób damki i zablokuj wszystkie pionki przeciwnika.", help:["Pionki poruszają się po ciemnych polach po skosie.","Bicie jest obowiązkowe, a dojście do końca robi damkę.","Wygrywa gracz, który zbije albo zablokuje rywala."], allowReports:true, players:"2 osoby", minPlayers:2, maxPlayers:2, supportsLobby:true, supportsSolo:false, symbol:"♟️", art:"board-checkers", audience:"board", render:renderBoardGame, defaultSettings:boardModeDefaults["board-warcaby"],
  },
  "board-cztery": {
    id:"board-cztery", name:"Cztery w rzędzie", description:"Wrzuć cztery pionki w jednej linii — poziomo, pionowo albo po skosie.", help:["Wybierz kolumnę, a pionek spadnie na najniższe wolne pole.","Układaj linie i blokuj ruchy przeciwnika.","Pierwsza linia czterech wygrywa."], allowReports:true, players:"2 osoby", minPlayers:2, maxPlayers:2, supportsLobby:true, supportsSolo:false, symbol:"🔴", art:"board-connect", audience:"board", render:renderBoardGame, defaultSettings:boardModeDefaults["board-cztery"],
  },
  "board-memory": {
    id:"board-memory", name:"Memory", description:"Odkrywaj pary, zapamiętuj położenie kart i zbuduj największy wynik.", help:["Odkryj dwie karty w swojej turze.","Trafiona para daje punkt i dodatkową kolejkę.","Po odkryciu wszystkich par wygrywa najwyższy wynik."], allowReports:true, players:"2–8 osób", minPlayers:2, maxPlayers:8, supportsLobby:true, supportsSolo:false, symbol:"🧠", art:"board-memory", audience:"board", render:renderBoardGame, defaultSettings:boardModeDefaults["board-memory"],
  },
  [cityCountryMode]: {
    id:cityCountryMode, name:"Państwa–miasta", description:"Wylosujcie literę i wpiszcie państwa, miasta oraz inne hasła. Najwięcej punktów dają odpowiedzi, których nikt nie powtórzył.",
    help:["Wszyscy dostają tę samą literę i wpisują po jednej odpowiedzi w każdej kategorii.", "Z włączonym STOP pierwszy pełny zestaw przyspiesza odliczanie do ×2, skracając pozostały czas o połowę.", "Sprawdźcie odpowiedzi razem. Unikalne dają 10 pkt, powtórzone 5 pkt, puste lub odrzucone 0 pkt."],
    players:"2–8 osób", minPlayers:2, maxPlayers:8, supportsLobby:true, supportsSolo:false, supportsBots:true, standardRoomOnly:true,
    symbol:"🔠", art:"city-country", audience:"board", releasedAt:"2026-11-29T20:45:19+01:00", render:renderCityCountry, defaultSettings:cityCountryDefaults,
  },
  [harborMode]: {
    libraryCategory:"other",
    ...harborInfo, players:"Solo · 2–4 osoby", help:harborInfo.rules, symbol:harborInfo.icon, audience:"board",
    art:"harbor", releasedAt:"2026-12-13T00:00:00+01:00", standardRoomOnly:true,
    supportsLobby:true, supportsSolo:true, soloModeId:harborMode, supportsBots:false, render:renderBoardGame, defaultSettings:boardModeDefaults[harborMode],
  },
  [studioMode]: {
    ...studioInfo, players:"2–5 osób", help:studioInfo.rules, symbol:studioInfo.icon, audience:"board",
    art:"studio-hasel", releasedAt:"2026-12-10T00:01:00+01:00", standardRoomOnly:true,
    supportsLobby:true, supportsSolo:false, supportsBots:true, render:renderBoardGame, defaultSettings:boardModeDefaults[studioMode],
  },
  [districtsMode]: {
    ...districtsInfo, players:"2–4 osoby", help:[districtsInfo.rules], symbol:districtsInfo.icon, audience:"board",
    art:"districts", releasedAt:"2026-12-10T00:00:00+01:00", standardRoomOnly:true,
    supportsLobby:true, supportsSolo:false, supportsBots:true, render:renderBoardGame, defaultSettings:boardModeDefaults[districtsMode],
  },
  [flashSketchMode]: {
    ...flashSketchInfo, help:flashSketchInfo.rules, symbol:flashSketchInfo.icon, audience:"board",
    releasedAt:"2026-12-09T00:26:00+01:00",
    standardRoomOnly:true, allowReports:true, supportsLobby:true, supportsSolo:false, render:renderBoardGame, defaultSettings:boardModeDefaults[flashSketchMode],
  },
  [bluffMode]: {
    ...bluffInfo, help:bluffInfo.rules, symbol:bluffInfo.icon, audience:"board",
    releasedAt:"2026-12-09T00:19:00+01:00",
    standardRoomOnly:true, allowReports:true, supportsLobby:true, supportsSolo:false, render:renderBoardGame, defaultSettings:boardModeDefaults[bluffMode],
  },
  [kitchenMode]: {
    ...kitchenInfo, help:kitchenInfo.rules, symbol:kitchenInfo.icon, audience:"board",
    releasedAt:"2026-12-17T00:00:00+01:00", standardRoomOnly:true, allowReports:true,
    supportsLobby:true, supportsSolo:false, soloPractice:true, supportsBots:true,
    render:renderBoardGame, defaultSettings:boardModeDefaults[kitchenMode],
  },
  [snakesMode]: {
    ...snakesInfo, help:snakesInfo.rules, symbol:snakesInfo.icon, audience:"board",
    releasedAt:"2026-12-09T00:06:07+01:00",
    allowReports:true, supportsLobby:true, supportsSolo:false, render:renderBoardGame, defaultSettings:boardModeDefaults[snakesMode],
  },
  [missingDeskMode]: {
    ...missingDeskInfo, help:missingDeskInfo.rules, symbol:missingDeskInfo.icon, audience:"board",
    releasedAt:"2026-12-08T23:54:08+01:00",
    allowReports:true, supportsLobby:true, supportsSolo:false, render:renderBoardGame, defaultSettings:boardModeDefaults[missingDeskMode],
  },
  [foldedStoryMode]: {
    ...foldedStoryInfo, help:foldedStoryInfo.rules, symbol:foldedStoryInfo.icon, audience:"board",
    releasedAt:"2026-12-08T23:46:22+01:00",
    standardRoomOnly:true, allowReports:true, supportsLobby:true, supportsSolo:false, render:renderBoardGame, defaultSettings:boardModeDefaults[foldedStoryMode],
  },
  [noYesMode]: {
    ...noYesInfo, help:noYesInfo.rules, symbol:noYesInfo.icon, audience:"board",
    releasedAt:"2026-12-08T23:40:07+01:00",
    allowReports:true, supportsLobby:true, supportsSolo:false, render:renderBoardGame, defaultSettings:boardModeDefaults[noYesMode],
  },
  [cupTossMode]: {
    ...cupTossInfo, help:cupTossInfo.rules, symbol:cupTossInfo.icon, audience:"board",
    releasedAt:"2026-12-08T23:33:48+01:00",
    allowReports:true, supportsLobby:true, supportsSolo:false, render:renderBoardGame, defaultSettings:boardModeDefaults[cupTossMode],
  },
  [capsMode]: {
    ...capsInfo, help:capsInfo.rules, symbol:capsInfo.icon, audience:"board",
    releasedAt:"2026-12-08T19:36:53+01:00",
    allowReports:true, supportsLobby:true, supportsSolo:false, render:renderBoardGame, defaultSettings:boardModeDefaults[capsMode],
  },
  [ticTacToeMode]: {
    ...ticTacToeInfo, help:ticTacToeInfo.rules, symbol:ticTacToeInfo.icon, audience:"board",
    releasedAt:"2026-12-08T19:31:19+01:00",
    allowReports:true, supportsLobby:true, supportsSolo:false, render:renderBoardGame, defaultSettings:boardModeDefaults[ticTacToeMode],
  },
  [dotsMode]: {
    ...dotsInfo, help:dotsInfo.rules, symbol:dotsInfo.icon, audience:"board",
    releasedAt:"2026-12-08T19:24:52+01:00",
    allowReports:true, supportsLobby:true, supportsSolo:false, render:renderBoardGame, defaultSettings:boardModeDefaults[dotsMode],
  },
  [squaresMode]: {
    ...squaresInfo, help:squaresInfo.rules, symbol:squaresInfo.icon, audience:"board",
    releasedAt:"2026-12-08T19:20:00+01:00",
    allowReports:true, supportsLobby:true, supportsSolo:false, render:renderBoardGame, defaultSettings:boardModeDefaults[squaresMode],
  },
  "board-domino": {
    id:"board-domino", name:"Domino", description:"Dokładaj kostki do łańcucha, dobieraj sprytnie i pozbądź się ręki jako pierwszy.", help:["Dokładaj kostkę do lewego albo prawego końca łańcucha.","Jeśli nie masz ruchu, dobierz kostkę z talii.","Gdy nikt nie może już zagrać, wygrywa najlżejsza ręka."], allowReports:true, players:"2–4 osoby", minPlayers:2, maxPlayers:4, supportsLobby:true, supportsSolo:false, symbol:"🁫", art:"board-domino", audience:"board", render:renderBoardGame, defaultSettings:boardModeDefaults["board-domino"],
  },
  "pojedynek-hitow": {
    id: "pojedynek-hitow", name: "Pojedynek hitów", description: "Wybierzcie piosenki pod wspólny temat i przekonajcie ekipę, który numer wygrywa.", help: ["Wszyscy wybierają po jednym utworze z wyszukiwarki — bez kopiowania linków.", "Po wyborze słuchacie krótkich podglądów i głosujecie na najlepszy numer.", "Każdy głos trafia na jedną piosenkę, a remis daje punkt wszystkim zwycięzcom.", "Po kilku rundach wygrywa osoba z największą liczbą punktów."], allowReports: true, players: "2-8 osób", minPlayers: 2, maxPlayers: 8, supportsLobby: true, supportsSolo: false, symbol: "🎵", art: "music-duel", audience: "music", collections: ["tiktok"], render: renderMusicDuelGame, defaultSettings: musicDuelDefaults,
  },
  "bitwa-hitow": {
    id: "bitwa-hitow", name: "Bitwa hitów", description: "Dwóch graczy wybiera numery, a reszta ekipy rozstrzyga, który hit jest lepszy.", help: ["W każdej rundzie losujemy dwóch muzycznych reprezentantów.", "Wybrani gracze wyszukują swoje piosenki, a pozostali słuchają obu propozycji.", "Publiczność głosuje na jeden numer; osoby wybierające piosenki nie głosują.", "Szanse niewylosowanych rosną z każdą rundą, więc każdy ma swoją kolej."], allowReports: true, players: "4-100 osób", minPlayers: 4, maxPlayers: 100, supportsLobby: true, supportsSolo: false, symbol: "🎶", art: "music-arena", audience: "music", collections: ["tiktok"], render: renderMusicArenaGame, defaultSettings: musicArenaDefaults,
  },
  "popularnosc-hitow": {
    id: "popularnosc-hitow", name: "Kto ma więcej?", description: "Porównujcie piosenki albo artystów i zgadnijcie, kto ma większą popularność.", help: ["W każdej rundzie widzicie dwie piosenki albo dwóch artystów z dużej bazy.", "Wybieracie, która opcja ma więcej wyświetleń lub miesięcznych słuchaczy.", "Liczby są ukryte do momentu ujawnienia, a każdy trafny wybór daje punkt.", "W trybie Reversed punkt zdobywa wybór z mniejszą liczbą. Możecie też zagrać solo ze streakiem."], allowReports: true, players: "2-8 osób", minPlayers: 2, maxPlayers: 8, supportsLobby: true, supportsSolo: true, soloModeId: "popularnosc-solo", symbol: "📈", art: "music-duel", audience: "music", collections: ["tiktok"], render: renderPopularityGame, defaultSettings: popularityDefaults,
  },
  "popularnosc-solo": {
    id: "popularnosc-solo", name: "Kto ma więcej? · Solo", description: "Zgaduj popularność piosenek lub artystów i buduj rekordową serię.", help: ["Porównujesz dwie opcje bez presji czasu.", "Możesz przełączać wyświetlenia, słuchaczy piosenek albo słuchaczy artystów.", "Po każdym wyborze od razu dostajesz następną parę, a jedna pomyłka kończy serię."], allowReports: false, players: "Tryb solo", minPlayers: 1, maxPlayers: 1, supportsLobby: false, supportsSolo: true, symbol: "🔥", art: "choice", audience: "music", hiddenFromLibrary: true, render: renderPopularitySolo, defaultSettings: popularityDefaults,
  },
  "dokoncz-tekst": {
    id: "dokoncz-tekst", name: "Dokończ tekst", description: "Posłuchaj śpiewanego wersu, a po zatrzymaniu wpisz jego kolejną linię i zbuduj serię trafień solo albo z ekipą.", help: ["W każdej rundzie słuchacie krótkiego preview piosenki.", "Tekst pojawia się razem ze śpiewem, a po kilku sekundach zatrzymuje się na pełnym poprzednim wersie.", "Poniżej widzisz blanki kolejnej linii i wpisujesz odpowiedź — liczy się każda poprawna litera.", "Możesz grać z ekipą albo uruchomić osobny tryb solo z rekordem i leaderboardem."], allowReports: true, players: "2-8 osób", minPlayers: 2, maxPlayers: 8, supportsLobby: true, supportsSolo: true, soloModeId: "dokoncz-tekst", symbol: "✍️", art: "music-lyrics", audience: "music", collections: ["tiktok"], render: renderLyricsGame, soloRender: renderLyricsSolo, defaultSettings: lyricsDefaults,
  },
  songspot: {
    id: "songspot", name: "Zgadnij utwór", description: "Rozpoznajcie tę samą piosenkę po krótkim fragmencie i zdobądźcie punkty za szybkość.", help: ["W pokoju wszyscy słuchają tego samego utworu i wpisują własną odpowiedź.", "Każda runda zaczyna się od 0,1 s i ma stałą sekwencję: 0,5 s, 2 s, 8 s oraz 15 s.", "Przycisk Skip przechodzi do następnego czasu tego samego utworu; dopiero Skip po 15 s kończy odsłuch.", "Po ostatniej rundzie zobaczycie pełne wyniki oraz zapis każdej piosenki i odpowiedzi."], allowReports: false, players: "2-8 osób", minPlayers: 2, maxPlayers: 8, supportsLobby: true, supportsSolo: true, soloModeId: "songspot-solo", symbol: "🎧", art: "music-songspot", audience: "music", collections: ["tiktok"], render: renderSongSpotGame, defaultSettings: songSpotDefaults,
  },
  [musicReflexMode]: {
    id:musicReflexMode, name:"Muzyczny refleks", description:"Posłuchaj fragmentu i wybierz właściwy tytuł spośród czterech. Im szybsze trafienie, tym więcej punktów.",
    help:["Wszyscy słuchają tego samego fragmentu i widzą cztery tytuły z wykonawcami.","Masz jeden wybór na rundę. Trafienie daje od 100 do 1000 pkt, zależnie od czasu.","Zagraj solo albo w pokoju. Wybierz polskie, globalne lub mieszane hity."],
    players:"2–8 osób", minPlayers:2, maxPlayers:8, supportsLobby:true, supportsSolo:true, soloModeId:musicReflexSoloMode, supportsBots:false, standardRoomOnly:true,
    symbol:"🎚️", art:"music-reflex", audience:"music", releasedAt:"2026-12-14T00:00:00+01:00", render:renderMusicReflexGame, defaultSettings:musicReflexDefaults,
  },
  [musicReflexSoloMode]: {
    id:musicReflexSoloMode, name:"Muzyczny refleks · Solo", players:"Tryb solo", minPlayers:1, maxPlayers:1,
    supportsLobby:false, supportsSolo:true, hiddenFromLibrary:true, symbol:"🎚️", audience:"music", defaultSettings:musicReflexDefaults,
  },
  "playlista-cup": {
    id: "playlista-cup", name: "Turniej hitów", description: "Losuj 8–128 piosenek, odsłuchaj każdą parę i wybieraj zwycięzców aż do finału.",
    help: ["Wybierz 8, 16, 32, 64 lub 128 losowych utworów i pulę polską, globalną albo mieszaną.", "Długość każdego odsłuchu możesz ustawić na 5, 10, 15, 20 lub 30 sekund.", "Przy każdym zestawie zobaczysz szacowany czas gry; duże turnieje mają ostrzeżenia.", "Wybieraj zwycięzców kolejnych par aż do finału. Podsumowanie pokazuje wszystkie wybory."],
    allowReports: false, players: "Tryb solo", minPlayers: 1, maxPlayers: 1, supportsLobby: false, supportsSolo: true,
    symbol: "🏆", art: "music-arena", audience: "music", render: renderPlaylistTournament, soloRender: renderPlaylistTournament, defaultSettings: {},
  },
  "songspot-solo": {
    id: "songspot-solo", name: "Zgadnij utwór · Solo", description: "Rozpoznaj piosenkę po krótkim preview i buduj streak.", help: ["Każdy utwór zaczyna się od 0,1 s, a potem możesz przechodzić do 0,5 s, 2 s, 8 s i 15 s.", "Każdy próg możesz odtwarzać wielokrotnie — Skip przechodzi do następnego czasu tego samego utworu.", "Skip na ostatnim progu albo błędna odpowiedź kończy serię, a trafienie prowadzi do następnej rundy.", "Dostępne są osobne katalogi globalny i polski."], allowReports: false, players: "Tryb solo", minPlayers: 1, maxPlayers: 1, supportsLobby: false, supportsSolo: true, symbol: "🎧", art: "music-songspot", audience: "music", hiddenFromLibrary: true, render: renderSongSpotSolo, soloRender: renderSongSpotSolo, defaultSettings: songSpotDefaults,
  },
};

export const gamesList = Object.values(gamesRegistry);

export function getGameMode(id) {
  return gamesRegistry[id] || gamesRegistry.udowodnij;
}
