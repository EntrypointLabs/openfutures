import { Brand } from "@/components/developers/Brand";
import { Icon } from "@/components/developers/Icon";
import { AuthCode, AuthMfa } from "@/components/developers/auth/AuthCode";
import { AuthDoc } from "@/components/developers/auth/AuthDoc";
import { AuthOrg } from "@/components/developers/auth/AuthOrg";
import { AuthPreview } from "@/components/developers/auth/AuthPreview";
import {
  AuthCompany,
  AuthRecovery,
  AuthSecure,
  AuthYou,
} from "@/components/developers/auth/AuthSignup";
import {
  AuthClaimed,
  AuthRequested,
  AuthSsoFind,
  AuthSsoWait,
} from "@/components/developers/auth/AuthSso";
import { AuthStart } from "@/components/developers/auth/AuthStart";
import type { AuthViewModel } from "@/terminal/developers/auth";
import type { AuthStep } from "@/terminal/developers/state";
import type { TerminalViewModel } from "@/terminal/types";
import type { DevelopersViewModel } from "@/terminal/developers/viewModel";

const STEPS: Record<AuthStep, (props: { au: AuthViewModel }) => React.ReactNode> = {
  start: AuthStart,
  ssofind: AuthSsoFind,
  sso: AuthSsoWait,
  claimed: AuthClaimed,
  requested: AuthRequested,
  code: AuthCode,
  mfa: AuthMfa,
  org: AuthOrg,
  you: AuthYou,
  company: AuthCompany,
  secure: AuthSecure,
  recovery: AuthRecovery,
};

/** The signed-out portal: the step form on the left, a product preview on the right. */
export function AuthPage({ vm, dev }: { vm: TerminalViewModel; dev: DevelopersViewModel }) {
  const au = dev.au;
  const Step = STEPS[au.step];
  return (
    <div className="au" data-step={au.step}>
      <div className="au-bg" aria-hidden="true">
        <i className="au-g" />
        <i className="au-b1" />
        <i className="au-b2" />
        <i className="au-gl" />
      </div>
      <header className="au-top">
        <Brand />
        <button type="button" className="au-top-b" onClick={dev.exit}>
          <Icon stroke="1.8" join d="M10 7 5 12l5 5M5 12h14" />
          <span>Back to OpenFutures</span>
        </button>
      </header>
      <div className="au-card">
        <div className="au-l">
          <div className="au-body">
            <div className="au-form">{Step ? <Step au={au} /> : null}</div>
          </div>
          {au.docOpen ? <AuthDoc au={au} /> : null}
        </div>
        <AuthPreview au={au} />
      </div>
      <footer className="au-foot">
        <span className="au-foot-l">
          <button type="button" className="au-a-p" onClick={au.docPrivacy}>
            Privacy
          </button>
          <button type="button" className="au-a-p" onClick={au.docTerms}>
            Terms
          </button>
          <button type="button" className="au-a-p" onClick={au.docStatus}>
            Status
          </button>
        </span>
        <button
          type="button"
          className="btn btn-icon sm"
          aria-label={vm.themeLabel}
          title={vm.themeLabel}
          onClick={vm.toggleTheme}
        >
          <Icon stroke="1.8" join d="M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z" />
        </button>
      </footer>
    </div>
  );
}
