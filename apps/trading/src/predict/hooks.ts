import { useEffect, useEffectEvent, useState, useSyncExternalStore } from "react";
import { eventVersion, on, type PredictEvent, type PredictEvents } from "./store";
import type { FlashDirection } from "./types";

/** Re-renders the component whenever one of these store events fires. */
export function usePredict(...events: PredictEvent[]) {
  const key = events.join(",");
  const [subscribe] = useState(() => (notify: () => void) => {
    const offs = events.map((event) => on(event, notify));
    return () => offs.forEach((off) => off());
  });
  return useSyncExternalStore(subscribe, () => key + events.map(eventVersion).join(","));
}

/**
 * A value read when the component mounts and read again only when `event` fires (and `when`
 * agrees). For values that are meant to hold still between those moments, such as a countdown
 * that steps once a second.
 */
export function useSnapshot<T, E extends PredictEvent>(
  read: () => T,
  event: E,
  when?: (payload: PredictEvents[E]) => boolean,
): T {
  const [value, setValue] = useState(read);
  const refresh = useEffectEvent((payload: PredictEvents[E]) => {
    if (!when || when(payload)) {
      setValue(read());
    }
  });
  useEffect(() => on(event, (payload) => refresh(payload)), [event]);
  return value;
}

const MOBILE_QUERY = "(max-width:767px)";

function subscribeToMobile(notify: () => void) {
  const query = window.matchMedia(MOBILE_QUERY);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

export function useIsMobile() {
  return useSyncExternalStore(subscribeToMobile, () => window.matchMedia(MOBILE_QUERY).matches);
}

export interface Flash {
  className: string;
  /** Changes with every new flash so the element can be remounted to restart its animation. */
  count: number;
  clear: () => void;
}

/**
 * Marks a displayed value as just changed. `direction` is asked only when `text` differs from
 * the previous render and is given the value shown before; returning nothing skips the flash.
 */
export function useFlash(
  text: string,
  value: number,
  direction: (previous: number) => FlashDirection | undefined,
): Flash {
  const [shown, setShown] = useState({ text, value });
  const [flash, setFlash] = useState<{ direction: FlashDirection | ""; count: number }>({
    direction: "",
    count: 0,
  });
  if (shown.text !== text || shown.value !== value) {
    setShown({ text, value });
    const next = shown.text !== text ? direction(shown.value) : undefined;
    if (next) {
      setFlash({ direction: next, count: flash.count + 1 });
    }
  }
  return {
    className: flash.direction ? " pm-flash-" + flash.direction : "",
    count: flash.count,
    clear: () => setFlash((current) => ({ ...current, direction: "" })),
  };
}
