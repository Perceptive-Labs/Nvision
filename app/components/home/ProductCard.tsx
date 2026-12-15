import { ProductCardMedia } from "./ProductCardMedia";
import { CameraIcon } from "./Icons";
import Link from "next/link";
import { IMAGES, productHref, type Product } from "./data";
import { cardRadius } from "./styles";

const inr = new Intl.NumberFormat("en-IN");

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={productHref(product)} className="group block">
      <div className={`relative aspect-[4/5] overflow-hidden bg-[#0b0b0b] ${cardRadius}`}>
        <ProductCardMedia
          main={IMAGES.products[product.image]}
          hover={IMAGES.productHover[product.image]}
          alt={product.name}
        />
        {product.tryOn && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-[#ffddbf] px-3 py-1.5 text-[12px] font-semibold leading-none tracking-[0.02em] text-[#ffddbf]">
            <CameraIcon className="h-3 w-3" />
            Try On
          </span>
        )}
        <span className="pointer-events-none absolute bottom-10 left-1/2 -translate-x-1/2 translate-y-2 whitespace-nowrap rounded-full bg-[#000d0f]/90 px-5 py-3 text-[clamp(14px,0.904vw,17px)] leading-none text-[#ffddbf] opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          View product
        </span>
      </div>
      <div className="px-2 pt-4 text-center">
        <h3 className="line-clamp-2 text-[14px] leading-[1.25] text-[#000d0f]">{product.name}</h3>
        <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
          {product.price === null ? (
            <span className="inline-block rounded-[3px] border border-[#01414b]/50 bg-[#01414b]/5 px-1.5 py-0.5 text-[16px] leading-none text-[#0f4d4b]">
              Ask For Price
            </span>
          ) : (
            <p className="text-[14px] leading-none text-[#01414b]">
              <span className="text-[0.8em]">From </span>Rs. {inr.format(product.price)}
            </p>
          )}
          {product.badge && (
            <span className="whitespace-nowrap rounded-full bg-[#315c56]/10 px-2 py-[3px] text-[10px] font-semibold leading-none tracking-[0.4px] text-[#315c56]">
              {product.badge}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
