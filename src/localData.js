import rawData from './data/quotes.json';

// --- Private helpers ---

function buildQuote(q) {
  const char = rawData.characters[q.character];
  const houseSlug = char.house;
  const house = houseSlug ? rawData.houses[houseSlug] : null;
  return {
    sentence: q.sentence,
    season: q.season ?? null,
    character: {
      name: char.name,
      slug: q.character,
      house: house ? { name: house.name, slug: houseSlug } : null,
    },
  };
}

function getHousePool(houseSlug) {
  const memberSlugs = new Set(
    Object.entries(rawData.characters)
      .filter(([, c]) => c.house === houseSlug)
      .map(([slug]) => slug)
  );
  return rawData.quotes.filter((q) => memberSlugs.has(q.character));
}

function getSearchPool(term) {
  const lower = term.toLowerCase().trim();
  if (!lower) return rawData.quotes;
  return rawData.quotes.filter((q) => {
    const char = rawData.characters[q.character];
    return (
      q.sentence.toLowerCase().includes(lower) ||
      char.name.toLowerCase().includes(lower)
    );
  });
}

function applySeasonFilter(pool, season) {
  if (!season) return pool;
  return pool.filter((q) => q.season === season);
}

// Picks a random quote from pool, preferring unseen ones.
function pickFrom(pool, exclude) {
  if (!pool.length) return null;
  const unseen = exclude.size ? pool.filter((q) => !exclude.has(q.sentence)) : pool;
  const source = unseen.length ? unseen : pool;
  return buildQuote(source[Math.floor(Math.random() * source.length)]);
}

// --- Exported data accessors ---

export function getHouses() {
  return Object.entries(rawData.houses)
    .map(([slug, house]) => ({ slug, name: house.name }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function getCharacters() {
  return Object.entries(rawData.characters).map(([slug, char]) => ({
    slug,
    name: char.name,
    quotes: rawData.quotes.filter((q) => q.character === slug).map((q) => q.sentence),
  }));
}

// Returns the number of distinct seasons that have at least one quote.
export function getAvailableSeasons() {
  const seasons = new Set(
    rawData.quotes.map((q) => q.season).filter(Boolean)
  );
  return [...seasons].sort((a, b) => a - b);
}

// --- Shareable URL helpers ---

export function getQuoteByIndex(index) {
  const q = rawData.quotes[index];
  return q ? buildQuote(q) : null;
}

export function getQuoteIndex(sentence) {
  return rawData.quotes.findIndex((q) => q.sentence === sentence);
}

// --- Quote fetchers ---

export function getRandomQuote(season, exclude = new Set()) {
  return pickFrom(applySeasonFilter(rawData.quotes, season), exclude);
}

export function getRandomQuoteByChar(charSlug, season, exclude = new Set()) {
  const pool = applySeasonFilter(
    rawData.quotes.filter((q) => q.character === charSlug),
    season
  );
  return pickFrom(pool, exclude);
}

export function getRandomQuoteByHouse(houseSlug, season, exclude = new Set()) {
  return pickFrom(applySeasonFilter(getHousePool(houseSlug), season), exclude);
}

export function searchQuotes(term, season, exclude = new Set()) {
  return pickFrom(applySeasonFilter(getSearchPool(term), season), exclude);
}

// --- Pool size ---

export function getAvailableCount(houseSlug, charSlug, term, season) {
  let pool;
  if (term)      pool = getSearchPool(term);
  else if (charSlug) pool = rawData.quotes.filter((q) => q.character === charSlug);
  else if (houseSlug) pool = getHousePool(houseSlug);
  else           pool = rawData.quotes;
  return applySeasonFilter(pool, season).length;
}
