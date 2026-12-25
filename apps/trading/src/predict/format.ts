function pad2(n: number) {
  return (n < 10 ? "0" : "") + n;
}

export function formatPct(p: number) {
  const v = Math.round(p * 100);
  return (v < 1 ? "<1" : v > 99 ? ">99" : v) + "%";
}

export function formatCents(p: number) {
  const c = p * 100;
  return (c >= 99.95 ? "99.9" : c < 0.1 ? "0.1" : c.toFixed(1)) + "¢";
}

export function formatUsd(n: number, decimals = 2) {
  const s = Math.abs(n).toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return (n < 0 ? "-$" : "$") + s;
}

export function formatSignedUsd(n: number) {
  return (
    (n < 0 ? "-$" : "+$") +
    Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  );
}

export function formatVolume(n: number) {
  if (n >= 1e9) {
    return "$" + (n / 1e9).toFixed(2) + "B";
  }
  if (n >= 1e6) {
    return "$" + (n / 1e6).toFixed(2) + "M";
  }
  if (n >= 1e3) {
    return "$" + (n / 1e3).toFixed(1) + "K";
  }
  return "$" + Math.round(n);
}

export function formatNumber(n: number, decimals = 0) {
  return n.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatDelta(d: number) {
  return Math.abs(d).toFixed(1);
}

export function formatAgo(seconds: number) {
  if (seconds < 60) {
    return Math.round(seconds) + "s ago";
  }
  if (seconds < 3600) {
    return Math.round(seconds / 60) + "m ago";
  }
  return Math.round(seconds / 3600) + "h ago";
}

export function formatTimeLeft(ms: number) {
  const s = Math.floor(Math.max(0, ms) / 1000);
  if (s < 3600) {
    return pad2(Math.floor(s / 60)) + ":" + pad2(s % 60);
  }
  if (s < 86400) {
    return Math.floor(s / 3600) + "h " + pad2(Math.floor((s % 3600) / 60)) + "m";
  }
  return Math.floor(s / 86400) + "d " + pad2(Math.floor((s % 86400) / 3600)) + "h";
}

export function formatShares(n: number) {
  return formatNumber(n, Math.abs(n - Math.round(n)) > 0.05 ? 1 : 0);
}
