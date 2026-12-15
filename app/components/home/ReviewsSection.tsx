import { Carousel } from "./Carousel";
import { HomeImage } from "./HomeImage";
import { StarIcon } from "./Icons";
import { IMAGES, REVIEWS } from "./data";
import { container, sectionTitle } from "./styles";

/** Review cards: customer testimonials, see REVIEWS in data.ts. */
export function ReviewsSection({
  title,
  withPhotos = false,
}: {
  title?: string;
  withPhotos?: boolean;
}) {
  return (
    <section className="py-16 md:py-[72px]">
      <div className={container}>
        <Carousel reveal={false} title={title ? <h2 className={sectionTitle}>{title}</h2> : <span />}>
          {REVIEWS.map((r, i) => (
            <article
              key={r.name}
              className="flex w-[calc((100%-16px)/1.5)] shrink-0 snap-start flex-col rounded-[12px] bg-[#f0f0f0] p-4 sm:w-[45%] lg:w-[calc((100%-100px)/6)]"
            >
              {withPhotos && (
                <div className="relative mb-4 aspect-square overflow-hidden rounded-[8px] bg-[#0b0b0b]">
                  <HomeImage
                    src={IMAGES.products[i % IMAGES.products.length]}
                    alt={`Photo shared by ${r.name}`}
                    tone="dark"
                    sizes="(max-width: 768px) 75vw, 16vw"
                  />
                </div>
              )}
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#01414b] text-[13px] font-medium text-white">
                  {r.name[0]}
                </span>
                <span className="text-[14px] font-semibold leading-[1.2] text-[#111]">{r.name}</span>
              </div>
              <div className="mt-3 flex gap-0.5 text-[#f59e0b]">
                {Array.from({ length: 5 }, (_, s) => (
                  <StarIcon key={s} />
                ))}
              </div>
              <p className="mt-3 line-clamp-2 text-[14px] leading-[1.5] text-[#000d0f]">{r.text}</p>
              <button type="button" className="mt-4 rounded-[6px] bg-white py-2 text-[13px] text-[#111]">
                View Review
              </button>
            </article>
          ))}
        </Carousel>
      </div>
    </section>
  );
}
