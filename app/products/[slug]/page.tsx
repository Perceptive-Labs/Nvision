import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ButtonFill } from "../../components/home/ButtonFill";
import { Carousel } from "../../components/home/Carousel";
import { HomeImage } from "../../components/home/HomeImage";
import { ArrowRight, PlayIcon } from "../../components/home/Icons";
import { ProductCard } from "../../components/home/ProductCard";
import { ProductPanel } from "../../components/home/ProductPanel";
import { ReviewsSection } from "../../components/home/ReviewsSection";
import { SiteShell } from "../../components/home/SiteShell";
import {
  IMAGES,
  PRODUCTS,
  getProductBySlug,
  productKind,
  productSlug,
} from "../../components/home/data";
import { btnLabel, cardRadius, container, sectionTitle, serif } from "../../components/home/styles";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: productSlug(p) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = getProductBySlug((await params).slug);
  if (!product) return { title: "Product not found | NVision" };
  return {
    title: `${product.name} | NVision`,
    description: `${product.name} with natural or lab grown diamonds in BIS hallmarked gold.`,
  };
}

const PROMISES = [
  ["Digital-First,", "Direct from Source"],
  ["Always", "Certified"],
  ["Experienced", "Gemmologists"],
  ["Exceptional Value", "for Money"],
];

export default function ProductPage({ params }: Props) {
  // The shell (header, footer) renders instantly; product content streams in.
  return (
    <SiteShell footerBg="bg-[#000d0f]">
      <Suspense fallback={<ProductSkeleton />}>
        <ProductContent params={params} />
      </Suspense>
    </SiteShell>
  );
}

function ProductSkeleton() {
  return (
    <div className={`${container} grid animate-pulse gap-10 pb-16 pt-8 md:pt-12 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-16`}>
      <div className="grid grid-cols-2 gap-4">
        {Array.from({ length: 4 }, (_, k) => (
          <div key={k} className={`aspect-square bg-[#f2f2f2] ${cardRadius}`} />
        ))}
      </div>
      <div className="space-y-4">
        <div className="h-10 w-3/4 rounded bg-[#f2f2f2]" />
        <div className="h-6 w-1/3 rounded bg-[#f2f2f2]" />
        <div className="h-12 w-full rounded bg-[#f2f2f2]" />
      </div>
    </div>
  );
}

async function ProductContent({ params }: Props) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const kind = productKind(product);
  const i = PRODUCTS.indexOf(product);
  const related = [...PRODUCTS.slice(i + 1), ...PRODUCTS.slice(0, i)].slice(0, 8);

  return (
    <>
      {/* Gallery + purchase panel */}
      <section className="pb-16 pt-8 md:pt-12">
        <div className={`${container} grid gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-16`}>
          <div className={`relative aspect-square w-full overflow-hidden bg-[#0b0b0b] lg:sticky lg:top-[110px] lg:self-start ${cardRadius}`}>
            <HomeImage
              src={IMAGES.products[product.image]}
              alt={product.name}
              tone="dark"
              sizes="(max-width: 1024px) 100vw, 55vw"
              preload
            />
          </div>
          <div className="lg:sticky lg:top-[110px] lg:self-start">
            <ProductPanel product={product} kind={kind} />
          </div>
        </div>
      </section>

      {/* You may also like */}
      <section className="py-12 md:py-16">
        <div className={container}>
          <Carousel title={<h2 className={sectionTitle}>You may also like</h2>}>
            {related.map((p) => (
              <div key={p.id} className="w-[62%] shrink-0 snap-start sm:w-[40%] lg:w-[calc((100%-60px)/4)]">
                <ProductCard product={p} />
              </div>
            ))}
          </Carousel>
        </div>
      </section>

      <ReviewsSection title="Real Stories, Real Sparkle" withPhotos />

      {/* Customize CTA */}
      <section className="py-16 md:py-[72px]">
        <div className={`${container} grid items-center gap-10 md:grid-cols-2 md:gap-16`}>
          <div className={`relative aspect-[4/5] overflow-hidden bg-[#0b0b0b] md:aspect-[5/6] ${cardRadius}`}>
            <HomeImage src={IMAGES.customDesign} alt="Jeweller crafting a custom ring" tone="dark" sizes="(max-width: 768px) 100vw, 45vw" />
            <span className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#000d0f] shadow">
              <PlayIcon />
            </span>
          </div>
          <div>
            <h2 className={`${serif} text-[clamp(28px,2.4vw,40px)] font-normal leading-[1.25]`}>
              Have a Design in Mind? Let&apos;s Customize!
            </h2>
            <p className="mt-4 max-w-[560px] text-[14px] leading-[1.7] text-[#171717]">
              Tell your own story with our custom jewellery service. From the diamond to the setting, shape every detail
              with our designers and we will handcraft a piece that is entirely yours.
            </p>
            <a
              href="#"
              className="group/btn relative isolate mt-7 inline-flex items-center overflow-hidden rounded-full border border-[#000d0f] bg-[#000d0f] px-7 py-4 text-[15px] leading-none text-white"
            >
              <ButtonFill className="bg-white" />
              <span className={`${btnLabel} pointer-fine:group-hover/btn:text-[#000d0f]`}>
                Customize Now
                <ArrowRight />
              </span>
            </a>
          </div>
        </div>
      </section>

      {/* Putting You First */}
      <section className="bg-[#000d0f] py-16 text-white md:py-24">
        <div className={`${container} text-center`}>
          <h2 className={`${serif} text-[clamp(32px,3vw,50px)] font-normal italic`}>Putting You First</h2>
          <p className="mx-auto mt-4 max-w-[620px] text-[14px] leading-[1.7] text-white/85">
            Every piece we make starts with you. We are here to help you celebrate your story with jewellery that is
            honest, certified and made to last.
          </p>
          <div className="mt-12 grid sm:grid-cols-2">
            {PROMISES.map(([a, b], k) => (
              <div
                key={a}
                className={`px-6 py-12 ${k % 2 === 0 ? "sm:border-r" : ""} ${k < 2 ? "border-b" : ""} border-white/15`}
              >
                <p className={`${serif} text-[clamp(22px,1.8vw,30px)] leading-[1.3]`}>
                  {a}
                  <br />
                  {b}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
