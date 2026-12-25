import type { ChangeEvent } from "react";
import { DAY_MS } from "@openfutures/core";
import { POINT_SOURCES, REFERRAL_CODE, type PointSourceKey } from "@/data/points";
import { faceAvatar } from "@/lib/faceAvatar";
import type { Terminal, TerminalState } from "@/terminal/Terminal";
import { dailyPoints, rateChart, weekOverWeekChange } from "@/terminal/points/chart";
import { paginate } from "@/terminal/points/pager";
import { formatCount, formatDay, formatTimeLeft, weekAt } from "@/terminal/points/season";
import {
  earningsIn,
  rankByTotal,
  seasonPoints,
  seasonRoster,
  validPeriod,
  type Period,
} from "@/terminal/points/traders";

export interface PointsContext {
  terminal: Terminal;
  state: TerminalState;
  isMobile: boolean;
  showToast: (text: string) => void;
  /** Handler that leaves this page for the trading screen. */
  goTrade: () => void;
  /** The signed-in trader's avatar. */
  avatar: string;
}

type BoardTab = PointSourceKey | "all";
type SortKey = "0" | "1" | "total";

const CALENDAR_ICON =
  "M7 3v4M17 3v4M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z";
const TAB_ICONS: Record<BoardTab, string> = {
  trading: "M3 17l6-6 4 4 8-8M15 7h6v6",
  ref: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
  all: "M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3",
};
const TABS: [BoardTab, string][] = [
  ["trading", "Trading"],
  ["ref", "Referrals"],
  ["all", "General"],
];
const SORT_HEADS: [SortKey, string][] = [
  ["0", "Trading"],
  ["1", "Referrals"],
  ["total", "Total"],
];
const RATE_CHART_ID = "pts-rate";

function rowClass(rank: number, isYou: boolean): string {
  return "pt-tr" + (rank <= 3 ? " is-top" : "") + (isYou ? " is-you" : "");
}

function signedPercent(value: number): string {
  const rounded = Math.round(Math.abs(value) * 10) / 10;
  const text = rounded.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return (value < 0 && rounded !== 0 ? "-" : "+") + text + "%";
}

/**
 * Display values and handlers for the Points screen (`vm.pts`).
 *
 * State keys, all optional: `ptTab` (board shown on phones), `ptPer` (General Leaderboard period),
 * `ptPerB` (period per source board), `ptQ` (trader search), `ptSort`, `cpHov` (hovered chart
 * day), plus the shared `ddOpen` (open dropdown) and `tpg` (page per table).
 */
