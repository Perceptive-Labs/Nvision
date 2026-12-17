import type { Metadata } from "next";
import Link from "next/link";
import { ButtonFill } from "./components/home/ButtonFill";
import { Carousel } from "./components/home/Carousel";
import { GoodCompany } from "./components/home/GoodCompany";
import { HomeImage } from "./components/home/HomeImage";
import { ArrowRight, PlusIcon } from "./components/home/Icons";
import { OccasionTabs } from "./components/home/OccasionTabs";
import { ProductCard } from "./components/home/ProductCard";
import { ShapeIcon } from "./components/home/ShapeIcon";
import { ReviewsSection } from "./components/home/ReviewsSection";
import { SiteShell } from "./components/home/SiteShell";
import {
  CATEGORIES,
  COLLECTIONS,
  FAQS,
  HERO,
  IMAGES,
  PRODUCTS,
  SHAPES,
  TRUST_MARKS,
} from "./components/home/data";
import {
  blockTopRadius,
  btnLabel,
  cardRadius,
  container,
  pillOutline,
  sectionTitle,
  serif,
  textLink,
} from "./components/home/styles";

export const metadata: Metadata = {
  title: "NVision Diamjewel | Diamond & Gemstone Jewellery, Mumbai",
  description:
    "Customised and bespoke diamond jewellery, natural and lab grown diamonds, solitaires, calibrated diamonds and gemstones, in BIS hallmarked gold. Manufacturer and exporter, Mumbai.",
};

const slide = "shrink-0 snap-start";

