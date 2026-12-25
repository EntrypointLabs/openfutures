const tile = (shapes: string) =>
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">' + shapes + "</svg>",
  );

const ORG_LOGOS: Record<string, string> = {
  "Halo Markets": tile(
    '<rect width="32" height="32" rx="7" fill="#111111"/><circle cx="16" cy="16" r="8" fill="none" stroke="#ffffff" stroke-width="3"/><circle cx="16" cy="16" r="2.6" fill="#ffffff"/>',
  ),
  "Sandbox Labs": tile(
    '<rect width="32" height="32" rx="7" fill="#f2c14e"/><path d="M16 7.5l7.5 4.2v8.6L16 24.5l-7.5-4.2v-8.6z" fill="none" stroke="#1a1a1a" stroke-width="2.2" stroke-linejoin="round"/><path d="M8.5 11.7L16 16l7.5-4.3M16 16v8.5" fill="none" stroke="#1a1a1a" stroke-width="2.2" stroke-linejoin="round"/>',
  ),
  Ledgerline: tile(
    '<rect width="32" height="32" rx="7" fill="#5b5bd6"/><path d="M9 11h14M9 16h10M9 21h6" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>',
  ),
};

/** Logo of an organization as an SVG data URI; unknown ones get a grey tile with their initial. */
export function orgLogo(name: string): string {
  if (ORG_LOGOS[name]) {
    return ORG_LOGOS[name];
  }
  const initial = String(name || "?")
    .trim()
    .charAt(0)
    .toUpperCase()
    .replace(/[<>&"]/g, "");
  return tile(
    '<rect width="32" height="32" rx="7" fill="#6b6b69"/><text x="16" y="21.5" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="15" font-weight="600" fill="#ffffff">' +
      initial +
      "</text>",
  );
}
