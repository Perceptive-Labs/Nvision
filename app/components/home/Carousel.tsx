"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "./Icons";
import { noScrollbar } from "./styles";

export function CarouselArrows({
  canPrev,
  canNext,
  onPrev,
  onNext,
}: {
  canPrev: boolean;
  canNext: boolean;
  onPrev: () => void;
  onNext: () => void;
}) {
  const btn =
    "flex h-11 w-11 items-center justify-center rounded-full border transition-colors disabled:cursor-default";
  return (
    <div className="hidden shrink-0 items-center gap-2 md:flex">
      <button
        type="button"
        aria-label="Previous"
        onClick={onPrev}
        disabled={!canPrev}
        className={`${btn} border-[#000d0f] text-[#000d0f] hover:bg-[#000d0f] hover:text-white disabled:border-[#e5e5e5] disabled:text-[#c4c4c4] disabled:hover:bg-transparent`}
      >
        <ChevronLeft />
      </button>
      <button
        type="button"
        aria-label="Next"
        onClick={onNext}
        disabled={!canNext}
        className={`${btn} border-[#000d0f] text-[#000d0f] hover:bg-[#000d0f] hover:text-white disabled:border-[#e5e5e5] disabled:text-[#c4c4c4] disabled:hover:bg-transparent`}
      >
        <ChevronRight />
      </button>
    </div>
  );
}

/** Scroll-snap track plus arrow state. */
export function useCarousel(deps: unknown[] = []) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({ left: 0 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [update, ...deps]);

  const scroll = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return { trackRef, canPrev, canNext, prev: () => scroll(-1), next: () => scroll(1) };
}

// Scroll-in reveal copied from the reference site: each card fades in while
// rising 50px (~0.7s, soft finish), one after another about 80ms apart, the
// first time the row scrolls into view. Classes are written out in full so
// Tailwind can see them.
const REVEAL_BASE =
  "[&>*]:transition-[opacity,translate] [&>*]:duration-700 [&>*]:ease-[cubic-bezier(0.3,1,0.3,1)] motion-reduce:[&>*]:transition-none";
const REVEAL_HIDDEN = "[&>*]:translate-y-[50px] [&>*]:opacity-0 motion-reduce:[&>*]:translate-y-0 motion-reduce:[&>*]:opacity-100";
const REVEAL_STAGGER =
  "[&>*:nth-child(2)]:delay-[80ms] [&>*:nth-child(3)]:delay-[160ms] [&>*:nth-child(4)]:delay-[240ms] [&>*:nth-child(5)]:delay-[320ms] [&>*:nth-child(6)]:delay-[400ms] [&>*:nth-child(7)]:delay-[480ms] [&>*:nth-child(8)]:delay-[560ms] [&>*:nth-child(n+9)]:delay-[640ms]";

export function CarouselTrack({
  trackRef,
  children,
  className = "",
  reveal = true,
}: {
  trackRef: React.RefObject<HTMLDivElement | null>;
  children: ReactNode;
  className?: string;
  /** Fade the cards up the first time the row scrolls into view. */
  reveal?: boolean;
}) {
  const [shown, setShown] = useState(!reveal);

  useEffect(() => {
    const el = trackRef.current;
    if (!reveal || !el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reveal, trackRef]);

  const revealClasses = reveal ? `${REVEAL_BASE} ${REVEAL_STAGGER} ${shown ? "" : REVEAL_HIDDEN}` : "";

  // overflow-y-hidden: overflow-x:auto alone makes the row a vertical scroller
  // too, and while cards rise in (translate-y) it briefly has 50px to scroll, so
  // a vertical swipe on a phone moved the row instead of the page.
  return (
    <div
      ref={trackRef}
      className={`flex snap-x snap-mandatory gap-4 overflow-x-auto overflow-y-hidden scroll-smooth md:gap-5 ${noScrollbar} ${revealClasses} ${className}`}
    >
      {children}
    </div>
  );
}

/** Section with a title on the left, arrows on the right and a sliding row. */
export function Carousel({
  title,
  aside,
  children,
  reveal = true,
}: {
  title: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
  reveal?: boolean;
}) {
  const c = useCarousel();
  return (
    <>
      <div className="mb-8 flex items-end justify-between gap-6 md:mb-10">
        {title}
        <div className="flex items-center gap-4">
          {aside}
          <CarouselArrows canPrev={c.canPrev} canNext={c.canNext} onPrev={c.prev} onNext={c.next} />
        </div>
      </div>
      <CarouselTrack trackRef={c.trackRef} reveal={reveal}>
        {children}
      </CarouselTrack>
    </>
  );
}