export default function HomePage() {
  return (
    <SiteShell overlayHeader footerBg="bg-[#fdf8f5]">
        {/* 1. Hero */}
        <section className="relative -mt-[73px] h-[88svh] min-h-[560px] overflow-hidden bg-black md:-mt-[92px] md:h-[820px]">
          {/* The photo is 3:2 and covers a tall box, so on phones it renders ~1.5x the
              hero height wide: tell the browser that, or it downloads a screen-width
              file and stretches it (blurry). Focus point = the centre stone (43%, 50%). */}
          <HomeImage
            src={IMAGES.hero}
            alt="Rose gold halo diamond ring on a dark surface"
            tone="dark"
            sizes="(max-width: 767px) 140vh, (max-width: 1230px) 1230px, 100vw"
            quality={90}
            className="object-[43%_50%]"
            preload
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.45)_0%,rgba(0,0,0,0)_30%,rgba(0,0,0,0)_55%,rgba(0,0,0,0.55)_100%)]" />
          <div className={`${container} relative flex h-full flex-col justify-end pb-14 md:pb-[72px]`}>
            <h1 className={`${serif} max-w-[620px] text-[clamp(32px,2.5vw,44px)] font-normal leading-none tracking-[-0.01em] text-white`}>
              {HERO.title[0]}
              <br />
              {HERO.title[1]}
            </h1>
            <div className="mt-8">
              <a href="#" className={`${pillOutline} text-white`}>
                <ButtonFill className="bg-white" />
                <span className={`${btnLabel} pointer-fine:group-hover/btn:text-[#000d0f]`}>
                  {HERO.cta}
                  <ArrowRight />
                </span>
              </a>
            </div>
          </div>
        </section>

        {/* 2. Worn by Our Clients (Instagram looks) */}
        <section className="py-8 md:py-10">
          <div className={container}>
            <GoodCompany />
          </div>
        </section>

        {/* 3. Most Loved Pieces */}
        <section className="pb-8 md:pb-10">
          <div className={container}>
            <Carousel title={<h2 className={sectionTitle}>Most Loved Pieces</h2>}>
              {PRODUCTS.slice(0, 10).map((p) => (
                <div key={p.id} className={`${slide} w-[62%] sm:w-[40%] lg:w-[calc((100%-80px)/5)]`}>
                  <ProductCard product={p} />
                </div>
              ))}
            </Carousel>
            <div className="mt-8 flex justify-center">
              <Link href="/trending" className={`${pillOutline} text-[#000d0f]`}>
                <ButtonFill className="bg-[#000d0f]" />
                <span className={`${btnLabel} pointer-fine:group-hover/btn:text-[#ffddbf]`}>
                  View All Trending Designs
                  <ArrowRight />
                </span>
              </Link>
            </div>
          </div>
        </section>

        {/* 4. Shop by Category */}
        <section className="py-8 md:py-10">
          <div className={container}>
            <h2 className={`${sectionTitle} mb-8 md:mb-10`}>Shop by Category</h2>
            <div className="grid gap-4 md:grid-cols-[1.3fr_1fr_1fr] md:grid-rows-2 md:gap-5">
              {CATEGORIES.map((c, i) =>
                i === 0 ? (
                  <a key={c.key} href={c.href} className={`group relative aspect-[4/5] overflow-hidden md:row-span-2 md:aspect-auto ${cardRadius}`}>
                    <HomeImage src={IMAGES.categories[c.key]} alt={c.label} sizes="(max-width: 768px) 100vw, 40vw" className="transition-transform duration-700 group-hover:scale-105" />
                    <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/45 to-transparent" />
                    <div className="absolute inset-x-8 bottom-8 flex items-end justify-between text-white">
                      <span className={`${serif} text-[34px] leading-[1.25] tracking-[-0.05em]`}>{c.label}</span>
                      <ArrowRight />
                    </div>
                  </a>
                ) : (
                  <a key={c.key} href={c.href} className={`group relative block aspect-[16/9] overflow-hidden bg-[#f8f6f3] ${cardRadius}`}>
                    <HomeImage src={IMAGES.categories[c.key]} alt={c.label} sizes="(max-width: 768px) 100vw, 30vw" className="transition-transform duration-700 group-hover:scale-105" />
                    <div className="absolute inset-x-6 bottom-5 flex items-center justify-between text-[#171717]">
                      <span className="rounded-full bg-white/80 px-2 py-1 text-[12px] uppercase leading-[1.25] backdrop-blur-sm">{c.label}</span>
                      <ArrowRight />
                    </div>
                  </a>
                ),
              )}
            </div>
          </div>
        </section>

        {/* 5. Trust marks: a strip that drifts left (~30px/s, never pauses), like the reference's logo bar */}
        <section className="pb-6">
          <div className="overflow-hidden">
            <div className="flex w-max animate-[nv-marquee_105s_linear_infinite] motion-reduce:animate-none">
              {[0, 1].map((copy) => (
                <div key={copy} className="flex shrink-0" aria-hidden={copy === 1 || undefined}>
                  {TRUST_MARKS.map((t) => (
                    <span
                      key={t}
                      className={`${serif} shrink-0 px-10 text-center text-[20px] font-bold tracking-[0.02em] whitespace-nowrap text-[#3d3d3d] md:px-[72px]`}
                    >
                      {t}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Perfect Sparkle for Every Occasion */}
        <section className="py-8 md:py-10">
          <div className={container}>
            <h2 className={`${sectionTitle} mb-6`}>Perfect Sparkle for Every Occasion</h2>
            <OccasionTabs />
            <div className="mt-8 flex justify-center">
              <a href="#" className={`${pillOutline} text-[#000d0f]`}>
                <ButtonFill className="bg-[#000d0f]" />
                <span className={`${btnLabel} pointer-fine:group-hover/btn:text-[#ffddbf]`}>
                  View all
                  <ArrowRight />
                </span>
              </a>
            </div>
          </div>
        </section>

        {/* 7. Stackable Diamond Bands */}
        <section className="py-3">
          <div className={`${container} grid items-center gap-6 md:grid-cols-2 md:gap-12`}>
            <div className="flex flex-col items-center justify-center py-10 text-center md:py-0">
              <div className={`relative mb-8 aspect-[3/1.4] w-full max-w-[535px] overflow-hidden ${cardRadius}`}>
                <HomeImage src={IMAGES.stackProduct} alt="Stack of diamond bands" sizes="(max-width: 768px) 90vw, 480px" />
              </div>
              <h2 className={`${serif} text-[clamp(28px,2.5vw,44px)] font-normal leading-none tracking-[-0.01em] text-[#000d0f]`}>Stackable Diamond Bands</h2>
              <p className="mt-4 max-w-[600px] text-[14px] leading-[1.6] text-[#000d0f]">
                Wear one, wear three. Diamond bands designed to sit perfectly together or shine on their own.
              </p>
              <a href="#" className={`${textLink} mt-5`}>View Collection</a>
            </div>
            <div className={`relative aspect-square overflow-hidden ${cardRadius}`}>
              <HomeImage src={IMAGES.stackModel} alt="Model wearing stacked diamond bands" sizes="(max-width: 768px) 100vw, 50vw" />
            </div>
          </div>
        </section>

        {/* 8. Shop by Shape */}
        <section className={`bg-[#fafafa] py-10 md:py-14 ${blockTopRadius}`}>
          <div className={container}>
            <h2 className={`${sectionTitle} mb-10 text-center`}>Shop by Shape</h2>
            <div className="grid grid-cols-5 gap-x-4 gap-y-8 md:grid-cols-10">
              {SHAPES.map((s) => (
                <a key={s} href="#" title={s} className="group flex flex-col items-center gap-3 text-[#c49a7e]">
                  <ShapeIcon shape={s} className="h-14 w-14 transition-transform duration-300 group-hover:-translate-y-1 md:h-[76px] md:w-[76px]" />
                  <span className="whitespace-nowrap text-[11px] text-[#171717] md:text-[12px]">{s}</span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* 9. Designer Rings Collection */}
        <section className="py-8 md:py-10">
          <div className={container}>
            <Carousel title={<h2 className={sectionTitle}>Designer Rings Collection</h2>}>
              {COLLECTIONS.map((col, i) => (
                <a key={col.name} href="#" className={`${slide} group w-[calc((100%-16px)/1.5)] sm:w-[45%] lg:w-[calc((100%-60px)/4)]`}>
                  <div className={`relative aspect-square overflow-hidden bg-[#f8f6f3] ${cardRadius}`}>
                    <HomeImage src={IMAGES.collections[i]} alt={col.name} sizes="(max-width: 768px) 66vw, 25vw" className="transition-transform duration-700 group-hover:scale-105" />
                    {col.featured && (
                      <>
                        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/50 to-transparent" />
                        <div className="absolute inset-x-0 bottom-6 text-center text-white">
                          <p className={`${serif} text-[28px] leading-[1.25] tracking-[-0.05em]`}>
                            {col.name}
                            <sup className="ml-0.5 text-[11px] font-medium tracking-normal">{col.count}</sup>
                          </p>
                          <p className="mt-1.5 text-[12px]">{col.tagline}</p>
                        </div>
                      </>
                    )}
                  </div>
                  {!col.featured && (
                    <div className="pt-4 text-center">
                      <p className={`${serif} text-[28px] leading-[1.25] tracking-[-0.05em]`}>
                        {col.name}
                        <sup className="ml-0.5 text-[11px] font-medium tracking-normal">{col.count}</sup>
                      </p>
                      <p className="mt-1.5 text-[12px] text-[#555]">{col.tagline}</p>
                    </div>
                  )}
                </a>
              ))}
            </Carousel>
          </div>
        </section>

        {/* 10. Have a Design in Mind? */}
        <section className="py-3">
          <div className={`${container} grid items-center gap-6 md:grid-cols-2 md:gap-12`}>
            <div className="flex flex-col items-center justify-center py-10 text-center md:py-0">
              <h2 className={`${serif} text-[clamp(34px,3.338vw,58px)] font-normal leading-none tracking-[-0.01em] text-[#000d0f]`}>Have a Design in Mind?</h2>
              <p className="mt-5 max-w-[680px] text-[14px] leading-[1.6] text-[#000d0f]">
                Bring your idea to life with our custom design studio. Choose your diamond, band and setting, preview your
                ring in 3D, and we will handcraft it just for you.
              </p>
              <a href="#" className={`${textLink} mt-6`}>Customize Now</a>
            </div>
            <div className={`relative aspect-square overflow-hidden bg-[#f7f7f7] ${cardRadius}`}>
              <HomeImage src={IMAGES.customDesign} alt="Custom ring design sketch and finished ring" sizes="(max-width: 768px) 100vw, 50vw" />
            </div>
          </div>
        </section>

        {/* 11. Book a Virtual Call */}
        <section className="py-3">
          <div className={`${container} grid items-center gap-6 md:grid-cols-2 md:gap-12`}>
            <div className={`relative order-2 aspect-square overflow-hidden md:order-1 ${cardRadius}`}>
              <HomeImage src={IMAGES.virtualCall} alt="Customer on a video call with a jewellery advisor" sizes="(max-width: 768px) 100vw, 50vw" />
            </div>
            <div className="order-1 flex flex-col items-center justify-center py-10 text-center md:order-2 md:py-0">
              <h2 className={`${serif} text-[clamp(28px,2.5vw,44px)] font-normal leading-none tracking-[-0.01em] text-[#000d0f]`}>Book a Virtual Call With Your Advisor</h2>
              <p className="mt-4 max-w-[560px] text-[16px] leading-[1.6] text-[#000d0f] md:text-[18px]">
                Not sure where to start? In a relaxed 30 minute video call, our advisors will help you compare diamonds and
                settings to find the piece that fits your style, budget and occasion.
              </p>
              <a href="#" className={`${textLink} mt-5`}>Schedule Your Call</a>
            </div>
          </div>
        </section>

        {/* 12. Reviews (sample content, see data.ts) */}
        <ReviewsSection title="Loved by Our Customers" />

        {/* 13. FAQ */}
        <section className={`bg-[#fdf8f5] py-10 md:py-14 ${blockTopRadius}`}>
          <div className={container}>
            <h2 className={`${sectionTitle} mb-8`}>Everything you want to know about NVision</h2>
            <div className="rounded-[20px] border border-[#f0e6df] bg-[#fdf8f5] px-5 py-4 md:px-10 md:py-6">
              {FAQS.map((f, i) => (
                <details key={f.q} className={`group ${i > 0 ? "border-t border-[#e6e1dd]" : ""}`}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 [&::-webkit-details-marker]:hidden">
                    <span className={`${serif} text-[17px] font-medium leading-[1.25] tracking-[-0.01em] text-[#000d0f] md:text-[19.2px]`}>{f.q}</span>
                    <PlusIcon className="h-4 w-4 shrink-0 transition-transform duration-300 group-open:rotate-45" />
                  </summary>
                  <p className="pb-6 pr-10 text-[14px] leading-[1.6] text-[#000d0f]">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
    </SiteShell>
  );
}
