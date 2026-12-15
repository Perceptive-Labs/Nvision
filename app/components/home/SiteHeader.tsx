"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CartIcon, CloseIcon, MenuIcon, SearchIcon, StoreIcon, UserIcon } from "./Icons";
import { ANNOUNCEMENT, CONTACT, NAV_LINKS } from "./data";
import { serif } from "./styles";

export function Logo({ light }: { light?: boolean }) {
  return (
    <Link href="/" className="flex flex-col items-center leading-none" aria-label="NVision home">
      <span
        className={`${serif} text-[30px] tracking-[0.01em] transition-colors md:text-[36px] ${
          light ? "text-[#ffddbf]" : "text-[#01414b]"
        }`}
      >
        NVision
      </span>
      <span
        className={`mt-0.5 text-[7px] tracking-[0.55em] transition-colors md:text-[8px] ${
          light ? "text-[#ffddbf]" : "text-[#01414b]"
        }`}
      >
        JEWELLERY
      </span>
    </Link>
  );
}

/** overlay: transparent over a hero image until the page scrolls. */
export function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);

  // A 40px marker at the very top of the page: once it leaves the viewport the
  // header turns solid. The observer always reports the current state on
  // mount, so this cannot get stuck after reloads, back navigation or HMR.
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Hide while scrolling down, reveal on scroll up or near the top.
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y < 150) setHidden(false);
      else if (y > lastY + 4) setHidden(true);
      else if (y < lastY - 4) setHidden(false);
      if (Math.abs(y - lastY) > 4) lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const solid = !overlay || scrolled || open;

  return (
    <>
      <div ref={sentinel} aria-hidden className="pointer-events-none absolute left-0 top-0 h-[40px] w-px" />
      <a
        href={CONTACT.whatsappHref}
        className="relative z-50 flex h-11 items-center justify-center gap-2 bg-[#000d0f] px-5 text-center text-[12px] leading-[1.25] text-[#ffddbf] md:h-14"
      >
        <StoreIcon />
        {ANNOUNCEMENT}
      </a>

      <header
        className={`sticky top-0 z-40 transition-[background-color,color,border-color,transform] duration-300 ${
          hidden && !open ? "-translate-y-full" : "translate-y-0"
        } ${
          solid
            ? "border-b border-[#ececec] bg-white text-[#171717]"
            : "border-b border-transparent bg-transparent text-white"
        }`}
      >
        <div className="grid h-[72px] grid-cols-[1fr_auto_1fr] items-center px-4 md:h-[91px] md:px-6">
          <div className="flex items-center">
            <button
              type="button"
              className="-ml-2.5 p-2.5 min-[1400px]:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <CloseIcon /> : <MenuIcon />}
            </button>
            <nav className="hidden items-center gap-8 min-[1400px]:flex">
              {NAV_LINKS.map((l) => (
                <a key={l.label} href={l.href} className="whitespace-nowrap text-[16px] font-medium transition-opacity hover:opacity-70">
                  {l.label}
                </a>
              ))}
            </nav>
          </div>

          <Logo light={!solid} />

          <div className="flex items-center justify-end gap-5">
            <a href="#" aria-label="Search" className="hover:opacity-70"><SearchIcon /></a>
            <a href="#" aria-label="Account" className="hidden hover:opacity-70 sm:block"><UserIcon /></a>
            <a href="#" aria-label="Cart" className="relative hover:opacity-70">
              <CartIcon />
            </a>
          </div>
        </div>

        {open && (
          <nav className="border-t border-[#ececec] bg-white px-5 pb-6 min-[1400px]:hidden">
            {NAV_LINKS.map((l) => (
              <a
                key={l.label}
                href={l.href}
                onClick={() => setOpen(false)}
                className={`${serif} block border-b border-[#f0f0f0] py-3.5 text-[22px] text-[#171717]`}
              >
                {l.label}
              </a>
            ))}
          </nav>
        )}
      </header>
    </>
  );
}
