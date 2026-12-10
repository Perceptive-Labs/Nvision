import type { Metadata } from "next";
import "./globals.css";
import { ThemeSync } from "./components/ThemeSync";

export const metadata: Metadata = {
  title: "NVision — Diamond & Jewellery Atelier",
  description:
    "Bespoke rate cards, customer requirement builder, and instant jewellery estimation quotations.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-nv-bg text-nv-ink selection:bg-nv-tint-hover selection:text-nv-ink">
        <ThemeSync />
        {children}
      </body>
    </html>
  );
}
