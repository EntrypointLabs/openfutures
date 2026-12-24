import { InfoTip } from "@/components/common/InfoTip";
import { Icon } from "@/components/developers/Icon";
import type { ConsolePage } from "@/components/developers/pages/types";
import { SortHeads } from "@/components/developers/table";
import type { DevelopersViewModel } from "@/terminal/developers/viewModel";

/** Treasury: totals, moves waiting for a second approver, balances per network and activity. */
export function TreasuryPage({ dev }: { dev: DevelopersViewModel }) {
  const tr = dev.tr;
  return (
    <>
      <div className="dv-kpis">
        {tr.kpis.map((kpi, index) => (
          <div key={index} className="dv-kpi">
            <span className="dv-kl h-i">
              {kpi.label}
              <InfoTip tip={kpi.help} />
            </span>
            <b className="num">{kpi.value}</b>
          </div>
        ))}
      </div>
      <section className="dv-card dv-tcard">
        <div className="dv-ch">
          <h2 className="h-i">
            Waiting for Approval
            <InfoTip tip={tr.thrHelp} />
          </h2>
        </div>
        {tr.hasAppr ? (
          <div className="dv-apprs">
            {tr.appr.map((approval, index) => (
              <div key={index} className="dv-appr">
                <div className="dv-appr-l">
                  <b>{approval.kind}</b>
                  <small>
                    {"To "}
                    {approval.dest}
                    {" on "}
                    {approval.net}
                  </small>
                </div>
                <div className="dv-appr-a num">
                  <b>{approval.amt}</b>
                  <small>USD</small>
                </div>
                <div className="dv-appr-by">
                  {approval.person ? <img className="dv-av sm" src={approval.av} alt="" /> : null}
                  <span>
                    <b>{approval.by}</b>
                    <small>{approval.byLine}</small>
                  </span>
                </div>
                <span className="dv-chip num">
                  {approval.prog}
                  {" approvals"}
                </span>
                <div className="dv-appr-act">
                  <button type="button" className="btn sm dv-rej" onClick={approval.reject}>
                    Reject
                  </button>
                  {approval.canApprove ? (
                    <button type="button" className="btn btn-primary sm" onClick={approval.approve}>
                      Approve
                    </button>
                  ) : null}
                  {approval.cantApprove ? (
                    <span className="dv-wait h-i">
                      Needs Another Approver
                      <InfoTip tip={approval.why} />
                    </span>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        ) : null}
        {tr.noAppr ? (
          <div className="dv-empty">
            <b>Nothing Waiting</b>
            <span>Moves above your threshold show up here for a second approver.</span>
          </div>
        ) : null}
      </section>
      <div className="dv-g1">
        <section className="dv-card dv-tcard">
          <div className="dv-ch">
            <h2 className="h-i">
              Balances by Network
              <InfoTip tip="USDC held for your app on each network. UltraFinance moves funds to the venue that fills each order." />
            </h2>
          </div>
          <div className="dv-tw">
            <div className="dv-t dv-t-net" role="table" aria-label="Balances by Network">
              <div className="dv-tr dv-th" role="row">
                <SortHeads heads={tr.netHeads} />
              </div>
              {tr.nets.map((net, index) => (
                <div key={index} className="dv-tr" role="row">
                  <span role="cell" className="dv-mc">
                    <img className="logo xs" src={net.logo} alt="" />
                    <span>
                      <b>{net.net}</b>
                      <small>{net.asset}</small>
                    </span>
                  </span>
                  <span role="cell" className="num">
                    {net.bal}
                  </span>
                  <span role="cell" className="num">
                    <span className="dv-bar">
                      <i style={{ width: net.w + "%" }} />
                    </span>
                    {net.share}
                  </span>
                  <span role="cell" className="dv-muted">
                    {net.last}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="dv-card dv-tcard">
          <div className="dv-ch">
            <h2>Recent Activity</h2>
          </div>
          <div className="dv-tw">
            <div className="dv-t dv-t-tx" role="table" aria-label="Recent Activity">
              <div className="dv-tr dv-th" role="row">
                <SortHeads heads={tr.txHeads} />
              </div>
              {tr.tx.map((tx, index) => (
                <div key={index} className="dv-tr" role="row">
                  <span role="cell">
                    <b className={`dv-tx ${tx.sign}`}>{tx.kind}</b>
                  </span>
                  <span role="cell" className="num">
                    {tx.amt}
                  </span>
                  <span role="cell">{tx.net}</span>
                  <span role="cell">
                    <em className={tx.stCls}>{tx.st}</em>
                  </span>
                  <span role="cell" className="dv-muted num">
                    {tx.when}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

function TreasuryActions({ dev }: { dev: DevelopersViewModel }) {
  return (
    <button type="button" className="btn btn-primary dv-pa" onClick={dev.tr.request}>
      <Icon join d="M12 19V5M6 11l6-6 6 6" />
      Request Withdrawal
    </button>
  );
}

export const treasuryPage: ConsolePage = { Body: TreasuryPage, Actions: TreasuryActions };
