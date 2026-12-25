import type { Terminal } from "@/terminal/Terminal";

export interface PageButton {
  label: string;
  cls: string;
  cur: "page" | "false";
  go: () => void;
}

export interface PagerControls {
  text: string;
  prev: () => void;
  next: () => void;
  prevDis: boolean;
  nextDis: boolean;
  nums: PageButton[];
}

const PAGE_SIZE = 10;

/**
 * One page of `items` plus its pager. Long tables collapse the page numbers around the current
 * page. On phones every page up to the current one stays listed, so paging forward extends the
 * table instead of replacing it.
 */
export function paginate<T>(terminal: Terminal, tableKey: string, items: T[], isMobile: boolean) {
  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min((terminal.state.tpg || {})[tableKey] || 0, pageCount - 1);
  const start = page * PAGE_SIZE;
  const goToPage = (target: number) => () => {
    terminal.setState({
      tpg: { ...terminal.state.tpg, [tableKey]: Math.max(0, Math.min(pageCount - 1, target)) },
    });
  };
  const shown: number[] = [];
  for (let index = 0; index < pageCount; index++) {
    if (
      pageCount <= 7 ||
      index === 0 ||
      index === pageCount - 1 ||
      Math.abs(index - page) <= 1 ||
      (page <= 2 && index <= 3) ||
      (page >= pageCount - 3 && index >= pageCount - 4)
    ) {
      shown.push(index);
    }
  }
  const nums: PageButton[] = [];
  shown.forEach((index, position) => {
    if (position > 0 && index - shown[position - 1] > 1) {
      nums.push({ label: "…", cls: "pgx-n pgx-gap", cur: "false", go: () => {} });
    }
    nums.push({
      label: String(index + 1),
      cls: "pgx-n" + (index === page ? " is-on" : ""),
      cur: index === page ? "page" : "false",
      go: goToPage(index),
    });
  });
  const first = isMobile ? 0 : start;
  const pager: PagerControls = {
    text: total ? start + 1 + " to " + Math.min(total, start + PAGE_SIZE) + " of " + total : "0 results",
    prev: goToPage(page - 1),
    next: goToPage(page + 1),
    prevDis: page === 0,
    nextDis: page >= pageCount - 1,
    nums,
  };
  return {
    rows: items
      .slice(first, start + PAGE_SIZE)
      .map((item, index) => ({ ...item, num: String(first + index + 1) })),
    pager,
  };
}
