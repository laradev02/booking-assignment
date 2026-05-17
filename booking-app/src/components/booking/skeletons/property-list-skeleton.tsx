"use client";

import Skeleton from "@mui/material/Skeleton";

interface PropertyListSkeletonProps {
  orientation: "grid" | "stack";
}

// Placeholder for the hotel buttons in PropertyList while /properties loads.
// Mirrors the real button grid so the layout doesn't shift once data arrives.
export function PropertyListSkeleton({ orientation }: PropertyListSkeletonProps) {
  return (
    <div className={orientation === "grid" ? "flex flex-wrap" : "flex flex-col"}>
      {Array.from({ length: 6 }).map((_unused, index) => (
        <div
          key={index}
          className={[
            orientation === "grid" ? "w-1/2" : "w-full",
            "flex flex-col gap-2 border border-line px-6 py-4 md:px-10",
          ].join(" ")}
        >
          <Skeleton variant="text" width={160} height={28} />
          <Skeleton variant="text" width={120} height={20} />
        </div>
      ))}
    </div>
  );
}
