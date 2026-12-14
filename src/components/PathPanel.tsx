import { useBuild } from '../state/BuildContext';
import { PATHS } from '../data/paths';
import { clanById } from '../data/clans';

const CATEGORY_LABEL: Record<string, string> = {
  core: 'Core (free)',
  weapon: 'Weapon paths',
  element: 'Element paths',
  utility: 'Utility paths',
  special: 'Special branches',
};

export function PathPanel() {
  const { state, dispatch, totals } = useBuild();
  const clan = clanById(state.clan);
  const categories = ['core', 'weapon', 'element', 'utility', 'special'] as const;

  const costLine = (pathId: string) => {
    const path = PATHS.find((p) => p.id === pathId)!;
    if (path.shardCost === null) return 'Cost not documented';
    if (path.shardCost === 0 && path.ryo === 0) return 'Free';
    const parts: string[] = [];
    if (path.shardCost > 0) parts.push(`${path.shardCost} Shard`);
    if (path.ryo > 0) parts.push(`${path.ryo} Ryo`);
    if (path.fragments > 0) parts.push(`${path.fragments} Fragments`);
    if (path.acumen > 0) parts.push(`${path.acumen} Acumen`);
    return parts.join(' · ');
  };

  return (
    <section>
      <div className="section-head">
        <h2>Skill-tree paths</h2>
        <p>
          Every branch you tick adds to your budget —{' '}
          <strong>
            {totals.shards}/{totals.shardCap} Shards
          </strong>{' '}
          used. Hard cap is <strong>4 Shards</strong>; only <strong>Otsutsuki</strong> gets a
          fifth. One Chakra Point break (one Shard) per age-up.{' '}
          {totals.unknownCostPaths > 0 &&
            `${totals.unknownCostPaths} selected branch${totals.unknownCostPaths > 1 ? 'es' : ''} have no published cost.`}
        </p>
      </div>

      {categories.map((cat) => {
        const list = PATHS.filter((p) => p.category === cat);
        if (!list.length) return null;
        return (
          <div className="path-category" key={cat}>
            <h3 className="category-title">{CATEGORY_LABEL[cat]}</h3>
            <div className="path-list">
              {list.map((path) => {
                const alwaysOn = path.id === 'core';
                const selected = alwaysOn || state.paths.includes(path.id);
                const lockedByClan =
                  path.exclusiveClan && state.clan !== path.exclusiveClan;
                const override =
                  clan && path.clanOverrides?.[clan.id] ? path.clanOverrides[clan.id] : null;
                return (
                  <div
                    key={path.id}
                    className={`card path-card ${selected ? 'selected' : ''} ${
                      lockedByClan ? 'locked' : ''
                    }`}
                  >
                    <label className="path-main">
                      <input
                        type="checkbox"
                        checked={selected}
                        disabled={alwaysOn}
                        title={alwaysOn ? 'Free base tree — always available' : undefined}
                        onChange={() => dispatch({ type: 'togglePath', id: path.id })}
                      />
                      <div>
                        <div className="path-title-row">
                          <h4>{path.name}</h4>
                          <span className={`cost-chip ${path.shardCost === null ? 'unknown' : ''}`}>
                            {costLine(path.id)}
                          </span>
                        </div>
                        <p className="muted">{path.description}</p>
                        {path.scrolls.length > 0 && (
                          <p className="req-line">Scrolls: {path.scrolls.join(', ')}</p>
                        )}
                        {path.items.length > 0 && (
                          <p className="req-line">Items: {path.items.join(', ')}</p>
                        )}
                        {override && (
                          <p className="req-line clan-deal">
                            {clan?.name} deal: {[
                              override.ryo ? `${override.ryo} Ryo` : '',
                              override.acumen ? `${override.acumen} Acumen` : '',
                              ...(override.items ?? []),
                            ].filter(Boolean).join(' · ')}
                          </p>
                        )}
                      </div>
                    </label>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </section>
  );
}
