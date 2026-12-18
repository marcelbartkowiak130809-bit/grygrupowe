import { avatarHtml, escapeHtml, resultPlayerMiniHtml } from "./utils.js?v=20261217-10";
import { isMusicTrackInRegion, musicCategories, musicPreviewCatalog, musicRegionLabel, musicRegionOptions, musicRegionPicker } from "./music.js?v=20261217-10";
import { Audio } from "./audio.js?v=20261213-3";

import { lyricsPreviewSync } from '../content/lyricsPreviewSync.js?v=20261214-8';
import { validLyricsSync, lyricsVisibleWordCount } from './lyricsSync.js?v=20261117-10';

export const lyricsDefaults = { rounds: 5, audioSeconds: 8, answerTime: 30, category: "all", region: "global" };
const MIN_AUDIO_SECONDS = 4;
const MAX_AUDIO_SECONDS = 12;
const MIN_ANSWER_SECONDS = 15;
const MAX_ANSWER_SECONDS = 60;
const object = value => value && typeof value === "object" && !Array.isArray(value) ? value : {};
const array = value => Array.isArray(value) ? value : [];
const clean = (value, max = 180) => String(value || "").trim().slice(0, max);
const clamp = (value, min, max, fallback) => Math.max(min, Math.min(max, Number(value) || fallback));
const deadline = seconds => Date.now() + Math.max(5, Number(seconds) || 30) * 1000;
const unique = list => [...new Set(array(list).map(String).filter(Boolean))];
const normalizeLetters = value => String(value || "")
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .toLocaleLowerCase("pl-PL")
  .replace(/[^a-z0-9]/g, "");
const safeCategory = value => musicCategories.some(([id]) => id === value) ? value : "all";
const safeRegion = value => value === "polish" ? "polish" : "global";
const categoryLabel = value => musicCategories.find(([id]) => id === value)?.[1] || "Wszystko";

// Krótkie fragmenty demonstracyjne prowadzące do znanych previewów.
// Właściwa baza może być później rozszerzana o fragmenty, do których właściciel
// aplikacji ma prawa. Każdy wpis jest celowo krótki, żeby gra nie wyświetlała
// pełnych tekstów utworów.
const lyricSeeds = [
  ["lyrics-blinding-lights", "fallback-0", "I said, ooh, I'm blinded by the lights", ["all", "bangers", "pop", "viral", "2020s"]],
  ["lyrics-as-it-was", "fallback-1", "You know it's not the same as it was", ["all", "pop", "nostalgia", "2020s", "2022"]],
  ["lyrics-flowers", "fallback-3", "I can buy myself flowers", ["all", "pop", "confidence", "2020s", "2023"]],
  ["lyrics-shape-of-you", "fallback-4", "I'm in love with the shape of you", ["all", "pop", "romantic", "2010s", "2017"]],
  ["lyrics-bad-guy", "fallback-5", "So you're a tough guy", ["all", "pop", "dark", "viral", "2010s"]],
  ["lyrics-wake-me-up", "fallback-6", "Wake me up when it's all over", ["all", "dance", "energy", "2010s", "2013"]],
  ["lyrics-mr-brightside", "fallback-7", "It started out with a kiss", ["all", "rock", "bangers", "nostalgia", "2000s"]],
  ["lyrics-believer", "fallback-8", "You made me a believer", ["all", "rock", "energy", "motivation", "2010s"]],
  ["lyrics-one-more-time", "fallback-9", "One more time, we're gonna celebrate", ["all", "electronic", "party", "dance", "2000s"]],
  ["lyrics-rolling-in-the-deep", "fallback-10", "We could have had it all", ["all", "pop", "sad", "2010s", "2011"]],
  ["lyrics-uptown-funk", "fallback-11", "Don't believe me just watch", ["all", "funk", "party", "viral", "2010s"]],
  ["lyrics-starboy", "fallback-13", "I'm tryna put you in the worst mood", ["all", "rap", "dark", "2010s", "2016"]],
  ["lyrics-cruel-summer", "fallback-14", "It's new, the shape of your body", ["all", "pop", "summer", "romantic", "2010s"]],
  ["lyrics-dance-monkey", "fallback-15", "They say, oh my God, I see the way", ["all", "pop", "dance", "viral", "2010s"]],
  ["lyrics-someone-you-loved", "fallback-16", "Now the day bleeds into nightfall", ["all", "pop", "sad", "2010s", "2019"]],
  ["lyrics-perfect", "fallback-17", "I found a love for me", ["all", "pop", "romantic", "2010s", "2017"]],
  ["lyrics-counting-stars", "fallback-18", "Lately, I've been losing sleep", ["all", "pop", "rock", "energy", "2010s"]],
  ["lyrics-cheap-thrills", "fallback-19", "I love cheap thrills", ["all", "pop", "dance", "party", "2010s"]],
  ["lyrics-chandelier", "fallback-20", "I'm gonna swing from the chandelier", ["all", "pop", "sad", "2010s", "2014"]],
  ["lyrics-firework", "fallback-21", "Do you ever feel like a plastic bag", ["all", "pop", "energy", "motivation", "2010s"]],
  ["lyrics-roar", "fallback-22", "I got the eye of the tiger", ["all", "pop", "energy", "motivation", "2010s"]],
  ["lyrics-halo", "fallback-23", "Everywhere I'm looking now", ["all", "pop", "romantic", "2000s", "2009"]],
  ["lyrics-someone-like-you", "fallback-24", "Never mind, I'll find someone like you", ["all", "pop", "sad", "2010s", "2011"]],
  ["lyrics-hello", "fallback-25", "Hello from the other side", ["all", "pop", "sad", "2010s", "2015"]],
  ["lyrics-faded", "fallback-26", "Where are you now? Atlantis", ["all", "electronic", "dark", "2010s", "2015"]],
  ["lyrics-closer", "fallback-27", "So baby pull me closer", ["all", "pop", "dance", "romantic", "2010s"]],
  ["lyrics-something-just-like-this", "fallback-28", "I've been reading books of old", ["all", "pop", "electronic", "energy", "2010s"]],
  ["lyrics-my-universe", "fallback-29", "You are my universe", ["all", "pop", "romantic", "2020s", "2021"]],
  ["lyrics-yellow", "fallback-30", "Look at the stars", ["all", "rock", "romantic", "2000s", "2000"]],
  ["lyrics-summertime-sadness", "fallback-31", "Kiss me hard before you go", ["all", "pop", "sad", "summer", "2010s"]],
  ["lyrics-video-games", "fallback-32", "It's you, it's you, it's all for you", ["all", "pop", "sad", "romantic", "2010s"]],
  ["lyrics-one-dance", "fallback-33", "Baby, I like your style", ["all", "rap", "dance", "party", "2010s"]],
  ["lyrics-circles", "fallback-34", "Seasons change and our love went cold", ["all", "pop", "sad", "2010s", "2019"]],
  ["lyrics-levitating", "fallback-2", "If you wanna run away with me", ["all", "pop", "dance", "energy", "2020s"]],
  ["lyrics-houdini", "fallback-12", "I'll come and I'll go", ["all", "pop", "dance", "viral", "2020s"]],
  ["lyrics-espresso", "fallback-35", "I'm working late, 'cause I'm a singer", ["all", "pop", "dance", "viral", "2020s", "2024"]],
  ["lyrics-die-with-a-smile", "fallback-36", "If the world was ending, I'd wanna be next", ["all", "pop", "romantic", "sad", "2020s", "2024"]],
  ["lyrics-apt", "fallback-37", "Uh-huh, you and me", ["all", "pop", "dance", "viral", "2020s", "2024"]],
  ["lyrics-birds-of-a-feather", "fallback-38", "I want you to stay", ["all", "pop", "romantic", "sad", "2020s", "2024"]],
  ["lyrics-beautiful-things", "fallback-39", "Please don't take these beautiful things", ["all", "pop", "sad", "2020s", "2024"]],
  ["lyrics-drivers-license", "fallback-40", "I got my driver's license last week", ["all", "pop", "sad", "2020s", "2021"]],
  ["lyrics-watermelon-sugar", "fallback-41", "Tastes like strawberries on a summer evenin'", ["all", "pop", "summer", "2020s", "2020"]],
  ["lyrics-heat-waves", "fallback-42", "Sometimes all I think about is you", ["all", "pop", "electronic", "sad", "2020s", "2021"]],
  ["lyrics-sweater-weather", "fallback-43", "And all I am is a man", ["all", "pop", "romantic", "2010s", "2013"]],
  ["lyrics-somebody-that-i-used-to-know", "fallback-44", "But you didn't have to cut me off", ["all", "pop", "sad", "nostalgia", "2010s", "2012"]],
  ["lyrics-take-on-me", "fallback-45", "Take on me, take me on", ["all", "pop", "rock", "nostalgia", "1980s", "1985"]],
  ["lyrics-billie-jean", "fallback-46", "Billie Jean is not my lover", ["all", "pop", "dance", "nostalgia", "1980s", "1982"]],
  ["lyrics-smells-like-teen-spirit", "fallback-47", "With the lights out, it's less dangerous", ["all", "rock", "dark", "nostalgia", "1990s", "1991"]],
  ["lyrics-dont-stop-me-now", "fallback-48", "I'm having such a good time", ["all", "rock", "party", "energy", "1970s", "1978"]],
  ["lyrics-the-nights", "fallback-49", "He said one day you'll leave this world behind", ["all", "dance", "energy", "motivation", "2010s", "2014"]],
  ["lyrics-titanium", "fallback-50", "I'm bulletproof, nothing to lose", ["all", "dance", "energy", "motivation", "2010s", "2011"]],
  ["lyrics-havana", "fallback-51", "Havana, ooh na-na", ["all", "pop", "dance", "party", "2010s", "2017"]],
  ["lyrics-anti-hero", "fallback-52", "It's me, hi, I'm the problem, it's me", ["all", "pop", "dark", "viral", "2020s", "2022"]],
  ["lyrics-bad-habit", "fallback-53", "I wish I knew you wanted me", ["all", "pop", "romantic", "2020s", "2022"]],
  ["lyrics-ordinary", "fallback-56", "They say the world's gonna end", ["all", "pop", "viral", "2020s", "2024"]],
  ["lyrics-taste", "fallback-57", "I leave quite an impression", ["all", "pop", "viral", "2020s", "2024"]],
  ["lyrics-good-luck-babe", "fallback-58", "You'd have to stop the world", ["all", "pop", "sad", "viral", "2020s", "2024"]],
  ["lyrics-i-had-some-help", "fallback-59", "You thought I'd never do it", ["all", "pop", "party", "viral", "2020s", "2024"]],
  ["lyrics-seven-rings", "fallback-65", "I see it, I like it, I want it, I got it", ["all", "pop", "party", "confidence", "2010s", "2019"]],
  ["lyrics-one-last-time", "fallback-66", "So one last time, I need to be the one", ["all", "pop", "romantic", "sad", "2010s", "2015"]],
  ["lyrics-thank-u-next", "fallback-67", "Thank you, next", ["all", "pop", "confidence", "viral", "2010s", "2019"]],
  ["lyrics-positions", "fallback-68", "Heaven sent you to me", ["all", "pop", "romantic", "2020s", "2020"]],
  ["lyrics-no-tears-left-to-cry", "fallback-69", "I'm pickin' it up", ["all", "pop", "dance", "energy", "2010s", "2018"]],
  ["lyrics-woman", "fallback-70", "Let me be your woman", ["all", "pop", "confidence", "2020s", "2021"]],
  ["lyrics-kiss-me-more", "fallback-71", "Can you kiss me more?", ["all", "pop", "romantic", "viral", "2020s", "2021"]],
  ["lyrics-streets", "fallback-72", "I've been goin' through it", ["all", "rap", "sad", "2020s", "2021"]],
  ["lyrics-paint-the-town-red", "fallback-73", "Mmm, she's the devil", ["all", "rap", "dark", "viral", "2020s", "2023"]],
  ["lyrics-agora-hills", "fallback-74", "Kiss me out in the street", ["all", "rap", "romantic", "2020s", "2023"]],
  ["lyrics-say-so", "fallback-75", "Why don't you say so?", ["all", "pop", "dance", "viral", "2020s", "2020"]],
  ["lyrics-need-to-know", "fallback-76", "I need to know", ["all", "rap", "dark", "2020s", "2021"]],
  ["lyrics-you-right", "fallback-77", "I got a man, but I want you", ["all", "rap", "romantic", "2020s", "2021"]],
  ["lyrics-poker-face", "fallback-78", "Can't read my, can't read my", ["all", "pop", "dance", "party", "2000s", "2008"]],
  ["lyrics-just-dance", "fallback-79", "Just dance, gonna be okay", ["all", "pop", "dance", "party", "2000s", "2008"]],
  ["lyrics-bad-romance", "fallback-80", "I want your love", ["all", "pop", "dance", "dark", "2000s", "2009"]],
  ["lyrics-paparazzi", "fallback-81", "I'm your biggest fan", ["all", "pop", "romantic", "2000s", "2009"]],
  ["lyrics-shallow", "fallback-82", "I'm off the deep end", ["all", "pop", "romantic", "sad", "2010s", "2018"]],
  ["lyrics-abracadabra", "fallback-83", "Abracadabra, amor-ooh-na-na", ["all", "pop", "dance", "viral", "2020s", "2025"]],
  ["lyrics-always-remember-us-this-way", "fallback-84", "When the sun goes down", ["all", "pop", "romantic", "sad", "2010s", "2018"]],
  ["lyrics-telephone", "fallback-85", "Stop callin', stop callin'", ["all", "pop", "dance", "party", "2000s", "2010"]],
  ["lyrics-selena-same-old-love", "itunes-1440839641", "I'm so sick of that same old love", ["all", "pop", "breakup", "2010s", "2015"]],
  ["lyrics-selena-love-you-like-a-love-song", "itunes-1440619218", "I, I love you like a love song, baby", ["all", "pop", "romantic", "2010s", "2011"]],
  ["lyrics-selena-lose-you-to-love-me", "itunes-1506661712", "I saw the signs and I ignored it", ["all", "pop", "breakup", "sad", "2020s", "2019"]],
  ["lyrics-selena-hands-to-myself", "itunes-1440839635", "Can't keep my hands to myself", ["all", "pop", "romantic", "2010s", "2015"]],
  ["lyrics-selena-heart-wants", "itunes-1440502294", "The heart wants what it wants", ["all", "pop", "sad", "2010s", "2014"]],
  ["lyrics-selena-back-to-you", "itunes-1381915969", "Took you like a shot", ["all", "pop", "romantic", "2010s", "2018"]],
  ["lyrics-selena-wolves", "itunes-1445055017", "I've been running through the jungle", ["all", "pop", "dance", "dark", "2010s", "2017"]],
  ["lyrics-selena-it-aint-me", "itunes-1205671288", "I had a dream", ["all", "pop", "dance", "sad", "2010s", "2017"]],
  ["lyrics-selena-rare", "itunes-1488413283", "Baby, you've got nothing to prove", ["all", "pop", "confidence", "2020s", "2020"]],
  ["lyrics-selena-single-soon", "itunes-1703517719", "Should I do it on the phone", ["all", "pop", "party", "2020s", "2023"]],
  ["lyrics-pl-ale-jazz", "polish-6", "Ale jazz, ale jazz", ["all", "polish", "pop", "party"]],
  ["lyrics-pl-szampan", "polish-7", "A ja mam w sobie szampan", ["all", "polish", "pop", "party"]],
  ["lyrics-pl-melodia", "polish-8", "To jest moja melodia", ["all", "polish", "pop"]],
  ["lyrics-pl-malomiast", "polish-14", "Małomiasteczkowy styl", ["all", "polish", "pop"]],
  ["lyrics-pl-nie-ma-fal", "polish-15", "Nie ma fal, nie ma fal", ["all", "polish", "pop"]],
  ["lyrics-pl-trojkaty", "polish-16", "Trójkąty i kwadraty", ["all", "polish", "pop"]],
  ["lyrics-pl-pastempomat", "polish-17", "W aucie mam pastempomat", ["all", "polish", "pop"]],
  ["lyrics-pl-deszcz", "polish-20", "Pada deszcz na betonie", ["all", "polish", "rap", "rain"]],
  ["lyrics-pl-nostalgia", "polish-21", "Nostalgia, nostalgia", ["all", "polish", "rap", "sad"]],
  ["lyrics-pl-candy", "polish-27", "To nie jest candy", ["all", "polish", "rap"]],
  ["lyrics-pl-patointeligencja", "polish-33", "Patointeligencja", ["all", "polish", "rap"]],
  ["lyrics-pl-szklanki", "polish-51", "Znowu pełne szklanki", ["all", "polish", "party", "pop"]],
  ["lyrics-pl-jezyk", "polish-57", "Jeżyk, jeżyk", ["all", "polish", "rap"]],
  ["lyrics-pl-molly", "polish-60", "Molly, Molly", ["all", "polish", "rap", "night"]],
  ["lyrics-pl-jestem-bogiem", "polish-62", "Jestem Bogiem, uświadom to sobie", ["all", "polish", "rap"]],
  ["lyrics-pl-zlote-bloki", "polish-65", "Złote bloki, złote bloki", ["all", "polish", "pop"]],
  ["lyrics-pl-hej-hej", "polish-67", "Hej hej, czy Ty wiesz", ["all", "polish", "pop"]],
  ["lyrics-pl-male-rzeczy", "polish-68", "Cieszmy się z małych rzeczy", ["all", "polish", "pop", "comfort"]],
  ["lyrics-pl-radio-hello", "polish-70", "Radio Hello", ["all", "polish", "party"]],
  ["lyrics-pl-dzaga", "polish-72", "Dżaga, Dżaga", ["all", "polish", "pop"]],
  ["lyrics-pl-nie-plakaj", "polish-74", "Nie płacz Ewka", ["all", "polish", "rock", "nostalgia"]],
  ["lyrics-pl-mniej-niz-zero", "polish-75", "Mniej niż zero", ["all", "polish", "rock", "nostalgia"]],
  ["lyrics-pl-dlugosc", "polish-77", "Długość dźwięku samotności", ["all", "polish", "rock", "sad"]],
  ["lyrics-pl-zanim-pojde", "polish-78", "Miłość to nie pluszowy miś", ["all", "polish", "rock", "sad"]],
  ["lyrics-pl-arahja", "polish-79", "Arahja, Arahja", ["all", "polish", "rock"]],
  ["lyrics-pl-gdy-nie-ma", "polish-80", "Gdy nie ma dzieci, to...", ["all", "polish", "party", "rock"]],
  ["lyrics-pl-kocham-cie", "polish-81", "Kocham Cię, kochanie moje", ["all", "polish", "romantic"]],
  ["lyrics-pl-poczatek", "polish-86", "Wynoszę się stąd", ["all", "polish", "pop", "motivation"]],
  ["lyrics-pl-solo", "polish-87", "I never needed you to be my hero", ["all", "polish", "pop", "viral"]],
  ["lyrics-pl-my-slowianie", "polish-90", "My Słowianie wiemy jak", ["all", "polish", "party"]],
  ["lyrics-pl-dzis", "polish-93", "Dziś późno pójdę spać", ["all", "polish", "cozy", "night"]],
  ["lyrics-pl-ostatni-raz", "polish-95", "Ostatni raz zatańczysz ze mną", ["all", "polish", "romantic"]],
  ["lyrics-pl-biala-armia", "polish-101", "Biała armia", ["all", "polish", "rock"]],
  ["lyrics-pl-dmuchawce", "polish-102", "Dmuchawce, latawce, wiatr", ["all", "polish", "nostalgia"]],
  ["lyrics-pl-jest-taki-dzien", "polish-103", "Jest taki dzień, bardzo ciepły", ["all", "polish", "christmas"]],
  ["lyrics-pl-baska", "polish-113", "Baśka miała fajny biust", ["all", "polish", "rock", "nostalgia"]],
  ["lyrics-dec-jingle", "itunes-1358462132", "", ["all","christmas"]],
  ["lyrics-dec-buble", "itunes-669854831", "", ["all","christmas"]],
  ["lyrics-dec-dean", "itunes-1440830243", "", ["all","christmas"]],
  ["lyrics-dec-dzien", "itunes-1062831230", "", ["all","polish","christmas"]],
  ["lyrics-dec-kulig", "itunes-1066512620", "", ["all","polish","christmas"]],
  ["lyrics-dec-podsiadlo", "itunes-6839271048", "", ["all","polish","pop","2020s","2026"]],
];

