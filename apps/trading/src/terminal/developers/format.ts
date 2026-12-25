import { MONTHS, pad2 } from "@openfutures/core";

/** 1284330 becomes "1,284,330". */
export function formatInt(value: number): string {
  return Math.round(value).toLocaleString("en-US");
}

/** 1284.5 becomes "1,284.50". */
export function formatMoney(value: number): string {
  return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** 3.14 becomes "+3.1%". */
export function formatSignedPercent(value: number): string {
  return (value >= 0 ? "+" : "-") + Math.abs(value).toFixed(1) + "%";
}

/** "Oct 5, 2026", in UTC. */
export function formatDay(timestamp: number): string {
  const date = new Date(timestamp);
  return MONTHS[date.getUTCMonth()] + " " + date.getUTCDate() + ", " + date.getUTCFullYear();
}

/** "Oct 5, 12:00", in UTC. */
export function formatDayTime(timestamp: number): string {
  const date = new Date(timestamp);
  return (
    MONTHS[date.getUTCMonth()] +
    " " +
    date.getUTCDate() +
    ", " +
    pad2(date.getUTCHours()) +
    ":" +
    pad2(date.getUTCMinutes())
  );
}

/** "Just Now", "4m ago", "2h ago" or "12d ago". */
export function formatAgo(timestamp: number, now: number): string {
  const seconds = Math.max(0, (now - timestamp) / 1000);
  if (seconds < 60) {
    return "Just Now";
  }
  if (seconds < 3600) {
    return Math.floor(seconds / 60) + "m ago";
  }
  if (seconds < 86400) {
    return Math.floor(seconds / 3600) + "h ago";
  }
  return Math.floor(seconds / 86400) + "d ago";
}

const AGO_SECONDS: Record<string, number> = {
  s: 1,
  m: 60,
  h: 3600,
  d: 86400,
  w: 604800,
  mo: 2592e3,
  y: 31536e3,
};

/**
 * Turns a displayed cell into something sortable: "4m ago" and "in 2h" become signed seconds,
 * "1,284.50" and "+3.1%" numbers, dates timestamps; anything else sorts as lower-case text.
 */
export function sortableValue(cell: unknown): number | string {
  if (cell == null) {
    return "";
  }
  const text = String(cell).trim();
  if (!text || text === "-" || /^never$/i.test(text)) {
    return -Infinity;
  }
  if (/^now$/i.test(text)) {
    return 0;
  }
  const ago = text.match(/^(\d+(?:\.\d+)?)\s*(s|m|h|d|w|mo|y)\s+ago$/i);
  if (ago) {
    return -parseFloat(ago[1]) * AGO_SECONDS[ago[2].toLowerCase()];
  }
  const ahead = text.match(/^(?:in\s+)?(\d+(?:\.\d+)?)\s*(s|m|h|d)$/i);
  if (ahead) {
    return parseFloat(ahead[1]) * AGO_SECONDS[ahead[2].toLowerCase()];
  }
  const numeric = text.replace(/[,$%\s]/g, "").replace(/^\+/, "");
  if (numeric && /^-?\d*\.?\d+$/.test(numeric)) {
    return parseFloat(numeric);
  }
  const date = Date.parse(text);
  return isNaN(date) ? text.toLowerCase() : date;
}
