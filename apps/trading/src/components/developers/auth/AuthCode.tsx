import { InfoTip } from "@/components/common/InfoTip";
import type { AuthViewModel } from "@/terminal/developers/auth";
import { OtpInput, AuthError, Spinner, BackButton } from "@/components/developers/auth/parts";

/** Six-digit email code. */
export function AuthCode({ au }: { au: AuthViewModel }) {
  return (
    <>
      <BackButton onClick={au.toStart}>Change Email</BackButton>
      <h1 className="au-h">Check Your Email</h1>
      <p className="au-sub">
        {"Enter the 6 digit code we sent to "}
        <b>{au.email}</b>.
      </p>
      <OtpInput otp={au.otp} />
      <AuthError au={au} />
      <div className="au-resend num">
        {au.canResend ? (
          <button type="button" className="au-link" onClick={au.resend}>
            Resend Code
          </button>
        ) : null}
        {au.waitResend ? (
          <span>
            {"Resend code in "}
            {au.resendIn}
          </span>
        ) : null}
      </div>
    </>
  );
}

/** Second step on log in: passkey, authenticator code or recovery code. */
export function AuthMfa({ au }: { au: AuthViewModel }) {
  return (
    <>
      <BackButton onClick={au.toStart}>Use a Different Account</BackButton>
      <h1 className="au-h h-i">
        Two-Step Verification
        <InfoTip tip="Every UltraFinance account needs a second step. Your organization can also require SSO." />
      </h1>
      {au.mPass ? (
        <>
          <p className="au-sub">Use the passkey saved on this device or your security key.</p>
          <button type="button" className="btn btn-primary au-cta" onClick={au.usePasskey}>
            {au.pkBusy ? <Spinner /> : null}
            <span>Use Passkey</span>
          </button>
        </>
      ) : null}
      {au.mTotp ? (
        <>
          <p className="au-sub">Enter the 6 digit code from your authenticator app.</p>
          <OtpInput otp={au.otp} />
        </>
      ) : null}
      {au.mRec ? (
        <>
          <p className="au-sub">Enter one of the recovery codes you saved. Each code works once.</p>
          <div className="au-fields">
            <input
              className="au-in"
              type="text"
              placeholder="xxxx-xxxx"
              aria-label="Recovery Code"
              value={au.rec}
              onChange={au.onRec}
              onKeyDown={au.enterRec}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck="false"
              autoFocus={true}
            />
          </div>
          <button
            type="button"
            className="btn btn-primary au-cta"
            disabled={au.recDis}
            onClick={au.submitRec}
          >
            {au.ctaBusy ? <Spinner /> : null}
            <span>Verify</span>
          </button>
        </>
      ) : null}
      <AuthError au={au} />
      <label className="au-chk">
        <input type="checkbox" checked={au.trust} onChange={au.toggleTrust} />
        <span>Trust This Device for 30 Days</span>
      </label>
      <div className="au-links">
        {au.mOthers.map((mOther, index) => (
          <button key={index} type="button" className="au-link" onClick={mOther.pick}>
            {mOther.label}
          </button>
        ))}
      </div>
    </>
  );
}
