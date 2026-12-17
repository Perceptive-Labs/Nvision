"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ButtonFill } from "./ButtonFill";
import { Carousel } from "./Carousel";
import { HomeImage } from "./HomeImage";
import { ArrowRight, CloseIcon, InstagramIcon, PlusIcon } from "./Icons";
import { COMPANY_POSTS, CONTACT, IMAGES, PRODUCTS, productHref } from "./data";
import { btnLabel, cardRadius, pillOutline, sectionTitle, serif } from "./styles";

const inr = new Intl.NumberFormat("en-IN");
// Timings copied from the reference site's "Shop the Look" popup.
const PANEL_MS = 600; // panel scale 0.8 -> 1 + fade
const EASE_IO = "ease-[cubic-bezier(0.7,0,0.2,1)]";
const EASE_OUT = "ease-[cubic-bezier(0.3,1,0.3,1)]";

function FollowButton({ small = false }: { small?: boolean }) {
  return (
    <a href="#" className={`${pillOutline} px-5! py-3! text-[#000d0f]`}>
      <ButtonFill className="bg-[#000d0f]" />
      <span className={`${btnLabel} pointer-fine:group-hover/btn:text-[#ffddbf]`}>
        {!small && <InstagramIcon className="h-4 w-4" />}
        Follow
      </span>
    </a>
  );
}

/** "Worn by Our Clients": Instagram-style tiles that open a Shop the Look popup. */
export function GoodCompany() {
  // index of the open look (null = closed) and whether it is animated in.
  const [index, setIndex] = useState<number | null>(null);
  const [visible, setVisible] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const open = (i: number) => {
    window.clearTimeout(timer.current);
    setIndex(i);
    // Mount hidden first, then animate in on the next frame.
    requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)));
  };
  const close = (then?: () => void) => {
    setVisible(false);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setIndex(null);
      then?.();
    }, PANEL_MS);
  };
  const step = (dir: 1 | -1) => {
    if (index === null) return;
    const n = COMPANY_POSTS.length;
    const next = (index + dir + n) % n;
    // As on the reference: the current look shrinks away, then the next one opens.
    close(() => open(next));
  };

  // Escape closes; the page behind does not scroll while open.
  const isOpen = index !== null;
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setVisible(false);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setIndex(null), PANEL_MS);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <>
      <Carousel
        title={<h2 className={sectionTitle}>Worn by Our Clients</h2>}
        aside={
          <div className="flex items-center gap-3">
            <span className="hidden h-14 w-14 items-center justify-center rounded-full bg-[conic-gradient(#f9ce34,#ee2a7b,#6228d7,#f9ce34)] p-[2px] sm:flex">
              <span className={`${serif} flex h-full w-full items-center justify-center rounded-full bg-white text-[20px] text-[#01414b]`}>
                N
              </span>
            </span>
            <FollowButton />
          </div>
        }
      >
        {COMPANY_POSTS.map((post, i) => (
          <button
            key={post.caption}
            type="button"
            onClick={() => open(i)}
            aria-label={`Shop the look: ${post.caption}`}
            className="group shrink-0 snap-start text-left w-[62%] sm:w-[40%] lg:w-[calc((100%-80px)/5)]"
          >
            <div className={`relative aspect-[9/16] overflow-hidden bg-[#f2eee9] ${cardRadius}`}>
              <HomeImage
                src={IMAGES.company[i]}
                alt={post.caption}
                sizes="(max-width: 768px) 62vw, 20vw"
                className={`transition-transform duration-700 ${EASE_OUT} pointer-fine:group-hover:scale-105`}
              />
              <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/45 to-transparent" />
              <InstagramIcon className="absolute right-3 top-3 h-5 w-5 text-white" />
              {/* White pill that slides up on hover (always shown on touch screens). */}
              <span
                className={`absolute inset-x-4 bottom-4 rounded-full bg-white py-3.5 text-center text-[clamp(14px,0.904vw,17px)] leading-none text-[#000d0f] transition-[translate,opacity] duration-500 ${EASE_OUT} pointer-fine:translate-y-[calc(100%+16px)] pointer-fine:opacity-0 pointer-fine:group-hover:translate-y-0 pointer-fine:group-hover:opacity-100`}
              >
                Shop the Look
              </span>
            </div>
          </button>
        ))}
      </Carousel>

      {index !== null && (
        <ShopTheLook
          index={index}
          visible={visible}
          onClose={() => close()}
          onPrev={() => step(-1)}
          onNext={() => step(1)}
        />
      )}
    </>
  );
}

