import type { ReactNode } from "react";

interface VenueBadge {
  logo: string;
  name: string;
}

export interface MarketRowData {
  logo: string;
  venues: VenueBadge[];
  sym: string;
  lev: string;
  vol: string;
  flash: string;
  pWhole: string;
  pCents: string;
  dir: string;
  chgA: string;
  open: () => void;
}

export function MarketRow({
  row,
  suffix,
  venueTitles,
}: {
  row: MarketRowData;
  suffix: string;
  venueTitles?: boolean;
}) {
  return (
    <button type="button" className="hm-row" onClick={row.open}>
      <span className="av">
        <img className="logo" src={row.logo} alt="" />
        <span className="av-badges">
          {row.venues.map((venue, index) => (
            <img
              key={index}
              className="av-badge"
              src={venue.logo}
              data-venue="1"
              alt={venue.name}
              title={venueTitles ? venue.name : undefined}
            />
          ))}
        </span>
      </span>
      <span className="hm-id">
        <b className="hm-t2">
          <span className="hm-tk">
            {row.sym}
            {suffix}
          </span>
          <span className="lev">{row.lev}</span>
        </b>
        <small className="num">
          <span className="hm-vol">{row.vol} Vol</span>
        </small>
      </span>
      <span className="hm-px num">
        <b className={row.flash}>
          ${row.pWhole}
          <span className="hm-dim">{row.pCents}</span>
        </b>
        <small className={row.dir}>{row.chgA}</small>
      </span>
    </button>
  );
}

export function ListEmpty({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <div className="dock-empty">
      <b>{title}</b>
      <span>{children}</span>
    </div>
  );
}

/** A row that opens a detail sheet: an avatar with a venue badge, a chip line and two figures. */
export function AccountRow({
  logo,
  venueLogo,
  title,
  lev,
  chipCls,
  chip,
  note,
  big,
  bigCls,
  small,
  smallCls,
  onOpen,
}: {
  logo: string;
  venueLogo: string;
  title: ReactNode;
  lev?: string;
  chipCls: string;
  chip: string;
  note?: string;
  big: ReactNode;
  bigCls?: string;
  small: ReactNode;
  smallCls?: string;
  onOpen: () => void;
}) {
  return (
    <button type="button" className="hm-row" aria-haspopup="dialog" onClick={onOpen}>
      <span className="av">
        <img className="logo" src={logo} alt="" />
        <img className="av-badge" src={venueLogo} data-venue="1" alt="" />
      </span>
      <span className="hm-id">
        <b className="hm-t2">
          <span className="hm-tk">{title}</span>
          {lev === undefined ? null : <span className="lev">{lev}</span>}
        </b>
        <small>
          <span className={`dir ${chipCls}`}>{chip}</span>
          {note === undefined ? null : <span className="hm-vn2">{note}</span>}
        </small>
      </span>
      <span className="hm-px num">
        <b className={bigCls}>{big}</b>
        <small className={smallCls}>{small}</small>
      </span>
    </button>
  );
}
