import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NVision — Diamond & Jewellery Quotation Studio",
  description:
    "Bespoke rate cards, customer requirement builder, and instant jewellery estimation quotations.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#FAF8F5] text-[#18181B]">
        {children}
      </body>
    </html>
  );
}
