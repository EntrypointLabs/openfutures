import { InfoTip } from "@/components/common/InfoTip";
import { Icon } from "@/components/developers/Icon";
import type { AuthViewModel } from "@/terminal/developers/auth";
import { OtpInput, AuthError, Spinner, BackButton } from "@/components/developers/auth/parts";

/** Sign up, step 1: name and role. */
export function AuthYou({ au }: { au: AuthViewModel }) {
  return (
    <>
      <span className="au-stepn num">Step 1 of 3</span>
      <h1 className="au-h">About You</h1>
      <div className="au-fields">
        <label className="au-f">
          <span>Full Name</span>
          <input
            className="au-in"
            type="text"
            placeholder="Ada Obi"
            aria-label="Full Name"
            value={au.name}
            onChange={au.onName}
            onKeyDown={au.enterYou}
            autoComplete="name"
            autoFocus={true}
          />
        </label>
        <div className="au-f">
          <span>Your Role</span>
          <div className="dd au-dd">
            <button
              type="button"
              className={au.roleDD.btnCls}
              aria-haspopup="listbox"
              aria-expanded={au.roleDD.openStr}
              aria-label={au.roleDD.label}
              onClick={au.roleDD.toggle}
            >
              <span>{au.roleDD.cur}</span>
              <Icon join d="m6 9 6 6 6-6" />
            </button>
            {au.roleDD.open ? (
              <>
                <button
                  type="button"
                  className="dd-scrim"
                  aria-label="Close"
                  onClick={au.roleDD.close}
                />
                <div className="dd-menu au-menu" role="listbox" aria-label="Your Role">
                  {au.roleDD.opts.map((opt, index) => (
                    <button
                      key={index}
                      type="button"
                      role="option"
                      aria-selected={opt.sel}
                      className={opt.cls}
                      onClick={opt.pick}
                    >
                      <span>{opt.label}</span>
                      <Icon className="dd-tick" stroke="2.2" join d="m5 12 5 5 9-10" />
                    </button>
                  ))}
                </div>
              </>
            ) : null}
          </div>
        </div>
      </div>
      <AuthError au={au} />
      <button
        type="button"
        className="btn btn-primary au-cta"
        disabled={au.youDis}
        onClick={au.submitYou}
      >
        {au.ctaBusy ? <Spinner /> : null}
        <span>Continue</span>
      </button>
    </>
  );
}

/** Sign up, step 2 (or a new organization when logged in): name, workspace URL and products. */
export function AuthCompany({ au }: { au: AuthViewModel }) {
  return (
    <>
      {au.coBack ? <BackButton onClick={au.backCompany}>Back</BackButton> : null}
      {au.isUp ? <span className="au-stepn num">Step 2 of 3</span> : null}
      <h1 className="au-h">Your Organization</h1>
      <div className="au-fields">
        <label className="au-f">
          <span>Organization Name</span>
          <input
            className="au-in"
            type="text"
            placeholder="Acme Markets"
            aria-label="Organization Name"
            value={au.co}
            onChange={au.onCo}
            autoComplete="organization"
            autoFocus={true}
          />
        </label>
        <label className="au-f">
          <span className="h-i">
            Workspace URL
            <InfoTip tip="Your team signs in here. You can change it later in Settings." />
          </span>
          <span className="au-pre">
            <span>platform.openfutures.app/</span>
            <input
              type="text"
              aria-label="Workspace URL"
              value={au.slug}
              onChange={au.onSlug}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck="false"
            />
          </span>
        </label>
        <div className="au-f">
          <span className="h-i">
            Products
            <InfoTip tip="What your users can trade through your app. You can turn either on later." />
          </span>
          <div className="au-chips" role="radiogroup" aria-label="Products">
            {au.prods.map((prod, index) => (
              <button
                key={index}
                type="button"
                role="radio"
                className={prod.cls}
                aria-checked={prod.on}
                onClick={prod.pick}
              >
                {prod.label}
              </button>
            ))}
          </div>
        </div>
        {au.showJoin ? (
          <div className="au-swr">
            <span className="h-i">
              {"Let people at "}
              {au.dom}
              {" ask to join"}
              <InfoTip tip="They can request access from the sign up page. An admin approves each request." />
            </span>
            <button
              type="button"
              className={au.join.cls}
              role="switch"
              aria-checked={au.join.str}
              aria-label="Let people at your domain ask to join"
              onClick={au.toggleJoin}
            >
              <i />
            </button>
          </div>
        ) : null}
      </div>
      <AuthError au={au} />
      <button
        type="button"
        className="btn btn-primary au-cta"
        disabled={au.coDis}
        onClick={au.submitCo}
      >
        {au.ctaBusy ? <Spinner /> : null}
        <span>Continue</span>
      </button>
    </>
  );
}

