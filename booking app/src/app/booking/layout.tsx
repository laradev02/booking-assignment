import type { ReactNode } from "react";

// Each booking page owns its own max-width and padding so the landing page can
// stretch the hero  edge-to-edge while inner stages (rooms, payment,
// confirmation) stay centred.
export default function BookingLayout({ children }: { children: ReactNode }) {
  return <main className="min-h-screen bg-white">{children}</main>;
}