// Pary są niezależne od siebie: previousLine jest ostatnią pełną linią,
// którą gracz słyszy, a answer jest kolejną linią ukrytą pod blankami.
// Dzięki temu wyświetlenie kontekstu nie może zdradzić odpowiedzi.
const lyricPairs = {
  "lyrics-blinding-lights": { previousLine: "I can't see clearly when you're gone", answer: "I said, ooh, I'm blinded by the lights" },
  "lyrics-one-more-time": { previousLine: "One more time", answer: "We're gonna celebrate" },
  "lyrics-as-it-was": { previousLine: "In this world, it's just us", answer: "You know it's not the same as it was" },
  "lyrics-flowers": { previousLine: "Started to cry, but then remembered I", answer: "I can buy myself flowers" },
  "lyrics-shape-of-you": { previousLine: "Come, come on now, follow my lead", answer: "I'm in love with the shape of you" },
  "lyrics-bad-guy": { previousLine: "My soul? So cynical", answer: "So you're a tough guy" },
  "lyrics-wake-me-up": { previousLine: "Well, that's fine by me", answer: "So wake me up when it's all over" },
  "lyrics-mr-brightside": { previousLine: "Gotta, gotta be down because I want it all", answer: "It started out with a kiss, how did it end up like this?" },
  "lyrics-believer": { previousLine: "Seeing the beauty through the", answer: "Pain, you made me a, you made me a believer, believer" },
  "lyrics-rolling-in-the-deep": { contextLines: ["The scars of your love remind me of us", "They keep me thinking that we almost had it all"], previousLine: "There's a fire starting in my heart", answer: "Reaching a fever pitch, it's bringing me out the dark" },
  "lyrics-uptown-funk": { previousLine: "Saturday night, and we in the spot", answer: "Don't believe me, just watch, come on!" },
  "lyrics-starboy": { previousLine: "I'm tryna put you in the worst mood, ah", answer: "P1 cleaner than your church shoes, ah" },
  "lyrics-cruel-summer": { previousLine: "What doesn't kill me makes me want you more", answer: "And it's new, the shape of your body" },
  "lyrics-dance-monkey": { previousLine: "They say, \"Oh my God, I see the way you shine", answer: "Take your hands, my dear, and place them both in mine\"" },
  "lyrics-someone-you-loved": { previousLine: "I guess I kinda liked the way you numbed all the pain", answer: "Now the day bleeds into nightfall" },
  "lyrics-perfect": { previousLine: "I found a love, for me", answer: "Darling, just dive right in and follow my lead" },
  "lyrics-counting-stars": { previousLine: "I feel something so right", answer: "Doing the wrong thing" },
  "lyrics-cheap-thrills": { previousLine: "Baby, I don't need dollar bills to have fun tonight", answer: "I love cheap thrills" },
  "lyrics-chandelier": { previousLine: "Throw 'em back 'til I lose count", answer: "I'm gonna swing from the chandelier" },
  "lyrics-firework": { previousLine: "Do you ever feel like a plastic bag", answer: "Drifting through the wind, wanting to start again?" },
  "lyrics-roar": { previousLine: "I see it all, I see it now", answer: "I got the eye of the tiger, a fighter" },
  "lyrics-halo": { previousLine: "Remember those walls I built?", answer: "Well, baby, they're tumbling down" },
  "lyrics-someone-like-you": { previousLine: "That, for me, it isn't over", answer: "Never mind, I'll find someone like you" },
  "lyrics-hello": { previousLine: "And a million miles", answer: "Hello from the other side" },
  "lyrics-faded": { previousLine: "Alive", answer: "Where are you now?" },
  "lyrics-closer": { previousLine: "No, I-I-I can't stop", answer: "So, baby, pull me closer" },
  "lyrics-something-just-like-this": { previousLine: "I've been reading books of old", answer: "The legends and the myths" },
  "lyrics-my-universe": { previousLine: "You (you), you are (you are) my universe", answer: "And I (I) just want (just want) to put you first" },
  "lyrics-yellow": { previousLine: "Look at the stars", answer: "Look how they shine for you" },
  "lyrics-summertime-sadness": { previousLine: "Kiss me hard before you go", answer: "Summertime sadness" },
  "lyrics-video-games": { previousLine: "Go play a video game", answer: "It's you, it's you, it's all for you" },
  "lyrics-one-dance": { previousLine: "Baby, I like your style", answer: "Grips on your waist" },
  "lyrics-circles": { previousLine: "We do this every time", answer: "Seasons change and our love went cold" },
  "lyrics-levitating": { previousLine: "If you wanna run away with me, I know a galaxy", answer: "And I can take you for a ride" },
  "lyrics-houdini": { previousLine: "Okay (mmm)", answer: "I come and I go" },
  "lyrics-espresso": { previousLine: "Is it that sweet? I guess so", answer: "I'm working late 'cause I'm a singer" },
  "lyrics-die-with-a-smile": { previousLine: "Like it's the last night", answer: "If the world was ending, I'd wanna be next to you" },
  "lyrics-apt": { previousLine: "(채영이가 좋아하는 랜덤게임)", answer: "(랜덤게임, game start!)" },
  "lyrics-birds-of-a-feather": { previousLine: "I want you to stay", answer: "'Til I'm in the grave" },
  "lyrics-beautiful-things": { previousLine: "I want you, I need you, oh God", answer: "Don't take" },
  "lyrics-drivers-license": { previousLine: "I got my driver's license last week", answer: "Just like we always talked about" },
  "lyrics-watermelon-sugar": { previousLine: "Tastes like strawberries", answer: "On a summer evenin'" },
  "lyrics-heat-waves": { previousLine: "Heat, heat waves, I'm swimmin' in a-", answer: "Sometimes all I think about is you" },
  "lyrics-sweater-weather": { previousLine: "And all I am is a man", answer: "I want the world in my hands" },
  "lyrics-somebody-that-i-used-to-know": { previousLine: "But I'll admit that I was glad it was over", answer: "But you didn't have to cut me off" },
  "lyrics-take-on-me": { previousLine: "We're talking away", answer: "I don't know what I'm to say" },
  "lyrics-billie-jean": { previousLine: "And be careful of what you do 'cause the lie becomes the truth\\\"", answer: "Billie Jean is not my lover" },
  "lyrics-smells-like-teen-spirit": { previousLine: "Hello, hello, hello", answer: "With the lights out, it's less dangerous" },
  "lyrics-dont-stop-me-now": { previousLine: "(Don't stop me now)", answer: "I'm having such a good time" },
  "lyrics-the-nights": { previousLine: "Think of me if ever you're afraid\\\"", answer: "He said, \\\"One day, you'll leave this world behind" },
  "lyrics-titanium": { previousLine: "Shoot me down, but I get up", answer: "I'm bulletproof, nothing to lose" },
  "lyrics-havana": { previousLine: "Hey", answer: "Havana, ooh na-na (ayy)" },
  "lyrics-anti-hero": { previousLine: "For the last time", answer: "It's me" },
  "lyrics-bad-habit": { previousLine: "I wish I knew you—", answer: "Wanted me" },
  "lyrics-ordinary": { previousLine: "They say, \\\"The holy water's watered down", answer: "And this town's lost its faith" },
  "lyrics-taste": { previousLine: "Oh, I leave quite an impression", answer: "Five feet to be exact" },
  "lyrics-good-luck-babe": { previousLine: "Well, good luck, babe! (Well, good luck!)", answer: "You'd have to stop the world just to stop the feeling" },
  "lyrics-i-had-some-help": { previousLine: "You got a lotta nerve, don't you, baby?", answer: "I only hit the curb 'cause you made me" },
  "lyrics-seven-rings": { previousLine: "You like my hair? Gee, thanks, just bought it", answer: "I see it, I like it, I want it, I got it (yeah)" },
  "lyrics-one-last-time": { previousLine: "But I got nothin' here without you", answer: "So one last time" },
  "lyrics-thank-u-next": { previousLine: "And for that, I say", answer: "Thank you, next (next)" },
  "lyrics-positions": { previousLine: "Heaven sent you to me", answer: "I'm just hoping I don't repeat history" },
  "lyrics-no-tears-left-to-cry": { previousLine: "Ain't got no tears left to cry", answer: "So I'm pickin' it up, pickin' it up" },
  "lyrics-woman": { previousLine: "I can't be your lady, I'mma be a motherfucker", answer: "Let me be your woman" },
  "lyrics-kiss-me-more": { previousLine: "But I need your lips on mine", answer: "Can you kiss me more?" },
  "lyrics-streets": { previousLine: "I've been going through some things (oh)", answer: "I struggle with my inner man (yeah, yeah)" },
  "lyrics-paint-the-town-red": { previousLine: "By", answer: "Walk on by" },
  "lyrics-agora-hills": { previousLine: "Yeah, yeah", answer: "Kissing, I hope they caught us" },
  "lyrics-say-so": { previousLine: "Day to night to morning, keep with me in the moment", answer: "I'd let you had I known it, why don't you say so?" },
  "lyrics-need-to-know": { previousLine: "Yeah-yeah, oh-whoa-whoa (oh, ooh, mmm)", answer: "Baby, I need to know, mmm (yeah, need to know)" },
  "lyrics-you-right": { previousLine: "(Gotta let him know)", answer: "I got a man but I want you" },
  "lyrics-poker-face": { previousLine: "I'll get him hot, show him what I got", answer: "Can't read my, can't read my" },
  "lyrics-just-dance": { previousLine: "I can't remember, but it's alright, a-alright", answer: "Just dance" },
  "lyrics-bad-romance": { previousLine: "I want your everything as long as it's free", answer: "I want your love" },
  "lyrics-paparazzi": { previousLine: "'Cause you know that, baby, I", answer: "I'm your biggest fan" },
  "lyrics-shallow": { previousLine: "And in the bad times, I fear myself", answer: "I'm off the deep end, watch as I dive in" },
  "lyrics-abracadabra": { previousLine: "It's time to cast your spell on the night", answer: "Abracadabra, amor-ooh-na-na" },
  "lyrics-always-remember-us-this-way": { previousLine: "Every time we say goodbye, baby, it hurts", answer: "When the sun goes down" },
  "lyrics-telephone": { previousLine: "Hello, hello, baby", answer: "You called, I can't hear a thing" },
  "lyrics-selena-same-old-love": { previousLine: "I'm so sick of that same old love", answer: "That shit, it tears me up" },
  "lyrics-selena-love-you-like-a-love-song": { previousLine: "I, I love you like a love song, baby", answer: "And I keep hitting repeat" },
  "lyrics-selena-lose-you-to-love-me": { previousLine: "I saw the signs and I ignored it", answer: "Rose colored glasses all distorted" },
  "lyrics-selena-hands-to-myself": { previousLine: "Can't keep my hands to myself", answer: "No matter how hard I'm trying to" },
  "lyrics-selena-heart-wants": { previousLine: "The heart wants what it wants", answer: "There's no logic to your love" },
  "lyrics-selena-back-to-you": { previousLine: "Took you like a shot", answer: "Thought that I could chase you with a cold evening" },
  "lyrics-selena-wolves": { previousLine: "I've been running through the jungle", answer: "I've been running with the wolves" },
  "lyrics-selena-it-aint-me": { previousLine: "I had a dream", answer: "We were sipping whiskey neat" },
  "lyrics-selena-rare": { previousLine: "Baby, you've got nothing to prove", answer: "You can be yourself" },
  "lyrics-selena-single-soon": { previousLine: "Should I do it on the phone", answer: "Should I leave a little note" },
  "lyrics-pl-ale-jazz": { previousLine: "Kawka na wynos dzisiaj towarzyszy mi", answer: "To cappucino niesłodzone, będę fit" },
  "lyrics-pl-szampan": { previousLine: "Pod górkę mam", answer: "Ale na to się pisałam, tak czy siak" },
  "lyrics-pl-melodia": { previousLine: "Musiałam uciec stąd na jakiś czas", answer: "Wróciłam nie taka sama" },
  "lyrics-pl-malomiast": { previousLine: "Małomiasteczkowa głowa", answer: "Małomiasteczkowy styl" },
  "lyrics-pl-nie-ma-fal": { previousLine: "Fal, nie ma fal", answer: "Nie ma fal" },
  "lyrics-pl-trojkaty": { previousLine: "Gwiazdy formują", answer: "Trójkąty i kwadraty" },
  "lyrics-pl-pastempomat": { previousLine: "Wpatrzony w białe snopy światła", answer: "Późną nocą pod prąd" },
  "lyrics-pl-deszcz": { previousLine: "Wracam ekspresem do Warszawy", answer: "Zostawiłem ją w hotelu, mówiąc, 'Lecę, bo mam sprawy'" },
  "lyrics-pl-nostalgia": { previousLine: "Kiedy wieczór zmienia się w świt, coś dobija się do mych drzwi", answer: "Nostalgia" },
  "lyrics-pl-candy": { previousLine: "Ona wybacza moje wady, wybacza błędy", answer: "Rozumie moje dziaby i złote zęby" },
  "lyrics-pl-patointeligencja": { previousLine: "Jeśli chodzi o kobiety, nigdy nie byłem odważny", answer: "Podpierałem ściany dyskoteki, a ty jak nikt" },
  "lyrics-pl-szklanki": { previousLine: "Jungle Girl, moje kwiaty z Cali", answer: "Amsterdamu i Hiszpanii" },
  "lyrics-pl-jezyk": { previousLine: "Czemu? - Bo się czuje średnio na jeża", answer: "Jeżyk..." },
  "lyrics-pl-molly": { previousLine: "Cruisin' together...", answer: "Forever..." },
  "lyrics-pl-jestem-bogiem": { previousLine: "Pierdolę Cię i tak rozejdziesz się po łokciach", answer: "Bo ja jestem Bogiem, uświadom to sobie" },
  "lyrics-pl-hej-hej": { previousLine: "Tak bardzo chciałabym historią być", answer: "W powietrzu hen unosić, nie bać się" },
  "lyrics-pl-male-rzeczy": { previousLine: "Kryje każda mała rzecz?", answer: "Cieszmy się z małych rzeczy, bo" },
  "lyrics-pl-dzaga": { previousLine: "Mówią mi jesteś kimś", answer: "Możesz mieć każdego bo" },
  "lyrics-pl-nie-plakaj": { previousLine: "Żegnam was, już wiem", answer: "Nie załatwię wszystkich pilnych spraw" },
  "lyrics-pl-mniej-niz-zero": { previousLine: "O, o, o, o", answer: "Mniej niż zero" },
  "lyrics-pl-dlugosc": { previousLine: "I nawet kiedy będę sam", answer: "Nie zmienię się, to nie mój świat" },
  "lyrics-pl-zanim-pojde": { previousLine: "Ale zanim pójdę chciałbym powiedzieć ci, że", answer: "Miłość to nie pluszowy miś ani kwiaty" },
  "lyrics-pl-arahja": { previousLine: "Mój dom murem podzielony", answer: "Podzielone murem schody" },
  "lyrics-pl-gdy-nie-ma": { previousLine: "Jedna flaszka, druga flaszka i też trzecia, kurde bele, leci", answer: "Dom stoi zupełnie pusty nocą kurzą się dookoła rupiecie" },
  "lyrics-pl-kocham-cie": { previousLine: "Kocham cię kochanie moje", answer: "Kocham cię, a kochanie moje" },
  "lyrics-pl-poczatek": { previousLine: "Sny pochowane na strychu", answer: "Nie mogą już spać" },
  "lyrics-pl-solo": { previousLine: "Baby", answer: "It's kind of crazy" },
  "lyrics-pl-dzis": { previousLine: "Dziś późno pójdę spać", answer: "Gdy wszyscy będą w łóżkach" },
  "lyrics-pl-ostatni-raz": { previousLine: "Kto zapomni, Ty czy ja?", answer: "Komu będzie kiedyś żal?" },
  "lyrics-pl-biala-armia": { previousLine: "To Twoja flaga, nasz młody przyjacielu", answer: "Nie musisz kochać jej barw, o nie" },
  "lyrics-pl-dmuchawce": { previousLine: "Nad nami", answer: "Dmuchawce, latawce, wiatr" },
  "lyrics-pl-baska": { previousLine: "Baśka miała fajny biust", answer: "Ania styl, a Zośka coś co lubię, yeah" },
  "lyrics-pl-zlote-bloki": { previousLine: "Kiedy nocą miasto budzi się do życia", answer: "Złote bloki, złote bloki" },
  "lyrics-pl-radio-hello": { previousLine: "Kiedy serce nie chce już bez ciebie żyć", answer: "Dokładny czas w Ukrainie — 20:37" },
  "lyrics-pl-my-slowianie": { previousLine: "My Słowianie", answer: "Wiemy jak" },
  "lyrics-pl-jest-taki-dzien": { previousLine: "Jest taki dzień, bardzo ciepły, choć grudniowy", answer: "Dzień, zwykły dzień, w którym gasną wszelkie spory" },
  "lyrics-pl-nie-ma-fal": { previousLine: "Choćbyś szukał na mapie", answer: "Nie ma fal" },
};