/** Sign up, step 3: add a passkey or an authenticator app. */
export function AuthSecure({ au }: { au: AuthViewModel }) {
  return (
    <>
      <BackButton onClick={au.backSecure}>Back</BackButton>
      <span className="au-stepn num">Step 3 of 3</span>
      <h1 className="au-h h-i">
        Secure Your Account
        <InfoTip tip="Two-step verification is required for every member. You use it each time you log in on a new device." />
      </h1>
      <div className="au-opts" role="radiogroup" aria-label="Second Step">
        {au.secOpts.map((secOpt, index) => (
          <button
            key={index}
            type="button"
            role="radio"
            className={secOpt.cls}
            aria-checked={secOpt.on}
            onClick={secOpt.pick}
          >
            <span className="au-opt-t">
              <b>{secOpt.label}</b>
              {secOpt.rec ? <small>Recommended</small> : null}
            </span>
          </button>
        ))}
      </div>
      {au.secPass ? (
        <button type="button" className="btn btn-primary au-cta" onClick={au.addPasskey}>
          {au.pkBusy ? <Spinner /> : null}
          <span>Add Passkey</span>
        </button>
      ) : null}
      {au.secTotp ? (
        <>
          <div className="au-qr">
            <span className="au-qr-t">
              <svg viewBox="-3 -3 31 31" aria-label="QR code for your authenticator app" role="img">
                <path d={au.qr} />
              </svg>
            </span>
            <div className="au-qr-r">
              <span className="au-qr-l">Scan with your authenticator app, or enter this key</span>
              <button type="button" className="au-secret" onClick={au.copySecret}>
                <span>{au.secret}</span>
                <Icon size={15} stroke="1.8" join d="M9 9h11v11H9zM5 15H4V4h11v1" />
              </button>
            </div>
          </div>
          <OtpInput otp={au.otp} />
        </>
      ) : null}
      <AuthError au={au} />
    </>
  );
}

/** Recovery codes to save before the console opens. */
export function AuthRecovery({ au }: { au: AuthViewModel }) {
  return (
    <>
      <h1 className="au-h h-i">
        Save Your Recovery Codes
        <InfoTip tip="Use one if you lose your passkey or phone. Each code works once. Store them somewhere only you can reach." />
      </h1>
      <ol className="au-codes">
        {au.codes.map((code, index) => (
          <li key={index}>{code.c}</li>
        ))}
      </ol>
      <div className="au-code-acts">
        <button type="button" className="btn sm" onClick={au.copyCodes}>
          <Icon size={15} stroke="1.8" join d="M9 9h11v11H9zM5 15H4V4h11v1" />
          Copy
        </button>
        <button type="button" className="btn sm" onClick={au.dlCodes}>
          <Icon size={15} stroke="1.8" join d="M12 4v11M7 10l5 5 5-5M5 20h14" />
          Download
        </button>
      </div>
      <label className="au-chk">
        <input type="checkbox" checked={au.saved} onChange={au.toggleSaved} />
        <span>I saved these codes</span>
      </label>
      <button
        type="button"
        className="btn btn-primary au-cta"
        disabled={au.finDis}
        onClick={au.finish}
      >
        {au.ctaBusy ? <Spinner /> : null}
        <span>Open UltraFinance</span>
      </button>
    </>
  );
}
