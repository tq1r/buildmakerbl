import { useBuild } from '../state/BuildContext';
import { ARMORS, armorById, ASCENSION_COST } from '../data/armor';
import { WEAPONS } from '../data/traits';
import { pathById } from '../data/paths';
import type { Armor } from '../types';

const TIER_LABEL: Record<Armor['tier'], string> = {
  starter: 'Starter',
  base: 'Base armor',
  ascended: 'Ascended',
  rank: 'Rank armor',
};

const statClass = (label: string): string => {
  const l = label.toLowerCase();
  if (l.includes('health')) return 'stat-health';
  if (l.includes('chakra')) return 'stat-chakra';
  if (l.includes('speed') || l.includes('mobility')) return 'stat-speed';
  if (l.includes('damage') || l.includes('resistance')) return 'stat-combat';
  return '';
};

function ArmorCard({ armor }: { armor: Armor }) {
  const { state, dispatch } = useBuild();
  const selected = state.armor === armor.id;
  const clanOk = !armor.exclusiveClan || state.clan === armor.exclusiveClan;

  return (
    <button
      className={`card armor-card ${selected ? 'selected' : ''} ${!clanOk ? 'dimmed' : ''}`}
      onClick={() => dispatch({ type: 'setArmor', id: armor.id })}
      title={clanOk ? `Equip ${armor.name}` : `Needs ${armor.exclusiveClan}`}
    >
      <div className="move-top">
        <span className="type-badge type-armor">{TIER_LABEL[armor.tier]}</span>
        {armor.tag && <span className="tag tag-armor">{armor.tag}</span>}
        {selected && <span className="pill pill-ok">equipped</span>}
        {!clanOk && armor.exclusiveClan && (
          <span className="tag tag-clan">needs that clan</span>
        )}
      </div>
      <h4>{armor.name}</h4>

      <div className="stat-table">
        <div className="stat-row stat-cost">
          <span>Cost</span>
          <strong>
            {armor.requires.length > 0 ? armor.requires.join(' + ') : 'free / starter'}
          </strong>
        </div>
        <div className="stat-row stat-cost">
          <span>Vendor</span>
          <strong>{armor.vendor}</strong>
        </div>
        {armor.stats.map((s) => (
          <div className={`stat-row ${statClass(s.label)}`} key={s.label}>
            <span>{s.label}</span>
            <strong>{s.value}</strong>
          </div>
        ))}
        {armor.note && <p className="muted small armor-note">{armor.note}</p>}
      </div>

      {armor.image && (
        <img
          className="armor-panel"
          src={armor.image}
          alt={`In-game tooltip — ${armor.name}`}
          loading="lazy"
        />
      )}
    </button>
  );
}

export function GearPanel() {
  const { state, dispatch } = useBuild();

  return (
    <section className="page-section" id="gear">
      <div className="section-head">
        <h2>Gear — weapons &amp; armor</h2>
        <p>
          One weapon and one armor per build. Armor cards show the full stat panel —
          cost, health, chakra, speed and damage bonuses — exactly as recorded from
          the in-game tooltips.
        </p>
      </div>

      <div className="gear-block">
        <h3 className="category-title">
          Armor <span className="count-badge">{ARMORS.length}</span>
        </h3>
        <div className="armor-grid">
          {ARMORS.map((a) => (
            <ArmorCard key={a.id} armor={a} />
          ))}
        </div>
        <p className="muted small ascension-note">
          Ascension: {ASCENSION_COST} — Rags, Zetsu Rags and Assassin's Kimono cannot be
          ascended. Rank armor needs the matching village/faction rank.
        </p>
      </div>

      <div className="gear-block">
        <h3 className="category-title">Weapons</h3>
        <div className="move-grid">
          {WEAPONS.map((w) => {
            const selected = state.weapon === w.id;
            const pathOk = state.paths.includes(w.pathId);
            return (
              <button
                key={w.id}
                className={`card weapon-card ${selected ? 'selected' : ''} ${
                  !pathOk ? 'dimmed' : ''
                }`}
                onClick={() => dispatch({ type: 'setWeapon', id: w.id })}
              >
                <div className="move-top">
                  <span className="type-badge type-weapon">{w.family}</span>
                  {pathOk ? (
                    <span className="pill pill-ok">{pathById(w.pathId)?.name} path</span>
                  ) : (
                    <span className="tag tag-path">needs {pathById(w.pathId)?.name}</span>
                  )}
                  {selected && <span className="pill pill-ok">equipped</span>}
                </div>
                <h4>{w.name}</h4>
                <p className="muted">{w.effect}</p>
                <p className="req-line">
                  Shop: {w.shop}
                  {w.requires.length > 0 && <> · Requires: {w.requires.join(', ')}</>}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {state.armor && !armorById(state.armor) && (
        <p className="empty">Unknown armor in this build — it will be ignored.</p>
      )}
    </section>
  );
}
