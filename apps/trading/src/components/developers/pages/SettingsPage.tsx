import type { ConsolePage } from "@/components/developers/pages/types";
import { InfoTip } from "@/components/common/InfoTip";
import { Icon } from "@/components/developers/Icon";
import type { DevelopersViewModel } from "@/terminal/developers/viewModel";

const EDIT_ICON = "M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3zM13.5 7.5l3 3";

/** Settings: app name and id, business verification, treasury approvals and app deletion. */
export function SettingsPage({ dev }: { dev: DevelopersViewModel }) {
  const st = dev.st;
  return (
    <>
      <section className="dv-card">
        <div className="dv-ch">
          <h2>App</h2>
        </div>
        <div className="dv-rows">
          <div className="dv-row">
            <span className="dv-row-l">
              <b>Name</b>
              <small>Shown to your team and on receipts your users get.</small>
            </span>
            {st.nameView ? (
              <span className="dv-inl">
                <b className="dv-val">{dev.app}</b>
                <button
                  type="button"
                  className="btn sm dv-editb"
                  disabled={st.nameDis}
                  onClick={st.editName}
                >
                  <Icon size={14} stroke="1.9" join d={EDIT_ICON} />
                  Edit
                </button>
              </span>
            ) : null}
            {st.nameOn ? (
              <span className="dv-inl">
                <input
                  className="dv-in wide"
                  type="text"
                  aria-label="App Name"
                  value={st.name}
                  onChange={st.onName}
                />
                <button type="button" className="btn sm" onClick={st.cancelName}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary sm"
                  disabled={st.nameSaveDis}
                  onClick={st.saveName}
                >
                  Save
                </button>
              </span>
            ) : null}
          </div>
          <div className="dv-row">
            <span className="dv-row-l">
              <b>App ID</b>
              <small>Sent with every API request.</small>
            </span>
            <span className="dv-inl">
              <code className="dv-key">{st.appId}</code>
              <button type="button" className="dv-icb" aria-label="Copy App ID" onClick={st.copyId}>
                <Icon size={15} stroke="1.8" join d="M9 9h11v11H9zM5 15H4V4h11v1" />
              </button>
            </span>
          </div>
        </div>
      </section>
      <section className="dv-card">
        <div className="dv-ch">
          <h2 className="h-i">
            Going Live
            <InfoTip tip="Live keys, real funds and real venues unlock once your business is verified." />
          </h2>
          <em className="dv-st active">Verified</em>
        </div>
        <div className="dv-rows">
          {st.kyb.map((step, index) => (
            <div key={index} className="dv-row">
              <span className="dv-row-l">
                <b>{step.k}</b>
              </span>
              <span className="dv-val dv-val-r">{step.v}</span>
            </div>
          ))}
        </div>
      </section>
      <section className={st.ae.cls}>
        <div className="dv-ch">
          <h2 className="h-i">
            Treasury Approvals
            <InfoTip tip="Withdrawals, sweeps and rebalances at or above the threshold need a second person to approve." />
          </h2>
          <div className="dv-ech">
            {st.ae.view ? (
              <button
                type="button"
                className="btn sm dv-editb"
                disabled={st.ae.dis}
                onClick={st.ae.edit}
              >
                <Icon size={14} stroke="1.9" join d={EDIT_ICON} />
                Edit
              </button>
            ) : null}
            {st.ae.on ? (
              <>
                <span className="dv-editing">Editing</span>
                <button type="button" className="btn sm" onClick={st.ae.cancel}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary sm"
                  disabled={st.ae.saveDis}
                  onClick={st.ae.save}
                >
                  Save
                </button>
              </>
            ) : null}
          </div>
        </div>
        <div className="dv-rows">
          <div className="dv-row">
            <span className="dv-row-l">
              <b>Two Approvers From (USD)</b>
            </span>
            {st.ae.view ? <b className="num dv-val">{st.thrTxt}</b> : null}
            {st.ae.on ? (
              <input
                className="dv-in num"
                type="text"
                inputMode="numeric"
                aria-label="Approval Threshold"
                value={st.thrD}
                onChange={st.onThrD}
              />
            ) : null}
          </div>
          {st.rolesE.map((role, index) => (
            <div key={index} className="dv-row">
              <span className="dv-row-l">
                <b>{role.label}</b>
              </span>
              {st.ae.view ? <span className={role.txtCls}>{role.txt}</span> : null}
              {st.ae.on ? (
                <button
                  type="button"
                  className={role.sw.cls}
                  role="switch"
                  aria-checked={role.sw.str}
                  aria-label={`${role.label} can approve`}
                  disabled={role.fixed}
                  onClick={role.toggle}
                >
                  <i />
                </button>
              ) : null}
            </div>
          ))}
        </div>
      </section>
      <section className="dv-card dv-dz">
        <div className="dv-row">
          <span className="dv-row-l">
            <b>Delete This App</b>
            <small>Removes the app, its keys and its webhooks. Only the owner can do this.</small>
          </span>
          <button type="button" className="btn dv-danger" onClick={st.del}>
            Delete App
          </button>
        </div>
      </section>
    </>
  );
}

export const settingsPage: ConsolePage = { Body: SettingsPage };
