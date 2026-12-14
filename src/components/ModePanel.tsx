import { useMemo, useState } from 'react';
import { useBuild } from '../state/BuildContext';
import { MODES } from '../data/modes';
import { pathById } from '../data/paths';
import { clanById } from '../data/clans';

export function ModePanel() {
  const { state, dispatch } = useBuild();
  const [query, setQuery] = useState('');

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = MODES.filter(
      (m) => !q || m.name.toLowerCase().includes(q) || m.family.toLowerCase().includes(q),
    );
    const map = new Map<string, typeof MODES>();
    for (const m of list) {
      const arr = map.get(m.family) ?? [];
      arr.push(m);
      map.set(m.family, arr);
    }
    return [...map.entries()];
  }, [query]);

  const modeAvailable = (mode: (typeof MODES)[number]) => {
    const pathOk = (mode.requires.paths ?? []).every((p) => state.paths.includes(p));
    const clanOk =
      !mode.requires.clans?.length ||
      (state.clan !== null && mode.requires.clans.includes(state.clan));
    return { pathOk, clanOk, ok: pathOk && clanOk };
  };

  return (
    <section>
      <div className="section-head">
        <h2>Modes &amp; awakenings</h2>
        <p>
          Awakenings are gated by bloodline and skill path — the badges show what your
          current build still needs.
        </p>
      </div>

      <div className="toolbar">
        <input
          className="search"
          placeholder="Search modes…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {groups.map(([family, list]) => (
        <div className="move-group" key={family}>
          <div className="move-group-head">
            <h3>{family}</h3>
          </div>
          <div className="move-grid">
            {list.map((mode) => {
              const selected = state.modes.includes(mode.id);
              const { pathOk, clanOk, ok } = modeAvailable(mode);
              return (
                <button
                  key={mode.id}
                  className={`card mode-card ${selected ? 'selected' : ''} ${!ok ? 'dimmed' : ''}`}
                  onClick={() => dispatch({ type: 'toggleMode', id: mode.id })}
                >
                  <div className="move-top">
                    {!clanOk && mode.requires.clans && (
                      <span className="tag tag-clan">
                        needs {mode.requires.clans.map((c) => clanById(c)?.name).join('/')}
                      </span>
                    )}
                    {!pathOk && mode.requires.paths && (
                      <span className="tag tag-path">
                        needs {mode.requires.paths.map((p) => pathById(p)?.name).join(' + ')}
                      </span>
                    )}
                    {ok && <span className="pill pill-ok">available</span>}
                  </div>
                  <h4>{mode.name}</h4>
                  <p className="muted">{mode.description}</p>
                  {mode.moves.length > 0 && (
                    <div className="mode-inputs">
                      {mode.moves.map((mv) => (
                        <span className="input-chip" key={mv.input + mv.name}>
                          <kbd>{mv.input}</kbd> {mv.name}
                        </span>
                      ))}
                    </div>
                  )}
                  {mode.requires.note && <p className="req-line">{mode.requires.note}</p>}
                  {mode.warning && <p className="danger-line">⚠ {mode.warning}</p>}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </section>
  );
}
