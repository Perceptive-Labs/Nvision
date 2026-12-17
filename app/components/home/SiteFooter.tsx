import Link from "next/link";
import { ArrowRight, InstagramIcon, LinkedinIcon, PinterestIcon, YoutubeIcon } from "./Icons";
import { CONTACT, FOOTER_COLUMNS, FOOTER_SEO } from "./data";
import { blockTopRadius, container, serif } from "./styles";

const socials = [
  { label: "Instagram", Icon: InstagramIcon },
  { label: "YouTube", Icon: YoutubeIcon },
  { label: "Pinterest", Icon: PinterestIcon },
  { label: "LinkedIn", Icon: LinkedinIcon },
];

export function SiteFooter() {
  return (
    <footer className={`bg-[#171717] text-white ${blockTopRadius}`}>
      <div className={`${container} grid gap-14 py-16 lg:grid-cols-[minmax(0,1fr)_1px_minmax(0,2fr)] lg:gap-16 lg:py-20`}>
        {/* Brand + newsletter */}
        <div className="flex flex-col">
          <div className="flex flex-col items-start leading-none text-[#e9c2a3]">
            <span className={`${serif} text-[64px] md:text-[84px]`}>NVision</span>
            <span className="mt-1 pl-2 text-[12px] tracking-[0.7em]">JEWELLERY</span>
          </div>
          <p className={`${serif} mt-10 max-w-[360px] text-[clamp(26px,1.93vw,34px)] leading-none`}>
            Stay in the loop with our weekly newsletter
          </p>
          <form className="mt-6 flex max-w-[400px] items-center rounded-[6px] bg-white/[0.043] py-2 pl-5 pr-2" action="#">
            <label htmlFor="newsletter-email" className="sr-only">Email</label>
            <input
              id="newsletter-email"
              type="email"
              placeholder="Enter your email"
              className="min-w-0 flex-1 bg-transparent py-2 text-[14px] text-white outline-none placeholder:text-white/60"
            />
            <button
              type="button"
              aria-label="Subscribe"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#171717]"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
          <div className="mt-10 flex gap-5 lg:mt-auto lg:pt-16">
            {socials.map(({ label, Icon }) => (
              <a key={label} href="#" aria-label={label} className="text-white transition-opacity hover:opacity-70">
                <Icon />
              </a>
            ))}
          </div>
        </div>

        <div className="hidden bg-white/15 lg:block" />

        {/* Link columns + contact */}
        <div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className={`${serif} mb-5 text-[22px] font-normal leading-[1.4] tracking-[-0.01em]`}>{col.title}</h3>
                <ul className="space-y-3">
                  {col.links.map((l) => (
                    <li key={l}>
                      <a href="#" className="text-[16px] leading-[1.25] text-white/90 transition-opacity hover:opacity-70">{l}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-14 grid gap-10 text-[18px] leading-[1.25] sm:grid-cols-2">
            <div className="flex flex-col items-start gap-1.5">
              <a href={CONTACT.phoneHref} className="border-b border-white/70">{CONTACT.phone}</a>
              <a href={`mailto:${CONTACT.email}`} className="border-b border-white/70">{CONTACT.email}</a>
            </div>
            <address className="not-italic leading-[1.4]">
              {CONTACT.address.map((line) => (
                <span key={line} className="block w-fit border-b border-white/70">{line}</span>
              ))}
            </address>
          </div>
        </div>
      </div>

      {/* Keyword links */}
      <div className="bg-[#1f1f1f]">
        <div className={`${container} space-y-6 py-14`}>
          {FOOTER_SEO.map((group) => (
            <div key={group.title}>
              <h4 className={`${serif} mb-2 text-[18px] font-medium`}>{group.title}</h4>
              <p className="font-[Arial,sans-serif] text-[12px] leading-[1.6] text-white/85">
                {group.links.map((l, i) => (
                  <span key={l}>
                    {i > 0 && <span className="px-1">|</span>}
                    <a href="#" className="hover:underline">{l}</a>
                  </span>
                ))}
              </p>
            </div>
          ))}
        </div>
        <div className={`${container} flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/10 py-6 text-[12px] text-white/80`}>
          <span>© 2026 NVision Diamjewel LLP. All Rights Reserved.</span>
          <Link href="/requirements" className="hover:underline">Seller Portal</Link>
        </div>
      </div>
    </footer>
  );
}
