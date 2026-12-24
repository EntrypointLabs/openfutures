import { InfoTip } from "@/components/common/InfoTip";
import { Icon } from "@/components/developers/Icon";
import type { AuthViewModel } from "@/terminal/developers/auth";
import { AuthError, Spinner } from "@/components/developers/auth/parts";

/** Log In or Sign Up: work email, Google, SSO and passkey. */
export function AuthStart({ au }: { au: AuthViewModel }) {
  return (
    <>
      <div className="dv-env au-mode" role="group" aria-label="Log In or Sign Up">
        <button type="button" className={au.inCls} aria-pressed={au.inStr} onClick={au.toIn}>
          Log In
        </button>
        <button type="button" className={au.upCls} aria-pressed={au.upStr} onClick={au.toUp}>
          Sign Up
        </button>
      </div>
      <h1 className="au-h">{au.title}</h1>
      <div className="au-fields">
        <label className="au-f">
          <span className="h-i">
            Work Email
            <InfoTip tip="Use the email you use at work. If your company signs in with SSO, we take you there." />
          </span>
          <input
            className={au.emailCls}
            type="email"
            placeholder="you@company.com"
            aria-label="Work Email"
            value={au.email}
            onChange={au.onEmail}
            onKeyDown={au.enter}
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck="false"
            autoFocus={true}
          />
        </label>
      </div>
      <AuthError au={au} />
      {au.personal ? (
        <p className="au-hint">
          Personal address. Teammates find your organization faster with a work email.
        </p>
      ) : null}
      {au.isUp ? (
        <label className="au-chk">
          <input type="checkbox" checked={au.terms} onChange={au.toggleTerms} />
          <span>
            {"I agree to the "}
            <button type="button" className="au-a" onClick={au.docTerms}>
              Terms of Service
            </button>
            {" and "}
            <button type="button" className="au-a" onClick={au.docPrivacy}>
              Privacy Policy
            </button>
          </span>
        </label>
      ) : null}
      <button
        type="button"
        className="btn btn-primary au-cta"
        disabled={au.ctaDis}
        onClick={au.submit}
      >
        {au.ctaBusy ? <Spinner /> : null}
        <span>Continue With Email</span>
      </button>
      <div className="au-or">
        <span>or</span>
      </div>
      <div className="au-alts">
        <button type="button" className="btn au-alt" onClick={au.google}>
          {au.gBusy ? <Spinner /> : null}
          {au.gIdle ? <img className="au-bl" src={au.gLogo} alt="" /> : null}
          <span>Continue With Google</span>
        </button>
        <button type="button" className="btn au-alt" onClick={au.toSso}>
          <Icon
            size={17}
            stroke="1.7"
            join
            d="M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M15 9h4a1 1 0 0 1 1 1v11M3 21h18M8 8h3M8 12h3M8 16h3"
          />
          <span>Continue With SSO</span>
        </button>
        {au.isIn ? (
          <button type="button" className="btn au-alt" onClick={au.passkey}>
            {au.pkBusy ? <Spinner /> : null}
            {au.pkIdle ? (
              <Icon size={17} stroke="1.7" join>
                <circle cx="8" cy="8" r="4.3" />
                <path d="M11.1 11.1 20 20M17 17l-2 2M14.2 14.2l-1.8 1.8" />
              </Icon>
            ) : null}
            <span>Log In With a Passkey</span>
          </button>
        ) : null}
      </div>
    </>
  );
}