const rawLyricBank = lyricSeeds.map(([id, trackId, line, categories]) => {
  const track = musicPreviewCatalog.find(item => item.id === trackId) || {};
  const pair = lyricPairs[id] || {};
  return {
    id,
    title: clean(track.title || "Nieznany utwór", 100),
    artist: clean(track.artist || "Nieznany wykonawca", 100),
    coverUrl: clean(track.coverUrl, 500),
    previewUrl: clean(track.previewUrl, 500),
    externalUrl: clean(track.spotifyUrl || track.externalUrl, 500),
    region: isMusicTrackInRegion(track, "polish") ? "polish" : "global",
    line: clean(line, 180),
    previousLine: clean(pair.previousLine || line, 180),
    contextLines: unique([...array(pair.contextLines), pair.previousLine || line].map(value => clean(value, 180))),
    answer: clean(pair.answer, 180),
    categories: unique(categories),
  };
});

const lyricBank = rawLyricBank.flatMap(item => {
  const sync=lyricsPreviewSync[item.id];
  return validLyricsSync(item.previewUrl,sync) ? [{...item,line:sync.previousLine,previousLine:sync.previousLine,contextLines:[sync.previousLine],answer:sync.answer,sync}] : [];
});

export const lyricsTracks = lyricBank.map(item => ({ ...item }));
const lyricById = id => lyricBank.find(item => item.id === id) || null;

