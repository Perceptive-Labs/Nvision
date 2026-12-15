"use client";

import { useState } from "react";
import { HomeImage } from "./HomeImage";

const SIZES = "(max-width: 768px) 70vw, (max-width: 1280px) 33vw, 20vw";
// Matches the reference card: a quick start that settles softly (~0.7s).
const SLIDE = "transform 700ms cubic-bezier(0.22, 1, 0.36, 1)";

/**
 * Card photos as a horizontal strip, like the reference site's card carousel.
 * Mouse enters: the strip slides left to the second photo. Mouse leaves: it
 * keeps sliding left onto a copy of the main photo, then silently resets, so
 * it always moves in one direction. Touch devices only ever see the main photo.
 */
export function ProductCardMedia({ main, hover, alt }: { main: string; hover?: string; alt: string }) {
  // 0 = main, 1 = hover photo, 2 = copy of main (end of the wrap-around).
  const [pos, setPos] = useState(0);
  const [animate, setAnimate] = useState(true);

  if (!hover) {
    return (
      <HomeImage
        src={main}
        alt={alt}
        tone="dark"
        sizes={SIZES}
        className="transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] pointer-fine:group-hover:scale-105"
      />
    );
  }

  const enter = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    setAnimate(true);
    setPos(1);
  };
  const leave = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    setAnimate(true);
    setPos((p) => (p === 1 ? 2 : 0));
  };
  const settle = () => {
    if (pos === 2) {
      setAnimate(false);
      setPos(0);
    }
  };

  const slides = [
    { src: main, alt },
    { src: hover, alt: "" },
    { src: main, alt: "" },
  ];

  return (
    <div className="absolute inset-0" onPointerEnter={enter} onPointerLeave={leave}>
      <div
        className="flex h-full"
        style={{ transform: `translateX(-${pos * 100}%)`, transition: animate ? SLIDE : "none" }}
        onTransitionEnd={settle}
      >
        {slides.map((s, i) => (
          <div key={i} className="relative h-full w-full shrink-0 overflow-hidden" aria-hidden={i > 0 || undefined}>
            <HomeImage
              src={s.src}
              alt={s.alt}
              tone="dark"
              sizes={SIZES}
              className="transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] pointer-fine:group-hover:scale-105"
            />
          </div>
        ))}
      </div>
      {/* Position dots, shown while hovered (as on the reference). */}
      <div className="pointer-events-none absolute bottom-2.5 left-1/2 flex -translate-x-1/2 translate-y-1 gap-1.5 rounded-full bg-white px-2 py-1.5 opacity-0 transition-all duration-300 pointer-fine:group-hover:translate-y-0 pointer-fine:group-hover:opacity-100">
        {[0, 1].map((d) => (
          <span
            key={d}
            className={`h-1.5 w-1.5 rounded-full transition-colors ${(pos % 2) === d ? "bg-[#000d0f]" : "bg-[#000d0f]/25"}`}
          />
        ))}
      </div>
    </div>
  );
}
