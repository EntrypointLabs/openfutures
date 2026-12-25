import { HomeSheet } from "@/components/home/HomeSheet";
import { HomeTop } from "@/components/home/HomeTop";
import type { TerminalViewModel } from "@/terminal/types";

export function HomePage({ vm }: { vm: TerminalViewModel }) {
  return (
    <section className="page page-home" aria-label="Trade Home">
      <div className="page-inner hm">
        <HomeTop vm={vm} />
        <HomeSheet vm={vm} />
      </div>
    </section>
  );
}
