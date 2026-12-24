import { SheetHead } from "@/components/developers/sheets/SheetHead";
import type { DevelopersViewModel } from "@/terminal/developers/viewModel";

export function HookSheet({ dev }: { dev: DevelopersViewModel }) {
  const form = dev.hf;
  if (!form) {
    return null;
  }
  return (
    <>
      <SheetHead title="Add Endpoint" close={dev.close} />
      <div className="dv-sh-b">
        <label className="dv-field">
          <span>Endpoint URL</span>
          <input
            className="dv-in wide"
            type="text"
            placeholder="https://api.yourapp.com/hooks"
            value={form.url}
            onChange={form.onUrl}
          />
        </label>
        {form.hasErr ? (
          <p className="dv-err" role="alert">
            {form.err}
          </p>
        ) : null}
        <div className="dv-field">
          <span className="dv-fh">
            Events<small className="num">{form.nEv}</small>
            <button type="button" className="dv-link" onClick={form.all}>
              Select All
            </button>
          </span>
          <div className="dv-evg">
            {form.groups.map((group, index) => (
              <div key={index} className="dv-evs">
                <b>{group.title}</b>
                <div className="dv-chips">
                  {group.evs.map((event, eventIndex) => (
                    <button
                      key={eventIndex}
                      type="button"
                      className={event.cls}
                      aria-pressed={event.pressed}
                      onClick={event.pick}
                    >
                      <code>{event.e}</code>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="dv-sh-f">
        <button type="button" className="btn" onClick={dev.close}>
          Cancel
        </button>
        <button type="button" className="btn btn-primary" disabled={form.ctaDis} onClick={form.submit}>
          Add Endpoint
        </button>
      </div>
    </>
  );
}
