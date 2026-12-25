import { SheetHead } from "@/components/developers/sheets/SheetHead";
import { InfoTip } from "@/components/common/InfoTip";
import { Icon } from "@/components/developers/Icon";
import type { DevelopersViewModel } from "@/terminal/developers/viewModel";

type KeyForm = NonNullable<DevelopersViewModel["kf"]>;
type ShownKey = NonNullable<DevelopersViewModel["ks"]>;

/** Create Restricted Key. */
export function KeySheet({ dev, form }: { dev: DevelopersViewModel; form: KeyForm }) {
  return (
    <>
      <SheetHead title="Create Restricted Key" close={dev.close} />
      <div className="dv-sh-b">
        <label className="dv-field">
          <span>Name</span>
          <input
            className="dv-in wide"
            type="text"
            placeholder="Order Router"
            value={form.name}
            onChange={form.onName}
          />
        </label>
        <div className="dv-field">
          <span className="h-i">
            Permissions
            <InfoTip tip="Give each key only what its service needs. Withdraw moves treasury funds and also needs an approver above your threshold." />
          </span>
          <div className="dv-perms">
            {form.res.map((reItem, index) => (
              <div key={index} className="dv-perm-r">
                <b>{reItem.label}</b>
                <div className="dv-seg sm" role="group" aria-label={`Access to ${reItem.label}`}>
                  {reItem.opts.map((opt, optIndex) => (
                    <button
                      key={optIndex}
                      type="button"
                      className={opt.cls}
                      aria-pressed={opt.pressed}
                      onClick={opt.pick}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                {reItem.warn ? (
                  <span className="dv-warn" aria-label="Can Move Funds" title="Can Move Funds">
                    <Icon size={14} join d="M12 4 2.5 20h19zM12 10v4M12 17h.01" />
                  </span>
                ) : null}
              </div>
            ))}
          </div>
        </div>
        <label className="dv-field">
          <span className="h-i">
            Allowed IPs
            <InfoTip tip="Comma-separated addresses or ranges. Leave empty to allow any IP." />
          </span>
          <input
            className="dv-in wide"
            type="text"
            placeholder="34.120.8.0/24"
            value={form.ips}
            onChange={form.onIps}
          />
        </label>
        <div className="dv-field">
          <span>Expires</span>
          <div className="dd dv-dd dv-dd-w">
            <button
              type="button"
              className={form.exp.btnCls}
              aria-haspopup="listbox"
              aria-expanded={form.exp.openStr}
              aria-label={form.exp.label}
              onClick={form.exp.toggle}
            >
              <span>{form.exp.cur}</span>
              <Icon className="dd-chev" size={14} join d="m6 9 6 6 6-6" />
            </button>
            {form.exp.open ? (
              <>
                <button
                  type="button"
                  className="dd-scrim"
                  aria-label="Close"
                  onClick={form.exp.close}
                />
                <div className="dd-menu dv-menu" role="listbox" aria-label={form.exp.label}>
                  {form.exp.opts.map((opt, index) => (
                    <button
                      key={index}
                      type="button"
                      role="option"
                      aria-selected={opt.sel}
                      className={opt.cls}
                      onClick={opt.pick}
                    >
                      <span>{opt.label}</span>
                      <Icon className="dd-tick" size={14} stroke="2.4" join d="m5 12 5 5 9-10" />
                    </button>
                  ))}
                </div>
              </>
            ) : null}
          </div>
        </div>
      </div>
      <div className="dv-sh-f">
        <button type="button" className="btn" onClick={dev.close}>
          Cancel
        </button>
        <button
          type="button"
          className="btn btn-primary"
          disabled={form.ctaDis}
          onClick={form.submit}
        >
          Create Key
        </button>
      </div>
    </>
  );
}

/** The one time a new key is shown in full. */
export function KeyShownSheet({ dev, shown }: { dev: DevelopersViewModel; shown: ShownKey }) {
  return (
    <>
      <SheetHead title={shown.name} close={dev.close} />
      <div className="dv-sh-b">
        <div className="dv-once">
          <Icon size={14} join d="M12 4 2.5 20h19zM12 10v4M12 17h.01" />
          <span>Copy this key now. You will not see it again.</span>
        </div>
        <div className="dv-sec big">
          <code>{shown.full}</code>
          <button type="button" className="dv-icb" aria-label="Copy Key" onClick={shown.copy}>
            <Icon size={15} stroke="1.8" join d="M9 9h11v11H9zM5 15H4V4h11v1" />
          </button>
        </div>
      </div>
      <div className="dv-sh-f">
        <button type="button" className="btn btn-primary" onClick={dev.close}>
          Done
        </button>
      </div>
    </>
  );
}
