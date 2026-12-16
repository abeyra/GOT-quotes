import { useState } from 'react';

const SHORTCUTS = [
  { keys: ['←', '→'], label: 'Previous / Next quote' },
  { keys: ['F'],       label: 'Toggle favorite' },
  { keys: ['S'],       label: 'Share panel' },
];

export default function KeyboardLegend() {
  const [open, setOpen] = useState(false);

  return (
    <div className="kbd-legend">
      <button
        className="kbd-legend__btn"
        onClick={() => setOpen((o) => !o)}
        aria-label="Keyboard shortcuts"
        aria-expanded={open}
      >
        ?
      </button>

      {open && (
        <>
          <div className="kbd-legend__backdrop" onClick={() => setOpen(false)} />
          <div className="kbd-legend__panel" role="dialog" aria-label="Keyboard shortcuts">
            <p className="kbd-legend__heading">Keyboard shortcuts</p>
            <table className="kbd-legend__table">
              <tbody>
                {SHORTCUTS.map(({ keys, label }) => (
                  <tr key={label}>
                    <td>
                      {keys.map((k) => (
                        <kbd key={k}>{k}</kbd>
                      ))}
                    </td>
                    <td>{label}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
