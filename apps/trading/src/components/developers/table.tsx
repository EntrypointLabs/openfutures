import { Icon } from "@/components/developers/Icon";
import type { DevContext, TableHead } from "@/terminal/developers/context";

type Pager = ReturnType<DevContext["paginate"]>;

/** Header cells of a sortable console table; place inside its `.dv-tr.dv-th` row. */
export function SortHeads({ heads }: { heads: TableHead[] }) {
  return heads.map((head, index) => (
    <span key={index} role="columnheader" aria-sort={head.aria}>
      {head.has ? (
        <button type="button" className={head.cls} onClick={head.toggle}>
          {head.label}
          <Icon size={13} stroke="2.4" join d={head.arrow} />
        </button>
      ) : (
        head.label
      )}
    </span>
  ));
}

/** Numbered pager under a console table; renders nothing while everything fits on one page. */
export function TablePager({ pager }: { pager: Pager }) {
  if (!pager.multi) {
    return null;
  }
  return (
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
          <Icon size={14} stroke="2.2" join d="m15 18-6-6 6-6" />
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
          <Icon size={14} stroke="2.2" join d="m9 18 6-6-6-6" />
        </button>
      </span>
    </div>
  );
}
