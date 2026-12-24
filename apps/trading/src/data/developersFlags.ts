const flag = (shapes: string) =>
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 18">' + shapes + "</svg>",
  );

const FLAGS: Record<string, string> = {
  "United States": flag(
    '<rect width="24" height="18" fill="#ffffff"/><rect y="0.00" width="24" height="1.39" fill="#b22234"/><rect y="2.77" width="24" height="1.39" fill="#b22234"/><rect y="5.54" width="24" height="1.39" fill="#b22234"/><rect y="8.31" width="24" height="1.39" fill="#b22234"/><rect y="11.08" width="24" height="1.39" fill="#b22234"/><rect y="13.85" width="24" height="1.39" fill="#b22234"/><rect y="16.62" width="24" height="1.39" fill="#b22234"/><rect width="10.5" height="9.7" fill="#3c3b6e"/><circle cx="1.8" cy="2.0" r="0.52" fill="#ffffff"/><circle cx="4.2" cy="2.0" r="0.52" fill="#ffffff"/><circle cx="6.6" cy="2.0" r="0.52" fill="#ffffff"/><circle cx="9.0" cy="2.0" r="0.52" fill="#ffffff"/><circle cx="1.8" cy="4.4" r="0.52" fill="#ffffff"/><circle cx="4.2" cy="4.4" r="0.52" fill="#ffffff"/><circle cx="6.6" cy="4.4" r="0.52" fill="#ffffff"/><circle cx="9.0" cy="4.4" r="0.52" fill="#ffffff"/><circle cx="1.8" cy="6.8" r="0.52" fill="#ffffff"/><circle cx="4.2" cy="6.8" r="0.52" fill="#ffffff"/><circle cx="6.6" cy="6.8" r="0.52" fill="#ffffff"/><circle cx="9.0" cy="6.8" r="0.52" fill="#ffffff"/>',
  ),
  Cuba: flag(
    '<rect y="0.00" width="24" height="3.62" fill="#002a8f"/><rect y="3.60" width="24" height="3.62" fill="#ffffff"/><rect y="7.20" width="24" height="3.62" fill="#002a8f"/><rect y="10.80" width="24" height="3.62" fill="#ffffff"/><rect y="14.40" width="24" height="3.62" fill="#002a8f"/><polygon points="0,0 10.4,9 0,18" fill="#cf142b"/><polygon points="3.40,6.50 3.99,8.19 5.78,8.23 4.35,9.31 4.87,11.02 3.40,10.00 1.93,11.02 2.45,9.31 1.02,8.23 2.81,8.19" fill="#ffffff"/>',
  ),
  Iran: flag(
    '<rect y="0.00" width="24" height="6.02" fill="#239f40"/><rect y="6.00" width="24" height="6.02" fill="#ffffff"/><rect y="12.00" width="24" height="6.02" fill="#da0000"/><circle cx="12" cy="9" r="1.5" fill="none" stroke="#da0000" stroke-width="0.9"/>',
  ),
  "North Korea": flag(
    '<rect width="24" height="18" fill="#024fa2"/><rect y="3.1" width="24" height="11.8" fill="#ffffff"/><rect y="4.3" width="24" height="9.4" fill="#ed1c27"/><circle cx="8.4" cy="9" r="3.1" fill="#ffffff"/><polygon points="8.40,6.70 8.94,8.26 10.59,8.29 9.27,9.28 9.75,10.86 8.40,9.92 7.05,10.86 7.53,9.28 6.21,8.29 7.86,8.26" fill="#ed1c27"/>',
  ),
  Syria: flag(
    '<rect y="0.00" width="24" height="6.02" fill="#ce1126"/><rect y="6.00" width="24" height="6.02" fill="#ffffff"/><rect y="12.00" width="24" height="6.02" fill="#000000"/><polygon points="9.20,7.10 9.65,8.39 11.01,8.41 9.92,9.23 10.32,10.54 9.20,9.76 8.08,10.54 8.48,9.23 7.39,8.41 8.75,8.39" fill="#007a3d"/><polygon points="14.80,7.10 15.25,8.39 16.61,8.41 15.52,9.23 15.92,10.54 14.80,9.76 13.68,10.54 14.08,9.23 12.99,8.41 14.35,8.39" fill="#007a3d"/>',
  ),
  Canada: flag(
    '<rect width="24" height="18" fill="#ffffff"/><rect width="6" height="18" fill="#d52b1e"/><rect x="18" width="6" height="18" fill="#d52b1e"/><path d="M12 4.2l.95 2.1 2-.5-.6 2.1 1.5.5-1.9 1.6.45 1.1-2.1-.35-.1 2.45h-.4l-.1-2.45-2.1.35.45-1.1L8.1 8.4l1.5-.5-.6-2.1 2 .5z" fill="#d52b1e"/>',
  ),
  "United Kingdom": flag(
    '<rect width="24" height="18" fill="#012169"/><path d="M0 0L24 18M24 0L0 18" stroke="#ffffff" stroke-width="3.6"/><path d="M0 0L24 18M24 0L0 18" stroke="#c8102e" stroke-width="1.6"/><path d="M12 0v18M0 9h24" stroke="#ffffff" stroke-width="6"/><path d="M12 0v18M0 9h24" stroke="#c8102e" stroke-width="3.4"/>',
  ),
  Singapore: flag(
    '<rect width="24" height="18" fill="#ffffff"/><rect width="24" height="9" fill="#ed2939"/><circle cx="6.2" cy="4.5" r="3" fill="#ffffff"/><circle cx="7.9" cy="4.5" r="2.7" fill="#ed2939"/><polygon points="10.00,2.05 10.20,2.62 10.81,2.64 10.32,3.01 10.50,3.59 10.00,3.24 9.50,3.59 9.68,3.01 9.19,2.64 9.80,2.62" fill="#ffffff"/><polygon points="12.00,3.15 12.20,3.72 12.81,3.74 12.32,4.11 12.50,4.69 12.00,4.34 11.50,4.69 11.68,4.11 11.19,3.74 11.80,3.72" fill="#ffffff"/><polygon points="11.30,5.35 11.50,5.92 12.11,5.94 11.62,6.31 11.80,6.89 11.30,6.54 10.80,6.89 10.98,6.31 10.49,5.94 11.10,5.92" fill="#ffffff"/><polygon points="8.70,5.35 8.90,5.92 9.51,5.94 9.02,6.31 9.20,6.89 8.70,6.54 8.20,6.89 8.38,6.31 7.89,5.94 8.50,5.92" fill="#ffffff"/><polygon points="8.00,3.15 8.20,3.72 8.81,3.74 8.32,4.11 8.50,4.69 8.00,4.34 7.50,4.69 7.68,4.11 7.19,3.74 7.80,3.72" fill="#ffffff"/>',
  ),
  Japan: flag(
    '<rect width="24" height="18" fill="#ffffff"/><circle cx="12" cy="9" r="5.2" fill="#bc002d"/>',
  ),
  Russia: flag(
    '<rect y="0.00" width="24" height="6.02" fill="#ffffff"/><rect y="6.00" width="24" height="6.02" fill="#0039a6"/><rect y="12.00" width="24" height="6.02" fill="#d52b1e"/>',
  ),
  Belarus: flag(
    '<rect width="24" height="18" fill="#c8313e"/><rect y="12" width="24" height="6" fill="#4aa657"/><rect width="4.2" height="18" fill="#ffffff"/><polygon points="2.1,1.1 3.3,2.4 2.1,3.7 0.9,2.4" fill="#c8313e"/><polygon points="2.1,5.1 3.3,6.4 2.1,7.7 0.9,6.4" fill="#c8313e"/><polygon points="2.1,9.1 3.3,10.4 2.1,11.7 0.9,10.4" fill="#c8313e"/><polygon points="2.1,13.1 3.3,14.4 2.1,15.7 0.9,14.4" fill="#c8313e"/>',
  ),
  Myanmar: flag(
    '<rect y="0.00" width="24" height="6.02" fill="#fecb00"/><rect y="6.00" width="24" height="6.02" fill="#34b233"/><rect y="12.00" width="24" height="6.02" fill="#ea2839"/><polygon points="12.00,4.40 13.08,7.51 16.37,7.58 13.75,9.57 14.70,12.72 12.00,10.84 9.30,12.72 10.25,9.57 7.63,7.58 10.92,7.51" fill="#ffffff"/>',
  ),
  Nigeria: flag(
    '<rect x="0.00" width="8.02" height="18" fill="#008751"/><rect x="8.00" width="8.02" height="18" fill="#ffffff"/><rect x="16.00" width="8.02" height="18" fill="#008751"/>',
  ),
  Portugal: flag(
    '<rect width="24" height="18" fill="#da291c"/><rect width="9.6" height="18" fill="#046a38"/><circle cx="9.6" cy="9" r="3.4" fill="#ffe900"/><circle cx="9.6" cy="9" r="2.3" fill="#da291c"/><circle cx="9.6" cy="9" r="1.1" fill="#ffffff"/>',
  ),
  Thailand: flag(
    '<rect y="0.00" width="24" height="3.02" fill="#a51931"/><rect y="3.00" width="24" height="3.02" fill="#f4f5f8"/><rect y="6.00" width="24" height="6.02" fill="#2d2a4a"/><rect y="12.00" width="24" height="3.02" fill="#f4f5f8"/><rect y="15.00" width="24" height="3.02" fill="#a51931"/>',
  ),
  Germany: flag(
    '<rect y="0.00" width="24" height="6.02" fill="#000000"/><rect y="6.00" width="24" height="6.02" fill="#dd0000"/><rect y="12.00" width="24" height="6.02" fill="#ffce00"/>',
  ),
  Brazil: flag(
    '<rect width="24" height="18" fill="#009b3a"/><polygon points="12,1.8 22.4,9 12,16.2 1.6,9" fill="#fedf00"/><circle cx="12" cy="9" r="4.1" fill="#002776"/><path d="M8.1 7.6a9 9 0 0 1 7.9 1.6" fill="none" stroke="#ffffff" stroke-width="1.1"/>',
  ),
  "United Arab Emirates": flag(
    '<rect width="24" height="18" fill="#ffffff"/><rect y="0" width="24" height="6" fill="#00732f"/><rect y="12" width="24" height="6" fill="#000000"/><rect width="6.4" height="18" fill="#ff0000"/>',
  ),
  Kenya: flag(
    '<rect width="24" height="18" fill="#ffffff"/><rect width="24" height="5.2" fill="#000000"/><rect y="6" width="24" height="6" fill="#bb0000"/><rect y="12.8" width="24" height="5.2" fill="#006600"/><ellipse cx="12" cy="9" rx="2.5" ry="4.4" fill="#bb0000" stroke="#ffffff" stroke-width="0.8"/><ellipse cx="12" cy="9" rx="0.9" ry="2.6" fill="#ffffff"/>',
  ),
  France: flag(
    '<rect x="0.00" width="8.02" height="18" fill="#002395"/><rect x="8.00" width="8.02" height="18" fill="#ffffff"/><rect x="16.00" width="8.02" height="18" fill="#ed2939"/>',
  ),
  Mexico: flag(
    '<rect x="0.00" width="8.02" height="18" fill="#006847"/><rect x="8.00" width="8.02" height="18" fill="#ffffff"/><rect x="16.00" width="8.02" height="18" fill="#ce1126"/><circle cx="12" cy="9" r="2.1" fill="none" stroke="#9d6b3c" stroke-width="1.1"/>',
  ),
};

/** Flag of a country as an SVG data URI; unknown countries get a grey tile with their first two letters. */
export function countryFlag(country: string): string {
  return (
    FLAGS[country] ||
    "data:image/svg+xml;utf8," +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 18"><rect width="24" height="18" fill="#6b6b69"/><text x="12" y="12.6" font-family="sans-serif" font-size="9" font-weight="600" fill="#ffffff" text-anchor="middle">' +
          String(country || "?")
            .slice(0, 2)
            .toUpperCase() +
          "</text></svg>",
      )
  );
}
