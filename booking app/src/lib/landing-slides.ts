// Slide list driving the landing hero. The component supports both kinds so
// when the marketing team supplies the real Sunčani Hvar videos we swap them
// in here without touching the carousel logic. Picsum URLs are placeholders.
export type SlideKind = "image" | "video";

export interface LandingSlide {
  kind: SlideKind;
  src: string;
  poster?: string;
  alt?: string;
}

export const LANDING_SLIDES: readonly LandingSlide[] = [
  { kind: "video", src: "/assets/videos/Hvar.mp4" },
  { kind: "image", src: "https://picsum.photos/seed/hvar-harbour/1920/1080", alt: "Hvar harbour at sunset" },
  { kind: "image", src: "https://picsum.photos/seed/hvar-coast/1920/1080", alt: "The Dalmatian coast" },
  { kind: "image", src: "https://picsum.photos/seed/hvar-bay/1920/1080", alt: "A quiet bay near Hvar" },
] as const;