export function buildPointsViewModel(ctx: PointsContext) {
  const { terminal, state, isMobile, showToast } = ctx;
  const set = (patch: TerminalState) => terminal.setState(patch);
  const now: number = state.now || Date.now();
  const week = weekAt(now);
  const liveWeek = String(week.number);
  const convertedWeeks = week.number - 1;
  const roster = seasonRoster(week.number);
  const you = roster[roster.length - 1];
  const avatarOf = (name: string, isYou: boolean) => (isYou ? ctx.avatar : faceAvatar(name));

  const periodOptions: { value: Period; label: string }[] = [{ value: "all", label: "All Time" }];
  for (let number = week.number; number >= 1; number--) {
    periodOptions.push({
      value: String(number),
      label: "Week " + number + (number === week.number ? ", live" : ""),
    });
  }
  const periodDropdown = (key: string, current: Period, pick: (period: Period) => TerminalState) => {
    const isOpen = state.ddOpen === key;
    const shown = periodOptions.find((option) => option.value === current) || periodOptions[0];
    return {
      label: "Period",
      ic: CALENDAR_ICON,
      cur: shown.label,
      open: isOpen,
      openStr: isOpen ? "true" : "false",
      btnCls: "dd-btn ac-btn" + (isOpen ? " is-open" : ""),
      toggle: () => set({ ddOpen: isOpen ? null : key }),
      close: () => set({ ddOpen: null }),
      opts: periodOptions.map((option) => {
        const isOn = option.value === current;
        return {
          label: option.label,
          cls: "dd-opt" + (isOn ? " is-on" : ""),
          sel: isOn ? "true" : "false",
          pick: () => set({ ddOpen: null, ...pick(option.value) }),
        };
      }),
    };
  };

  const boards = POINT_SOURCES.map((source, sourceIndex) => {
    const tableKey = "pt-b" + sourceIndex;
    const period = validPeriod((state.ptPerB || {})[source.key], week.number, liveWeek);
    const isLive = period === liveWeek;
    const earnings = earningsIn(period, week.number);
    const ranked = roster
      .filter((trader) => earnings(trader)[sourceIndex] > 0)
      .sort((a, b) => earnings(b)[sourceIndex] - earnings(a)[sourceIndex]);
    const yourRank = ranked.findIndex((trader) => trader.you) + 1;
    const paged = paginate(
      terminal,
      tableKey,
      ranked.map((trader, index) => ({
        name: trader.name,
        you: trader.you,
        score: formatCount(earnings(trader)[sourceIndex]),
        cls: rowClass(index + 1, trader.you),
      })),
      isMobile,
    );
    const pointsName = source.key === "ref" ? "Referral Points" : "Trading Points";
    return {
      key: source.key,
      per: periodDropdown("t-pb-" + source.key, period, (next) => ({
        ptPerB: { ...state.ptPerB, [source.key]: next },
        tpg: { ...terminal.state.tpg, [tableKey]: 0 },
      })),
      title: isLive
        ? source.board
        : source.board + ", " + (period === "all" ? "All Time" : "Week " + period),
      help: isLive
        ? source.key === "ref"
          ? "This week's referral score, earned from the trading of people you referred. It converts into points when the week ends."
          : "This week's trading score, earned from your volume across every venue. It converts into points when the week ends."
        : pointsName + (period === "all" ? " earned this season." : " earned in week " + period + "."),
      unit: isLive ? "Score" : "Points",
      who: source.who,
      rows: paged.rows.map((row) => ({ ...row, av: avatarOf(row.name, row.you) })),
      pager: paged.pager,
      rank: yourRank ? String(yourRank) : "-",
      score: formatCount(earnings(you)[sourceIndex]),
    };
  });

  const generalPeriod = validPeriod(state.ptPer, week.number, "all");
  const generalIsLive = generalPeriod === liveWeek;
  const generalUnit = generalIsLive ? "Score" : "Points";
  const sort: { k: SortKey; d: 1 | -1 } = state.ptSort || { k: "total", d: -1 };
  const query = (state.ptQ || "").trim().toLowerCase();
  const ranking = rankByTotal(roster, earningsIn(generalPeriod, week.number));
  const sortValue = (entry: (typeof ranking)[number]) =>
    sort.k === "total" ? entry.total : entry.bySource[parseInt(sort.k, 10)];
  const generalRows = ranking
    .slice()
    .sort((a, b) => (sortValue(a) - sortValue(b)) * sort.d || a.rank - b.rank)
    .filter((entry) => !query || entry.trader.name.toLowerCase().includes(query))
    .map((entry) => ({
      rk: String(entry.rank),
      name: entry.trader.name,
      you: entry.trader.you,
      c0: formatCount(entry.bySource[0]),
      c1: formatCount(entry.bySource[1]),
      total: formatCount(entry.total),
      cls: rowClass(entry.rank, entry.trader.you),
    }));
  const generalPaged = paginate(terminal, "pt-gen", generalRows, isMobile);
  const yourEntry = ranking.find((entry) => entry.trader.you);
  const fromFirstPage = (patch: TerminalState): TerminalState => ({
    tpg: { ...terminal.state.tpg, "pt-gen": 0 },
    ...patch,
  });

  const seasonRanking = rankByTotal(roster, earningsIn("all", week.number));
  const yourSeasonRank = seasonRanking.find((entry) => entry.trader.you);
  const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
  const lastWeekPoints = convertedWeeks > 0 ? sum(you.weeks[convertedWeeks - 1]) : 0;

  const daily = dailyPoints(week.number, now);
  const change = weekOverWeekChange(daily.values);
  const hover = state.cpHov && state.cpHov.id === RATE_CHART_ID ? state.cpHov.i : -1;
  const activeTab: BoardTab = state.ptTab || "trading";

  return {
    weekLine: "500,000 points are shared across all traders every week, by score.",
    weekNo: liveWeek,
    range: formatDay(week.start) + " to " + formatDay(week.end - DAY_MS),
    left: formatTimeLeft(week.end - now),
    prog: Math.max(0, Math.min(100, ((now - week.start) / (week.end - week.start)) * 100)).toFixed(1),
    trd: formatCount(you.live[0]),
    ref: formatCount(you.live[1]),
    rk: yourSeasonRank ? formatCount(yourSeasonRank.rank) : "-",
    rkOf: formatCount(seasonRanking.length),
    total: formatCount(sum(seasonPoints(you))),
    lastWk: convertedWeeks > 0 ? formatCount(lastWeekPoints) + " last week" : "First Week",
    totTip:
      "Everything you have earned across " +
      convertedWeeks +
      (convertedWeeks === 1 ? " converted week" : " converted weeks") +
      ". Updates every Sunday at 00:00 UTC.",
    goTrade: ctx.goTrade,
    copyRef: () => {
      try {
        void navigator.clipboard?.writeText(REFERRAL_CODE);
      } catch {
        // Clipboard access can be blocked; the toast still tells the trader their code.
      }
      showToast("Referral Code " + REFERRAL_CODE + " Copied");
    },
    goBoard: () => {
      set({ ptTab: "all" });
      setTimeout(() => {
        document.querySelector(".pt-tabs")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 30);
    },
    chg: signedPercent(change),
    chgCls: change < 0 ? "down" : "up",
    rate: rateChart({
      daily,
      hovered: hover,
      onHover: (index) => {
        const current = terminal.state.cpHov;
        if (index === null) {
          if (current) {
            set({ cpHov: null });
          }
        } else if (!current || current.id !== RATE_CHART_ID || current.i !== index) {
          set({ cpHov: { id: RATE_CHART_ID, i: index } });
        }
      },
    }),
    tab: activeTab,
    tabs: TABS.map(([key, label]) => {
      const isActive = activeTab === key;
      return {
        ic: TAB_ICONS[key],
        label,
        cls: isActive ? "is-active" : "",
        pressed: isActive ? "true" : "false",
        pick: () => set({ ptTab: key }),
      };
    }),
    boardsTitle: "Leaderboards by Source",
    boards,
    gen: {
      per: periodDropdown("t-pgen", generalPeriod, (next) => fromFirstPage({ ptPer: next })),
      title:
        generalPeriod === "all"
          ? "All Time Points"
          : "Week " + generalPeriod + (generalIsLive ? " Scores" : " Points"),
      sub:
        ranking.length +
        " traders ranked by total " +
        (generalIsLive ? "score" : "points") +
        ", all sources",
      q: state.ptQ || "",
      onQ: (event: ChangeEvent<HTMLInputElement>) => set(fromFirstPage({ ptQ: event.target.value })),
      heads: SORT_HEADS.map(([key, label]) => {
        const isOn = sort.k === key;
        return {
          label: label + " (" + generalUnit + ")",
          cls: "pt-h" + (isOn ? " is-on" : ""),
          arrow: isOn ? (sort.d < 0 ? "↓" : "↑") : "",
          pick: () => set(fromFirstPage({ ptSort: { k: key, d: isOn ? -sort.d : -1 } })),
        };
      }),
      rows: generalPaged.rows.map((row) => ({ ...row, av: avatarOf(row.name, row.you) })),
      pager: generalPaged.pager,
      empty: generalRows.length === 0,
      you: yourEntry
        ? {
            rk: String(yourEntry.rank),
            c0: formatCount(yourEntry.bySource[0]),
            c1: formatCount(yourEntry.bySource[1]),
            total: formatCount(yourEntry.total),
          }
        : { rk: "-", c0: "-", c1: "-", total: "-" },
    },
  };
}

export type PointsViewModel = ReturnType<typeof buildPointsViewModel>;
