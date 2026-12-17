"use client";

import { useEffect, useRef } from "react";

const TIMING: KeyframeAnimationOptions = {
  duration: 600,
  easing: "cubic-bezier(0.3, 1, 0.3, 1)",
  fill: "forwards",
};
const BELOW = "translate3d(0, 76%, 0)";
const COVER = "translate3d(0, 0, 0)";
const ABOVE = "translate3d(0, -76%, 0)";

/**
 * Hover fill copied from the reference site's buttons: an oval rises from the
 * bottom to fill the button on mouse enter, and keeps rising out of the top on
 * mouse leave. Drop it as the first child of a `relative overflow-hidden
 * isolate` button and put the label in a `relative z-[1]` span.
 * Mouse only: touch screens never see it.
 */
export function ButtonFill({ className }: { className: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const host = el?.parentElement;
    if (!el || !host) return;
    const fine = window.matchMedia("(pointer: fine)");
    let anim: Animation | undefined;

    const run = (from: string, to: string) => {
      anim?.cancel();
      anim = el.animate([{ transform: from }, { transform: to }], TIMING);
    };
    const enter = () => {
      if (fine.matches) run(BELOW, COVER);
    };
    const leave = () => {
      if (!fine.matches) return;
      const now = getComputedStyle(el).transform;
      run(now === "none" ? COVER : now, ABOVE);
    };

    host.addEventListener("mouseenter", enter);
    host.addEventListener("mouseleave", leave);
    return () => {
      host.removeEventListener("mouseenter", enter);
      host.removeEventListener("mouseleave", leave);
      anim?.cancel();
    };
  }, []);

  return (
    <span
      ref={ref}
      aria-hidden
      className={`pointer-events-none absolute -left-1/4 -top-1/2 block h-[200%] w-[150%] rounded-[50%] ${className}`}
      style={{ transform: ABOVE }}
    />
  );
}
