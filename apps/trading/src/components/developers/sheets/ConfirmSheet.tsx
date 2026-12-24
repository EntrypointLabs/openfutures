import { SheetHead } from "@/components/developers/sheets/SheetHead";
import type { DevelopersViewModel } from "@/terminal/developers/viewModel";

/** Confirms a destructive or irreversible action. */
export function ConfirmSheet({ dev }: { dev: DevelopersViewModel }) {
  const cf = dev.cf;
  return (
    <>
      <SheetHead title={cf.title} close={dev.close} />
      <div className="dv-sh-b">
        <p className="dv-cf-b">{cf.body}</p>
        {cf.needType ? (
          <label className="dv-field">
            <span>{cf.typeHint}</span>
            <input
              className="dv-in wide"
              type="text"
              autoComplete="off"
              value={cf.typed}
              onChange={cf.onTyped}
            />
          </label>
        ) : null}
      </div>
      <div className="dv-sh-f">
        <button type="button" className="btn" onClick={dev.close}>
          Cancel
        </button>
        <button type="button" className={cf.ctaCls} disabled={cf.ctaDis} onClick={cf.go}>
          {cf.cta}
        </button>
      </div>
    </>
  );
}
