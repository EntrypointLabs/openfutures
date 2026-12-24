import { SheetHead } from "@/components/developers/sheets/SheetHead";
import { InfoTip } from "@/components/common/InfoTip";
import type { DevelopersViewModel } from "@/terminal/developers/viewModel";

export function InviteSheet({ dev }: { dev: DevelopersViewModel }) {
  const form = dev.inv;
  if (!form) {
    return null;
  }
  return (
    <>
      <SheetHead title="Invite Member" close={dev.close} />
      <div className="dv-sh-b">
        <label className="dv-field">
          <span>Email</span>
          <input
            className="dv-in wide"
            type="email"
            placeholder="name@company.com"
            value={form.email}
            onChange={form.onEmail}
          />
        </label>
        {form.hasErr ? (
          <p className="dv-err" role="alert">
            {form.err}
          </p>
        ) : null}
        <div className="dv-field">
          <span className="h-i">
            Role
            <InfoTip tip="See Roles on the Team page for what each one can do." />
          </span>
          <div className="dv-seg wrap" role="group" aria-label="Role">
            {form.roles.map((role, index) => (
              <button
                key={index}
                type="button"
                className={role.cls}
                aria-pressed={role.pressed}
                onClick={role.pick}
              >
                {role.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="dv-sh-f">
        <button type="button" className="btn" onClick={dev.close}>
          Cancel
        </button>
        <button type="button" className="btn btn-primary" disabled={form.ctaDis} onClick={form.submit}>
          Send Invite
        </button>
      </div>
    </>
  );
}
