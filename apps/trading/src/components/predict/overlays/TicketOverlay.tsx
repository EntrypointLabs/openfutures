import { useEffect, useRef, useState } from "react";
import { closeTicket } from "@/predict/store";
import type { TicketTarget } from "@/predict/types";
import { Ticket, type TicketHandle } from "../ticket/Ticket";
import { useScrollLock } from "./useScrollLock";

const CLOSE_MS = 180;

/** The trade ticket as a bottom sheet on phones and a dialog elsewhere. */
export function TicketOverlay({ target, sheet }: { target: TicketTarget; sheet: boolean }) {
  const [closing, setClosing] = useState(false);
  const [dragY, setDragY] = useState<number | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const ticket = useRef<TicketHandle | null>(null);
  const drag = useRef<{ startY: number; startedAt: number } | null>(null);
  useScrollLock(!closing);

  const close = () => setClosing(true);

  useEffect(() => {
    if (!closing) {
      return;
    }
    const timer = setTimeout(closeTicket, CLOSE_MS);
    return () => clearTimeout(timer);
  }, [closing]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const panel = panelRef.current!;
    const amount = sheet ? null : panel.querySelector<HTMLInputElement>('[data-r="amount"]');
    if (amount) {
      amount.focus({ preventScroll: true });
      amount.select();
    } else {
      panel.focus({ preventScroll: true });
    }
    return () => {
      if (previous?.isConnected) {
        previous.focus({ preventScroll: true });
      }
    };
  }, [sheet]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const panel = panelRef.current;
      if (!panel) {
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        if (!ticket.current?.closeMenu()) {
          close();
        }
        return;
      }
      if (event.key !== "Tab") {
        return;
      }
      const focusable = Array.from(
        panel.querySelectorAll<HTMLButtonElement | HTMLInputElement>('button,input,[tabindex="0"]'),
      ).filter((element) => !element.disabled && element.offsetParent !== null);
      if (!focusable.length) {
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (!panel.contains(active)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, []);

  const endDrag = () => {
    const started = drag.current;
    if (!started) {
      return;
    }
    drag.current = null;
    const distance = dragY || 0;
    setDragY(null);
    if (distance > 90 || (distance > 30 && Date.now() - started.startedAt < 220)) {
      close();
    }
  };

  return (
    <>
      <button
        type="button"
        className={"pm-backdrop pmt-bd" + (closing ? " is-out" : "")}
        aria-label="Close"
        tabIndex={-1}
        onClick={close}
      />
      <div
        className={"pmt-ov " + (sheet ? "is-sheet" : "is-dialog") + (closing ? " is-out" : "")}
        role="dialog"
        aria-modal="true"
        aria-label="Trade"
        tabIndex={-1}
        ref={panelRef}
        style={
          dragY == null
            ? undefined
            : { transition: "none", transform: "translateY(" + dragY + "px)" }
        }
      >
        {sheet ? (
          <div
            className="pmt-grab"
            onPointerDown={(event) => {
              drag.current = { startY: event.clientY, startedAt: Date.now() };
              setDragY(0);
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
              if (drag.current) {
                setDragY(Math.max(0, event.clientY - drag.current.startY));
              }
            }}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
          >
            <i />
          </div>
        ) : null}
        <div className="pmt-ovb">
          <Ticket initial={target} overlay onDone={close} handle={ticket} />
        </div>
      </div>
    </>
  );
}