function ShopTheLook({
  index,
  visible,
  onClose,
  onPrev,
  onNext,
}: {
  index: number;
  visible: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const post = COMPANY_POSTS[index];
  const product = PRODUCTS[post.product];
  const spot = post.spot ?? { x: 50, y: 55 };
  // Content fades in after the panel starts growing; buttons come last.
  const content = `transition-opacity duration-500 ${EASE_OUT} ${visible ? "opacity-100 delay-[350ms]" : "opacity-0"}`;
  const late = `transition-opacity duration-500 ${EASE_OUT} ${visible ? "opacity-100 delay-[600ms]" : "opacity-0"}`;

  return (
    <div role="dialog" aria-modal="true" aria-label="Shop the look" className="fixed inset-0 z-[60] flex items-center justify-center p-4 md:p-8">
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-[rgba(23,23,23,0.7)] transition-opacity duration-[800ms] ${EASE_IO} ${visible ? "opacity-100" : "opacity-0"}`}
      />

      <div
        className={`relative flex max-h-[calc(100svh-32px)] w-full max-w-[1280px] flex-col overflow-y-auto bg-white transition-[scale,opacity] duration-[600ms] md:grid md:h-[min(700px,calc(100svh-64px))] md:grid-cols-[57%_minmax(0,1fr)] md:overflow-hidden ${cardRadius} ${EASE_IO} ${
          visible ? "scale-100 opacity-100" : "scale-[0.8] opacity-0"
        }`}
      >
        {/* Photo with a pulsing hotspot on the piece. On phones it shrinks
            (down to 200px) so the details below always fit on screen. */}
        <div className="relative aspect-[4/5] min-h-[200px] shrink bg-[#f2eee9] md:aspect-auto md:h-full md:min-h-0">
          <HomeImage src={IMAGES.company[index]} alt={post.caption} sizes="(max-width: 768px) 100vw, 730px" />
          <Link
            href={productHref(product)}
            aria-label={product.name}
            className="group/spot absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
          >
            <span className="flex h-12 w-12 items-center justify-center">
              <span className="absolute h-12 w-12 animate-[nv-hotspot_2s_ease_infinite] rounded-full bg-white/45" />
              <span className="relative h-5 w-5 rounded-full bg-white shadow" />
            </span>
            {/* Product card on hover */}
            <span className="pointer-events-none absolute left-1/2 top-full mt-1 flex w-[240px] -translate-x-1/2 scale-75 items-center gap-3 rounded-[6px] bg-white p-2 text-left opacity-0 shadow-lg transition-[scale,opacity] duration-300 group-hover/spot:scale-100 group-hover/spot:opacity-100">
              <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[4px] bg-[#0b0b0b]">
                <HomeImage src={IMAGES.products[product.image]} alt="" tone="dark" sizes="64px" />
              </span>
              <span className="min-w-0">
                <span className="line-clamp-3 block text-[12px] leading-[1.3] text-[#000d0f]">{product.name}</span>
                {product.price !== null && (
                  <span className="mt-1 block text-[11px] text-[#01414b]">
                    <span className="text-[0.8em]">From </span>Rs. {inr.format(product.price)}
                  </span>
                )}
              </span>
            </span>
          </Link>
        </div>

        {/* Details */}
        <div className="flex shrink-0 flex-col md:min-h-0">
          <div className={`flex items-center justify-between border-b border-[#ececec] px-6 py-5 md:px-8 md:py-6 ${content}`}>
            <h2 className={`${serif} text-[22px] leading-[1.4] tracking-[-0.01em] text-[#000d0f]`}>Worn by Our Clients</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className={`group/close flex h-10 w-10 items-center justify-center rounded-full border border-[#ececec] text-[#000d0f] ${late}`}
            >
              <CloseIcon className={`h-4 w-4 transition-transform duration-500 ${EASE_OUT} pointer-fine:group-hover/close:rotate-90`} />
            </button>
          </div>

          <div className={`flex-1 overflow-y-auto px-6 py-6 md:px-8 ${content}`}>
            <div className="flex items-center gap-4">
              <Link href={productHref(product)} className="relative h-[88px] w-[88px] shrink-0 overflow-hidden rounded-[6px] bg-[#0b0b0b]">
                <HomeImage src={IMAGES.products[product.image]} alt={product.name} tone="dark" sizes="88px" />
              </Link>
              <div className="min-w-0 flex-1">
                <Link href={productHref(product)} className="line-clamp-2 text-[13px] leading-[1.35] text-[#000d0f]">
                  {product.name}
                </Link>
                {product.price !== null ? (
                  <p className="mt-1 text-[13px] text-[#01414b]">
                    <span className="text-[0.8em]">From </span>Rs. {inr.format(product.price)}
                  </p>
                ) : (
                  <p className="mt-1 text-[13px] text-[#0f4d4b]">Ask For Price</p>
                )}
              </div>
              <Link
                href={productHref(product)}
                className="group/btn relative isolate inline-flex shrink-0 items-center overflow-hidden rounded-full border border-[#000d0f] bg-[#000d0f] px-3.5 py-2 text-[12px] leading-none text-white"
              >
                <ButtonFill className="bg-white" />
                <span className={`${btnLabel} gap-1.5! pointer-fine:group-hover/btn:text-[#000d0f]`}>
                  <PlusIcon className="h-3 w-3" />
                  View
                </span>
              </Link>
            </div>
          </div>

          <div className={`flex items-center justify-between border-t border-[#ececec] px-6 py-5 md:px-8 ${content}`}>
            <span className="text-[13px] text-[#000d0f]">{CONTACT.instagramHandle}</span>
            <span className={late}>
              <FollowButton small />
            </span>
          </div>

          <div className={`flex items-center justify-between border-t border-[#ececec] px-6 py-5 text-[13px] text-[#000d0f] md:px-8 ${content}`}>
            <button type="button" onClick={onPrev} className="inline-flex items-center gap-2 transition-opacity hover:opacity-60">
              <ArrowRight className="h-4 w-4 rotate-180" />
              Previous
            </button>
            <button type="button" onClick={onNext} className="inline-flex items-center gap-2 transition-opacity hover:opacity-60">
              Next
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
