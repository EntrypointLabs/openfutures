import { InfoTip } from "@/components/common/InfoTip";
import { Icon } from "@/components/developers/Icon";
import type { ConsolePage } from "@/components/developers/pages/types";
import { SortHeads, TablePager } from "@/components/developers/table";
import type { DevelopersViewModel } from "@/terminal/developers/viewModel";

/** Users: headline counts and the searchable, filterable table of the app's end users. */
export function UsersPage({ dev }: { dev: DevelopersViewModel }) {
  const us = dev.us;
  return (
    <>
      <div className="dv-kpis">
        {us.kpis.map((kpi, index) => (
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
        <div className="dv-ch dv-ch-t">
          <h2>All Users</h2>
          <div className="dv-ch-a">
            <label className="search dv-search">
              <Icon stroke="1.8" join d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-3.5-3.5" />
              <input
                type="text"
                placeholder="Search users, IDs or countries"
                aria-label="Search users, IDs or countries"
                value={us.q}
                onChange={us.onQ}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck="false"
              />
            </label>
            <div className="dv-seg" role="group" aria-label="Filter Users">
              {us.filters.map((filter, index) => (
                <button
                  key={index}
                  type="button"
                  className={filter.cls}
                  aria-pressed={filter.pressed}
                  onClick={filter.pick}
                >
                  {filter.label}
                  <em className="num">{filter.count}</em>
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="dv-tw">
          <div className="dv-t dv-t-us" role="table" aria-label="Users">
            <div className="dv-tr dv-th" role="row">
              <SortHeads heads={us.heads} />
            </div>
            {us.rows.map((row, index) => (
              <button
                key={index}
                type="button"
                className="dv-tr dv-tr-b"
                role="row"
                onClick={row.open}
              >
                <span role="cell" className="dv-uc">
                  <img className="dv-av" src={row.av} alt="" />
                  <span>
                    <b>{row.handle}</b>
                    <small>{row.id}</small>
                  </span>
                </span>
                <span role="cell">
                  <span className="dv-ctry">
                    <img className="dv-flag" src={row.flag} alt="" />
                    {row.country}
                  </span>
                </span>
                <span role="cell">
                  <em className={row.tierCls}>{row.tier}</em>
                </span>
                <span role="cell" className="num">
                  {row.bal}
                </span>
                <span role="cell" className="num">
                  {row.vol}
                </span>
                <span role="cell">
                  <em className={row.stCls}>{row.st}</em>
                </span>
                <span role="cell" className="dv-muted">
                  {row.joined}
                </span>
              </button>
            ))}
            {us.none ? (
              <div className="dv-empty">
                <b>No Users Match</b>
                <span>Try a handle, a user ID or a country.</span>
              </div>
            ) : null}
          </div>
        </div>
        <TablePager pager={us.pager} />
      </section>
    </>
  );
}

export const usersPage: ConsolePage = { Body: UsersPage };
