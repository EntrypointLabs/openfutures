import { Icon } from "@/components/developers/Icon";
import type { DevelopersViewModel } from "@/terminal/developers/viewModel";

/** One end user: status, facts, KYC tier, recent activity and the freeze switch. */
export function UserSheet({ dev }: { dev: DevelopersViewModel }) {
  const user = dev.uSheet;
  if (!user) {
    return null;
  }
  return (
    <>
      <div className="dv-sh-h">
        <div className="dv-uh">
          <img className="dv-av lg" src={user.av} alt="" />
          <span>
            <h2>{user.handle}</h2>
            <button type="button" className="dv-idb" onClick={user.copyId}>
              {user.id}
              <Icon size={15} stroke="1.8" join d="M9 9h11v11H9zM5 15H4V4h11v1" />
            </button>
          </span>
        </div>
        <button
          type="button"
          className="btn btn-icon sm dv-x"
          aria-label="Close"
          onClick={dev.close}
        >
          <Icon size={18} join d="M6 6l12 12M18 6 6 18" />
        </button>
      </div>
      <div className="dv-sh-b">
        <div>
          <em className={user.stCls}>{user.st}</em>
        </div>
        <dl className="dv-facts num">
          {user.facts.map((fact, index) => (
            <div key={index}>
              <dt>{fact.k}</dt>
              <dd>
                {fact.hasFlag ? <img className="dv-flag" src={fact.flag} alt="" /> : null}
                {fact.v}
              </dd>
            </div>
          ))}
        </dl>
        <div className="dv-field">
          <span>KYC tier</span>
          <div className="dv-seg" role="group" aria-label="KYC tier">
            {user.tiers.map((tier, index) => (
              <button
                key={index}
                type="button"
                className={tier.cls}
                aria-pressed={tier.pressed}
                onClick={tier.pick}
              >
                {tier.label}
              </button>
            ))}
          </div>
          <small className="dv-hint">{user.tierNote}</small>
        </div>
        <div className="dv-field">
          <span>Recent Activity</span>
          <ul className="dv-acts-l">
            {user.acts.map((act, index) => (
              <li key={index}>
                <span>{act.what}</span>
                <b className="num">{act.amt}</b>
                <small>{act.when}</small>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="dv-sh-f">
        <button type="button" className={user.freezeCls} onClick={user.freeze}>
          {user.freezeLbl}
        </button>
        <button type="button" className="btn btn-primary" onClick={dev.close}>
          Done
        </button>
      </div>
    </>
  );
}
