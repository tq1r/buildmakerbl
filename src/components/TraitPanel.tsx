import { useMemo, useState } from 'react';
import { useBuild } from '../state/BuildContext';
import { TRAITS } from '../data/traits';

export function TraitPanel() {
  const { state, dispatch } = useBuild();
  const [query, setQuery] = useState('');

  const traits = useMemo(
    () => TRAITS.filter((t) => t.kind === 'trait'),
    [],
  );
  const flaws = useMemo(() => TRAITS.filter((t) => t.kind === 'flaw'), []);

  const q = query.trim().toLowerCase();
  const match = (name: string, effect: string) =>
    !q || name.toLowerCase().includes(q) || effect.toLowerCase().includes(q);

  const shownTraits = traits.filter((t) => match(t.name, t.effect));
  const shownFlaws = flaws.filter((t) => match(t.name, t.effect));

  return (
    <section className="page-section" id="traits">
      <div className="section-head">
        <h2>Traits &amp; flaws</h2>
        <p>
          {state.traits.length} traits · {state.flaws.length} flaws selected. Rerolls cost
          100 Acumen and two Switchpowder at the Slithering Sannin; Trait Scrolls offer a
          free choice.
        </p>
      </div>

      <div className="toolbar">
        <input
          className="search"
          placeholder="Search traits & flaws…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="trait-columns">
        <div>
          <h3 className="category-title">Traits</h3>
          <div className="trait-list">
            {shownTraits.map((t) => {
              const selected = state.traits.includes(t.id);
              return (
                <button
                  key={t.id}
                  className={`card trait-row ${selected ? 'selected' : ''}`}
                  onClick={() => dispatch({ type: 'toggleTrait', id: t.id })}
                >
                  <div className="trait-name">
                    <span className={`dot dot-${selected ? 'on' : 'off'}`} />
                    {t.name}
                  </div>
                  <p className="muted">{t.effect}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="category-title">Flaws</h3>
          <div className="trait-list">
            {shownFlaws.map((t) => {
              const selected = state.flaws.includes(t.id);
              return (
                <button
                  key={t.id}
                  className={`card trait-row flaw ${selected ? 'selected' : ''}`}
                  onClick={() => dispatch({ type: 'toggleFlaw', id: t.id })}
                >
                  <div className="trait-name">
                    <span className={`dot dot-${selected ? 'on-flaw' : 'off'}`} />
                    {t.name}
                  </div>
                  <p className="muted">{t.effect}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
      {shownTraits.length === 0 && shownFlaws.length === 0 && (
        <p className="empty">Nothing matches your search.</p>
      )}
    </section>
  );
}
