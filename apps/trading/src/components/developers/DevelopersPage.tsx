import { AuthPage } from "@/components/developers/auth/AuthPage";
import { ConsoleShell } from "@/components/developers/shell/ConsoleShell";
import type { TerminalViewModel } from "@/terminal/types";

/** The developer portal: the auth flow until signed in, then the console. */
export function DevelopersPage({ vm }: { vm: TerminalViewModel }) {
  const dev = vm.dev;
  return (
    <section className="page page-dev" aria-label="UltraFinance">
      {dev ? dev.noAuth ? <AuthPage vm={vm} dev={dev} /> : <ConsoleShell dev={dev} /> : null}
    </section>
  );
}
