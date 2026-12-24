import { InfoTip } from "@/components/common/InfoTip";
import { Icon } from "@/components/developers/Icon";
import type { ConsolePage } from "@/components/developers/pages/types";
import { SortHeads, TablePager } from "@/components/developers/table";
import type { DevelopersViewModel } from "@/terminal/developers/viewModel";

/** Markets: the venue each product routes to and the table of listed markets. */
export function MarketsPage({ dev }: { dev: DevelopersViewModel }) {
  const mk = dev.mk;
  return (
    <>
      <section className="dv-card">
        <div className="dv-ch">
          <h2 className="h-i">
            Venue by Product
            <InfoTip tip="Smart routing sends each order to the venue with the best all-in price. Pick a venue to pin a product to it." />
          </h2>
        </div>
        <div className="dv-prods">
          {mk.prods.map((prod, index) => {
            return (
              <div key={index} className={prod.rowCls}>
                <div className="dv-prod-l">
                  <b>{prod.name}</b>
                  <small>{prod.sub}</small>
                </div>
                <span className="dv-stack">
                  {prod.logos.map((logo, logoIndex) => (
                    <img
                      key={logoIndex}
                      className="logo xs"
                      src={logo.logo}
                      data-venue="1"
                      alt={logo.name}
                      title={logo.name}
                    />
                  ))}
                </span>
                <span className="dv-prod-c num">{prod.count}</span>
                <div className="dd dv-dd ">
                  <button
                    type="button"
                    className={prod.venue.btnCls}
                    aria-haspopup="listbox"
                    aria-expanded={prod.venue.openStr}
                    aria-label={prod.venue.label}
                    onClick={prod.venue.toggle}
                  >
                    <span>{prod.venue.cur}</span>
                    <Icon className="dd-chev" size={14} join d="m6 9 6 6 6-6" />
                  </button>
                  {prod.venue.open ? (
                    <>
                      <button
                        type="button"
                        className="dd-scrim"
                        aria-label="Close"
                        onClick={prod.venue.close}
                      />
                      <div className="dd-menu dv-menu" role="listbox" aria-label={prod.venue.label}>
                        {prod.venue.opts.map((opt, optIndex) => (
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
                <button
                  type="button"
                  className={prod.sw.cls}
                  role="switch"
                  aria-checked={prod.sw.str}
                  aria-label={`Offer ${prod.name ?? ""} to your users`}
                  onClick={prod.toggle}
                >
                  <i />
                </button>
              </div>
            );
          })}
        </div>
      </section>
      <section className="dv-card dv-tcard">
        <div className="dv-ch dv-ch-t">
          <h2 className="h-i">
            Markets
            <InfoTip tip="Delisted markets disappear for your users. Open positions can still be closed." />
          </h2>
          <div className="dv-ch-a">
            <label className="search dv-search">
              <Icon stroke="1.8" join d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-3.5-3.5" />
              <input
                type="text"
                placeholder="Search Markets"
                aria-label="Search Markets"
                value={mk.q ?? ""}
                onChange={mk.onQ}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck="false"
              />
            </label>
            <div className="dv-seg" role="group" aria-label="Product">
              {mk.tabs.map((tab, index) => (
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
        </div>
        <div className="dv-tw">
          <div className="dv-t dv-t-mk" role="table" aria-label="Markets">
            <div className="dv-tr dv-th" role="row">
              <SortHeads heads={mk.heads} />
            </div>
            {mk.rows.map((row, index) => {
              return (
                <div key={index} className={row.rowCls} role="row">
                  <span role="cell" className="dv-mc">
                    <img className="logo sm" src={row.logo} alt="" />
                    <span>
                      <b>{row.sym}</b>
                      <small>{row.name}</small>
                    </span>
                  </span>
                  <span role="cell">{row.cat}</span>
                  <span role="cell">
                    <span className="dv-stack">
                      {row.vlogos.map((vlogo, vlogoIndex) => (
                        <img
                          key={vlogoIndex}
                          className="logo xs"
                          src={vlogo.logo}
                          data-venue="1"
                          alt={vlogo.name}
                          title={vlogo.name}
                        />
                      ))}
                      <small className="dv-more">{row.vmore}</small>
                    </span>
                  </span>
                  <span role="cell" className="num">
                    {row.lev}
                  </span>
                  <span role="cell" className="num">
                    {row.vol}
                  </span>
                  <span role="cell">
                    <button
                      type="button"
                      className={row.sw.cls}
                      role="switch"
                      aria-checked={row.sw.str}
                      aria-label={`List ${row.sym ?? ""}`}
                      onClick={row.toggle}
                    >
                      <i />
                    </button>
                  </span>
                </div>
              );
            })}
            {mk.none ? (
              <div className="dv-empty">
                <b>No Markets Match</b>
                <span>Try another ticker or product.</span>
              </div>
            ) : null}
          </div>
        </div>
        <TablePager pager={mk.pager} />
      </section>
    </>
  );
}

export const marketsPage: ConsolePage = { Body: MarketsPage };
