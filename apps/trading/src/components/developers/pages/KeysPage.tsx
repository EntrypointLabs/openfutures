import { SortHeads, TablePager } from "@/components/developers/table";
import type { ConsolePage } from "@/components/developers/pages/types";
import { InfoTip } from "@/components/common/InfoTip";
import { Icon } from "@/components/developers/Icon";
import type { DevelopersViewModel } from "@/terminal/developers/viewModel";

/** API Keys: the standard key pair and the table of restricted keys. */
export function KeysPage({ dev }: { dev: DevelopersViewModel }) {
  const ky = dev.ky;
  return (
    <>
      <section className="dv-card">
        <div className="dv-ch">
          <h2 className="h-i">
            Standard Keys
            <InfoTip tip="Each environment has one publishable and one secret key. Never ship a secret key in an app or a browser." />
          </h2>
        </div>
        <div className="dv-rows">
          <div className="dv-row dv-krow">
            <span className="dv-row-l">
              <b className="h-i">
                Publishable Key
                <InfoTip tip="Safe in your app or website. It can read markets and start user sessions, nothing else." />
              </b>
            </span>
            <code className="dv-key">{ky.pk}</code>
            <span className="dv-krow-a">
              <button
                type="button"
                className="dv-icb"
                aria-label="Copy Publishable Key"
                onClick={ky.copyPk}
              >
                <Icon size={15} stroke="1.8" join d="M9 9h11v11H9zM5 15H4V4h11v1" />
              </button>
            </span>
          </div>
          <div className="dv-row dv-krow">
            <span className="dv-row-l">
              <b className="h-i">
                Secret Key
                <InfoTip tip="Full access to this app. Keep it on your server." />
              </b>
            </span>
            <code className="dv-key">{ky.sk}</code>
            <span className="dv-krow-a">
              {ky.canReveal ? (
                <button type="button" className="btn sm" onClick={ky.reveal}>
                  {ky.revealLbl}
                </button>
              ) : null}
              {ky.skLiveNote ? (
                <InfoTip tip="Live secret keys are shown once, when created. Roll the key to get a new one." />
              ) : null}
              <button
                type="button"
                className="dv-icb"
                aria-label="Copy Secret Key"
                onClick={ky.copySk}
              >
                <Icon size={15} stroke="1.8" join d="M9 9h11v11H9zM5 15H4V4h11v1" />
              </button>
              <button type="button" className="btn sm" onClick={ky.rollSk}>
                Roll
              </button>
            </span>
          </div>
        </div>
      </section>
      <section className="dv-card dv-tcard">
        <div className="dv-ch">
          <h2 className="h-i">
            Restricted Keys
            <InfoTip tip="Keys limited to the permissions you pick, for one service or teammate. Roll keeps the old key alive for 24 hours." />
          </h2>
        </div>
        <div className="dv-tw">
          <div className="dv-t dv-t-keys" role="table" aria-label="Restricted Keys">
            <div className="dv-tr dv-th" role="row">
              <SortHeads heads={ky.heads} />
            </div>
            {ky.rows.map((row, index) => (
              <div key={index} className="dv-tr" role="row">
                <span role="cell">
                  <b>{row.name}</b>
                  <small className="dv-sub">{row.ips}</small>
                </span>
                <span role="cell">
                  <code className="dv-kc">{row.key}</code>
                </span>
                <span role="cell" className="dv-perm" title={row.scopeAll}>
                  {row.scope1}
                  {row.hasMore ? <em className="dv-chip">{row.scopeMore}</em> : null}
                </span>
                <span role="cell" className="dv-uc">
                  <img className="dv-av sm" src={row.av} alt="" />
                  <span>{row.by}</span>
                </span>
                <span role="cell" className="dv-muted">
                  {row.used}
                </span>
                <span role="cell" className="dv-muted">
                  {row.exp}
                </span>
                <span role="cell" className="dv-acts">
                  <button type="button" className="mini" onClick={row.roll}>
                    Roll
                  </button>
                  <button type="button" className="mini dv-danger" onClick={row.revoke}>
                    Revoke
                  </button>
                </span>
              </div>
            ))}
            {ky.none ? (
              <div className="dv-empty">
                <b>No Restricted Keys</b>
                <span>Create one for each service that talks to UltraFinance.</span>
              </div>
            ) : null}
          </div>
        </div>
        <TablePager pager={ky.pager} />
      </section>
    </>
  );
}

function KeysActions({ dev }: { dev: DevelopersViewModel }) {
  return (
    <button type="button" className="btn btn-primary dv-pa" onClick={dev.ky.create}>
      <Icon join d="M12 5v14M5 12h14" />
      Create Restricted Key
    </button>
  );
}

export const keysPage: ConsolePage = { Body: KeysPage, Actions: KeysActions };