export function sanitizeLyricsSettings(settings = {}) {
  return {
    rounds: clamp(settings.rounds, 1, 20, lyricsDefaults.rounds),
    audioSeconds: clamp(settings.audioSeconds, MIN_AUDIO_SECONDS, MAX_AUDIO_SECONDS, lyricsDefaults.audioSeconds),
    answerTime: clamp(settings.answerTime, MIN_ANSWER_SECONDS, MAX_ANSWER_SECONDS, lyricsDefaults.answerTime),
    category: safeCategory(settings.category),
    region: safeRegion(settings.region),
  };
}

function eligibleLyrics(category = "all", region = "global") {
  const regional = lyricBank.filter(item => item.region === safeRegion(region));
  const selected = regional.filter(item => category === "all" || item.categories.includes(category));
  return selected.length >= 2 ? selected : regional;
}

function pickLyric(usedIds = [], category = "all", region = "global") {
  const pool = eligibleLyrics(category, region);
  const unused = pool.filter(item => !usedIds.includes(item.id));
  const source = unused.length ? unused : pool;
  return source[Math.floor(Math.random() * source.length)] || pool[0] || null;
}

function cutPoint(line) {
  const length = [...String(line || "")].length;
  const chars = [...String(line || "")];
  const allBoundaries = [];
  for (let index = 1; index < chars.length; index += 1) {
    if (/\s/.test(chars[index - 1]) && !/\s/.test(chars[index])) allBoundaries.push(index);
  }
  if (length < 8) return allBoundaries[0] || Math.max(1, Math.floor(length / 2));
  const min = Math.max(3, Math.floor(length * .32));
  const max = Math.max(min + 1, Math.ceil(length * .64));
  // Urywamy między słowami, żeby odpowiedź była naturalną kontynuacją,
  // a nie przypadkową połową słowa. Jeśli krótki wers nie ma dogodnego
  // miejsca, zostawiamy bezpieczny punkt z dotychczasowego zakresu.
  const boundaries = [];
  for (let index = min; index <= Math.min(max, chars.length - 2); index += 1) {
    if (chars[index - 1] === " " || chars[index] === " ") boundaries.push(index + (chars[index] === " " ? 1 : 0));
  }
  const candidates = boundaries.filter(index => index > 1 && index < chars.length - 1);
  if (candidates.length) return candidates[Math.floor(Math.random() * candidates.length)];
  const nearest = allBoundaries.filter(index => index > 1 && index < chars.length - 1).sort((a, b) => Math.abs(a - (min + max) / 2) - Math.abs(b - (min + max) / 2))[0];
  if (nearest) return nearest;
  return Math.min(chars.length - 1, min + Math.floor(Math.random() * (max - min + 1)));
}

function startLyricsRound(game, settings) {
  const usedIds = unique(game.usedIds);
  const item = pickLyric(usedIds, settings.category, settings.region);
  game.usedIds = [...new Set([...usedIds, item.id])].slice(-lyricBank.length);
  game.lyricId = item.id;
  game.cutAt = [...lyricPromptLine(item)].length;
  game.audioSeconds = item.sync.stop-item.sync.start;
  game.audioKey = `${Date.now()}-${Math.random()}`;
  game.syncVersion = 1;
  game.audioFinished = {};
  game.revealStartedAt = 0;
  game.answers = {};
  game.roundResult = null;
  game.phase = "listening";
  game.phaseEndsAt = 0;
}

function expectedAnswer(game) {
  const item = lyricById(game?.lyricId);
  if (item.answer) return item.answer;
  return [...item.line].slice(Math.max(1, Number(game?.cutAt) || 1)).join("").trim();
}

function lyricContextLines(item) {
  const lines = array(item?.contextLines).map(value => clean(value, 180)).filter(Boolean);
  const prompt = lyricPromptLine(item);
  return unique([...lines, prompt]).filter(Boolean);
}

function fullLyricsText(item) {
  if (item?.answer) return [...lyricContextLines(item), item.answer].filter(Boolean).join("\n");
  return item?.line || "";
}

function matchingLetters(expected, actual) {
  // LCS utrzymuje kolejność liter, ale nie zeruje całej odpowiedzi przez
  // pojedynczą literówkę albo brakujący znak na początku. Interpunkcja,
  // spacje i tak są wcześniej usuwane przez normalizeLetters().
  const target = [...expected], typed = [...actual];
  let previous = new Array(typed.length + 1).fill(0);
  for (const letter of target) {
    const current = new Array(typed.length + 1).fill(0);
    for (let index = 1; index <= typed.length; index += 1) {
      current[index] = letter === typed[index - 1]
        ? previous[index - 1] + 1
        : Math.max(previous[index], current[index - 1]);
    }
    previous = current;
  }
  return previous[typed.length] || 0;
}

function gradeAnswer(game, text) {
  const expected = normalizeLetters(expectedAnswer(game));
  const actual = normalizeLetters(text);
  if (!expected) return { accuracy: 0, correctLetters: 0, totalLetters: 0, points: 0 };
  const correctLetters = matchingLetters(expected, actual);
  const totalLetters = Math.max(expected.length, actual.length);
  const accuracy = totalLetters ? correctLetters / totalLetters : 0;
  const points = accuracy >= .9 ? 3 : accuracy >= .65 ? 2 : accuracy >= .35 ? 1 : 0;
  return { accuracy, correctLetters, totalLetters, points };
}

function resolveRound(game) {
  const item = lyricById(game.lyricId);
  const answers = object(game.answers), resultAnswers = {};
  game.scores = object(game.scores);
  array(game.players).forEach(uid => {
    const submitted = object(answers[uid]);
    const grade = gradeAnswer(game, submitted.text || "");
    game.scores[uid] = Number(game.scores[uid] || 0) + grade.points;
    resultAnswers[uid] = {
      text: clean(submitted.text, 180),
      accuracy: grade.accuracy,
      correctLetters: grade.correctLetters,
      totalLetters: grade.totalLetters,
      points: grade.points,
      timedOut: Boolean(submitted.timedOut),
      surrendered: Boolean(submitted.surrendered),
    };
  });
  game.roundResult = {
    round: Number(game.round || 1),
    lyricId: item.id,
    cutAt: Number(game.cutAt) || 1,
    answers: resultAnswers,
    fullText: fullLyricsText(item),
    expected: expectedAnswer(game),
  };
  game.phase = "roundResult";
  game.phaseEndsAt = Date.now() + 6000;
}

export function createLyricsGame(players, settings = {}) {
  const safe = sanitizeLyricsSettings(settings);
  const list = [...new Set(array(players).map(String).filter(Boolean))].slice(0, 8);
  const game = {
    mode: "dokoncz-tekst",
    phase: "listening",
    round: 1,
    totalRounds: safe.rounds,
    players: list,
    category: safe.category,
    region: safe.region,
    audioSeconds: safe.audioSeconds,
    answerTime: safe.answerTime,
    lyricId: "",
    cutAt: 1,
    usedIds: [],
    answers: {},
    scores: Object.fromEntries(list.map(uid => [uid, 0])),
    roundResult: null,
    finished: false,
    revealStartedAt: Date.now(),
    phaseEndsAt: 0,
  };
  startLyricsRound(game, safe);
  return game;
}

