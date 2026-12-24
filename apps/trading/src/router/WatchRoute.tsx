import { WatchPage } from "@/components/watch/WatchPage";
import type { TerminalViewModel } from "@/terminal/types";

export default function WatchRoute({ vm }: { vm: TerminalViewModel }) {
  return <WatchPage vm={vm} />;
}
