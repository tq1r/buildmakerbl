import { useMemo, useState } from 'react';
import { useBuild } from '../state/BuildContext';
import { MODES } from '../data/modes';
import type { GameMode, BuildState } from '../types';
import { pathById } from '../data/paths';
import { clanById } from '../data/clans';

interface ReqRow {
  met: boolean;
  text: string;
}

/** Requirement checklist for one mode against the current build. */
function requirementsFor(mode: GameMode, state: BuildState): ReqRow[] {
  const rows: ReqRow[] = [];
  for (const p of mode.requires.paths ?? []) {
    rows.push({
      met: state.paths.includes(p),
      text: `${pathById(p)?.name ?? p} path`,
    });
  }
  if (mode.requires.clans?.length) {
    rows.push({
      met: state.clan !== null && mode.requires.clans.includes(state.clan),
      text: `${mode.requires.clans.map((c) => clanById(c)?.name ?? c).join(' or ')} clan`,
    });
  }
  if (mode.exclusiveClan) {
    rows.push({
      met: state.clan === mode.exclusiveClan,
      text: `${clanById(mode.exclusiveClan)?.name ?? mode.exclusiveClan} exclusive`,
    });
  }
  return rows;
}

export function ModePanel() {
  const { state, dispatch } = useBuild();
  const [query, setQuery] = useState('');

  const { available, locked } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = MODES.filter(
      (m) => !q || m.name.toLowerCase().includes(q) || m.family.toLowerCase().includes(q),
    );
    const available: GameMode[] = [];
    const locked: GameMode[] = [];
    for (const m of list) {
      const rows = requirementsFor(m, state);
      (rows.every((r) => r.met) ? available : locked).push(m);
    }
    // Selected-but-invalid modes stay visible at the front of the locked list.
    locked.sort((a, b) => Number(state.modes.includes(b.id)) - Number(state.modes.includes(a.id)));
    return { available, locked };
  }, [query, state]);

  const ModeCard = ({ mode, canUse }: { mode: GameMode; canUse: boolean }) => {
    const selected = state.modes.includes(mode.id);
    const rows = requirementsFor(mode, state);
    const missing = rows.filter((r) => !r.met).length;
    return (
      <button
        className={`card mode-card ${selected ? 'selected' : ''} ${!canUse ? 'locked' : ''}`}
        onClick={() => dispatch({ type: 'toggleMode', id: mode.id })}
      >
        <div className="move-top">
          <span className="type-badge type-mode">{mode.family}</span>
          {canUse ? (
            <span className="pill pill-ok">available</span>
          ) : (
            <span className="pill pill-warn">
              needs {missing || rows.length} requirement{missing || rows.length > 1 ? 's' : ''}
            </span>
          )}
          {selected && <span className="pill pill-ok">in build</span>}
        </div>
        <h4>{mode.name}</h4>

        {(rows.length > 0 || mode.requires.note) && (
          <ul className="req-list">
            {rows.map((r) => (
              <li key={r.text} className={r.met ? 'met' : 'unmet'}>
                <span className="req-mark">{r.met ? '✓' : '✗'}</span>
                {r.text}
                {!r.met && r.text.endsWith('path') && (
                  <em> — open it in the skill tree</em>
                )}
                {!r.met && r.text.endsWith('clan') && (
                  <em> — pick it under Bloodline</em>
                )}
                {!r.met && r.text.endsWith('exclusive') && (
                  <em> — pick it under Bloodline</em>
                )}
              </li>
            ))}
            {mode.requires.note && <li className="req-note">{mode.requires.note}</li>}
          </ul>
        )}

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
        {mode.warning && <p className="danger-line">⚠ {mode.warning}</p>}
      </button>
    );
  };

  return (
    <section className="page-section" id="modes">
      <div className="section-head">
        <h2>Available modes for this build</h2>
        <p>
          Awakenings are gated by bloodline and skill paths — every card lists exactly
          what your build needs. Green rows are met, red rows are still missing.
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

      <div className="mode-group">
        <h3 className="category-title">
          Available now <span className="count-badge">{available.length}</span>
        </h3>
        <div className="move-grid">
          {available.map((m) => (
            <ModeCard key={m.id} mode={m} canUse />
          ))}
        </div>
        {available.length === 0 && (
          <p className="empty">
            Nothing yet — open a path in the skill tree or pick a bloodline and the
            modes it unlocks will appear here.
          </p>
        )}
      </div>

      <div className="mode-group">
        <h3 className="category-title">
          Not available yet <span className="count-badge">{locked.length}</span>
        </h3>
        <div className="move-grid">
          {locked.map((m) => (
            <ModeCard key={m.id} mode={m} canUse={false} />
          ))}
        </div>
        {locked.length === 0 && <p className="empty">Every listed mode fits your build.</p>}
      </div>
    </section>
  );
}