export const LyricsEngine = {
  finishAudio(game,uid,settings={}) {
    if(game.phase!=='listening'||!array(game.players).includes(uid))return 'Ta runda już się zmieniła.';
    game.audioFinished=object(game.audioFinished);game.audioFinished[uid]=true;
    const humans=array(game.players).filter(player=>!String(player).startsWith('bot:'));
    if(humans.every(player=>game.audioFinished[player])) {game.phase='answering';game.phaseEndsAt=deadline(sanitizeLyricsSettings(settings).answerTime);}
  },
  answer(game, uid, text, players, settings = {}) {
    const safe = sanitizeLyricsSettings(settings);
    if (game.phase !== "answering") return "Teraz nie można już wpisywać odpowiedzi.";
    // The game roster is the same roster used by the renderer. During a
    // remote transaction room.players may briefly lag behind game.players;
    // validating against that second snapshot made a visible answer form
    // reject the player's submission as if they were a spectator.
    const roster = unique(array(game.players).length ? game.players : players);
    const playerId = String(uid || "");
    if (!roster.includes(playerId)) return "Nie bierzesz udziału w tej rundzie.";
    const value = clean(text, 180);
    if (!value) return "Wpisz odpowiedź.";
    game.answers = object(game.answers);
    if (playerId in game.answers) return "Twoja odpowiedź jest już zapisana.";
    game.answers[playerId] = { text: value, submittedAt: Date.now() };
    if (roster.every(player => player in game.answers)) resolveRound(game);
    else if (!Number.isFinite(Number(game.phaseEndsAt))) game.phaseEndsAt = deadline(safe.answerTime);
  },
  surrender(game, uid, players) {
    if (game.phase !== "answering") return "Teraz nie można się jeszcze poddać.";
    const roster = unique(array(game.players).length ? game.players : players);
    const playerId = String(uid || "");
    if (!roster.includes(playerId)) return "Nie bierzesz udziału w tej rundzie.";
    game.answers = object(game.answers);
    if (playerId in game.answers) return "Twoja odpowiedź jest już zapisana.";
    game.answers[playerId] = { text: "", submittedAt: Date.now(), surrendered: true };
    if (roster.every(player => player in game.answers)) resolveRound(game);
    return undefined;
  },
  timeout(game, settings = {}) {
    const safe = sanitizeLyricsSettings(settings);
    if (game.phase === "listening") {
      game.phase = "answering";
      game.phaseEndsAt = deadline(safe.answerTime);
      return;
    }
    if (game.phase === "answering") {
      game.answers = object(game.answers);
      array(game.players).forEach(uid => { if (!(uid in game.answers)) game.answers[uid] = { text: "", timedOut: true }; });
      resolveRound(game);
    }
  },
  nextRound(game, settings = {}) {
    const safe = sanitizeLyricsSettings(settings);
    if (game.phase !== "roundResult") return "Wynik rundy nie jest jeszcze gotowy.";
    if (Number(game.round) >= Number(game.totalRounds || safe.rounds)) {
      const top = Math.max(0, ...Object.values(game.scores || {}).map(Number));
      game.winners = array(game.players).filter(uid => Number(game.scores?.[uid] || 0) === top && top > 0);
      game.phase = "gameSummary";
      game.finished = true;
      game.phaseEndsAt = null;
      return;
    }
    game.round = Number(game.round || 1) + 1;
    startLyricsRound(game, { ...safe, category:game.category || safe.category, region:game.region || safe.region });
  },
  botAnswer(game, bot, shouldBeCorrect = true, difficulty = "normal") {
    const expected = expectedAnswer(game);
    if (shouldBeCorrect) return expected;
    const chars = [...expected];
    if (chars.length > 2) {
      const index = difficulty === "easy" ? 0 : Math.min(chars.length - 1, Math.floor(chars.length / 2));
      chars[index] = chars[index] === "a" ? "e" : "a";
    }
    return chars.join("").slice(0, Math.max(1, chars.length - (difficulty === "easy" ? 2 : 1)));
  },
  reconcile(game, players, settings = {}) {
    const safe = sanitizeLyricsSettings(settings);
    let changed = false;
    if (game.region !== safe.region) { game.region = safe.region; changed = true; }
    const order = [...new Set(array(players).map(String).filter(Boolean))].slice(0, 8);
    if (JSON.stringify(game.players || []) !== JSON.stringify(order)) { game.players = order; changed = true; }
    if (!game.lyricId || !lyricById(game.lyricId) || game.syncVersion !== 1) { startLyricsRound(game, safe); changed = true; }
    if (!Number.isFinite(Number(game.cutAt)) || Number(game.cutAt) < 1) { game.cutAt = cutPoint(lyricPromptLine(lyricById(game.lyricId))); changed = true; }
    if (!Number.isFinite(Number(game.round)) || Number(game.round) < 1) { game.round = 1; changed = true; }
    if (!Number.isFinite(Number(game.totalRounds))) { game.totalRounds = safe.rounds; changed = true; }
    if (!game.answers || typeof game.answers !== "object" || Array.isArray(game.answers)) { game.answers = {}; changed = true; }
    Object.keys(game.answers).forEach(uid => { if (!order.includes(uid)) { delete game.answers[uid]; changed = true; } });
    if (!game.scores || typeof game.scores !== "object" || Array.isArray(game.scores)) { game.scores = {}; changed = true; }
    order.forEach(uid => { if (!Number.isFinite(Number(game.scores[uid]))) { game.scores[uid] = 0; changed = true; } });
    if (!Array.isArray(game.usedIds)) { game.usedIds = []; changed = true; }
    if (!["listening", "answering", "roundResult", "gameSummary"].includes(game.phase)) { game.phase = "listening"; changed = true; }
    if (!Number.isFinite(Number(game.phaseEndsAt)) && !["roundResult", "gameSummary"].includes(game.phase)) {
      game.phaseEndsAt = deadline(game.phase === "answering" ? safe.answerTime : safe.audioSeconds);
      changed = true;
    }
    if (game.phase === "listening" && order.length && order.every(uid => uid in game.answers)) { game.answers = {}; changed = true; }
    if (game.phase === "answering" && order.length && order.every(uid => uid in game.answers)) { resolveRound(game); changed = true; }
    return changed;
  },
};

function itemForGame(game, result = null) {
  return lyricById(result?.lyricId || game?.lyricId);
}

function maskedText(line, revealCount, cutAt) {
  const chars = [...String(line || "")];
  const shown = Math.min(chars.length, Math.max(0, Number(revealCount) || 0));
  const rendered = chars.map((char, index) => {
    if (index < shown) return `<span class="lyrics-letter lyrics-letter-visible">${escapeHtml(char)}</span>`;
    if (char === " ") return `<span class="lyrics-letter lyrics-letter-space">&nbsp;</span>`;
    return `<span class="lyrics-letter lyrics-letter-hidden">•</span>`;
  }).join("");
  return `<span class="lyrics-line" data-lyrics-reveal data-lyrics-cut="${Number(cutAt) || 1}" data-lyrics-revealed="${shown}">${rendered}</span>`;
}

function lyricWords(line) {
  const chars = [...String(line || "")], words = [];
  let start = -1;
  chars.forEach((char, index) => {
    if (!/\s/.test(char) && start < 0) start = index;
    const isLast = index === chars.length - 1;
    if (start >= 0 && (isLast || /\s/.test(chars[index + 1]))) {
      const text = chars.slice(start, index + 1).join("");
      const normalized = normalizeLetters(text);
      const syllables = normalized.match(/[aeiouy]+/g)?.length || 1;
      words.push({ text, start, end: index + 1, weight: Math.max(1, syllables * 1.35 + normalized.length * .06) });
      start = -1;
    }
  });
  return words;
}

function visibleLyricWords(words, cutAt, revealedChars) {
  const playable = words.map((word, index) => ({ word, index })).filter(({ word }) => word.end <= cutAt);
  if (!playable.length) return new Set();
  const totalWeight = playable.reduce((sum, { word }) => sum + word.weight, 0);
  const progress = Math.max(0, Math.min(1, Number(revealedChars) / Math.max(1, cutAt)));
  const targetWeight = totalWeight * progress;
  let consumed = 0;
  const visible = new Set();
  playable.forEach(({ word, index }) => {
    consumed += word.weight;
    if (progress >= 1 || consumed <= targetWeight) visible.add(index);
  });
  return visible;
}

function lyricPromptLine(item) {
  return clean(item?.previousLine || item?.line || "", 180);
}

function promptWordsHtml(line, progress, phase = "listening") {
  const words = lyricWords(line);
  const visibleWords = phase === "listening"
    ? visibleLyricWords(words, [...String(line || "")].length, Math.floor(Math.max(0, Math.min(1, Number(progress) || 0)) * [...String(line || "")].length))
    : new Set(words.map((_, index) => index));
  let currentIndex = -1;
  visibleWords.forEach(index => { currentIndex = index; });
  return words.map((word, index) => {
    const visible = visibleWords.has(index);
    return `<span class="lyrics-karaoke-word ${visible ? "lyrics-word-visible" : "lyrics-word-blank"} ${visible && index === currentIndex ? "lyrics-karaoke-word-current" : ""}" data-lyrics-word aria-hidden="${visible ? "false" : "true"}">${visible ? escapeHtml(word.text) : ""}</span>`;
  }).join(" ");
}

function blankContinuationHtml(answer) {
  const count = Math.max(1, lyricWords(answer).length);
  return Array.from({ length: count }, () => `<span class="lyrics-karaoke-blank" aria-hidden="true"></span>`).join("");
}

function karaokeStage(item, revealCount, cutAt, phase = "listening", answer = "") {
  const promptLine = lyricPromptLine(item);
  const contextLines = lyricContextLines(item);
  const safeCut = Math.max(1, Number(cutAt) || 1);
  const shown = phase === "listening" ? Math.min(safeCut, Math.max(0, Number(revealCount) || 0)) : safeCut;
  const progress = phase === "listening" ? shown / Math.max(1, safeCut) : 1;
  const blanks = phase === "listening" ? "" : blankContinuationHtml(answer);
  const completedContext = contextLines.slice(0, -1).map(line => `<span class="lyrics-karaoke-context-line">${escapeHtml(line)}</span>`).join("");
  return `<span class="lyrics-karaoke-lines${phase === "listening" ? "" : " is-paused"}" data-lyrics-reveal data-lyrics-cut="${safeCut}" data-lyrics-revealed="${shown}"><span class="lyrics-karaoke-context" data-lyrics-context>${completedContext}<span class="lyrics-karaoke-previous" data-lyrics-previous>${promptWordsHtml(promptLine, progress, phase)}</span></span><span class="lyrics-karaoke-blank-lines" data-lyrics-blanks>${blanks}</span></span>`;
}

function revealedCount(game, now = Date.now(), audioTime = undefined) {
  const item=lyricById(game?.lyricId);if(!item)return 0;
  if((game.phase||game.status)!=='listening')return [...item.previousLine].length;
  const words=lyricWords(item.previousLine),count=lyricsVisibleWordCount(item.sync,audioTime);
  return count ? words[count-1].end : 0;
}
function updateLyricsKaraokeStage(root,game,phase='listening',audioTime=undefined) {
  if(!root||phase!=='listening')return;
  const item=lyricById(game.lyricId),stage=root.querySelector('[data-lyrics-reveal]');
  if(!item||!stage)return;
  const count=lyricsVisibleWordCount(item.sync,audioTime);
  if(stage.dataset.lyricsWords===String(count))return;
  stage.dataset.lyricsWords=String(count);
  const previous=stage.querySelector('[data-lyrics-previous]');
  if(previous)previous.innerHTML=lyricWords(item.previousLine).map((word,index)=>`<span class="lyrics-karaoke-word ${index<count?'lyrics-word-visible':'lyrics-word-blank'} ${index===count-1?'lyrics-karaoke-word-current':''}" aria-hidden="${index>=count}">${index<count?escapeHtml(word.text):''}</span>`).join(' ');
}

function trackHtml(item) {
  const image = item.coverUrl ? `<img data-lyrics-cover src="${escapeHtml(item.coverUrl)}" alt="" loading="lazy" decoding="async">` : `<span class="music-cover-placeholder">♫</span>`;
  return `<div class="lyrics-track"><div class="lyrics-track-cover">${image}</div><div><p class="eyebrow">FRAGMENT UTWORU</p><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.artist)}</p></div></div>`;
}

function bindLyricsCoverFallbacks(root) {
  root.querySelectorAll("[data-lyrics-cover]").forEach(image => image.addEventListener("error", () => {
    const placeholder = document.createElement("span");
    placeholder.className = "music-cover-placeholder";
    placeholder.textContent = "♫";
    image.replaceWith(placeholder);
  }, { once:true }));
}

function resultRows(game, accounts = {}) {
  const topPoints = Math.max(0, ...Object.values(game.roundResult?.answers || {}).map(answer => Number(answer?.points) || 0));
  return array(game.players).map((uid, index) => {
    const result = object(game.roundResult?.answers?.[uid]);
    const accuracy = Math.round(Math.max(0, Math.min(1, Number(result.accuracy) || 0)) * 100);
    const name = accounts?.[uid]?.nick || (String(uid).startsWith("bot:") ? "Bot" : "Gracz");
    const profile = { ...(accounts?.[uid] || {}), nick: name };
    const status = result.surrendered ? "Poddano rundę" : result.timedOut ? "Brak odpowiedzi" : `${accuracy}% zgodności`;
    return `<div class="lyrics-result-row"><div class="lyrics-result-player">${resultPlayerMiniHtml(profile, Number(result.points || 0) === topPoints && topPoints > 0 ? "win" : "lose")}<small>${status}</small></div><strong>${Number(result.points || 0)} pkt</strong><em>#${index + 1}</em></div>`;
  }).join("");
}

