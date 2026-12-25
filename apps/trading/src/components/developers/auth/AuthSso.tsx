import { Icon } from "@/components/developers/Icon";
import type { AuthViewModel } from "@/terminal/developers/auth";
import { AuthError, Spinner, BackButton } from "@/components/developers/auth/parts";

/** Asks for the work email to find the organization's identity provider. */
export function AuthSsoFind({ au }: { au: AuthViewModel }) {
  return (
    <>
      <BackButton onClick={au.toStart}>Back</BackButton>
      <h1 className="au-h">Log In With SSO</h1>
      <div className="au-fields">
        <label className="au-f">
          <span>Work Email</span>
          <input
            className={au.emailCls}
            type="email"
            placeholder="you@company.com"
            aria-label="Work Email"
            value={au.email}
            onChange={au.onEmail}
            onKeyDown={au.enterSso}
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck="false"
            autoFocus={true}
          />
        </label>
      </div>
      <AuthError au={au} />
      <button
        type="button"
        className="btn btn-primary au-cta"
        disabled={au.ctaDis}
        onClick={au.submitSso}
      >
        {au.ctaBusy ? <Spinner /> : null}
        <span>Continue</span>
      </button>
    </>
  );
}

/** Shown while the identity provider signs the user in. */
export function AuthSsoWait({ au }: { au: AuthViewModel }) {
  return (
    <div className="au-wait">
      <h1 className="au-h">
        {"Taking You to "}
        {au.idp}
      </h1>
      <p className="au-sub">
        <b>{au.ssoOrg}</b>
        {" requires single sign-on for "}
        <b>{au.dom}</b>.
      </p>
      <div className="au-wait-r">
        <Spinner />
        <span>
          {"Waiting for "}
          {au.idp}
        </span>
      </div>
      <button type="button" className="btn au-alt au-w-auto" onClick={au.cancelSso}>
        Cancel
      </button>
    </div>
  );
}

/** Sign-up with a domain that already belongs to an organization. */
export function AuthClaimed({ au }: { au: AuthViewModel }) {
  return (
    <>
      <BackButton onClick={au.toStart}>Back</BackButton>
      <h1 className="au-h">
        {au.ssoOrg}
        {" Already Uses UltraFinance"}
      </h1>
      <p className="au-sub">
        <b>{au.dom}</b>
        {" belongs to "}
        {au.ssoOrg}. Log in with your company account, or ask an admin to add you.
      </p>
      <div className="au-alts au-mt">
        <button type="button" className="btn btn-primary au-cta au-mt0" onClick={au.claimSso}>
          <Icon
            stroke="1.8"
            join
            d="M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M15 9h4a1 1 0 0 1 1 1v11M3 21h18M8 8h3M8 12h3M8 16h3"
          />
          <span>
            {"Log in with "}
            {au.idp}
          </span>
        </button>
        <button type="button" className="btn au-alt" onClick={au.request}>
          Request Access
        </button>
      </div>
    </>
  );
}

export function AuthRequested({ au }: { au: AuthViewModel }) {
  return (
    <div className="au-wait">
      <h1 className="au-h">Request Sent</h1>
      <p className="au-sub">
        {"Admins of "}
        <b>{au.ssoOrg}</b>
        {" will get your request from "}
        <b>{au.email}</b>. You get an email once they decide.
      </p>
      <button type="button" className="btn au-alt au-w-auto" onClick={au.toStart}>
        Back to Log In
      </button>
    </div>
  );
}
