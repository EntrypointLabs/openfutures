import { InfoTip } from "@/components/common/InfoTip";
import { Icon } from "@/components/developers/Icon";
import type { ConsolePage } from "@/components/developers/pages/types";
import { SortHeads } from "@/components/developers/table";
import { parseStyle } from "@/lib/style";
import type { DevelopersViewModel } from "@/terminal/developers/viewModel";

/** Analytics: range, product and compare controls, KPIs, chart cards and each tab's tables. */
export function AnalyticsPage({ dev }: { dev: DevelopersViewModel }) {
  const an = dev.an;
  if (!an) {
    return null;
  }
  return (
    <>
      <div className="dv-anbar">
        <div className="dv-anbar-r">
          <div className="dv-seg" role="group" aria-label="Range">
            {an.ranges.map((range, index) => (
              <button
                key={index}
                type="button"
                className={range.cls}
                aria-pressed={range.pressed}
                onClick={range.pick}
              >
                {range.label}
              </button>
            ))}
          </div>
          <div className="dd dv-dd dv-dd-r dv-anp">
            <button
              type="button"
              className={an.prod.btnCls}
              aria-haspopup="listbox"
              aria-expanded={an.prod.openStr}
              aria-label={an.prod.label}
              onClick={an.prod.toggle}
            >
              <span>{an.prod.cur}</span>
              <Icon className="dd-chev" size={14} join d="m6 9 6 6 6-6" />
            </button>
            {an.prod.open ? (
              <>
                <button
                  type="button"
                  className="dd-scrim"
                  aria-label="Close"
                  onClick={an.prod.close}
                />
                <div className="dd-menu dv-menu" role="listbox" aria-label={an.prod.label}>
                  {an.prod.opts.map((opt, index) => (
                    <button
                      key={index}
                      type="button"
                      role="option"
                      aria-selected={opt.sel}
                      className={opt.cls}
                      onClick={opt.pick}
                    >
                      <span>{opt.label}</span>
                      <Icon className="dd-tick" size={14} stroke="2.4" join d="m5 12 5 5 9-10" />
                    </button>
                  ))}
                </div>
              </>
            ) : null}
          </div>
          <label className="dv-swl">
            <span>Compare</span>
            <button
              type="button"
              className={an.cmp.cls}
              role="switch"
              aria-checked={an.cmp.str}
              aria-label="Compare to the Previous Period"
              onClick={an.toggleCmp}
            >
              <i />
            </button>
          </label>
        </div>
        <div className="dv-seg" role="group" aria-label="Analytics View">
          {an.tabs.map((tab, index) => (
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
      <div className="dv-kpis">
        {an.kpis.map((kpi, index) => (
          <div key={index} className="dv-kpi">
            <span className="dv-kl h-i">
              {kpi.label}
              <InfoTip tip={kpi.help} />
            </span>
            <b className="num">{kpi.value}</b>
            {kpi.has ? (
              <small className="num">
                <span className={kpi.chgCls}>{kpi.chg}</span> {kpi.sub}
              </small>
            ) : null}
          </div>
        ))}
      </div>
      {an.hasCards ? (
        <div className="ac-grid dv-acg">
          {an.cards.map((card, index) => {
            return (
              <section key={index} className="mw-card snap-card ac" data-snap={card.snap}>
                <div className="mw-card-h">
                  <div>
                    <h2 className="h-i">
                      {card.title}
                      <InfoTip tip={card.help} />
                    </h2>
                    <p>{card.sub}</p>
                  </div>
                  <button
                    type="button"
                    className="snap-btn"
                    aria-label="Save a 4K snapshot"
                    title="Save a 4K snapshot"
                    onClick={an.snap}
                  >
                    <Icon size={15} join>
                      <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
                      <rect x="9" y="10" width="6" height="6" rx="1" />
                    </Icon>
                  </button>
                </div>
                <div className="ac-b">
                  <div className="ac-plot">
                    <div className="ac-y num" aria-hidden="true">
                      {card.yTicks.map((yTick, yTickIndex) => (
                        <span key={yTickIndex} style={parseStyle(`top: ${yTick.y}%`)}>
                          {yTick.label}
                        </span>
                      ))}
                    </div>
                    <div className="ac-area">
                      <div className="ac-gh" aria-hidden="true">
                        {card.yTicks.map((yTick, yTickIndex) => (
                          <i key={yTickIndex} style={parseStyle(`top: ${yTick.y}%`)} />
                        ))}
                        {card.xTicks.map((xTick, xTickIndex) => (
                          <b
                            key={xTickIndex}
                            className={xTick.cls}
                            style={parseStyle(`left: ${xTick.x}%`)}
                          />
                        ))}
                      </div>
                      <div className="wm" aria-hidden="true">
                        <svg viewBox="-6 -6 112 112">
                          <path
                            fillRule="evenodd"
                            d="M18.7 0L13 13L0 18.7L0 37L25 48L25 52L0 63L0 81.3L13 87L18.7 100L37 100L48 75L52 75L63 100L81.3 100L87 87L100 81.3L100 63L75 52L75 48L100 37L100 18.7L87 13L81.3 0L63 0L52 25L48 25L37 0ZM28 28L28 72L72 72L72 28Z"
                          />
                        </svg>
                        <span>UltraFinance</span>
                      </div>
                      <svg
                        className="ac-svg"
                        viewBox="0 0 1000 300"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        {card.hasBand ? (
                          <rect
                            x={card.bandX}
                            y="0"
                            width={card.bandW}
                            height="300"
                            className="ac-band"
                          />
                        ) : null}
                        {card.paths.map((path, pathIndex) => (
                          <path
                            key={pathIndex}
                            d={path.d}
                            strokeWidth={path.sw}
                            fillOpacity={path.op}
                            strokeLinejoin="round"
                            vectorEffect="non-scaling-stroke"
                            style={parseStyle(`fill: ${path.fill}; stroke: ${path.stroke}`)}
                          />
                        ))}
                      </svg>
                      {card.tip.show ? (
                        <>
                          {card.isLines ? (
                            <i
                              className="mwc-vline"
                              style={parseStyle(`left: ${card.tip.left}%`)}
                            />
                          ) : null}
                          <div
                            className={`${card.tip.side} mwc-tip num`}
                            style={parseStyle(`left: ${card.tip.left}%`)}
                          >
                            <div className="tip-h">
                              <b>{card.tip.date}</b>
                              <b>{card.tip.total}</b>
                            </div>
                            {card.tip.rows.map((row, rowIndex) => (
                              <div key={rowIndex} className="tip-r">
                                <span>
                                  <i style={parseStyle(`background: ${row.color}`)} />
                                  {row.name}
                                </span>
                                <span>{row.val}</span>
                              </div>
                            ))}
                          </div>
                        </>
                      ) : null}
                      <div
                        className="mwc-hit"
                        onPointerMove={card.move}
                        onPointerDown={card.move}
                        onPointerLeave={card.leave}
                      />
                    </div>
                  </div>
                  <div className="ac-x num" aria-hidden="true">
                    {card.xTicks.map((xTick, xTickIndex) => (
                      <span
                        key={xTickIndex}
                        className={xTick.cls}
                        style={parseStyle(`left: ${xTick.x}%`)}
                      >
                        {xTick.label}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="ac-f">
                  {card.hasGran ? (
                    <div className="dd ac-dd">
                      <button
                        type="button"
                        className={card.gran.btnCls}
                        aria-haspopup="listbox"
                        aria-expanded={card.gran.openStr}
                        aria-label={card.gran.label}
                        onClick={card.gran.toggle}
                      >
                        <Icon stroke="1.8" join d={card.gran.ic} />
                        <span>{card.gran.cur}</span>
                        <Icon className="dd-chev" size={14} join d="m6 9 6 6 6-6" />
                      </button>
                      {card.gran.open ? (
                        <>
                          <button
                            type="button"
                            className="dd-scrim"
                            aria-label="Close"
                            onClick={card.gran.close}
                          />
                          <div
                            className="dd-menu ac-menu"
                            role="listbox"
                            aria-label={card.gran.label}
                          >
                            {card.gran.opts.map((opt, optIndex) => (
                              <button
                                key={optIndex}
                                type="button"
                                role="option"
                                aria-selected={opt.sel}
                                className={opt.cls}
                                onClick={opt.pick}
                              >
                                <span>{opt.label}</span>
                                <Icon
                                  className="dd-tick"
                                  size={14}
                                  stroke="2.4"
                                  join
                                  d="m5 12 5 5 9-10"
                                />
                              </button>
                            ))}
                          </div>
                        </>
                      ) : null}
                    </div>
                  ) : null}
                  {card.hasModes ? (
                    <div className="ac-seg" role="group" aria-label={card.modes.label}>
                      {card.modes.items.map((item, itemIndex) => (
                        <button
                          key={itemIndex}
                          type="button"
                          className={item.cls}
                          aria-pressed={item.pressed}
                          aria-label={item.aria}
                          title={item.aria}
                          onClick={item.pick}
                        >
                          {item.hasIc ? <Icon join d={item.ic} /> : null}
                          {item.hasTxt ? <span>{item.txt}</span> : null}
                        </button>
                      ))}
                    </div>
                  ) : null}
                  <div className="ac-lg">
                    {card.legend.map((legendItem, legendItemIndex) => (
                      <button
                        key={legendItemIndex}
                        type="button"
                        className={legendItem.cls}
                        aria-pressed={legendItem.pressed}
                        onClick={legendItem.toggle}
                      >
                        {legendItem.hasLogo ? (
                          <>
                            <img className="logo xxs" src={legendItem.logo} data-venue="1" alt="" />
                            {legendItem.name}
                            <i style={parseStyle(`background: ${legendItem.color}`)} />
                          </>
                        ) : null}
                        {legendItem.noLogo ? (
                          <>
                            <i style={parseStyle(`background: ${legendItem.color}`)} />
                            {legendItem.name}
                          </>
                        ) : null}
                      </button>
                    ))}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      ) : null}
      {an.isTrading ? (
        <section className="dv-card dv-tcard">
          <div className="dv-ch">
            <h2 className="h-i">
              Top Markets
              <InfoTip tip="The markets your users traded most in the selected range." />
            </h2>
          </div>
          <div className="dv-tw">
            <div className="dv-t dv-t-anm" role="table" aria-label="Top Markets">
              <div className="dv-tr dv-th" role="row">
                <SortHeads heads={dev._h.anm} />
              </div>
              {an.mkts.map((mkt, index) => (
                <div key={index} className="dv-tr" role="row">
                  <span role="cell" className="dv-mc">
                    <img className="logo sm" src={mkt.logo} alt="" />
                    <span>
                      <b>{mkt.sym}</b>
                      <small>{mkt.name}</small>
                    </span>
                  </span>
                  <span role="cell">{mkt.prod}</span>
                  <span role="cell" className="num">
                    {mkt.vol}
                  </span>
                  <span role="cell" className="num">
                    {mkt.trades}
                  </span>
                  <span role="cell" className="num">
                    {mkt.traders}
                  </span>
                  <span role="cell" className="num">
                    {mkt.fees}
                  </span>
                  <span role="cell" className={`num ${mkt.chgCls}`}>
                    {mkt.chg}
                  </span>
                </div>
              ))}
              {an.noMkts ? (
                <div className="dv-empty">
                  <b>No Markets for This Product</b>
                  <span>Pick another product above.</span>
                </div>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}
      {an.isRevenue ? (
        <section className="dv-card dv-tcard">
          <div className="dv-ch">
            <div>
              <h2 className="h-i">
                Top Traders by Fees
                <InfoTip tip="Shows how much of your revenue depends on a few traders." />
              </h2>
              <p className="dv-chs">{an.topShare}</p>
            </div>
          </div>
          <div className="dv-tw">
            <div className="dv-t dv-t-ant" role="table" aria-label="Top Traders by Fees">
              <div className="dv-tr dv-th" role="row">
                <SortHeads heads={dev._h.ant} />
              </div>
              {an.top.map((topItem, index) => (
                <div key={index} className="dv-tr" role="row">
                  <span role="cell" className="dv-uc">
                    <img className="dv-av" src={topItem.av} alt="" />
                    <span>
                      <b>{topItem.handle}</b>
                    </span>
                  </span>
                  <span role="cell" className="num">
                    {topItem.fees}
                  </span>
                  <span role="cell" className="num">
                    <span className="dv-bar">
                      <i style={parseStyle(`width: ${topItem.share}%`)} />
                    </span>
                    {topItem.share}
                  </span>
                  <span role="cell">{topItem.prods}</span>
                  <span role="cell" className="dv-muted">
                    {topItem.last}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}
      {an.isTraders ? (
        <>
          <div className="dv-g2">
            <section className="dv-card">
              <div className="dv-ch">
                <h2 className="h-i">
                  Activation Funnel
                  <InfoTip tip="Signups in the selected range and how far they got." />
                </h2>
              </div>
              <ol className="dv-fun">
                {an.funnel.map((funnelItem, index) => (
                  <li key={index}>
                    <div className="dv-fun-h">
                      <b>{funnelItem.label}</b>
                      <span className="num">
                        <b>{funnelItem.n}</b>
                        <small>{funnelItem.pct}%</small>
                      </span>
                    </div>
                    <span className="dv-fun-b">
                      <i style={parseStyle(`width: ${funnelItem.w}%`)} />
                    </span>
                    <small className="dv-fun-s">{funnelItem.step}</small>
                  </li>
                ))}
              </ol>
            </section>
            <section className="dv-card dv-tcard">
              <div className="dv-ch">
                <h2 className="h-i">
                  Acquisition by Source
                  <InfoTip tip="Where your signups came from, and how well each source turns into revenue." />
                </h2>
              </div>
              <div className="dv-tw">
                <div className="dv-t dv-t-src" role="table" aria-label="Acquisition by Source">
                  <div className="dv-tr dv-th" role="row">
                    <SortHeads heads={dev._h.src} />
                  </div>
                  {an.src.map((srcItem, index) => (
                    <div key={index} className="dv-tr" role="row">
                      <span role="cell">
                        <b>{srcItem.src}</b>
                      </span>
                      <span role="cell" className="num">
                        {srcItem.signups}
                      </span>
                      <span role="cell" className="num">
                        {srcItem.funded}
                      </span>
                      <span role="cell" className="num">
                        {srcItem.rev}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
          <section className="dv-card dv-tcard">
            <div className="dv-ch">
              <h2 className="h-i">
                Weekly Cohort Retention (%)
                <InfoTip tip="Each row is the traders who placed a first order that week. Each column shows the share still trading N weeks later." />
              </h2>
            </div>
            <div className="dv-tw">
              <div className="dv-t dv-t-coh" role="table" aria-label="Weekly Cohort Retention">
                <div className="dv-tr dv-th" role="row">
                  <span role="columnheader">Cohort</span>
                  <span role="columnheader">Traders</span>
                  {an.cohHead.map((cohHeadItem, index) => (
                    <span key={index} role="columnheader">
                      {cohHeadItem.w}
                    </span>
                  ))}
                </div>
                {an.coh.map((cohItem, index) => (
                  <div key={index} className="dv-tr" role="row">
                    <span role="cell">
                      <b>{cohItem.week}</b>
                    </span>
                    <span role="cell" className="num dv-muted">
                      {cohItem.size}
                    </span>
                    {cohItem.cells.map((cell, cellIndex) => (
                      <span
                        key={cellIndex}
                        role="cell"
                        className={`${cell.cls} num`}
                        style={parseStyle(`background: ${cell.bg}`)}
                      >
                        {cell.v}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </section>
        </>
      ) : null}
      {an.isExecution ? (
        <div className="dv-g2 dv-g-ex">
          <section className="dv-card">
            <div className="dv-ch">
              <h2 className="h-i">
                Slippage by Order Size (bps)
                <InfoTip tip="Median and 95th percentile gap between the quoted price and the fill price." />
              </h2>
              <div className="dv-lg num">
                <span>
                  <i className="dv-ls" />
                  p50
                </span>
                <span>
                  <i className="dv-lq" />
                  p95
                </span>
              </div>
            </div>
            <ul className="dv-slip">
              {an.slip.map((slipItem, index) => (
                <li key={index}>
                  <b>{slipItem.size}</b>
                  <span className="dv-slip-b">
                    <i className="p95" style={parseStyle(`width: ${slipItem.w95}%`)} />
                    <i className="p50" style={parseStyle(`width: ${slipItem.w50}%`)} />
                  </span>
                  <span className="num dv-slip-v">
                    {slipItem.p50}
                    <small>{slipItem.p95}</small>
                  </span>
                </li>
              ))}
            </ul>
          </section>
          <section className="dv-card dv-tcard">
            <div className="dv-ch">
              <h2 className="h-i">
                Venues
                <InfoTip tip={"Execution on each venue your users\\u2019 orders reached."} />
              </h2>
            </div>
            <div className="dv-tw">
              <div className="dv-t dv-t-ven" role="table" aria-label="Venues">
                <div className="dv-tr dv-th" role="row">
                  <SortHeads heads={dev._h.ven} />
                </div>
                {an.vens.map((ven, index) => (
                  <div key={index} className="dv-tr" role="row">
                    <span role="cell" className="dv-mc">
                      <img className="logo xs" src={ven.logo} data-venue="1" alt="" />
                      <span>
                        <b>{ven.name}</b>
                      </span>
                    </span>
                    <span role="cell" className="num">
                      {ven.share}
                    </span>
                    <span role="cell" className="num">
                      {ven.fill}
                    </span>
                    <span role="cell" className="num">
                      {ven.partial}
                    </span>
                    <span role="cell" className="num">
                      {ven.slip}
                    </span>
                    <span role="cell" className="num">
                      {ven.lat}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      ) : null}
    </>
  );
}

export const analyticsPage: ConsolePage = { Body: AnalyticsPage };
