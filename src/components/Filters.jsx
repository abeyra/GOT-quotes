import { useState, useEffect, useRef } from 'react';

export default function Filters({
  houses,
  characters,
  houseSlug,
  charSlug,
  searchTerm,
  season,
  availableSeasons,
  onHouseChange,
  onCharChange,
  onSearch,
  onSeasonChange,
  onClearFilter,
}) {
  const [inputValue, setInputValue] = useState(searchTerm);
  const debounceRef = useRef(null);

  useEffect(() => {
    setInputValue(searchTerm);
  }, [searchTerm]);

  // Cancel any pending debounce on unmount to prevent stale callbacks
  useEffect(() => () => clearTimeout(debounceRef.current), []);

  const charsWithQuotes = characters
    .filter((c) => c.quotes && c.quotes.length > 0)
    .sort((a, b) => a.name.localeCompare(b.name));

  function handleInputChange(e) {
    const value = e.target.value;
    setInputValue(value);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      onSearch(value.trim());
    }, 350);
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') {
      clearTimeout(debounceRef.current);
      onSearch(inputValue.trim());
    }
  }

  function handleClear() {
    clearTimeout(debounceRef.current);
    setInputValue('');
    onSearch('');
  }

  // Build chip label from active filters (season stacks with others)
  const parts = [];
  if (houseSlug)   parts.push(houses.find((h) => h.slug === houseSlug)?.name ?? houseSlug);
  else if (charSlug)   parts.push(characters.find((c) => c.slug === charSlug)?.name ?? charSlug);
  else if (searchTerm) parts.push(`"${searchTerm}"`);
  if (season) parts.push(`Season ${season}`);
  const chipLabel = parts.length ? parts.join(' · ') : null;

  return (
    <div className="got__filters">
      <div className="got__filters__row">
        <select
          className="got__select got__select--house"
          id="house-select"
          value={houseSlug || ''}
          onChange={(e) => { clearTimeout(debounceRef.current); onHouseChange(e.target.value || null); }}
        >
          <option value="">All Houses</option>
          {houses.map((house) => (
            <option key={house.slug} value={house.slug}>
              {house.name}
            </option>
          ))}
        </select>

        <select
          className="got__select got__select--char"
          id="char-select"
          value={charSlug || ''}
          onChange={(e) => { clearTimeout(debounceRef.current); onCharChange(e.target.value || null); }}
        >
          <option value="">All Characters</option>
          {charsWithQuotes.map((char) => (
            <option key={char.slug} value={char.slug}>
              {char.name}
            </option>
          ))}
        </select>

        <select
          className="got__select got__select--season"
          id="season-select"
          value={season || ''}
          onChange={(e) => onSeasonChange(e.target.value ? Number(e.target.value) : null)}
          aria-label="Filter by season"
        >
          <option value="">All Seasons</option>
          {availableSeasons.map((s) => (
            <option key={s} value={s}>
              Season {s}
            </option>
          ))}
        </select>
      </div>

      <div className="got__search">
        <input
          className="got__search__input"
          type="text"
          placeholder="Search quotes or characters…"
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          aria-label="Search quotes"
        />
        {inputValue && (
          <button
            className="got__search__clear"
            onClick={handleClear}
            aria-label="Clear search"
          >
            ×
          </button>
        )}
        <button
          className="got__search__btn"
          onClick={() => { clearTimeout(debounceRef.current); onSearch(inputValue.trim()); }}
          aria-label="Submit search"
        >
          Search
        </button>
      </div>

      {chipLabel && (
        <div className="got__filter-chip" role="status">
          <span className="got__filter-chip__label">Filtering: {chipLabel}</span>
          <button
            className="got__filter-chip__clear"
            onClick={() => { clearTimeout(debounceRef.current); setInputValue(''); onClearFilter(); }}
            aria-label="Clear active filter"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
