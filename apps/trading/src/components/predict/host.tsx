import { createContext, useContext } from "react";
import type { PredictHost } from "@/predict/navigation";

const HostContext = createContext<PredictHost | null>(null);

export const PredictHostProvider = HostContext.Provider;

export function usePredictHost(): PredictHost {
  const host = useContext(HostContext);
  if (!host) {
    throw new Error("Predictions components need a PredictHostProvider above them.");
  }
  return host;
}
