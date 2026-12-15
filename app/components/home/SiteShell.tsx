import type { ReactNode } from "react";
import { amiri, inter } from "./fonts";
import { WhatsappIcon } from "./Icons";
import { CONTACT } from "./data";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/** Fonts, header, footer and floating WhatsApp button shared by storefront pages. */
export function SiteShell({
  children,
  overlayHeader = false,
  footerBg = "bg-white",
}: {
  children: ReactNode;
  overlayHeader?: boolean;
  /** Colour behind the footer's rounded top corners (match the last section). */
  footerBg?: string;
}) {
  return (
    <div
      className={`${amiri.variable} ${inter.variable} flex min-h-screen flex-col bg-white font-(family-name:--font-inter) text-[#000d0f] antialiased`}
    >
      <SiteHeader overlay={overlayHeader} />
      <main className="flex-1">{children}</main>
      <div className={footerBg}>
        <SiteFooter />
      </div>
      <a
        href={CONTACT.whatsappHref}
        aria-label="Chat on WhatsApp"
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25d366] text-white shadow-lg transition-transform hover:scale-105"
      >
        <WhatsappIcon />
      </a>
    </div>
  );
}
