import type { Metadata } from "next";
import { ProductCard } from "../components/home/ProductCard";
import { SiteShell } from "../components/home/SiteShell";
import { PRODUCTS } from "../components/home/data";
import { container, sectionTitle } from "../components/home/styles";

export const metadata: Metadata = {
  title: "Trending Designs | NVision",
  description: "Our most loved diamond rings, earrings, pendants and bracelets.",
};

export default function TrendingPage() {
  return (
    <SiteShell>
      <section className="pb-20 pt-10 md:pt-14">
        <div className={container}>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className={sectionTitle}>Trending Designs</h1>
              <p className="mt-2 max-w-[560px] text-[14px] leading-[1.6] text-[#555]">
                The pieces our customers love most right now, crafted with natural and lab grown diamonds.
              </p>
            </div>
            <p className="text-[13px] text-[#555]">{PRODUCTS.length} designs</p>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4 xl:grid-cols-5">
            {PRODUCTS.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