function rankingRows(game, accounts = {}) {
  const topScore = Math.max(0, ...Object.values(game.scores || {}).map(Number));
  return [...array(game.players)].sort((a, b) => Number(game.scores?.[b] || 0) - Number(game.scores?.[a] || 0)).map((uid, index) => {
    const score = Number(game.scores?.[uid] || 0);
    return `<div class="lyrics-ranking-row"><em>#${index + 1}</em>${resultPlayerMiniHtml(accounts?.[uid], score === topScore && topScore > 0 ? "win" : "lose")}<b>${score} pkt</b></div>`;
  }).join("");
}

function answerForm(game, currentUser) {
  if (!array(game.players).includes(currentUser)) return `<div class="lyrics-answer-saved lyrics-spectator-note"><span>◌</span><div><b>Obserwujesz rundę</b><small>Odpowiadają tylko gracze tego pokoju.</small></div></div>`;
  const answered = Boolean(game.answers?.[currentUser]);
  const surrendered = Boolean(game.answers?.[currentUser]?.surrendered);
  return answered
    ? `<div class="lyrics-answer-saved ${surrendered ? "is-surrendered" : ""}"><span>${surrendered ? "×" : "✓"}</span><div><b>${surrendered ? "Poddanie zapisane" : "Odpowiedź zapisana"}</b><small>Czekamy na resztę ekipy.</small></div></div>`
    : `<form class="lyrics-answer-form" data-lyrics-answer-form><label for="lyrics-answer">Twoja odpowiedź</label><div><input id="lyrics-answer" name="answer" maxlength="180" autocomplete="off" placeholder="Wpisz słowa…" required><button class="primary" type="submit">Zatwierdź</button></div><div class="lyrics-answer-actions"><small>Jedno puste miejsce oznacza jedno słowo. Liczy się każda poprawna litera — interpunkcja nie ma znaczenia.</small><button class="ghost lyrics-surrender" type="button" data-lyrics-surrender>Poddaję się</button></div></form>`;
}

function scheduleLyricsTimer(root, game, actions, expected) {
  window.clearTimeout(lyricsTimer);
  window.clearTimeout(lyricsClockTimer);
  lyricsTimer = 0;
  lyricsClockTimer = 0;
  lyricsTimerKey = "";
  const endAt = Number(game.phaseEndsAt);
  if (!Number.isFinite(endAt) || endAt <= 0 || !["listening", "answering"].includes(game.phase)) return;
  const key = `${game.round}:${game.phase}:${endAt}`;
  lyricsTimerKey = key;
  const update = () => {
    if (lyricsTimerKey !== key) return;
    const left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
    root.querySelectorAll("[data-lyrics-countdown]").forEach(node => { node.textContent = `${left}s`; });
    if (game.phase === "listening" && root.querySelector("[data-lyrics-audio]")?.dataset.lyricsSyncActive !== "1") {
      updateLyricsKaraokeStage(root, game, "listening");
    }
    if (left <= 0) {
      lyricsClockTimer = 0;
      lyricsTimer = window.setTimeout(() => { if (lyricsTimerKey === key) { lyricsTimerKey = ""; actions.lyricsTimeout(expected); } }, 50);
      return;
    }
    lyricsClockTimer = window.setTimeout(update, 100);
  };
  update();
}

let lyricsTimer = 0;
let lyricsClockTimer = 0;
let lyricsTimerKey = "";
let lyricsAudioStopTimer = 0;
let lyricsAudio = null;
let lyricsAudioFrame = 0;
const lockedAudioKeys = new Set();
const retryAudioKeys = new Set();

export function stopLyricsTimer() {
  window.cancelAnimationFrame(lyricsAudioFrame);lyricsAudioFrame=0;
  window.clearTimeout(lyricsTimer);
  window.clearTimeout(lyricsClockTimer);
  window.clearTimeout(lyricsAudioStopTimer);
  lyricsTimer = 0;
  lyricsClockTimer = 0;
  lyricsAudioStopTimer = 0;
  lyricsTimerKey = "";
  if (lyricsAudio) {
    lyricsAudio.dataset.rerenderPause = "1";
    try { lyricsAudio.pause(); } catch {}
    delete lyricsAudio.dataset.rerenderPause;
  }
  lyricsAudio = null;
}

function bindLyricsAudio(root,game,namespace,onStarted=null,onFinished=null) {
  const audio=root.querySelector('[data-lyrics-audio]'),button=root.querySelector('[data-lyrics-play]'),item=lyricById(game.lyricId);
  if(!audio||!item)return;
  const key=`lyrics:${namespace}:${game.audioKey||game.round}:${game.lyricId}`,sync=item.sync;
  audio.dataset.trackKey=key;audio.dataset.trackPreviewLimit=String(sync.stop);lyricsAudio=audio;
  const feedback=root.querySelector('[data-lyrics-audio-state]');
  let finished=lockedAudioKeys.has(key),lastPaint=0;
  const notify=async()=>{try{const accepted=await onFinished?.();if(accepted===false){retryAudioKeys.add(key);if(button){button.disabled=false;button.textContent='Potwierdź odsłuch';}if(feedback)feedback.textContent='Nie zapisano zakończenia odsłuchu. Spróbuj potwierdzić ponownie.';}else retryAudioKeys.delete(key);}catch{retryAudioKeys.add(key);if(button){button.disabled=false;button.textContent='Potwierdź odsłuch';}}};
  const position=()=>{if(audio.currentTime<sync.start)audio.currentTime=sync.start;};
  const finish=()=>{
    if(finished)return;finished=true;lockedAudioKeys.add(key);window.cancelAnimationFrame(lyricsAudioFrame);
    audio.pause();updateLyricsKaraokeStage(root,game,'listening',sync.stop);
    if(button){button.disabled=true;button.textContent='Fragment zakończony';}
    if(feedback)feedback.textContent='Odsłuch zapisany — czekamy na pozostałych graczy.';
    notify();
  };
  const tick=timestamp=>{
    if(!audio.isConnected||finished)return;
    if(!audio.paused){if(audio.currentTime>=sync.stop){finish();return;}if(timestamp-lastPaint>70){lastPaint=timestamp;updateLyricsKaraokeStage(root,game,'listening',audio.currentTime);root.querySelectorAll('[data-lyrics-countdown]').forEach(node=>node.textContent=`${Math.max(0,sync.stop-audio.currentTime).toFixed(1)}s`);}}
    lyricsAudioFrame=window.requestAnimationFrame(tick);
  };
  audio.addEventListener('loadedmetadata',position);
  audio.addEventListener('play',()=>{position();audio.dataset.lyricsSyncActive='1';onStarted?.();if(feedback)feedback.textContent='Słuchaj — odtwarzamy dopasowany fragment.';});
  audio.addEventListener('timeupdate',()=>{if(audio.currentTime>=sync.stop)finish();});
  audio.addEventListener('ended',finish);
  audio.addEventListener('error',()=>{if(feedback)feedback.textContent='Nie udało się wczytać odsłuchu. Spróbuj ponownie.';});
  button?.addEventListener('click',()=>{if(finished){if(retryAudioKeys.has(key))notify();return;}if(!audio.paused){audio.pause();button.textContent='▶ Wznów fragment';return;}Audio.bindTrackAudio(audio,key,{autoplay:false});position();audio.play()?.catch(()=>{if(feedback)feedback.textContent='Kliknij ponownie, aby uruchomić odsłuch.';});});
  if(finished){updateLyricsKaraokeStage(root,game,'listening',sync.stop);if(button){button.disabled=!retryAudioKeys.has(key);button.textContent=retryAudioKeys.has(key)?'Potwierdź odsłuch':'Fragment zakończony';}if(feedback)feedback.textContent='Odsłuch zakończony — czekamy na pozostałych graczy.';return;}
  window.cancelAnimationFrame(lyricsAudioFrame);lyricsAudioFrame=window.requestAnimationFrame(tick);
  Audio.bindTrackAudio(audio,key,{autoplay:true});
}

export function renderLyricsGame(root, { room, accounts, currentUser }, actions) {
  const game = room.game;
  const item = itemForGame(game, game.roundResult);
  if(!item){root.innerHTML='<section class="panel"><h1>Ta runda używa starego fragmentu.</h1><p>Wróć do lobby i rozpocznij nową grę po odblokowaniu trybu.</p></section>';return;}
  const expected = { phase:game.phase, phaseEndsAt:game.phaseEndsAt, lyricId:game.lyricId, round:game.round };
  const timer = Math.max(0, Math.ceil((Number(game.phaseEndsAt || 0) - Date.now()) / 1000));
  const namespace = `${room.roomId || 'lyrics'}:${currentUser}`;
  let content = `<p class="eyebrow">DOKOŃCZ TEKST · RUNDA ${Math.min(Number(game.round || 1), Number(game.totalRounds || 1))}/${Number(game.totalRounds || 1)}</p><h1>Jakie słowa lecą dalej?</h1><div class="lyrics-category-banner"><span>✍️</span><div><small>KATEGORIA</small><strong>${escapeHtml(categoryLabel(game.category))}</strong></div></div>`;
  if (game.phase === "listening") {
    content += `<section class="lyrics-challenge listening">${trackHtml(item)}<div class="lyrics-progress"><span>Odsłuch fragmentu</span><b data-lyrics-countdown>${timer}s</b></div><div class="lyrics-text-stage" data-lyrics-stage>${karaokeStage(item, revealedCount(game), game.cutAt, "listening", expectedAnswer(game))}</div><div class="lyrics-audio-box"><audio data-lyrics-audio preload="auto" src="${escapeHtml(item.previewUrl || "")}"></audio><button class="ghost" type="button" data-lyrics-play ${item.previewUrl ? "" : "disabled"}>▶ Odtwórz fragment</button><span data-lyrics-audio-state>${item.previewUrl ? "Fragment włączy się automatycznie po wejściu." : "Brak dostępnego preview tego utworu."}</span></div><p class="lyrics-hint">Tekst pojawia się w rytmie odsłuchu. Po zatrzymaniu zostaje usłyszane słowa, a niżej widzisz puste miejsca na dalszy tekst.<small class="lyrics-sync-warning">Odtwarzamy tylko fragmenty dopasowane do tekstu.</small></p></section>`;
  } else if (game.phase === "answering") {
    content += `<section class="lyrics-challenge answering">${trackHtml(item)}<div class="lyrics-progress"><span>Twoja odpowiedź</span><b data-lyrics-countdown>${timer}s</b></div><div class="lyrics-text-stage" data-lyrics-stage>${karaokeStage(item, game.cutAt, game.cutAt, "answering", expectedAnswer(game))}</div>${answerForm(game, currentUser)}</section>`;
  } else if (game.phase === "roundResult") {
    const fullText = game.roundResult?.fullText || fullLyricsText(item);
    const winners = array(game.players).filter(uid => Number(game.roundResult?.answers?.[uid]?.points || 0) === Math.max(0, ...Object.values(game.roundResult?.answers || {}).map(answer => Number(answer?.points) || 0)) && Number(game.roundResult?.answers?.[uid]?.points || 0) > 0);
    content += `<section class="lyrics-challenge result">${trackHtml(item)}<p class="eyebrow">UJAWNIENIE</p><div class="lyrics-full-text">${escapeHtml(fullText)}</div><p class="lyrics-answer-note">Odpowiedź: <b>${escapeHtml(game.roundResult?.expected || "")}</b></p><div class="lyrics-result-list">${resultRows(game, accounts)}</div>${winners.length ? `<p class="lyrics-winner">✦ Najlepiej trafili: ${winners.map(uid => escapeHtml(accounts?.[uid]?.nick || "Gracz")).join(", ")}</p>` : ""}<p class="lyrics-score-note">Każda poprawna litera zwiększa procent zgodności. Maksymalnie 3 punkty za rundę.</p><button class="primary big" id="lyrics-next">${Number(game.round) >= Number(game.totalRounds) ? "Pokaż końcowy ranking" : "Następna runda"}</button></section>`;
  } else {
    const winners = array(game.winners).length ? game.winners : array(game.players).filter(uid => Number(game.scores?.[uid] || 0) === Math.max(0, ...Object.values(game.scores || {}).map(Number)) && Math.max(0, ...Object.values(game.scores || {}).map(Number)) > 0);
    content += `<section class="lyrics-final"><span>🎤</span><p class="eyebrow">KONIEC GRY</p><h2>${winners.length ? `Wygrywa ${winners.map(uid => escapeHtml(accounts?.[uid]?.nick || "Gracz")).join(", ")}!` : "Tym razem bez zwycięzcy."}</h2><p>Najlepszy wynik w dokończeniu tekstów.</p><div class="lyrics-ranking-list">${rankingRows(game, accounts)}</div><button class="primary big" id="lyrics-lobby">Zagraj ponownie</button></section>`;
  }
  root.innerHTML = `<main class="page music-page lyrics-page enter"><section class="panel music-panel lyrics-panel">${content}</section><button id="lyrics-leave" class="ghost">Wyjdź z pokoju</button></main>`;
  root.querySelector("[data-lyrics-answer-form]")?.addEventListener("submit", event => { event.preventDefault(); const input = event.currentTarget.querySelector("input"); actions.lyricsAnswer(input?.value || "", expected); });
  root.querySelector("[data-lyrics-surrender]")?.addEventListener("click", () => actions.lyricsSurrender?.(expected));
  root.querySelector("#lyrics-next")?.addEventListener("click", actions.lyricsNext);
  root.querySelector("#lyrics-lobby")?.addEventListener("click", actions.returnToRoom);
  root.querySelector("#lyrics-leave")?.addEventListener("click", () => actions.leaveRoom("music-select"));
  bindLyricsCoverFallbacks(root);
  if (game.phase === "listening") bindLyricsAudio(root, game, namespace, null, () => actions.lyricsAudioFinished?.(expected));
  scheduleLyricsTimer(root, game, actions, expected);
}

