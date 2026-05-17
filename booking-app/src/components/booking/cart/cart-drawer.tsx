"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

import { CartSummary, type PendingRoom } from "@/components/booking/cart/cart-summary";
import { useOverlayDismiss } from "@/hooks/use-overlay-dismiss";
import type { RatePlan } from "@/types/api";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  onCheckout: () => void;
  onAddMore: () => void;
  pendingRoom?: PendingRoom | null;
  onPickRate?: (rate: RatePlan) => void;
}


export function CartDrawer({
  open,
  onClose,
  onCheckout,
  onAddMore,
  pendingRoom,
  onPickRate,
}: CartDrawerProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useOverlayDismiss(open, onClose);

  if (!mounted) return null;

  return createPortal(
    <div
      className={[
        "fixed inset-0 z-50",
        open ? "pointer-events-auto" : "pointer-events-none",
      ].join(" ")}
      aria-hidden={!open}
    >
      <button
        type="button"
        tabIndex={open ? 0 : -1}
        aria-label="Close cart"
        onClick={onClose}
        className={[
          "absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300",
          open ? "opacity-100" : "opacity-0",
        ].join(" ")}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Your cart"
        className={[
          "absolute inset-x-0 bottom-0 top-12 flex flex-col overflow-hidden rounded-t-2xl bg-white shadow-card transition-transform duration-300 ease-out",
          "md:left-auto md:top-0 md:w-[400px] md:rounded-none",
          open
            ? "translate-y-0 md:translate-x-0"
            : "translate-y-full md:translate-y-0 md:translate-x-full",
        ].join(" ")}
      >
        <CartSummary
          onClose={onClose}
          onCheckout={onCheckout}
          onAddMore={onAddMore}
          pendingRoom={pendingRoom}
          onPickRate={onPickRate}
        />
      </aside>
    </div>,
    document.body,
  );
}
