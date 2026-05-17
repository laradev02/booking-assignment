"use client";

import Skeleton from "@mui/material/Skeleton";

// Placeholder for the room cards while /units and /availability load.
// Matches RoomCard's image-beside-content layout (stacked on mobile).
export function RoomListSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      {Array.from({ length: 2 }).map((_unused, index) => (
        <div key={index} className="flex flex-col gap-4 border border-line md:flex-row">
          <Skeleton
            variant="rectangular"
            className="flex-1"
            sx={{ height: { xs: 273, md: 318 } }}
          />
          <div className="flex flex-1 flex-col gap-4 px-4 py-6">
            <Skeleton variant="text" width={200} height={28} />
            <Skeleton variant="text" width={160} height={20} />
            <Skeleton variant="rounded" height={96} />
            <Skeleton variant="rounded" height={96} />
          </div>
        </div>
      ))}
    </div>
  );
}
