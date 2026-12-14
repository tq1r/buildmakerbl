import { useBuild } from '../state/BuildContext';
import { CLANS, clanById } from '../data/clans';

/**
 * Slim bloodline picker that sits above the skill tree: one row of chips,
 * plus the selected clan's bonuses/perks underneath.
 */
export function ClanStrip() {
  const { state, dispatch } = useBuild();
  const active = clanById(state.clan);

  return (
    <section className="clan-strip" aria-label="Bloodline">
      <div className="clan-strip-head">
        <h2>Bloodline</h2>
        <p className="muted">
          Sets your bonuses, which awakenings you can reach, and whether you get a
          fifth Chakra Shard.
        </p>
      </div>

      <div className="clan-chips" role="list">
        <button
          className={`clan-chip ${state.clan === null ? 'selected' : ''}`}
          onClick={() => dispatch({ type: 'setClan', id: null })}
        >
          No clan
        </button>
        {CLANS.map((clan) => (
          <button
            key={clan.id}
            className={`clan-chip ${state.clan === clan.id ? 'selected' : ''}`}
            onClick={() =>
              dispatch({ type: 'setClan', id: state.clan === clan.id ? null : clan.id })
            }
            title={clan.tagline}
          >
            {clan.name}
            {clan.eventExclusive && <span className="chip-flag">event</span>}
            {clan.shardCap ? <span className="chip-flag shard">×{clan.shardCap}</span> : null}
          </button>
        ))}
      </div>

      {active && (
        <div className="clan-detail card">
          <div className="card-top">
            <h3>{active.name}</h3>
            <div className="card-tags">
              {active.eventExclusive && <span className="tag tag-event">Event</span>}
              {active.shardCap && (
                <span className="tag tag-shard">{active.shardCap} shards — only clan</span>
              )}
            </div>
          </div>
          <p className="muted">{active.tagline}</p>
          {active.bonuses.length > 0 && (
            <ul className="bonus-list">
              {active.bonuses.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          )}
          <ul className="perk-list">
            {active.perks.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
