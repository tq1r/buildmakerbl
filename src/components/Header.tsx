import { useEffect, useRef, useState } from 'react';
import { useBuild } from '../state/BuildContext';

export function Header() {
  const { state, dispatch, saveCurrent, saved, loadSaved, removeSaved, copyShare, copied } =
    useBuild();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  return (
    <header className="header">
      <div className="brand">
        <img className="brand-logo" src="/logo-bloodlines.webp" alt="Bloodlines" />
        <img className="header-pet" src="/sharingan-pet.gif" alt="" title="Wiki pet" />
        <div>
          <h1>Bloodlines Build Maker</h1>
          <p>Plan your slot before you spend a single Shard</p>
        </div>
      </div>

      <div className="header-actions">
        <input
          className="build-name"
          value={state.name}
          onChange={(e) => dispatch({ type: 'setName', name: e.target.value })}
          placeholder="Build name…"
          aria-label="Build name"
        />

        <button className="btn" onClick={() => dispatch({ type: 'reset' })}>
          New
        </button>

        <div className="menu-anchor" ref={menuRef}>
          <button className="btn" onClick={() => setMenuOpen((o) => !o)}>
            Builds ▾
          </button>
          {menuOpen && (
            <div className="menu">
              <button
                className="menu-item primary"
                onClick={() => {
                  saveCurrent();
                  setMenuOpen(false);
                }}
              >
                Save current build
              </button>
              {saved.length === 0 && <div className="menu-empty">No saved builds yet.</div>}
              {saved.map((b) => (
                <div className="menu-row" key={b.id}>
                  <button
                    className="menu-item"
                    onClick={() => {
                      loadSaved(b);
                      setMenuOpen(false);
                    }}
                  >
                    {b.name}
                  </button>
                  <button
                    className="menu-x"
                    title="Delete"
                    onClick={() => removeSaved(b.id)}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button className="btn accent" onClick={copyShare}>
          {copied ? 'Copied ✓' : 'Copy share link'}
        </button>
      </div>
    </header>
  );
}
