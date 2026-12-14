import { useBuild } from '../state/BuildContext';
import { CLANS } from '../data/clans';

export function ClanPanel() {
  const { state, dispatch } = useBuild();

  return (
    <section>
      <div className="section-head">
        <h2>Choose your bloodline</h2>
        <p>
          The clan sets your stat bonuses, which awakenings you can reach naturally, and
          whether you get a fifth Chakra Shard.
        </p>
      </div>

      <div className="clan-grid">
        {CLANS.map((clan) => {
          const active = state.clan === clan.id;
          return (
            <button
              key={clan.id}
              className={`card clan-card ${active ? 'selected' : ''}`}
              onClick={() => dispatch({ type: 'setClan', id: active ? null : clan.id })}
            >
              <div className="card-top">
                <h3>{clan.name}</h3>
                <div className="card-tags">
                  {clan.eventExclusive && <span className="tag tag-event">Event</span>}
                  {clan.shardCap && (
                    <span className="tag tag-shard">{clan.shardCap} shards — only clan</span>
                  )}
                </div>
              </div>
              <p className="muted">{clan.tagline}</p>
              {clan.bonuses.length > 0 && (
                <ul className="bonus-list">
                  {clan.bonuses.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
              <ul className="perk-list">
                {clan.perks.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </button>
          );
        })}
      </div>
    </section>
  );
}
