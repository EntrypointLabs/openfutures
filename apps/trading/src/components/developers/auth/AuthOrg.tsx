import { Icon } from "@/components/developers/Icon";
import type { AuthViewModel } from "@/terminal/developers/auth";
import { Spinner, BackButton } from "@/components/developers/auth/parts";

/** Pick the organization to open, or accept an invitation. */
export function AuthOrg({ au }: { au: AuthViewModel }) {
  return (
    <>
      <BackButton onClick={au.toStart}>Use a Different Account</BackButton>
      <h1 className="au-h">Choose an Organization</h1>
      <p className="au-sub">
        {"Signed in as "}
        <b>{au.email}</b>
      </p>
      <div className="au-orgs">
        {au.orgs.map((org, index) => (
          <button key={index} type="button" className="au-org" onClick={org.pick}>
            <img className="au-org-logo" src={org.logo} alt="" />
            <span className="au-org-t">
              <b>{org.name}</b>
              <small>{org.role}</small>
            </span>
            {org.busy ? <Spinner /> : null}
            {org.idle ? <Icon className="au-org-c" join d="m9 6 6 6-6 6" /> : null}
          </button>
        ))}
        <button type="button" className="au-org au-org-new" onClick={au.newOrg}>
          <span className="au-org-t">
            <b>Create Organization</b>
          </span>
        </button>
      </div>
      {au.hasInv ? (
        <>
          <h2 className="au-h2">Invitations</h2>
          <div className="au-orgs au-invs">
            <div className="au-org is-inv">
              <img className="au-org-logo" src={au.inv.logo} alt="" />
              <span className="au-org-t">
                <b>{au.inv.org}</b>
                <small>{au.inv.line}</small>
              </span>
              <button type="button" className="btn sm" onClick={au.inv.decline}>
                Decline
              </button>
              <button type="button" className="btn btn-primary sm" onClick={au.inv.accept}>
                Accept
              </button>
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}
