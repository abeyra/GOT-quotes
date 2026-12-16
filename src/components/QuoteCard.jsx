import Actions from './Actions.jsx';
import SharePanel from './SharePanel.jsx';

export default function QuoteCard({
  quote,
  isFading,
  isFavorite,
  shareOpen,
  historyIndex,
  availableCount,
  canGoNext,
  twitterUrl,
  copyLabel,
  linkCopyLabel,
  onGetNewQuote,
  onPrev,
  onNext,
  onToggleFavorite,
  onToggleShare,
  onCopyToClipboard,
  onCopyLink,
}) {
  const houseName = quote?.character?.house?.name ?? '';

  return (
    <div className={`got__container${isFading ? ' got__container--fading' : ''}`}>
      <div className="got__house-badge">
        <span className="got__house-name">{houseName}</span>
      </div>

      {!quote ? (
        <p className="got__no-results" aria-live="polite">
          No quotes match this filter combination.
        </p>
      ) : (
        <>
          <p className="got__quote" aria-live="polite" aria-atomic="true">
            {quote.sentence}
          </p>
          <p className="got__character">{quote.character.name}</p>
        </>
      )}

      {availableCount > 0 && (
        <p className="got__counter" aria-label={`Quote ${Math.min(historyIndex + 1, availableCount)} of ${availableCount}`}>
          {Math.min(historyIndex + 1, availableCount)} / {availableCount}
        </p>
      )}

      <Actions
        historyIndex={historyIndex}
        canGoNext={canGoNext}
        isFavorite={isFavorite}
        onPrev={onPrev}
        onNext={onNext}
        onToggleFavorite={onToggleFavorite}
        onToggleShare={onToggleShare}
      />

      <SharePanel
        shareOpen={shareOpen}
        twitterUrl={twitterUrl}
        copyLabel={copyLabel}
        linkCopyLabel={linkCopyLabel}
        onCopy={onCopyToClipboard}
        onCopyLink={onCopyLink}
      />

      <button className="got__button" onClick={onGetNewQuote}>
        Another Quote
      </button>
    </div>
  );
}
