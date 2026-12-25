import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router";
import { PageFallback, PageErrorBoundary } from "@/components/common/PageFallback";
import { ActivityPage } from "@/components/activity/ActivityPage";
import { HomePage } from "@/components/home/HomePage";
import { PositionsPage } from "@/components/positions/PositionsPage";
import { TradeLayout } from "@/components/trade/TradeLayout";
import { WatchlistPage } from "@/components/watchlist/WatchlistPage";
import { usePageScroll } from "@/router/usePageScroll";
import type { TerminalViewModel } from "@/terminal/types";

const WatchRoute = lazy(() => import("@/router/WatchRoute"));
const LiquidityPage = lazy(() =>
  import("@/components/liquidity/LiquidityPage").then((m) => ({ default: m.LiquidityPage })),
);
const PropPage = lazy(() =>
  import("@/components/prop/PropPage").then((m) => ({ default: m.PropPage })),
);
const PointsPage = lazy(() =>
  import("@/components/points/PointsPage").then((m) => ({ default: m.PointsPage })),
);
const DevelopersPage = lazy(() =>
  import("@/components/developers/DevelopersPage").then((m) => ({ default: m.DevelopersPage })),
);
const PredictPage = lazy(() =>
  import("@/components/predict/PredictPage").then((m) => ({ default: m.PredictPage })),
);

export function AppRoutes({ vm }: { vm: TerminalViewModel }) {
  usePageScroll();
  const trade = <TradeLayout vm={vm} />;
  const onPhone = vm.mt.onPhone;
  return (
    <PageErrorBoundary resetKey={vm.screen}>
      <Suspense fallback={<PageFallback screen={vm.screen} />}>
        <Routes>
          <Route path="/" element={vm.screen === "home" ? <HomePage vm={vm} /> : trade} />
          <Route path="/trade/:symbol?" element={trade} />
          <Route path="/watch/:view?" element={<WatchRoute vm={vm} />} />
          <Route path="/liquidity/:view?" element={<LiquidityPage vm={vm} />} />
          <Route path="/prop" element={<PropPage vm={vm} />} />
          <Route path="/points" element={<PointsPage vm={vm} />} />
          <Route path="/developers" element={<DevelopersPage vm={vm} />} />
          <Route path="/predictions/:market?" element={<PredictPage vm={vm} />} />
          <Route path="/positions" element={onPhone ? <PositionsPage vm={vm} /> : trade} />
          <Route path="/activity" element={onPhone ? <ActivityPage vm={vm} /> : trade} />
          <Route path="/watchlist" element={onPhone ? <WatchlistPage vm={vm} /> : trade} />
          <Route path="/profile" element={trade} />
          <Route path="*" element={trade} />
        </Routes>
      </Suspense>
    </PageErrorBoundary>
  );
}
