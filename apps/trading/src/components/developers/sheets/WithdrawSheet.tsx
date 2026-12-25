import { InfoTip } from "@/components/common/InfoTip";
import { Icon } from "@/components/developers/Icon";
import { SheetHead } from "@/components/developers/sheets/SheetHead";
import type { DevelopersViewModel } from "@/terminal/developers/viewModel";

/** Request Withdrawal: amount, source network and one of the saved treasury addresses. */
export function WithdrawSheet({ dev }: { dev: DevelopersViewModel }) {
  const wd = dev.wd;
  if (!wd) {
    return null;
  }
  return (
    <>
      <SheetHead title="Request Withdrawal" close={dev.close} />
      <div className="dv-sh-b">
        <label className="dv-field">
          <span>Amount (USD)</span>
          <input
            className="dv-in wide num"
            type="text"
            inputMode="decimal"
            placeholder="0.00"
            value={wd.amt}
            onChange={wd.onAmt}
          />
        </label>
        {wd.hasErr ? (
          <p className="dv-err" role="alert">
            {wd.err}
          </p>
        ) : null}
        <div className="dv-field">
          <span>From Network</span>
          <div className="dv-seg wrap" role="group" aria-label="Network">
            {wd.nets.map((net, index) => (
              <button
                key={index}
                type="button"
                className={net.cls}
                aria-pressed={net.pressed}
                onClick={net.pick}
              >
                {net.label}
              </button>
            ))}
          </div>
        </div>
        <div className="dv-field">
          <span className="h-i">
            To
            <InfoTip tip="Only saved treasury addresses. Add more in Settings." />
          </span>
          <div className="dv-opts">
            {wd.dests.map((dest, index) => (
              <button
                key={index}
                type="button"
                className={dest.cls}
                aria-pressed={dest.pressed}
                onClick={dest.pick}
              >
                <b>{dest.label}</b>
                <small>{dest.addr}</small>
              </button>
            ))}
          </div>
        </div>
        {wd.need ? (
          <div className="dv-note">
            <Icon size={14} join d="M12 4 2.5 20h19zM12 10v4M12 17h.01" />
            <span>This needs a second approver before it moves.</span>
          </div>
        ) : null}
      </div>
      <div className="dv-sh-f">
        <button type="button" className="btn" onClick={dev.close}>
          Cancel
        </button>
        <button type="button" className="btn btn-primary" disabled={wd.ctaDis} onClick={wd.submit}>
          {wd.cta}
        </button>
      </div>
    </>
  );
}
