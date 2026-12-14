import { useBuild } from '../state/BuildContext';
import { clanById } from '../data/clans';
import { pathById } from '../data/paths';
import { moveById } from '../data/moves';
import { modeById } from '../data/modes';
import { traitById, weaponById } from '../data/traits';
import { armorById } from '../data/armor';
import { suggestionsFor } from '../state/validation';

function Meter({
  label,
  used,
  cap,
  suffix,
  unknown,
}: {
  label: string;
  used: number;
  cap: number;
  suffix?: string;
  unknown?: number;
}) {
  const pct = cap > 0 ? Math.min(100, (used / cap) * 100) : 0;
  const state = used > cap ? 'over' : pct >= 85 ? 'near' : 'ok';
  return (
    <div className="meter">
      <div className="meter-head">
        <span>{label}</span>
        <span className={`meter-value ${state}`}>
          {used}
          {suffix ?? `/${cap}`}
          {unknown ? <em className="unknown-note"> (+{unknown} ?)</em> : null}
        </span>
      </div>
      <div className="meter-track">
        <div className={`meter-fill ${state}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function SummaryPanel() {
  const { state, totals, issues, dispatch } = useBuild();
  const clan = clanById(state.clan);
  const weapon = weaponById(state.weapon);
  const armor = armorById(state.armor);
  const suggestions = suggestionsFor(state);

  const errors = issues.filter((i) => i.severity === 'error');
  const warnings = issues.filter((i) => i.severity === 'warning');
  const infos = issues.filter((i) => i.severity === 'info');

  const itemEntries = Object.entries(totals.items).sort((a, b) => a[0].localeCompare(b[0]));

  return (
    <div className="summary">
      <div className="summary-block">
        <h3>Build summary</h3>
        <div className="summary-line">
          <span className="muted">Clan</span>
          <strong>{clan ? clan.name : '— not set —'}</strong>
        </div>
        <div className="summary-line">
          <span className="muted">Weapon</span>
          <strong>{weapon ? weapon.name : '— not set —'}</strong>
        </div>
        <div className="summary-line">
          <span className="muted">Armor</span>
          <strong>{armor ? armor.name : '— not set —'}</strong>
        </div>
        <div className="summary-line">
          <span className="muted">Paths</span>
          <strong>{state.paths.length}</strong>
        </div>
        <div className="summary-line">
          <span className="muted">Moves</span>
          <strong>{state.moves.length}</strong>
        </div>
        <div className="summary-line">
          <span className="muted">Modes</span>
          <strong>{state.modes.length}</strong>
        </div>
        <div className="summary-line">
          <span className="muted">Traits / Flaws</span>
          <strong>
            {state.traits.length} / {state.flaws.length}
          </strong>
        </div>
      </div>

      <div className="summary-block">
        <h3>Budget</h3>
        <Meter
          label="Chakra Shards"
          used={totals.shards}
          cap={totals.shardCap}
          unknown={totals.unknownCostPaths}
        />
        <p className="muted small">
          Cap {totals.shardCap === 5 ? '5 — you picked Otsutsuki (the only clan with a fifth Shard)' : '4 — Otsutsuki is the only clan that gets 5'}
        </p>
        <Meter label="Ryo" used={totals.ryo} cap={totals.ryoCap} />
        <Meter label="Acumen" used={totals.acumen} cap={totals.acumenCap} />
        <Meter label="Chakra Fragments" used={totals.fragments} cap={totals.fragments} suffix=" needed" />
        <p className="muted small">
          {totals.ageUpsNeeded} age-up{totals.ageUpsNeeded === 1 ? '' : 's'} needed for your
          Shards (one Chakra Point break per age-up).
        </p>
      </div>

      {itemEntries.length > 0 && (
        <div className="summary-block">
          <h3>Shopping list</h3>
          <ul className="shopping">
            {itemEntries.map(([name, count]) => (
              <li key={name}>
                <span>{name}</span>
                <strong>×{count}</strong>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="summary-block">
        <h3>Validation</h3>
        {errors.length === 0 && warnings.length === 0 && (
          <p className="ok-line">✓ No blocking issues with this build.</p>
        )}
        {errors.map((i, idx) => (
          <div className="issue error" key={`e${idx}`}>
            {i.message}
          </div>
        ))}
        {warnings.map((i, idx) => (
          <div className="issue warning" key={`w${idx}`}>
            {i.message}
            {i.fix && (
              <button
                className="fix-btn"
                onClick={() => {
                  if (i.fix!.kind === 'path') dispatch({ type: 'addPath', id: i.fix!.id });
                  if (i.fix!.kind === 'clan') dispatch({ type: 'setClan', id: i.fix!.id });
                }}
              >
                fix
              </button>
            )}
          </div>
        ))}
        {infos.map((i, idx) => (
          <div className="issue info" key={`i${idx}`}>
            {i.message}
          </div>
        ))}
        {suggestions.length > 0 && (
          <div className="suggestions">
            <span className="muted small">Quick add:</span>
            {suggestions.map((s) => (
              <button
                key={s.pathId}
                className="btn tiny"
                onClick={() => dispatch({ type: 'addPath', id: s.pathId })}
              >
                + {s.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="summary-block">
        <h3>Selected moves</h3>
        {state.moves.length === 0 && <p className="muted small">No moves picked yet.</p>}
        <div className="chip-wrap">
          {state.moves.map((id) => {
            const m = moveById(id);
            if (!m) return null;
            return (
              <span className="chip" key={id}>
                {m.name}
                <button
                  className="chip-x"
                  onClick={() => dispatch({ type: 'toggleMove', id })}
                  aria-label={`Remove ${m.name}`}
                >
                  ×
                </button>
              </span>
            );
          })}
        </div>
        {state.modes.length > 0 && (
          <div className="chip-wrap">
            {state.modes.map((id) => {
              const m = modeById(id);
              if (!m) return null;
              return (
                <span className="chip chip-mode" key={id}>
                  {m.name}
                  <button
                    className="chip-x"
                    onClick={() => dispatch({ type: 'toggleMode', id })}
                    aria-label={`Remove ${m.name}`}
                  >
                    ×
                  </button>
                </span>
              );
            })}
          </div>
        )}
        {state.paths.length > 0 && (
          <div className="chip-wrap">
            {state.paths.map((id) => {
              const p = pathById(id);
              if (!p) return null;
              return (
                <span className="chip chip-path" key={id}>
                  {p.name}
                  {p.shardCost !== 0 && (
                    <button
                      className="chip-x"
                      onClick={() => dispatch({ type: 'togglePath', id })}
                      aria-label={`Remove ${p.name}`}
                    >
                      ×
                    </button>
                  )}
                </span>
              );
            })}
          </div>
        )}
        {state.traits.map((id) => {
          const t = traitById(id);
          return t ? (
            <span className="chip chip-trait" key={id}>
              {t.name}
              <button
                className="chip-x"
                onClick={() => dispatch({ type: 'toggleTrait', id })}
                aria-label={`Remove ${t.name}`}
              >
                ×
              </button>
            </span>
          ) : null;
        })}
        {state.flaws.map((id) => {
          const t = traitById(id);
          return t ? (
            <span className="chip chip-flaw" key={id}>
              {t.name}
              <button
                className="chip-x"
                onClick={() => dispatch({ type: 'toggleFlaw', id })}
                aria-label={`Remove ${t.name}`}
              >
                ×
              </button>
            </span>
          ) : null;
        })}
      </div>
    </div>
  );
}
