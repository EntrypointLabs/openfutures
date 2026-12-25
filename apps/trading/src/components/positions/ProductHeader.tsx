import type { AriaBoolean, TerminalViewModel } from "@/terminal/types";

/** Positions / Open Orders / History, and under it which product they are for. */
export function ProductHeader({ vm }: { vm: TerminalViewModel }) {
  return (
    <div className="pmx-hd">
      <div className="hm-band pmx-band" role="tablist" aria-label="Show">
        {vm.mt.views.map((view) => (
          <button
            key={view.key}
            type="button"
            role="tab"
            className={view.cls}
            data-pmx-view={view.key}
            aria-selected={view.pressed}
            onClick={view.pick}
          >
            <span className="hb-ic" dangerouslySetInnerHTML={{ __html: view.iconHtml }} />
            {view.label}
            <span className="num hb-n">{view.count}</span>
          </button>
        ))}
      </div>
      <div className="pmx-filt" role="group" aria-label="Filter by Product">
        {vm.mt.products.map((product) => (
          <button
            key={product.key}
            type="button"
            data-pmx-prod={product.key}
            className={product.cls}
            aria-pressed={product.pressed as AriaBoolean}
            onClick={product.pick}
          >
            {product.label}
          </button>
        ))}
      </div>
    </div>
  );
}
