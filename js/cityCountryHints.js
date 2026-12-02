import { cityCountryExplanations } from "../content/cityCountryExplanations.js?v=20261202-8";
import { cityAnswerMatches } from "./cityCountry.js?v=20261202-13";

const key = value => value.toLocaleLowerCase("pl-PL").normalize("NFD")
  .replace(/\p{M}/gu, "").replaceAll("ł", "l").replace(/['’]/g, "")
  .replace(/[^\p{L}\p{N}]+/gu, " ").trim();

const descriptions = Object.fromEntries(Object.entries(cityCountryExplanations).map(([category, lines]) => [
  category, new Map(lines.trim().split("\n").flatMap(line => {
    const [description, ...answers] = line.trim().split("|");
    return answers.map(answer => [key(answer), description]);
  })),
]));

export function cityAnswerHint(value, letter, category) {
  if (!value) return null;
  if (!cityAnswerMatches(value, letter, category)) return { status:"invalid", description:"" };
  const description = descriptions[category]?.get(key(value));
  return description ? { status:"known", description } : { status:"unknown", description:"" };
}
