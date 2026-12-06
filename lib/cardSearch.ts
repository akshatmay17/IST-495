// Forgiving search for the "Add a card" list.
//
// People type cards the way they say them: "amex blue cash everyday",
// "bofa", "cap one venture", "saphire" (typo), or just "blu". Each word the
// user types must match the start of some word describing the card (issuer,
// issuer nicknames, card name, category, reward text). Words of four or more
// letters may be off by one typo. Results are ranked so the closest name
// match comes first.

export interface SearchableCard {
  name: string;
  issuer: string;
  category: string;
  rewardRate?: string;
}

// Nicknames people use for issuers and networks.
const ISSUER_ALIASES: Record<string, string[]> = {
  amex: ["american express", "amex"],
  chase: ["chase", "jpmorgan", "jp morgan"],
  "capital one": ["capital one", "capone", "cap one", "c1"],
  citi: ["citi", "citibank"],
  "bank of america": ["bank of america", "bofa", "boa"],
  "wells fargo": ["wells fargo", "wells", "wf"],
  "us bank": ["us bank", "usbank", "usb"],
  discover: ["discover"],
};

// Common short names for specific cards.
const CARD_ALIASES: Record<string, string[]> = {
  "sapphire reserve": ["csr"],
  "sapphire preferred": ["csp"],
  "freedom unlimited": ["cfu"],
  "freedom flex": ["cff"],
  "blue cash preferred": ["bcp"],
  "blue cash everyday": ["bce"],
  "venture x": ["vx"],
  "amazon prime visa": ["amazon"],
};

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/\+/g, " plus ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function words(text: string): string[] {
  const n = normalize(text);
  return n ? n.split(" ") : [];
}

/** True when a and b differ by at most one insert, delete or substitution. */
function withinOneEdit(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else {
      i++;
      j++;
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

/** Score how well one typed word matches one card word (0 = no match). */
function wordScore(typed: string, word: string): number {
  if (word === typed) return 4;
  if (word.startsWith(typed)) return 3;
  if (typed.length >= 4) {
    // Typo in a finished word ("saphire") or in a partly typed one ("everyd" vs "everyday").
    if (withinOneEdit(typed, word)) return 2;
    if (word.length > typed.length && withinOneEdit(typed, word.slice(0, typed.length))) return 2;
  }
  if (typed.length >= 3 && word.includes(typed)) return 1;
  return 0;
}

function issuerAliases(issuer: string): string[] {
  const key = normalize(issuer);
  const out = [issuer];
  for (const [name, aliases] of Object.entries(ISSUER_ALIASES)) {
    if (key.includes(name) || aliases.some((a) => key.includes(a))) out.push(...aliases);
  }
  return out;
}

interface Field {
  words: string[];
  weight: number;
}

function fieldsFor(card: SearchableCard): Field[] {
  const name = normalize(card.name);
  return [
    { words: words(card.name), weight: 3 },
    { words: (CARD_ALIASES[name] ?? []).flatMap(words), weight: 3 },
    { words: issuerAliases(card.issuer).flatMap(words), weight: 2 },
    { words: words(card.category), weight: 1 },
    { words: words(card.rewardRate ?? ""), weight: 0.5 },
  ];
}

/** Relevance of a card for a query; 0 means it should be hidden. */
export function scoreCard(card: SearchableCard, query: string): number {
  const typed = words(query).filter((w) => w !== "card" && w !== "credit");
  if (typed.length === 0) return 1;
  const fields = fieldsFor(card);
  let total = 0;
  for (const t of typed) {
    let best = 0;
    for (const f of fields) {
      for (const w of f.words) best = Math.max(best, wordScore(t, w) * f.weight);
    }
    if (best === 0) return 0; // every typed word must match something
    total += best;
  }
  const name = normalize(card.name);
  const q = normalize(query);
  if (name.startsWith(q)) total += 6;
  else if (`${normalize(card.issuer)} ${name}`.includes(q)) total += 4;
  return total;
}

/** Cards matching the query, best match first. An empty query returns all cards in their original order. */
export function searchCards<T extends SearchableCard>(cards: readonly T[], query: string): T[] {
  if (!normalize(query)) return [...cards];
  return cards
    .map((card, index) => ({ card, index, score: scoreCard(card, query) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((r) => r.card);
}
