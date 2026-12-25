import { InfoTip } from "@/components/common/InfoTip";
import { DropdownField } from "@/components/developers/DropdownField";
import { Icon } from "@/components/developers/Icon";
import type { ConsolePage } from "@/components/developers/pages/types";
import { SortHeads } from "@/components/developers/table";
import type { DevelopersViewModel } from "@/terminal/developers/viewModel";

/** Copy Trading: totals, how a copy is placed, the traders, the three settings sections and the API. */
export function CopyPage({ dev }: { dev: DevelopersViewModel }) {
  const cp = dev.cp;
  const pager = cp.pager;
  return (
    <>
      {cp.off ? (
        <div className="dv-note dv-note-row">
          <span>
            <b>Copy trading is off.</b>
            {" Open positions stay open, and no new orders are copied until you turn it back on."}
          </span>
          <button type="button" className="btn sm" onClick={cp.turnOn}>
            Turn On
          </button>
        </div>
      ) : null}
      <div className="dv-kpis">
        {cp.kpis.map((kpi, index) => (
          <div key={index} className="dv-kpi">
            <span className="dv-kl h-i">
              {kpi.label}
              <InfoTip tip={kpi.help} />
            </span>
            <b className="num">{kpi.value}</b>
            <small className="num">{kpi.sub}</small>
          </div>
        ))}
      </div>
      <section className="dv-card">
        <div className="dv-ch">
          <h2 className="h-i">
            How a Copy Is Placed
            <InfoTip tip="The same four steps for perps, spot and prediction markets." />
          </h2>
        </div>
        <ol className="cp-steps">
          {cp.steps.map((step, index) => (
            <li key={index}>
              <em>{step.n}</em>
              <b>{step.t}</b>
              <span>{step.d}</span>
            </li>
          ))}
        </ol>
      </section>
      <section className="dv-card dv-tcard">
        <div className="dv-ch">
          <h2 className="h-i">
            Traders
            <InfoTip tip="Customers of yours that other customers can copy. Each shows under the public name you gave them. Copying never crosses to another business." />
          </h2>
        </div>
        <div className="dv-tw">
          <div className="dv-t dv-t-cpl" role="table" aria-label="Traders That Can Be Copied">
            <div className="dv-tr dv-th" role="row">
              <SortHeads heads={dev._h.cpl} />
            </div>
            {pager.rows.map((row, index) => (
              <div key={index} className="dv-tr" role="row">
                <span role="cell" className="dv-ucol">
                  <b>{row.alias}</b>
                  <small>{row.products}</small>
                </span>
                <span role="cell" className="num">
                  {row.copiers}
                </span>
                <span role="cell" className="num">
                  {row.aum}
                </span>
                <span role="cell" className="num">
                  {row.ret}
                </span>
                <span role="cell" className="num">
                  {row.dd}
                </span>
                <span role="cell" className="num">
                  {row.fees}
                </span>
                <span role="cell" className={row.stCls}>
                  {row.status}
                </span>
                <span role="cell" className="dv-acts">
                  <button type="button" className={row.actCls} onClick={row.act}>
                    {row.actLbl}
                  </button>
                </span>
              </div>
            ))}
          </div>
        </div>
        {pager.multi ? (
          <div className="dv-pg num">
            <span className="pgx-t">{pager.text}</span>
            <span className="pgx-c">
              <button
                type="button"
                className="pgx-a"
                aria-label="Previous Page"
                disabled={pager.prevDis}
                onClick={pager.prev}
              >
                <Icon size={14} join d="m15 6-6 6 6 6" />
              </button>
              {pager.nums.map((num, index) => (
                <button
                  key={index}
                  type="button"
                  className={num.cls}
                  aria-current={num.cur}
                  onClick={num.go}
                >
                  {num.label}
                </button>
              ))}
              <button
                type="button"
                className="pgx-a"
                aria-label="Next Page"
                disabled={pager.nextDis}
                onClick={pager.next}
              >
                <Icon size={14} join d="m9 6 6 6-6 6" />
              </button>
            </span>
          </div>
        ) : null}
      </section>
      {cp.secs.map((section, index) => (
        <section key={index} className={section.cls}>
          <div className="dv-ch">
            <h2 className="h-i">
              {section.title}
              <InfoTip tip={section.help} />
            </h2>
            <div className="dv-ech">
              {section.view ? (
                <button
                  type="button"
                  className="btn sm dv-editb"
                  disabled={section.dis}
                  onClick={section.edit}
                >
                  <Icon
                    size={14}
                    stroke="1.9"
                    join
                    d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3zM13.5 7.5l3 3"
                  />
                  Edit
                </button>
              ) : null}
              {section.on ? (
                <>
                  <span className="dv-editing">Editing</span>
                  <button type="button" className="btn sm" onClick={cp.cancel}>
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary sm"
                    disabled={cp.saveDis}
                    onClick={cp.save}
                  >
                    Save
                  </button>
                </>
              ) : null}
            </div>
          </div>
          <div className="dv-rows">
            {section.rows.map((row, rowIndex) => (
              <div key={rowIndex} className="dv-row">
                <span className="dv-row-l">
                  <b>{row.label}</b>
                  <small>{row.help}</small>
                </span>
                {row.view ? <b className="num dv-val">{row.txt}</b> : null}
                {row.edNum ? (
                  <input
                    className="dv-in num"
                    type="text"
                    inputMode="numeric"
                    aria-label={row.label}
                    value={row.val}
                    onChange={row.onNum}
                  />
                ) : null}
                {row.edSw ? (
                  <button
                    type="button"
                    className={row.sw.cls}
                    role="switch"
                    aria-checked={row.sw.str}
                    aria-label={row.label}
                    onClick={row.toggle}
                  >
                    <i />
                  </button>
                ) : null}
                {row.edDd && row.dd ? <DropdownField dropdown={row.dd} /> : null}
              </div>
            ))}
          </div>
        </section>
      ))}
      <section className="dv-card dv-tcard">
        <div className="dv-ch">
          <h2 className="h-i">
            API
            <InfoTip tip="REST and WebSockets, the same keys as the rest of your app. Your backend calls these for your customer, who never signs in to UltraFinance." />
          </h2>
        </div>
        <div className="dv-tw">
          <div className="dv-t dv-t-cpa" role="table" aria-label="Copy Trading API">
            <div className="dv-tr dv-th" role="row">
              <span role="columnheader">Method</span>
              <span role="columnheader">Path</span>
              <span role="columnheader">What It Does</span>
            </div>
            {cp.api.map((route, index) => (
              <div key={index} className="dv-tr" role="row">
                <span role="cell" className="dv-muted">
                  {route.m}
                </span>
                <span role="cell">
                  <em className="dv-code">{route.p}</em>
                </span>
                <span role="cell" className="dv-muted">
                  {route.d}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function CopyActions({ dev }: { dev: DevelopersViewModel }) {
  return dev.cp.canOff ? (
    <button type="button" className="btn dv-pa" onClick={dev.cp.turnOff}>
      Turn Off Copy Trading
    </button>
  ) : null;
}

export const copyPage: ConsolePage = { Body: CopyPage, Actions: CopyActions };
