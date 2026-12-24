import { SortHeads, TablePager } from "@/components/developers/table";
import type { ConsolePage } from "@/components/developers/pages/types";
import type { DevelopersViewModel } from "@/terminal/developers/viewModel";

/** Logs: API requests and the audit trail. */
export function LogsPage({ dev }: { dev: DevelopersViewModel }) {
  const lg = dev.lg;
  return (
    <section className="dv-card dv-tcard">
      <div className="dv-ch dv-ch-t">
        {lg.isReq ? (
          <label className="dv-swl">
            <span>Errors Only</span>
            <button
              type="button"
              className={lg.err.cls}
              role="switch"
              aria-checked={lg.err.str}
              aria-label="Errors Only"
              onClick={lg.toggleErr}
            >
              <i />
            </button>
          </label>
        ) : null}
        <div className="dv-seg" role="group" aria-label="Log Type">
          {lg.tabs.map((tab, index) => (
            <button
              key={index}
              type="button"
              className={tab.cls}
              aria-pressed={tab.pressed}
              onClick={tab.pick}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
      {lg.isReq ? (
        <>
          <div className="dv-tw">
            <div className="dv-t dv-t-req" role="table" aria-label="API requests">
              <div className="dv-tr dv-th" role="row">
                <SortHeads heads={lg.heads} />
              </div>
              {lg.rows.map((row, index) => (
                <div key={index} className="dv-tr" role="row">
                  <span role="cell" className="dv-muted num">
                    {row.when}
                  </span>
                  <span role="cell">
                    <em className={row.mCls}>{row.m}</em>
                  </span>
                  <span role="cell">{row.p}</span>
                  <span role="cell">
                    <em className={row.codeCls}>{row.code}</em>
                  </span>
                  <span role="cell">{row.key}</span>
                  <span role="cell" className="num">
                    {row.ms}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <TablePager pager={lg.pager} />
        </>
      ) : null}
      {lg.isAud ? (
        <>
          <div className="dv-tw">
            <div className="dv-t dv-t-aud" role="table" aria-label="Audit Trail">
              <div className="dv-tr dv-th" role="row">
                <SortHeads heads={lg.aheads} />
              </div>
              {lg.arows.map((row, index) => (
                <div key={index} className="dv-tr" role="row">
                  <span role="cell" className="dv-muted num">
                    {row.when}
                  </span>
                  <span role="cell" className="dv-uc">
                    {row.person ? <img className="dv-av sm" src={row.av} alt="" /> : null}
                    <span>{row.actor}</span>
                    {row.isAgent ? <small className="dv-muted">Agent</small> : null}
                  </span>
                  <span role="cell">
                    <b>{row.action}</b>
                  </span>
                  <span role="cell" className="dv-muted">
                    {row.target}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <TablePager pager={lg.apager} />
        </>
      ) : null}
    </section>
  );
}

export const logsPage: ConsolePage = { Body: LogsPage };