const lyricsSoloStorageKey = playerId => `grygrupowe-lyrics-solo-v1:${String(playerId || "guest")}`;
const SOLO_AUDIO_SECONDS = 8;
const SOLO_ANSWER_SECONDS = 30;

function normalizeLyricsSoloState(raw, playerId) {
  const owner = String(playerId || raw?.playerId || "guest");
  const source = {...(raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {})};
  if(source.lyricId && !lyricById(source.lyricId)){source.status="idle";source.lyricId="";source.lastResult=null;}
  if(source.status!=='idle' && source.syncVersion!==1){source.status='idle';source.lyricId='';source.lastResult=null;}
  const status = ["idle", "listening", "answering", "reveal", "over"].includes(source.status) ? source.status : "idle";
  const best = Math.max(0, Number(source.best) || 0);
  return {
    playerId: owner,
    status,
    region: safeRegion(source.region),
    streak: status === "idle" ? 0 : Math.max(0, Number(source.streak) || 0),
    best: Math.max(best, status !== "idle" ? Number(source.streak) || 0 : 0),
    round: Math.max(0, Number(source.round) || 0),
    lyricId: String(source.lyricId || ""),
    audioKey: String(source.audioKey || ""),
    syncVersion: 1,
    cutAt: Math.max(1, Number(source.cutAt) || 1),
    usedIds: unique(source.usedIds),
    audioSeconds: lyricById(source.lyricId)?.sync ? lyricById(source.lyricId).sync.stop-lyricById(source.lyricId).sync.start : SOLO_AUDIO_SECONDS,
    answerTime: clamp(source.answerTime, MIN_ANSWER_SECONDS, MAX_ANSWER_SECONDS, SOLO_ANSWER_SECONDS),
    revealStartedAt: Number(source.revealStartedAt) || 0,
    phaseEndsAt: Number(source.phaseEndsAt) || 0,
    lastResult: source.lastResult && typeof source.lastResult === "object" ? source.lastResult : null,
  };
}

let lyricsSoloState = null;
let lyricsSoloOwner = "";

function readLyricsSoloState(playerId) {
  const owner = String(playerId || "guest");
  if (lyricsSoloOwner === owner && lyricsSoloState) return lyricsSoloState;
  try { lyricsSoloState = normalizeLyricsSoloState(JSON.parse(localStorage.getItem(lyricsSoloStorageKey(owner)) || "null"), owner); }
  catch { lyricsSoloState = normalizeLyricsSoloState(null, owner); }
  lyricsSoloOwner = owner;
  return lyricsSoloState;
}

function saveLyricsSoloState(state) {
  try { localStorage.setItem(lyricsSoloStorageKey(state.playerId), JSON.stringify(state)); } catch {}
}

function startLyricsSoloRound(state) {
  const item = pickLyric(state.usedIds, "all", state.region);
  state.usedIds = [...new Set([...state.usedIds, item.id])].slice(-lyricBank.length);
  state.lyricId = item.id;
  state.cutAt = [...lyricPromptLine(item)].length;
  state.audioSeconds = item.sync.stop-item.sync.start;
  state.audioKey = `${Date.now()}-${Math.random()}`;
  state.syncVersion = 1;
  state.answerTime = SOLO_ANSWER_SECONDS;
  state.revealStartedAt = item.previewUrl ? 0 : Date.now();
  state.phaseEndsAt = item.previewUrl ? 0 : deadline(state.audioSeconds);
  state.lastResult = null;
  state.status = "listening";
}

function soloResult(state, text, grade) {
  const item = lyricById(state.lyricId);
  return {
    lyricId: item.id,
    title: item.title,
    artist: item.artist,
    coverUrl: item.coverUrl,
    previewUrl: item.previewUrl,
    fullText: fullLyricsText(item),
    prompt: lyricPromptLine(item),
    prefix: lyricPromptLine(item),
    expected: expectedAnswer(state),
    answer: clean(text, 180),
    accuracy: grade.accuracy,
    correctLetters: grade.correctLetters,
    totalLetters: grade.totalLetters,
    points: grade.points,
    correct: grade.accuracy >= .60,
  };
}

function submitLyricsSoloAnswer(state, text, meta = {}) {
  const grade = gradeAnswer(state, text);
  state.lastResult = soloResult(state, text, grade);
  state.lastResult.surrendered = Boolean(meta.surrendered);
  state.phaseEndsAt = 0;
  if (!state.lastResult.correct) {
    state.status = "over";
    state.best = Math.max(Number(state.best) || 0, Number(state.streak) || 0);
    state.streak = Number(state.streak) || 0;
  } else {
    state.streak = Number(state.streak || 0) + 1;
    state.best = Math.max(Number(state.best) || 0, state.streak);
    state.status = "reveal";
  }
  saveLyricsSoloState(state);
  return state;
}

export const LyricsSoloEngine = {
  start(playerId, region = "global") {
    const owner = String(playerId || "guest");
    const previous = readLyricsSoloState(owner);
    lyricsSoloState = { playerId:owner, status:"listening", region:safeRegion(region), streak:0, best:Number(previous.best) || 0, round:1, lyricId:"", cutAt:1, usedIds:[], audioSeconds:SOLO_AUDIO_SECONDS, answerTime:SOLO_ANSWER_SECONDS, revealStartedAt:0, phaseEndsAt:0, lastResult:null };
    lyricsSoloOwner = owner;
    startLyricsSoloRound(lyricsSoloState);
    saveLyricsSoloState(lyricsSoloState);
    return lyricsSoloState;
  },
  setRegion(playerId, region) {
    const state = readLyricsSoloState(playerId);
    if (state.status !== "idle") return state;
    state.region = safeRegion(region);
    saveLyricsSoloState(state);
    return state;
  },
  stop(playerId) {
    const state = readLyricsSoloState(playerId);
    state.status = "idle";
    state.streak = 0;
    state.round = 0;
    state.lyricId = "";
    state.phaseEndsAt = 0;
    state.lastResult = null;
    saveLyricsSoloState(state);
    return state;
  },
  get(playerId) { return { ...readLyricsSoloState(playerId) }; },
  audioStarted(playerId) {
    const state = readLyricsSoloState(playerId);
    if (state.status !== "listening" || Number(state.revealStartedAt) > 0) return false;
    state.revealStartedAt = Date.now();
    state.phaseEndsAt = 0;
    saveLyricsSoloState(state);
    return true;
  },
  answer(playerId, text, expected = {}) {
    const state = readLyricsSoloState(playerId);
    if (state.status !== "answering") return state;
    if (expected.phase && expected.phase !== state.status) return state;
    if (expected.phaseEndsAt && Number(expected.phaseEndsAt) !== Number(state.phaseEndsAt)) return state;
    if (!clean(text, 180)) return "Wpisz odpowiedź.";
    return submitLyricsSoloAnswer(state, text);
  },
  surrender(playerId, expected = {}) {
    const state = readLyricsSoloState(playerId);
    if (state.status !== "answering") return state;
    if (expected.phase && expected.phase !== state.status) return state;
    if (expected.phaseEndsAt && Number(expected.phaseEndsAt) !== Number(state.phaseEndsAt)) return state;
    return submitLyricsSoloAnswer(state, "", { surrendered:true });
  },
  timeout(playerId, expected = {}) {
    const state = readLyricsSoloState(playerId);
    if (!["listening", "answering"].includes(state.status)) return state;
    if (expected.phase && expected.phase !== state.status) return state;
    if (expected.phaseEndsAt && Number(expected.phaseEndsAt) !== Number(state.phaseEndsAt)) return state;
    if (state.status === "listening") {
      state.status = "answering";
      state.phaseEndsAt = deadline(state.answerTime);
      saveLyricsSoloState(state);
      return state;
    }
    return submitLyricsSoloAnswer(state, "");
  },
  next(playerId) {
    const state = readLyricsSoloState(playerId);
    if (state.status !== "reveal" || !state.lastResult?.correct) return state;
    state.round = Number(state.round || 0) + 1;
    startLyricsSoloRound(state);
    saveLyricsSoloState(state);
    return state;
  },
};

let lyricsSoloTimer = 0;
let lyricsSoloClockTimer = 0;
let lyricsSoloTimerKey = "";

export function stopLyricsSoloTimer() {
  window.clearTimeout(lyricsSoloTimer);
  window.clearTimeout(lyricsSoloClockTimer);
  lyricsSoloTimer = 0;
  lyricsSoloClockTimer = 0;
  lyricsSoloTimerKey = "";
}

function scheduleLyricsSoloTimer(root, state, actions, expected) {
  stopLyricsSoloTimer();
  const endAt = Number(state.phaseEndsAt);
  if (!Number.isFinite(endAt) || endAt <= 0 || !["listening", "answering"].includes(state.status)) return;
  const key = `${state.round}:${state.status}:${endAt}`;
  lyricsSoloTimerKey = key;
  const update = () => {
    if (lyricsSoloTimerKey !== key) return;
    const left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
    root.querySelectorAll("[data-lyrics-countdown]").forEach(node => { node.textContent = `${left}s`; });
    if (state.status === "listening" && root.querySelector("[data-lyrics-audio]")?.dataset.lyricsSyncActive !== "1") {
      updateLyricsKaraokeStage(root, state, "listening");
    }
    if (left <= 0) {
      lyricsSoloClockTimer = 0;
      lyricsSoloTimer = window.setTimeout(() => { if (lyricsSoloTimerKey === key) { lyricsSoloTimerKey = ""; actions.lyricsSoloTimeout(expected); } }, 50);
      return;
    }
    lyricsSoloClockTimer = window.setTimeout(update, 100);
  };
  update();
}

