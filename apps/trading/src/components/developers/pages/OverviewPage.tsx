import type { ConsolePage } from "@/components/developers/pages/types";
import { InfoTip } from "@/components/common/InfoTip";
import { Icon } from "@/components/developers/Icon";
import { parseStyle } from "@/lib/style";
import type { DevelopersViewModel } from "@/terminal/developers/viewModel";

/** Overview: attention list, setup, KPIs, 30-day volume, API health and the quickstart. */
export function OverviewPage({ dev }: { dev: DevelopersViewModel }) {
  const ov = dev.ov;
  return (
    <>
      <div className={ov.r1Cls}>
        <section className="dv-card dv-attn">
          <div className="dv-ch">
            <h2 className="h-i">
              Needs Attention
              <InfoTip tip="Approvals and failures waiting on your team, money first. Each link opens the page where you act on it." />
            </h2>
          </div>
          {ov.hasAttn ? (
            <ul className="dv-list">
              {ov.attn.map((attnItem, index) => (
                <li key={index} className={attnItem.cls}>
                  <span>
                    <b className="num">{attnItem.n}</b>
                    {attnItem.text}
                  </span>
                  <button type="button" className="dv-link" onClick={attnItem.go}>
                    {attnItem.cta}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          {ov.noAttn ? <p className="dv-list-none">Nothing needs attention.</p> : null}
        </section>
        {ov.showSetup ? (
          <section className="dv-card dv-setup">
            <div className="dv-ch">
              <h2 className="h-i">
                Setup
                <InfoTip tip="What is left before your app is fully set up. Each step opens the page where you finish it." />
              </h2>
              <span className="dv-muted num">{ov.stepsDone}</span>
            </div>
            <div className="dv-prog" aria-hidden="true">
              <i style={parseStyle(`width: ${ov.stepsPct}%`)} />
            </div>
            <ul className="dv-list">
              {ov.todo.map((todoItem, index) => (
                <li key={index}>
                  <span>
                    <b className="num">{todoItem.n}</b>
                    {todoItem.label}
                  </span>
                  <button type="button" className="dv-link" onClick={todoItem.go}>
                    Start
                  </button>
                </li>
              ))}
              {ov.showDone ? (
                <>
                  {ov.doneSteps.map((doneStep, index) => (
                    <li key={index} className="is-done">
                      <span>
                        <b>
                          <Icon size={14} stroke="2.4" join d="m5 12 5 5 9-10" />
                        </b>
                        {doneStep.label}
                      </span>
                    </li>
                  ))}
                </>
              ) : null}
            </ul>
            <button type="button" className="dv-link dv-setup-t" onClick={ov.toggleDone}>
              {ov.doneLabel}
            </button>
          </section>
        ) : null}
      </div>
      <div className="dv-ovbar">
        <span className="dv-ovbar-k">{ov.prodNote}</span>
        <div className="dv-env" role="group" aria-label="Product">
          {ov.prod.map((prodItem, index) => (
            <button
              key={index}
              type="button"
              className={prodItem.cls}
              aria-pressed={prodItem.pressed}
              onClick={prodItem.pick}
            >
              {prodItem.label}
            </button>
          ))}
        </div>
      </div>
      <div className="dv-kpis dv-kpis-4">
        {ov.kpis.map((kpi, index) => (
          <div key={index} className="dv-kpi">
            <span className="dv-kl h-i">
              {kpi.label}
              <InfoTip tip={kpi.help} />
            </span>
            <b className="num">{kpi.value}</b>
            <small className="num">
              <span className={kpi.chgCls}>{kpi.chg}</span> {kpi.sub}
            </small>
            {kpi.hasSplit ? (
              <span className="dv-kpi-sp" title={kpi.split}>
                <i className="dv-spb" aria-hidden="true">
                  <i className="p" style={parseStyle(`width: ${kpi.pct}%`)} />
                  <i className="s" />
                </i>
                <small>{kpi.split}</small>
              </span>
            ) : null}
          </div>
        ))}
      </div>
      <div className="dv-ov-r3">
        <section className="dv-card">
          <div className="dv-ch">
            <h2 className="h-i">
              Volume, 30 Days (USD)
              <InfoTip tip="Daily notional traded by your users, split by product." />
            </h2>
            <div className="dv-lg num">
              <span className={ov.lgP}>
                <i className="dv-lp" />
                Perps
              </span>
              <span className={ov.lgS}>
                <i className="dv-ls" />
                Spot
              </span>
              <b>{ov.total30}</b>
            </div>
          </div>
          <div className="dv-chart">
            <svg
              className="dv-svg"
              viewBox="0 0 1000 200"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="dvSpotG" x1="0" y1="0" x2="0" y2="1">
                  <stop className="dv-gs0" offset="0" />
                  <stop className="dv-gs1" offset="1" />
                </linearGradient>
                <linearGradient id="dvPerpG" x1="0" y1="0" x2="0" y2="1">
                  <stop className="dv-gp0" offset="0" />
                  <stop className="dv-gp1" offset="1" />
                </linearGradient>
              </defs>
              <path d="M0 110H1000M0 20H1000" className="dv-grid" />
              <path d={ov.barsP} className="dv-bp" />
              <path d={ov.barsS} className="dv-bs" />
            </svg>
            <span className="dv-y t num">{ov.yTop}</span>
            <span className="dv-y m num">{ov.yMid}</span>
            {ov.hasTip ? (
              <>
                <i className="dv-vl" style={parseStyle(`left: ${ov.tipLeft}%`)} />
                <div
                  className={`${ov.tipSide} dv-tip num`}
                  style={parseStyle(`left: ${ov.tipLeft}%`)}
                >
                  <b>{ov.tipDate}</b>
                  <span>
                    <i className="dv-lp" />
                    Perps<em>{ov.tipP}</em>
                  </span>
                  <span>
                    <i className="dv-ls" />
                    Spot<em>{ov.tipS}</em>
                  </span>
                </div>
              </>
            ) : null}
            <div
              className="dv-hit"
              onPointerMove={ov.move}
              onPointerDown={ov.move}
              onPointerLeave={ov.leave}
            />
          </div>
          <div className="dv-x num">
            {ov.x.map((xItem, index) => (
              <span key={index} style={parseStyle(`left: ${xItem.x}%`)}>
                {xItem.t}
              </span>
            ))}
          </div>
          <div className="dv-topv">
            <b>Top Venues, 24h</b>
            {ov.topVen.map((topVenItem, index) => (
              <span key={index} className="dv-tv">
                <img src={topVenItem.logo} alt="" />
                <em>{topVenItem.name}</em>
                <i>{topVenItem.share}</i>
              </span>
            ))}
            <span className="dv-tv-m">{ov.topVenMore}</span>
          </div>
        </section>
        <section className="dv-card">
          <div className="dv-ch">
            <h2 className="h-i">
              API Health, 24h
              <InfoTip tip="Traffic from every key on this app in the selected environment." />
            </h2>
            <button type="button" className="dv-link" onClick={ov.goLogs}>
              View Logs
            </button>
          </div>
          <dl className="dv-stats num">
            {ov.health.map((healthItem, index) => (
              <div key={index}>
                <dt>{healthItem.k}</dt>
                <dd className={healthItem.cls}>{healthItem.v}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
      {ov.showQs ? (
        <section className="dv-card dv-req dv-qs">
          <div className="dv-ch">
            <h2 className="h-i">
              Quickstart
              <InfoTip tip="Your first call with your test key filled in. REST places an order; WebSocket streams order and position events." />
            </h2>
            <div className="dv-ch-r">
              <span className="dv-ep">
                <em className="dv-m">{ov.qs.m}</em>
                {ov.qs.path}
              </span>
              <div className="dv-env dv-qs-seg" role="group" aria-label="Protocol">
                {ov.qs.seg.map((segItem, index) => (
                  <button
                    key={index}
                    type="button"
                    className={segItem.cls}
                    aria-pressed={segItem.pressed}
                    onClick={segItem.pick}
                  >
                    {segItem.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="dv-req-b">
            <div className="dv-cg">
              <div className="dv-cg-h">
                <div className="dv-cg-tabs" role="tablist" aria-label="Language">
                  {ov.qs.tabs.map((tab, index) => (
                    <button
                      key={index}
                      type="button"
                      role="tab"
                      className={tab.cls}
                      aria-selected={tab.pressed}
                      onClick={tab.pick}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="dv-icb"
                  aria-label="Copy Code"
                  onClick={ov.qs.copy}
                >
                  <Icon size={15} stroke="1.8" join d="M9 9h11v11H9zM5 15H4V4h11v1" />
                </button>
              </div>
              <pre className="dv-cg-b mono">
                {ov.qs.lines.map((line, index) => (
                  <span key={index} className="dv-cl">
                    {line.toks.map((tok, tokIndex) => (
                      <span key={tokIndex} className={tok.k}>
                        {tok.t}
                      </span>
                    ))}
                  </span>
                ))}
              </pre>
            </div>
            <div className="dv-cg dv-cg-r">
              <div className="dv-cg-h">
                <span className="dv-cg-t">{ov.qs.respTitle}</span>
                <button
                  type="button"
                  className="dv-icb"
                  aria-label="Copy Response"
                  onClick={ov.qs.copyResp}
                >
                  <Icon size={15} stroke="1.8" join d="M9 9h11v11H9zM5 15H4V4h11v1" />
                </button>
              </div>
              <pre className="dv-cg-b mono">
                {ov.qs.resp.map((respItem, index) => (
                  <span key={index} className="dv-cl">
                    {respItem.toks.map((tok, tokIndex) => (
                      <span key={tokIndex} className={tok.k}>
                        {tok.t}
                      </span>
                    ))}
                  </span>
                ))}
              </pre>
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}

export const overviewPage: ConsolePage = { Body: OverviewPage };
