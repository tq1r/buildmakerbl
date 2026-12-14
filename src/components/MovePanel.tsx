import { useMemo, useState } from 'react';
import { useBuild } from '../state/BuildContext';
import { MOVES } from '../data/moves';
import { PATHS } from '../data/paths';
import { clanById } from '../data/clans';

const TYPE_LABEL: Record<string, string> = {
  skill: 'Skill',
  passive: 'Passive',
  m1: 'M1',
  m2: 'M2',
  ultimate: 'Ultimate',
};

export function MovePanel() {
  const { state, dispatch } = useBuild();
  const [query, setQuery] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MOVES.filter((m) => {
      if (q && !m.name.toLowerCase().includes(q) && !m.description.toLowerCase().includes(q))
        return false;
      if (availableOnly) {
        if (m.pathId !== 'core' && !state.paths.includes(m.pathId)) return false;
        if (m.exclusiveClan && state.clan !== m.exclusiveClan) return false;
      }
      return true;
    });
  }, [query, availableOnly, state.paths, state.clan]);

  const byPath = PATHS.map((p) => ({
    path: p,
    moves: filtered.filter((m) => m.pathId === p.id),
  })).filter((g) => g.moves.length > 0);

  return (
    <section>
      <div className="section-head">
        <h2>Jutsu &amp; passives</h2>
        <p>
          {state.moves.length} selected · picking a move opens its branch (and the shard
          cost) automatically — or plan it visually in the Skill Tree.
        </p>
      </div>

      <div className="toolbar">
        <input
          className="search"
          placeholder="Search moves…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <label className="check-inline">
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(e) => setAvailableOnly(e.target.checked)}
          />
          Available only
        </label>
      </div>

      {byPath.map(({ path, moves }) => {
        const pathSelected = path.id === 'core' || state.paths.includes(path.id);
        return (
          <div className="move-group" key={path.id}>
            <div className="move-group-head">
              <h3>{path.name}</h3>
              {pathSelected && <span className="pill pill-ok">path unlocked</span>}
            </div>
            <div className="move-grid">
              {moves.map((m) => {
                const selected = state.moves.includes(m.id);
                const clanOk = !m.exclusiveClan || state.clan === m.exclusiveClan;
                const conflictWith = (m.conflictsWith ?? []).find((c) =>
                  state.moves.includes(c),
                );
                const disabled = !clanOk || Boolean(conflictWith);
                return (
                  <button
                    key={m.id}
                    className={`card move-card ${selected ? 'selected' : ''} ${
                      disabled ? 'dimmed' : ''
                    }`}
                    onClick={() => dispatch({ type: 'toggleMove', id: m.id })}
                    title={
                      disabled
                        ? !clanOk
                          ? `Needs ${clanById(m.exclusiveClan)?.name}`
                          : `Permalocked by ${
                              MOVES.find((x) => x.id === conflictWith)?.name
                            }`
                        : m.description
                    }
                  >
                    <div className="move-top">
                      <span className={`type-badge type-${m.type}`}>{TYPE_LABEL[m.type]}</span>
                      {m.exclusiveClan && (
                        <span className="tag tag-clan">{clanById(m.exclusiveClan)?.name}</span>
                      )}
                    </div>
                    <h4>{m.name}</h4>
                    <p className="muted">{m.description}</p>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
      {byPath.length === 0 && <p className="empty">No moves match your search.</p>}
    </section>
  );
}
