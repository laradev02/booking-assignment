"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";

import type { Route } from "next";

interface BookingTopBarProps {
  backHref: Route;
}


export function BookingTopBar({ backHref }: BookingTopBarProps) {
  const router = useRouter();

  return (
    <header className="flex items-center justify-between bg-ink px-6 py-3 md:px-10">
      <button
        type="button"
        onClick={() => router.push(backHref)}
        className="flex items-center gap-1 text-eyebrow uppercase tracking-[0.2px] text-neutral-100 hover:opacity-80"
      >
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M8 2L4 6l4 4" stroke="currentColor" strokeWidth="1.5" fill="none" />
        </svg>
        <span className="border-b border-neutral-100 pb-0.5">Back</span>
      </button>
      <Image
        src="/logo.svg"
        alt="Sunčani Hvar"
        width={56}
        height={30}
        priority
        className="h-[30px] w-auto"
      />
      <span aria-hidden="true" className="w-12" />
    </header>
  );
}
