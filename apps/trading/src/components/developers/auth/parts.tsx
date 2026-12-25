import type { ReactNode } from "react";
import { Icon } from "@/components/developers/Icon";
import type { AuthViewModel } from "@/terminal/developers/auth";

export function Spinner() {
  return <span className="au-spin" aria-hidden="true" />;
}

export function AuthError({ au }: { au: AuthViewModel }) {
  return au.hasErr ? (
    <p className="au-err" role="alert">
      {au.err}
    </p>
  ) : null;
}

export function BackButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" className="au-back" onClick={onClick}>
      <Icon stroke="1.8" join d="M10 7 5 12l5 5M5 12h14" />
      <span>{children}</span>
    </button>
  );
}

/** Six boxes mirroring one hidden input, so paste and one-time-code autofill work. */
export function OtpInput({ otp }: { otp: AuthViewModel["otp"] }) {
  return (
    <label className={otp.cls}>
      <span className="sr">Six Digit Code</span>
      {otp.cells.map((cell, index) => (
        <span key={index} className={cell.cls} aria-hidden="true">
          {cell.d}
        </span>
      ))}
      <input
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        aria-label="Six Digit Code"
        value={otp.val}
        onChange={otp.on}
        disabled={otp.dis}
        autoFocus
      />
    </label>
  );
}
