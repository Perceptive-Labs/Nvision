"use client";

import { useState } from "react";
import { ButtonFill } from "./ButtonFill";
import { CarouselArrows, CarouselTrack, useCarousel } from "./Carousel";
import { ProductCard } from "./ProductCard";
import { OCCASIONS, PRODUCTS } from "./data";
import { btnLabel, noScrollbar } from "./styles";

export function OccasionTabs() {
  const [active, setActive] = useState(0);
  const c = useCarousel([active]);
  const items = OCCASIONS[active].products
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter((p) => p !== undefined);

  return (
    <>
      <div className="mb-8 flex items-center justify-between gap-6">
        <div role="tablist" className={`flex gap-2 overflow-x-auto ${noScrollbar}`}>
          {OCCASIONS.map((o, i) => (
            <button
              key={o.label}
              role="tab"
              type="button"
              aria-selected={i === active}
              onClick={() => setActive(i)}
              className={`group/btn relative isolate shrink-0 overflow-hidden rounded-full after:hidden! px-5 py-3.5 text-[14px] leading-none transition-colors md:px-[22px] md:py-[17px] md:text-[clamp(14px,0.904vw,17px)] ${
                i === active
                  ? "bg-[#000d0f] text-[#ffddbf]"
                  : "bg-[#f5f5f5] text-[#000d0f]"
              }`}
            >
              {i !== active && <ButtonFill className="bg-[#000d0f]" />}
              <span className={`${btnLabel} ${i !== active ? "pointer-fine:group-hover/btn:text-[#ffddbf]" : ""}`}>{o.label}</span>
            </button>
          ))}
        </div>
        <CarouselArrows canPrev={c.canPrev} canNext={c.canNext} onPrev={c.prev} onNext={c.next} />
      </div>
      <CarouselTrack trackRef={c.trackRef}>
        {items.map((p) => (
          <div key={p.id} className="w-[62%] shrink-0 snap-start sm:w-[40%] lg:w-[calc((100%-80px)/5)]">
            <ProductCard product={p} />
          </div>
        ))}
      </CarouselTrack>
    </>
  );
}
