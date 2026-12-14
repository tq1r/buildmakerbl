import { useBuild } from '../state/BuildContext';
import { WEAPONS } from '../data/traits';
import { pathById } from '../data/paths';

export function WeaponPanel() {
  const { state, dispatch } = useBuild();

  return (
    <section>
      <div className="section-head">
        <h2>Weapons</h2>
        <p>
          Pick one main weapon. Schematic weapons need their combat path plus the listed
          materials — a Swordsman at Training Grounds can soul-bind it for one Chakra
          Fragment.
        </p>
      </div>

      <div className="move-grid">
        {WEAPONS.map((w) => {
          const selected = state.weapon === w.id;
          const pathOk = state.paths.includes(w.pathId);
          return (
            <button
              key={w.id}
              className={`card weapon-card ${selected ? 'selected' : ''} ${!pathOk ? 'dimmed' : ''}`}
              onClick={() => dispatch({ type: 'setWeapon', id: w.id })}
            >
              <div className="move-top">
                <span className="type-badge type-weapon">{w.family}</span>
                {pathOk ? (
                  <span className="pill pill-ok">{pathById(w.pathId)?.name} path</span>
                ) : (
                  <span className="tag tag-path">needs {pathById(w.pathId)?.name}</span>
                )}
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
    </section>
  );
}
