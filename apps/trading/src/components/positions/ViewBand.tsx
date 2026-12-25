interface BandTab {
  label: string;
  count: string;
  icon: string;
  iconHtml?: string;
  cls: string;
  pressed: string;
  isPredictions?: boolean;
  pick: () => void;
}

export function ViewBand({ tabs }: { tabs: BandTab[] }) {
  return (
    <div className="hm-band mt-band" role="tablist" aria-label="Show">
      {tabs.map((tab, index) =>
        tab.isPredictions ? (
          <button
            key={index}
            type="button"
            className={tab.cls}
            role="tab"
            aria-selected={tab.pressed === "true"}
            onClick={tab.pick}
          >
            <span className="hb-ic" dangerouslySetInnerHTML={{ __html: tab.iconHtml || "" }} />
            {tab.label}
            <span className="num hb-n">{tab.count}</span>
          </button>
        ) : (
          <button
            key={index}
            type="button"
            role="tab"
            className={tab.cls}
            aria-selected={tab.pressed === "true"}
            onClick={tab.pick}
          >
            <span className="hb-ic">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                style={{ fill: "none", stroke: "currentColor" }}
              >
                <path d={tab.icon} />
              </svg>
            </span>
            {tab.label}
            <span className="num hb-n">{tab.count}</span>
          </button>
        ),
      )}
    </div>
  );
}
