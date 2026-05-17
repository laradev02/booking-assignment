import type { BoardType } from "@/types/api";

const LABELS: Record<BoardType, string> = {
  BB: "Bed & breakfast",
  HB: "Half board",
  FB: "Full board",
  AI: "All inclusive",
  RO: "Room only",
};

export function boardTypeLabel(board: BoardType): string {
  return LABELS[board] ?? board;
}
