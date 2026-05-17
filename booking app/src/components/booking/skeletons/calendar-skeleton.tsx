"use client";

import Skeleton from "@mui/material/Skeleton";

interface CalendarSkeletonProps {
  // Mirrors Calendar's `compact` prop: hides the legend and the Clear button
  // in tight mobile footers.
  compact?: boolean;
}

// Placeholder for the date picker while /calendar loads. Reproduces the month
// grid, legend and footer of the real Calendar so nothing jumps on load.
export function CalendarSkeleton({ compact = false }: CalendarSkeletonProps) {
  return (
    <div className="flex h-full flex-col">
      {/* Desktop: two months side-by-side */}
      <div className="hidden flex-1 flex-row items-start justify-center gap-2 overflow-y-auto px-4 py-4 md:flex">
        <SkeletonMonth />
        <SkeletonMonth />
      </div>

      {/* Mobile: scrollable stack of months */}
      <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-4 py-4 md:hidden">
        <SkeletonMonth />
        <SkeletonMonth />
      </div>

      {compact ? null : (
        <div className="flex flex-wrap justify-center gap-6 border-t border-line px-4 py-4">
          {Array.from({ length: 5 }).map((_unused, index) => (
            <Skeleton key={index} variant="rounded" width={56} height={40} />
          ))}
        </div>
      )}

      <footer className="flex items-center justify-between gap-4 border-t border-line bg-white px-5 py-4">
        <Skeleton variant="text" width={180} height={20} />
        <div className="flex shrink-0 items-center gap-2">
          {compact ? null : <Skeleton variant="rectangular" width={96} height={48} />}
          <Skeleton variant="rectangular" width={140} height={48} />
        </div>
      </footer>
    </div>
  );
}

function SkeletonMonth() {
  return (
    <div className="flex w-full max-w-[430px] flex-col items-stretch gap-2">
      <div className="flex items-center justify-center">
        <Skeleton variant="text" width={120} height={20} />
      </div>
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: 7 }).map((_unused, index) => (
          <Skeleton key={`name-${index}`} variant="text" height={20} />
        ))}
        {Array.from({ length: 35 }).map((_unused, index) => (
          <Skeleton key={`day-${index}`} variant="rounded" height={40} />
        ))}
      </div>
    </div>
  );
}
