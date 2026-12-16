import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  getFavoriteKey,
  buildTwitterUrl,
  applyHouseTheme,
} from './constants.js';
import {
  getHouses,
  getCharacters,
  getRandomQuote,
  getRandomQuoteByChar,
  getRandomQuoteByHouse,
  searchQuotes,
  getAvailableCount,
  getAvailableSeasons,
  getQuoteByIndex,
  getQuoteIndex,
} from './localData.js';

import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Filters from './components/Filters.jsx';
import QuoteCard from './components/QuoteCard.jsx';
import SoundPlayer from './components/SoundPlayer.jsx';
import FavoritesModal from './components/FavoritesModal.jsx';
import Footer from './components/Footer.jsx';

export default function App() {
  // --- State ---
  const [currentQuote, setCurrentQuote] = useState(null);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [favorites, setFavorites] = useState(() => {
    try {
      const raw = localStorage.getItem('got-favorites');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [isLoading, setIsLoading] = useState(false);
  const [houseSlug, setHouseSlug] = useState(null);
  const [charSlug, setCharSlug] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [season, setSeason] = useState(null);
  const [isFading, setIsFading] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [houses, setHouses] = useState([]);
  const [characters, setCharacters] = useState([]);
  const [availableSeasons, setAvailableSeasons] = useState([]);
  const [copyLabel, setCopyLabel] = useState('Copy to Clipboard');
  const [linkCopyLabel, setLinkCopyLabel] = useState('Copy Link');

  // --- Refs ---
  const historyRef = useRef([]);
  const isLoadingRef = useRef(false);
  const initializedRef = useRef(false);
  const skipNextFilterRef = useRef(false); // suppresses filter effect when a shared URL is loaded

  // --- Derived values ---
  const isFavorite = currentQuote
    ? favorites.some((f) => getFavoriteKey(f) === getFavoriteKey(currentQuote))
    : false;
  const twitterUrl = currentQuote ? buildTwitterUrl(currentQuote) : '#';
  const availableCount = useMemo(
    () => getAvailableCount(houseSlug, charSlug, searchTerm, season),
    [houseSlug, charSlug, searchTerm, season]
  );
  const canGoNext = historyIndex < historyRef.current.length - 1 || availableCount > 1;

  // --- Effects ---

  // Mount: load dropdowns, check for shared quote in URL, then load first quote
  useEffect(() => {
    setHouses(getHouses());
    setCharacters(getCharacters());
    setAvailableSeasons(getAvailableSeasons());

    const params = new URLSearchParams(window.location.search);
    const qParam = params.get('q');
    if (qParam !== null) {
      const idx = parseInt(qParam, 10);
      const shared = !Number.isNaN(idx) ? getQuoteByIndex(idx) : null;
      if (shared) {
        historyRef.current = [shared];
        setHistoryIndex(0);
        setCurrentQuote(shared);
        skipNextFilterRef.current = true; // prevent the initial filter effect from overwriting this
        initializedRef.current = true;
        return;
      }
    }

    fetchQuote(null, null, '', null);
    initializedRef.current = true;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Filter/search/season change: reset history and fetch a new quote
  useEffect(() => {
    if (!initializedRef.current) return;
    if (skipNextFilterRef.current) { skipNextFilterRef.current = false; return; }
    historyRef.current = [];
    setHistoryIndex(-1);
    fetchQuote(houseSlug, charSlug, searchTerm, season);
  }, [houseSlug, charSlug, searchTerm, season]); // eslint-disable-line react-hooks/exhaustive-deps

  // Persist favorites to localStorage
  useEffect(() => {
    localStorage.setItem('got-favorites', JSON.stringify(favorites));
  }, [favorites]);

  // Apply house theme whenever the displayed quote changes
  useEffect(() => {
    applyHouseTheme(currentQuote?.character?.house?.slug ?? null);
  }, [currentQuote]);

  // Update URL with the current quote's index so the page is shareable
  useEffect(() => {
    if (!currentQuote) return;
    const idx = getQuoteIndex(currentQuote.sentence);
    if (idx === -1) return;
    const url = new URL(window.location.href);
    url.searchParams.set('q', idx);
    window.history.replaceState(null, '', url);
  }, [currentQuote]);

  // --- Private helpers ---

  function fetchQuote(house, char, term, s, exclude = new Set()) {
    if (isLoadingRef.current) return;
    isLoadingRef.current = true;
    setIsLoading(true);
    setIsFading(true);

    let quote = null;
    try {
      if (term)       quote = searchQuotes(term, s, exclude);
      else if (house) quote = getRandomQuoteByHouse(house, s, exclude);
      else if (char)  quote = getRandomQuoteByChar(char, s, exclude);
      else            quote = getRandomQuote(s, exclude);
    } catch (err) {
      console.error('Error fetching quote:', err);
    } finally {
      isLoadingRef.current = false;
      setIsLoading(false);
    }

    setTimeout(() => {
      if (quote) {
        historyRef.current.push(quote);
        setHistoryIndex(historyRef.current.length - 1);
        setCurrentQuote(quote);
      } else {
        historyRef.current = [];
        setHistoryIndex(-1);
        setCurrentQuote(null);
      }
      setIsFading(false);
    }, 300);
  }

  function showWithFade(quote, index) {
    setIsFading(true);
    setTimeout(() => {
      setCurrentQuote(quote);
      setHistoryIndex(index);
      setIsFading(false);
    }, 300);
  }

  function getSeenSentences() {
    return new Set(historyRef.current.map((q) => q.sentence));
  }

  // --- Callbacks ---

  const handleGetNewQuote = useCallback(() => {
    fetchQuote(houseSlug, charSlug, searchTerm, season, getSeenSentences());
  }, [houseSlug, charSlug, searchTerm, season]); // eslint-disable-line react-hooks/exhaustive-deps

  const navigatePrev = useCallback(() => {
    const newIndex = historyIndex - 1;
    if (newIndex >= 0) showWithFade(historyRef.current[newIndex], newIndex);
  }, [historyIndex]);

  const navigateNext = useCallback(() => {
    const newIndex = historyIndex + 1;
    if (newIndex < historyRef.current.length) {
      showWithFade(historyRef.current[newIndex], newIndex);
    } else {
      fetchQuote(houseSlug, charSlug, searchTerm, season, getSeenSentences());
    }
  }, [historyIndex, houseSlug, charSlug, searchTerm, season]); // eslint-disable-line react-hooks/exhaustive-deps

  const onHouseChange = useCallback((slug) => {
    setHouseSlug(slug);
    setCharSlug(null);
    setSearchTerm('');
  }, []);

  const onCharChange = useCallback((slug) => {
    setCharSlug(slug);
    setHouseSlug(null);
    setSearchTerm('');
  }, []);

  const handleSearch = useCallback((term) => {
    setSearchTerm(term);
    setHouseSlug(null);
    setCharSlug(null);
  }, []);

  const onSeasonChange = useCallback((s) => {
    setSeason(s);
  }, []);

  const clearFilter = useCallback(() => {
    setHouseSlug(null);
    setCharSlug(null);
    setSearchTerm('');
    setSeason(null);
  }, []);

  const toggleFavorite = useCallback(() => {
    if (!currentQuote) return;
    const key = getFavoriteKey(currentQuote);
    setFavorites((prev) => {
      const exists = prev.findIndex((f) => getFavoriteKey(f) === key) !== -1;
      if (!exists) return [...prev, { ...currentQuote, savedAt: Date.now() }];
      return prev.filter((f) => getFavoriteKey(f) !== key);
    });
  }, [currentQuote]);

  const toggleShare = useCallback(() => setShareOpen((prev) => !prev), []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (modalOpen || isLoadingRef.current) return;
      switch (e.key) {
        case 'ArrowLeft':  navigatePrev();    break;
        case 'ArrowRight': navigateNext();    break;
        case 'f': case 'F': toggleFavorite(); break;
        case 's': case 'S': toggleShare();    break;
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [modalOpen, navigatePrev, navigateNext, toggleFavorite, toggleShare]);

  const copyToClipboard = useCallback(() => {
    if (!currentQuote) return;
    const housePart = currentQuote.character.house
      ? `, ${currentQuote.character.house.name}`
      : '';
    const text = `"${currentQuote.sentence}" — ${currentQuote.character.name}${housePart}`;
    navigator.clipboard.writeText(text).then(() => {
      setCopyLabel('Copied!');
      setTimeout(() => setCopyLabel('Copy to Clipboard'), 2000);
    });
  }, [currentQuote]);

  const copyLink = useCallback(() => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setLinkCopyLabel('Copied!');
      setTimeout(() => setLinkCopyLabel('Copy Link'), 2000);
    });
  }, []);

  const removeFavorite = useCallback((key) => {
    setFavorites((prev) => prev.filter((f) => getFavoriteKey(f) !== key));
  }, []);

  const closeModal = useCallback(() => setModalOpen(false), []);
  const openModal  = useCallback(() => setModalOpen(true),  []);

  // --- Render ---
  return (
    <>
      <Header onOpenModal={openModal} />

      <Hero
        isLoading={isLoading}
        houseSlug={currentQuote?.character?.house?.slug ?? null}
        onPrev={navigatePrev}
        onNext={navigateNext}
      >
        <Filters
          houses={houses}
          characters={characters}
          houseSlug={houseSlug}
          charSlug={charSlug}
          searchTerm={searchTerm}
          season={season}
          availableSeasons={availableSeasons}
          onHouseChange={onHouseChange}
          onCharChange={onCharChange}
          onSearch={handleSearch}
          onSeasonChange={onSeasonChange}
          onClearFilter={clearFilter}
        />
        <QuoteCard
          quote={currentQuote}
          isFading={isFading}
          isFavorite={isFavorite}
          shareOpen={shareOpen}
          historyIndex={historyIndex}
          availableCount={availableCount}
          canGoNext={canGoNext}
          twitterUrl={twitterUrl}
          copyLabel={copyLabel}
          linkCopyLabel={linkCopyLabel}
          onGetNewQuote={handleGetNewQuote}
          onPrev={navigatePrev}
          onNext={navigateNext}
          onToggleFavorite={toggleFavorite}
          onToggleShare={toggleShare}
          onCopyToClipboard={copyToClipboard}
          onCopyLink={copyLink}
        />
        <SoundPlayer />
      </Hero>

      <Footer />

      <FavoritesModal
        isOpen={modalOpen}
        favorites={favorites}
        onClose={closeModal}
        onRemove={removeFavorite}
      />
    </>
  );
}