function lyricsSoloLeaderboard(accounts = {}, playerId, state = {}, currentProfile = null, leaderboard = {}) {
  const currentId = String(playerId || "guest");
  const ids = [...new Set([...Object.keys(object(accounts)), ...Object.keys(object(leaderboard)), currentId])].filter(Boolean);
  const ranked = ids.map(uid => {
    const account = accounts?.[uid] || {}, remote = leaderboard?.[uid] || {};
    const remoteBest = Number(remote.best ?? remote.records?.best) || 0;
    const best = uid === currentId ? Math.max(Number(state.best) || 0, remoteBest) : remoteBest;
    const nick = uid === currentId ? (currentProfile?.nick || account.nick || remote.nick || "Ty") : (account.nick || remote.nick || "Gracz");
    const profile = Object.keys(account).length ? account : { ...remote, nick, uid };
    return { uid, best, nick, profile, isCurrent:uid === currentId };
  }).filter(item => item.best > 0 || item.isCurrent).sort((a, b) => b.best - a.best || a.nick.localeCompare(b.nick, "pl"));
  const visible = ranked.slice(0, 8);
  if (!visible.some(item => item.isCurrent)) {
    const current = ranked.find(item => item.isCurrent);
    if (current) visible[visible.length - 1] = current;
  }
  const rows = visible.length ? visible.map((item, index) => `<div class="popularity-leaderboard-row ${item.isCurrent ? "is-you" : ""}"><span class="popularity-leaderboard-rank">${index + 1}</span>${avatarHtml(item.profile, "popularity-avatar", { disableIdle:true })}<span class="popularity-leaderboard-player"><b>${escapeHtml(item.nick)}</b><small>${item.isCurrent ? "Twój rekord" : "Najlepsza seria"}</small></span><strong>${item.best}</strong></div>`).join("") : `<p class="muted">Brak zapisanych serii.</p>`;
  return `<aside class="panel popularity-leaderboard lyrics-solo-leaderboard" aria-label="Ranking Dokończ tekst solo"><div class="section-heading"><div><p class="eyebrow">DOKOŃCZ TEKST</p><h2>Ranking serii</h2></div><span class="badge">${ranked.length}</span></div><p class="popularity-leaderboard-note">Osobny rekord dla solo. Każde trafienie wydłuża serię.</p><div class="popularity-leaderboard-list">${rows}</div></aside>`;
}

function lyricsSoloHeader(state) {
  const region = musicRegionOptions.find(([id]) => id === state.region) || musicRegionOptions[0];
  return `<p class="eyebrow">TRYB SOLO · ${region[1]} ${escapeHtml(region[2])}</p><div class="lyrics-solo-title-row"><div><h1>Dokończ tekst</h1><p class="muted">Posłuchaj początku, wpisz kolejną linię i zbuduj jak najdłuższą serię.</p></div><div class="lyrics-solo-streak"><small>STREAK</small><b>${Number(state.streak || 0)}</b></div></div>`;
}

function lyricsSoloRegionPicker(state) {
  return `<div class="lyrics-solo-region-picker" role="radiogroup" aria-label="Katalog utworów">${musicRegionOptions.map(([id, icon, label, description]) => `<button type="button" class="music-region-option ${state.region === id ? "is-selected" : ""}" data-lyrics-solo-region="${id}" aria-pressed="${state.region === id ? "true" : "false"}"><span class="music-region-option-icon">${icon}</span><span><b>${escapeHtml(label)}</b><small>${escapeHtml(description)}</small></span></button>`).join("")}</div>`;
}

function lyricsSoloResult(state) {
  const result = state.lastResult || {}, item = lyricById(result.lyricId || state.lyricId);
  const percentage = Math.round(Math.max(0, Math.min(1, Number(result.accuracy) || 0)) * 100);
  const correct = Boolean(result.correct);
  const surrendered = Boolean(result.surrendered);
  return `<section class="lyrics-solo-result ${correct ? "is-correct" : "is-wrong"}"><div class="lyrics-solo-result-icon">${correct ? "✓" : "×"}</div><p class="eyebrow">${correct ? "DOBRZE TRAFIONE" : surrendered ? "PODDANIE" : "SERIA ZAKOŃCZONA"}</p><h2>${correct ? "Dobra pamięć!" : surrendered ? "Poddajesz tę rundę" : `Streak: ${Number(state.streak || 0)}`}</h2><p class="muted">${surrendered ? "Nie wpisano odpowiedzi" : `Twoja zgodność: <b>${percentage}%</b>`} · ${Number(result.points || 0)} pkt</p><div class="lyrics-solo-reveal-track">${trackHtml(item)}</div><div class="lyrics-full-text">${escapeHtml(result.fullText || item.line)}</div><p class="lyrics-answer-note">Poprzedni zaśpiewany wers: <b>${escapeHtml(result.prompt || lyricPromptLine(item))}</b></p>${correct ? `<div class="lyrics-solo-result-actions"><button class="primary big" id="lyrics-solo-next">Następna linia</button><button class="ghost" id="lyrics-solo-stop">Przerwij serię</button></div>` : `<div class="lyrics-solo-result-actions"><button class="primary big" id="lyrics-solo-restart">Zagraj jeszcze raz</button><button class="ghost" id="lyrics-solo-menu">Wróć do muzyki</button></div>`}</section>`;
}

export function renderLyricsSolo(root, { profile, playerId, accounts = {}, leaderboard = {} }, actions) {
  stopLyricsSoloTimer();
  const state = readLyricsSoloState(playerId);
  const item = lyricById(state.lyricId);
  const timer = Math.max(0, Math.ceil((Number(state.phaseEndsAt || 0) - Date.now()) / 1000));
  const timerLabel = state.status === "listening" && !state.phaseEndsAt && item.previewUrl ? "▶" : `${timer}s`;
  const expected = { phase:state.status, phaseEndsAt:state.phaseEndsAt };
  let content = lyricsSoloHeader(state);
  if (state.status === "idle") {
    content += `<section class="lyrics-solo-start"><div class="lyrics-solo-icon">🎤</div><p class="eyebrow">SZYBKI SOLO RUN</p><h2>Ile fragmentów trafisz z rzędu?</h2><p class="muted">Najpierw słuchasz krótkiego preview. Potem widzisz usłyszany fragment i wpisujesz kolejną.</p>${lyricsSoloRegionPicker(state)}<div class="lyrics-solo-best"><span>🏆</span><div><small>TWÓJ REKORD</small><b>${Number(state.best || 0)} trafień</b></div></div><p class="lyrics-beta-note">Każdy fragment ma własne znaczniki czasu.</p><button class="primary big" id="lyrics-solo-start">Zacznij serię</button></section>`;
  } else if (state.status === "listening") {
    content += `<section class="lyrics-challenge listening lyrics-solo-challenge">${trackHtml(item)}<div class="lyrics-progress"><span>Odsłuch fragmentu</span><b data-lyrics-countdown>${timerLabel}</b></div><div class="lyrics-text-stage" data-lyrics-stage>${karaokeStage(item, revealedCount(state), state.cutAt, "listening", expectedAnswer(state))}</div><div class="lyrics-audio-box"><audio data-lyrics-audio preload="auto" src="${escapeHtml(item.previewUrl || "")}"></audio><button class="ghost" type="button" data-lyrics-play ${item.previewUrl ? "" : "disabled"}>▶ Odtwórz fragment</button><span data-lyrics-audio-state>${item.previewUrl ? "Kliknij, jeśli przeglądarka zablokuje automatyczny dźwięk." : "Brak dostępnego preview tego utworu."}</span></div><p class="lyrics-hint">Tekst pojawia się razem z odsłuchem. Po zatrzymaniu zostaje usłyszane słowa, a niżej widzisz puste miejsca na dalszy tekst.<small class="lyrics-sync-warning">Odtwarzamy tylko fragmenty dopasowane do tekstu.</small></p></section>`;
  } else if (state.status === "answering") {
    content += `<section class="lyrics-challenge answering lyrics-solo-challenge">${trackHtml(item)}<div class="lyrics-progress"><span>Twoja odpowiedź</span><b data-lyrics-countdown>${timer}s</b></div><div class="lyrics-text-stage" data-lyrics-stage>${karaokeStage(item, state.cutAt, state.cutAt, "answering", expectedAnswer(state))}</div><form class="lyrics-answer-form" data-lyrics-solo-answer-form><label for="lyrics-solo-answer">Odpowiedź</label><div><input id="lyrics-solo-answer" name="answer" maxlength="180" autocomplete="off" placeholder="Wpisz słowa…" required><button class="primary" type="submit">Zatwierdź</button></div><div class="lyrics-answer-actions"><small>Jedno puste miejsce oznacza jedno słowo. Liczy się każda poprawna litera — interpunkcja nie ma znaczenia.</small><button class="ghost lyrics-surrender" type="button" data-lyrics-solo-surrender>Poddaję się</button></div></form></section>`;
  } else {
    content += lyricsSoloResult(state);
  }
  root.innerHTML = `<main class="page music-page lyrics-page lyrics-solo-page enter"><div class="lyrics-solo-layout"><section class="panel music-panel lyrics-panel lyrics-solo-main">${content}<p class="popularity-snapshot-note">Solo ma osobny streak i osobny ranking — nie łączy się z „Kto ma więcej?”.</p></section>${lyricsSoloLeaderboard(accounts, playerId, state, profile, leaderboard)}</div><button id="lyrics-solo-home" class="ghost">Wróć do muzyki</button></main>`;
  root.querySelectorAll("[data-lyrics-solo-region]").forEach(button => button.addEventListener("click", () => actions.lyricsSoloRegion?.(button.dataset.lyricsSoloRegion)));
  root.querySelector("#lyrics-solo-start")?.addEventListener("click", () => actions.lyricsSoloStart(state.region));
  root.querySelector("#lyrics-solo-restart")?.addEventListener("click", () => actions.lyricsSoloStart(state.region));
  root.querySelector("#lyrics-solo-next")?.addEventListener("click", actions.lyricsSoloNext);
  root.querySelector("#lyrics-solo-stop")?.addEventListener("click", actions.lyricsSoloStop);
  root.querySelector("#lyrics-solo-menu")?.addEventListener("click", actions.goMusicModes || actions.goPlatform);
  root.querySelector("#lyrics-solo-home")?.addEventListener("click", actions.goMusicModes || actions.goPlatform);
  root.querySelector("[data-lyrics-solo-answer-form]")?.addEventListener("submit", event => { event.preventDefault(); const input = event.currentTarget.querySelector("input"); actions.lyricsSoloAnswer(input?.value || "", expected); });
  root.querySelector("[data-lyrics-solo-surrender]")?.addEventListener("click", () => actions.lyricsSoloSurrender?.(expected));
  bindLyricsCoverFallbacks(root);
  if (state.status === "listening") bindLyricsAudio(root,state,`solo:${playerId}`,()=>actions.lyricsSoloAudioStarted?.(),()=>actions.lyricsSoloAudioFinished?.({phase:state.status,phaseEndsAt:state.phaseEndsAt,lyricId:state.lyricId,round:state.round}));
  scheduleLyricsSoloTimer(root, state, actions, expected);
}

export function renderLyricsLobbySettings(room, isHost) {
  const settings = sanitizeLyricsSettings(room.settings);
  const categoryOptions = musicCategories.map(([id, label, group]) => `<option value="${escapeHtml(id)}" ${settings.category === id ? "selected" : ""}>${escapeHtml(label)} · ${escapeHtml(group)}</option>`).join("");
  return `<div class="music-settings lyrics-settings">${musicRegionPicker(settings.region, "region", isHost, "lyrics")}<label class="setting-row"><span>Liczba rund</span><select data-lyrics-setting="rounds" ${isHost ? "" : "disabled"}>${[3, 5, 7, 10, 15, 20].map(value => `<option value="${value}" ${settings.rounds === value ? "selected" : ""}>${value}</option>`).join("")}</select></label><p class="muted">Długość odsłuchu wynika z dopasowanego fragmentu — dźwięk zatrzyma się przed odpowiedzią.</p><label class="setting-row"><span>Czas na odpowiedź</span><select data-lyrics-setting="answerTime" ${isHost ? "" : "disabled"}>${[15, 30, 45, 60].map(value => `<option value="${value}" ${settings.answerTime === value ? "selected" : ""}>${value} sekund</option>`).join("")}</select></label><label class="setting-row"><span>Kategoria</span><select data-lyrics-setting="category" ${isHost ? "" : "disabled"}>${categoryOptions}</select></label><div class="lyrics-settings-note"><b>Jak to działa?</b><small>Najpierw słuchacie krótkiego preview. Po zatrzymaniu audio każdy wpisuje brakujący fragment. Wynik liczy się procentowo za poprawne litery.</small><small class="lyrics-beta-note">Pula obejmuje tylko fragmenty dopasowane do odsłuchu.</small></div></div>`;
}
