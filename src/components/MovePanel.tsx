import { useMemo, useState } from 'react';
import { useBuild } from '../state/BuildContext';
import { MOVES } from '../data/moves';
import { PATHS, pathById } from '../data/paths';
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
        if (!state.paths.includes(m.pathId)) return false;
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
          {state.moves.length} selected · pick moves from paths you have unlocked. Locked
          paths show as greyed until you add them in Skill Tree.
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
              {!pathSelected && path.shardCost !== 0 && (
                <button
                  className="btn tiny"
                  onClick={() => dispatch({ type: 'addPath', id: path.id })}
                >
                  + Add path ({path.shardCost === null ? '?' : `${path.shardCost} shard`})
                </button>
              )}
              {pathSelected && <span className="pill pill-ok">path unlocked</span>}
            </div>
            <div className="move-grid">
              {moves.map((m) => {
                const selected = state.moves.includes(m.id);
                const clanOk = !m.exclusiveClan || state.clan === m.exclusiveClan;
                const disabled = !pathSelected || !clanOk;
                return (
                  <button
                    key={m.id}
                    className={`card move-card ${selected ? 'selected' : ''} ${
                      disabled ? 'dimmed' : ''
                    }`}
                    onClick={() => dispatch({ type: 'toggleMove', id: m.id })}
                    title={
                      disabled
                        ? !pathSelected
                          ? `Needs the ${pathById(m.pathId)?.name} path`
                          : `Needs ${clanById(m.exclusiveClan)?.name}`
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
