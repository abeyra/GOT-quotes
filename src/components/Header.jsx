import KeyboardLegend from './KeyboardLegend.jsx';

export default function Header({ onOpenModal }) {
  return (
    <header>
      <img
        className="header__logo"
        src="/got-logo.svg"
        alt="Game of Thrones"
      />
      <h2 className="header__title">Random Quote Generator</h2>
      <div className="header__controls">
        <button
          className="header__favorites-btn"
          id="open-favorites"
          aria-label="View favorites"
          onClick={onOpenModal}
        >
          &#9825; Favorites
        </button>
        <KeyboardLegend />
      </div>
    </header>
  );
}
