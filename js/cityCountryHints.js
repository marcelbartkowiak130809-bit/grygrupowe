import { cityCountryExplanations } from "../content/cityCountryExplanations.js?v=20261210-6";
import { activeCityCategories, cityAnswerIssue, cityLetters } from "./cityCountry.js?v=20261217-18";

const key = value => value.toLocaleLowerCase("pl-PL").normalize("NFD")
  .replace(/\p{M}/gu, "").replaceAll("ł", "l").replace(/['’]/g, "")
  .replace(/[^\p{L}\p{N}]+/gu, " ").trim();

const descriptions = Object.fromEntries(Object.entries(cityCountryExplanations).map(([category, lines]) => [
  category, new Map(lines.trim().split("\n").flatMap(line => {
    const [description, ...answers] = line.trim().split("|");
    return answers.map(answer => [key(answer), description]);
  })),
]));

export function cityAnswerHint(value, letter, category, settings) {
  if (typeof value !== "string" || !value.trim()) return null;
  const issue = cityAnswerIssue(value,letter,category,settings);
  if (issue) return { status:"invalid", description:issue };
  const answer = key(value);
  const description = descriptions[category]?.get(answer);
  if (description) return { status:"known", description };
  const note = categoryNotes[category]?.get(answer);
  return { status:"unknown", description:note || "" };
}

export function cityAiHintKey(category, value) {
  const encoded = Array.from(value.normalize("NFC").trim().toLocaleLowerCase("pl-PL"), character =>
    character.codePointAt(0).toString(36)).join("-");
  return `${category}:${encoded}`;
}

export function cityAiCandidates(game, players) {
  const letter = game.letters?.[game.round - 1];
  if (!cityLetters.includes(letter) || game.cityHints === false || game.cityAiEnabled === false) return [];
  const entries = new Map();
  for (const [category, name] of activeCityCategories(game)) {
    for (const player of players) {
      const value = game.answers?.[player]?.[category];
      if (typeof value !== "string" || value.length > 60) continue;
      const hint = cityAnswerHint(value, letter, category, game);
      if (hint?.status !== "unknown" || hint.description) continue;
      const id = cityAiHintKey(category, value);
      if (!entries.has(id)) entries.set(id, {id, category, name, value});
    }
  }
  return [...entries.values()];
}

export function cityAiAnswerHint(hints, category, value) {
  if (!hints || typeof value !== "string") return null;
  const hint = hints[cityAiHintKey(category, value)];
  if (!["fits", "unsure", "mismatch"].includes(hint?.status) || typeof hint.description !== "string") return null;
  return {status:hint.status, description:hint.description.slice(0,160)};
}

const categoryNotes = {
  country:new Map([
    ["europa","Europa to kontynent. W tej kategorii szukacie państwa."],
    ["afryka","Afryka to kontynent, na którym leży wiele państw."],
    ["warszawa","Warszawa to miasto i stolica Polski."],
    ["antarktyda","Antarktyda to kontynent bez własnego państwa."],
    ["australazja","Australazja to region geograficzny obejmujący m.in. Australię."],
  ]),
  city:new Map([
    ["polska","Polska to nazwa państwa. Sprawdźcie, czy gracz ma na myśli konkretną miejscowość."],
    ["wielkopolska","Wielkopolska to region, do którego należy m.in. Poznań."],
  ]),
  animal:new Map([
    ["zwierze","To nazwa całej kategorii. Poproście o nazwę konkretnego zwierzęcia lub grupy."],
    ["bakteria","Bakterie tworzą odrębną grupę organizmów."],
    ["drozdze","Drożdże należą do grzybów."],
  ]),
  produce:new Map([
    ["omlet","Omlet to danie z jajek. Pasuje do kategorii Jedzenie."],
    ["orzechy","To ogólna nazwa. Sprawdźcie, czy akceptujecie grupy produktów."],
  ]),
  car:new Map([
    ["golf","Golf to model Volkswagena. Sprawdźcie, czy zaliczacie również modele."],
    ["mustang","Mustang to model Forda. Sprawdźcie, czy zaliczacie również modele."],
  ]),
};
