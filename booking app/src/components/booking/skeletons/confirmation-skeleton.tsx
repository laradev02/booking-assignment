"use client";

import Skeleton from "@mui/material/Skeleton";

// Full-page placeholder for the confirmation screen, shown while the booking
// result store hydrates. Mirrors the stepper, hero/success panel and the two
// detail sections of the real ConfirmationView.
export function ConfirmationSkeleton() {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-white">
      <div className="flex items-center justify-center gap-2 py-4">
        {Array.from({ length: 3 }).map((_unused, index) => (
          <Skeleton key={index} variant="rounded" width={110} height={22} />
        ))}
      </div>

      <div className="flex justify-center px-[10px] py-10">
        <div className="flex w-full max-w-[640px] flex-col border border-line">
          {/* Hero + success panel */}
          <div className="flex flex-col md:flex-row md:items-stretch">
            <Skeleton
              variant="rectangular"
              className="w-full md:w-[233px] md:shrink-0"
              sx={{ height: 214 }}
            />
            <div className="flex flex-1 flex-col items-center gap-4 px-6 py-6">
              <Skeleton variant="text" width="70%" height={24} />
              <Skeleton variant="text" width="90%" height={32} />
              <Skeleton variant="text" width={150} height={20} />
            </div>
          </div>

          {/* Detail sections */}
          {Array.from({ length: 2 }).map((_unused, section) => (
            <section key={section} className="flex flex-col gap-6 border-t border-line p-6">
              <Skeleton variant="text" width={140} height={16} />
              <div className="flex flex-wrap gap-6 md:gap-10">
                {Array.from({ length: 3 }).map((_unusedItem, item) => (
                  <div key={item} className="flex flex-col gap-1">
                    <Skeleton variant="text" width={90} height={14} />
                    <Skeleton variant="text" width={130} height={20} />
                  </div>
                ))}
              </div>
            </section>
          ))}

          <div className="flex justify-center p-6">
            <Skeleton
              variant="rectangular"
              className="w-full md:w-[220px]"
              sx={{ height: 56 }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
