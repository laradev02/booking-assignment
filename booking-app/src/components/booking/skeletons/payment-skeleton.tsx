"use client";

import Skeleton from "@mui/material/Skeleton";

// Full-page placeholder for the payment screen, shown while the cart store
// hydrates (before the guard decides whether to redirect). Mirrors the
// top bar, stepper, two-column form and reservation sidebar.
export function PaymentSkeleton() {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-white">
      <div className="h-[54px] bg-ink" />

      <div className="flex items-center justify-center gap-2 py-4">
        {Array.from({ length: 3 }).map((_unused, index) => (
          <Skeleton key={index} variant="rounded" width={110} height={22} />
        ))}
      </div>

      <div className="mx-auto grid w-full max-w-shell grid-cols-1 gap-10 px-4 pb-16 pt-4 md:px-10 lg:grid-cols-[1fr_360px] lg:px-20">
        <section className="flex flex-col gap-8">
          <Skeleton variant="text" width={180} height={40} />

          <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
            {Array.from({ length: 2 }).map((_unused, column) => (
              <div key={column} className="flex flex-col gap-4">
                <Skeleton variant="text" width={120} height={18} />
                {Array.from({ length: 4 }).map((_unusedField, field) => (
                  <div key={field} className="flex flex-col gap-2">
                    <Skeleton variant="text" width={100} height={14} />
                    <Skeleton variant="rectangular" height={48} />
                  </div>
                ))}
              </div>
            ))}
          </div>

          <Skeleton variant="rectangular" height={56} />
        </section>

        <div className="hidden lg:block">
          <Skeleton variant="rectangular" height={420} />
        </div>
      </div>
    </div>
  );
}
