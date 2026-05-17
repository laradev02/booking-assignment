"use client";

import { useId, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { useOverlayDismiss } from "@/hooks/use-overlay-dismiss";

interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
}

export function Modal({ open, title, onClose, children, className }: ModalProps) {
  const titleId = useId();

  useOverlayDismiss(open, onClose);

  if (!open || typeof document === "undefined") return null;

  const panelClasses = ["bg-white shadow-card flex flex-col", className].filter(Boolean).join(" ");

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-overlay p-[10px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={panelClasses} onClick={(event) => event.stopPropagation()}>
        <header className="flex items-center border-b border-line py-6 pl-12 pr-4">
          <h2
            id={titleId}
            className="flex-1 text-center text-eyebrow uppercase text-muted tracking-[0.2px]"
          >
            {title}
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="grid size-6 place-items-center text-muted hover:text-ink"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
        </header>
        <div className="flex-1 overflow-auto">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
