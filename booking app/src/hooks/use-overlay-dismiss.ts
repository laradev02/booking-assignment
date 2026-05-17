"use client";

import { useEffect } from "react";

// Shared behaviour for overlay surfaces (Modal, CartDrawer): while `open`, lock
// body scroll and close on the Escape key, restoring the previous overflow on
// cleanup.
export function useOverlayDismiss(open: boolean, onClose: () => void): void {
  useEffect(() => {
    if (!open) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);
}
