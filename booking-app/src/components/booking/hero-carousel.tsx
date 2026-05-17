"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

import type { LandingSlide } from "@/lib/landing-slides";

interface HeroCarouselProps {
  slides: readonly LandingSlide[];
  intervalMs?: number;
  className?: string;
}

const DEFAULT_INTERVAL = 6000;

export function HeroCarousel({
  slides,
  intervalMs = DEFAULT_INTERVAL,
  className,
}: HeroCarouselProps) {
  const [index, setIndex] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (slides.length <= 1) return;
    timerRef.current = setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, intervalMs);
  }, [slides.length, intervalMs]);

  useEffect(() => {
    resetTimer();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [resetTimer]);

  const goTo = (next: number) => {
    setIndex(next);
    resetTimer();
  };

  if (slides.length === 0) return null;

  return (
    <div
      className={["relative overflow-hidden", className].filter(Boolean).join(" ")}
      role="region"
      aria-label="Sunčani Hvar highlights"
    >
      {slides.map((slide, slideIndex) => (
        <div
          key={slide.src}
          aria-hidden={slideIndex !== index}
          className={[
            "absolute inset-0 transition-opacity duration-1000 ease-out",
            slideIndex === index ? "opacity-100" : "opacity-0",
          ].join(" ")}
        >
          {slide.kind === "video" ? (
            <video
              src={slide.src}
              poster={slide.poster}
              autoPlay
              loop
              muted
              playsInline
              className="size-full object-cover"
            />
          ) : (
            <Image
              src={slide.src}
              alt={slide.alt ?? ""}
              fill
              priority={slideIndex === 0}
              sizes="100vw"
              className="object-cover"
            />
          )}
        </div>
      ))}

      <div className="absolute inset-0 bg-overlay" aria-hidden="true" />

      <ol
        className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2"
        aria-label="Slide indicators"
      >
        {slides.map((slide, slideIndex) => {
          const isActive = slideIndex === index;
          return (
            <li key={slide.src}>
              <button
                type="button"
                aria-label={`Show slide ${slideIndex + 1} of ${slides.length}`}
                aria-current={isActive ? "true" : undefined}
                onClick={() => goTo(slideIndex)}
                className={[
                  "size-2 rounded-full transition-colors",
                  isActive ? "bg-white" : "bg-white/40 hover:bg-white/70",
                ].join(" ")}
              />
            </li>
          );
        })}
      </ol>
    </div>
  );
}
