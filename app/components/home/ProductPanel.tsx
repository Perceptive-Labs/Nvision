"use client";

import { useState, useSyncExternalStore } from "react";
import {
  ArrowRight,
  CalendarIcon,
  CheckBadgeIcon,
  DiamondIcon,
  FacebookIcon,
  MailIcon,
  PinterestIcon,
  PlusIcon,
  RulerIcon,
  StarIcon,
  VideoIcon,
  WhatsappIcon,
} from "./Icons";
import { CONTACT, PRODUCT_PAGE as PP, type Product, type ProductKind } from "./data";
import { ButtonFill } from "./ButtonFill";
import { btnLabel, serif } from "./styles";

const inr = new Intl.NumberFormat("en-IN");
// PLACEHOLDER rating shown on every product until real reviews are connected.
const SAMPLE_RATING = 4.8;

const noopSubscribe = () => () => {};
const estimatedDelivery = () => {
  const d = new Date();
  d.setDate(d.getDate() + PP.deliveryDays);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
};

function OptionGroup({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <p className="mb-2.5 text-[14px] text-[#171717]">
        {label}: <span className="font-medium">{value}</span>
      </p>
      <div className="flex flex-wrap gap-2.5">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            onClick={() => onChange(o)}
            aria-pressed={o === value}
            className={`h-10 min-w-[52px] rounded-[8px] border px-3 text-[12px] font-medium transition-colors ${
              o === value
                ? "border-[#000d0f] text-[#000d0f] ring-1 ring-[#000d0f]"
                : "border-[#e2e2e2] text-[#555] hover:border-[#999]"
            }`}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

function RatingRing({ label, value }: { label: string; value: number }) {
  const r = 17;
  const c = 2 * Math.PI * r;
  return (
    <div className="flex items-center gap-2">
      <div className="relative h-10 w-10 shrink-0">
        <svg viewBox="0 0 40 40" className="h-full w-full -rotate-90" aria-hidden>
          <circle cx="20" cy="20" r={r} fill="none" stroke="#e6efe9" strokeWidth="3" />
          <circle
            cx="20"
            cy="20"
            r={r}
            fill="none"
            stroke="#2f9e5b"
            strokeWidth="3"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - value / 5)}
            strokeLinecap="round"
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-[11px] font-extrabold text-[#171717]">{value}</span>
      </div>
      <div className="leading-tight">
        <p className="text-[11px] font-semibold leading-[1.1] text-[#171717]">{label}</p>
        <p className="text-[9px] text-[#777]">Rating {value}/5</p>
      </div>
    </div>
  );
}

function Accordion({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details open={open} className="group border-b border-[#e6e6e6]">
      <summary className="flex cursor-pointer list-none items-center justify-between py-5 text-[14px] font-medium text-[#171717] [&::-webkit-details-marker]:hidden">
        {title}
        <PlusIcon className="h-4 w-4 transition-transform duration-300 group-open:rotate-45" />
      </summary>
      <div className="pb-6 text-[12px] leading-[1.6] text-[#555]">{children}</div>
    </details>
  );
}

export function ProductPanel({ product, kind }: { product: Product; kind: ProductKind }) {
  const gold = product.gold === true;
  const purities = gold ? PP.goldPurities : PP.purities;
  const [purity, setPurity] = useState(purities[0]);
  const [center, setCenter] = useState(PP.centerSizes[0]);
  const [size, setSize] = useState("12");
  const [metal, setMetal] = useState(0);
  const [showBreakup, setShowBreakup] = useState(false);
  const [pincode, setPincode] = useState("");
  const [pinMsg, setPinMsg] = useState("");

  // Computed on the client only, so the prerendered page never shows a stale date.
  const eta = useSyncExternalStore(noopSubscribe, estimatedDelivery, () => "");

  const price =
    product.price === null
      ? null
      : gold
        ? Math.round(product.price * PP.goldPurityFactor[purity])
        : Math.round(product.price * PP.purityFactor[purity] * PP.centerFactor[center]);

  // Illustrative split for the breakup popover.
  const breakup =
    price === null
      ? []
      : gold
        ? [
            { label: "Gold", value: Math.round(price * 0.85) },
            { label: "Making charges", value: Math.round(price * 0.121) },
            { label: "GST (3%)", value: price - Math.round(price * 0.85) - Math.round(price * 0.121) },
          ]
        : [
          { label: "Gold", value: Math.round(price * 0.42) },
          { label: "Diamonds", value: Math.round(price * 0.4) },
          { label: "Making charges", value: Math.round(price * 0.152) },
          { label: "GST (3%)", value: price - Math.round(price * 0.42) - Math.round(price * 0.4) - Math.round(price * 0.152) },
        ];

  const sku = gold ? `NV-${product.id.toUpperCase()}-${purity}` : `NV-${product.id.toUpperCase()}-${purity}-${center}`;
  const trustBadges = gold ? PP.trustBadges.filter((b) => b !== "IGI Certified") : PP.trustBadges;

  return (
    <div>
      <h1 className={`${serif} text-[clamp(28px,2.5vw,44px)] font-normal leading-none tracking-[-0.01em] text-[#000d0f]`}>
        {product.name}
      </h1>

      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          {price === null ? (
            <p className="text-[22px] text-[#01414b]">Ask For Price</p>
          ) : (
            <p className="text-[22px] text-[#01414b]">Rs. {inr.format(price)}</p>
          )}
          <p className="mt-0.5 text-[11px] leading-[1.3] text-[#777]">MRP incl. of all taxes</p>
        </div>
        {price !== null && (
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowBreakup((v) => !v)}
              className="rounded-[4px] border border-[#e9b9a6] bg-[#fdf3ef] px-2.5 py-1.5 text-[14px] font-medium text-[#a0503a]"
            >
              + Price Breakup
            </button>
            {showBreakup && (
              <div className="absolute right-0 top-full z-20 mt-2 w-60 rounded-[10px] border border-[#eee] bg-white p-4 text-[12px] shadow-lg">
                {breakup.map((b) => (
                  <div key={b.label} className="flex justify-between py-1 text-[#444]">
                    <span>{b.label}</span>
                    <span>Rs. {inr.format(b.value)}</span>
                  </div>
                ))}
                <div className="mt-2 flex justify-between border-t border-[#eee] pt-2 font-semibold text-[#171717]">
                  <span>Total</span>
                  <span>Rs. {inr.format(price)}</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-3 flex items-center gap-2 text-[14px] leading-[1.25] text-[#555]">
        <span className="flex gap-0.5 text-[#f59e0b]">
          {Array.from({ length: 5 }, (_, i) => (
            <StarIcon key={i} className="h-3.5 w-3.5" />
          ))}
        </span>
        {SAMPLE_RATING} / 5
      </div>

      {product.tryOn && (
        <button type="button" className="mt-5 w-full rounded-[8px] bg-[#0f3a36] py-3.5 text-[14px] font-semibold text-white transition-opacity hover:opacity-90">
          Virtual Try-On
        </button>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {trustBadges.map((b) => (
          <span key={b} className="inline-flex items-center gap-1.5 rounded-full bg-[#f3f6f4] px-3 py-1.5 text-[11px] font-medium text-[#2d4a40]">
            <CheckBadgeIcon className="h-3.5 w-3.5 text-[#2f9e5b]" />
            {b}
          </span>
        ))}
      </div>

      <div className="mt-5 flex items-center gap-4 text-[14px] text-[#171717]">
        Share:
        {[FacebookIcon, PinterestIcon, WhatsappIcon, MailIcon].map((Icon, i) => (
          <a key={i} href="#" aria-label="Share" className="text-[#171717] hover:opacity-70">
            <Icon className="h-4 w-4" />
          </a>
        ))}
      </div>

      {/* Customize box */}
      <div className="relative mt-8 rounded-[14px] border border-[#e6e6e6] px-5 pb-6 pt-8">
        <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full border border-[#2f9e5b]/40 bg-[#eaf6ef] px-4 py-1 text-[12px] text-[#1f6b40]">
          Customize
        </span>
        <div className="space-y-6">
          <OptionGroup label="Purity" value={purity} options={purities} onChange={setPurity} />
          {!gold && (
            <OptionGroup label="Center Diamond Size" value={center} options={PP.centerSizes} onChange={setCenter} />
          )}
          {kind === "ring" && (
            <div>
              <div className="mb-2.5 flex items-center justify-between text-[14px] text-[#171717]">
                <label htmlFor="ring-size">Size</label>
                <a href="#" className="inline-flex items-center gap-1.5 text-[12px] text-[#01414b] underline">
                  <RulerIcon className="h-3.5 w-3.5" />
                  Size chart
                </a>
              </div>
              <select
                id="ring-size"
                value={size}
                onChange={(e) => setSize(e.target.value)}
                className="h-11 w-full rounded-[8px] border border-[#e2e2e2] bg-white px-3 text-[13px] outline-none focus:border-[#000d0f]"
              >
                {PP.ringSizes.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <p className="mt-2 text-[10px] leading-[1.6] text-[#888]">Price and weight will change as per the size.</p>
            </div>
          )}
          <div>
            <p className="mb-2.5 text-[14px] text-[#171717]">
              Metal Type: <span className="font-medium">{PP.metals[metal].name}</span>
            </p>
            <div className="flex gap-3">
              {PP.metals.map((m, i) => (
                <button
                  key={m.name}
                  type="button"
                  aria-label={m.name}
                  aria-pressed={i === metal}
                  onClick={() => setMetal(i)}
                  className={`h-10 w-10 rounded-full p-[3px] ${i === metal ? "ring-1 ring-[#000d0f]" : ""}`}
                >
                  <span className="block h-full w-full rounded-full" style={{ background: m.swatch }} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <button type="button" className="group/btn relative isolate flex justify-center overflow-hidden rounded-full border border-[#000d0f] bg-[#000d0f] py-3.5 text-[clamp(14px,0.904vw,17px)] text-white">
          <ButtonFill className="bg-white" />
          <span className={`${btnLabel} pointer-fine:group-hover/btn:text-[#000d0f]`}>Begin my order</span>
        </button>
        <a
          href={CONTACT.whatsappHref}
          className="group/btn relative isolate flex justify-center overflow-hidden rounded-full border border-[#0f3a36] bg-[#0f3a36] py-3.5 text-[14px] font-semibold text-white"
        >
          <ButtonFill className="bg-white" />
          <span className={`${btnLabel} pointer-fine:group-hover/btn:text-[#0f3a36]`}>
            <WhatsappIcon className="h-4 w-4" />
            WhatsApp Us
          </span>
        </a>
      </div>

      {/* Delivery */}
      <div className="mt-6">
        <p className="flex items-center gap-2 text-[12px] text-[#555]">
          <CalendarIcon className="h-4 w-4" />
          Estimated Delivery: <span className="font-semibold text-[#171717]">{eta || "..."}</span>
        </p>
        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            setPinMsg(/^\d{6}$/.test(pincode) ? "Delivery available to this pincode." : "Please enter a valid 6 digit pincode.");
          }}
        >
          <label htmlFor="pincode" className="sr-only">Pincode</label>
          <input
            id="pincode"
            inputMode="numeric"
            maxLength={6}
            value={pincode}
            onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
            placeholder="Enter your pincode"
            className="h-11 min-w-0 flex-1 rounded-[6px] border border-[#e2e2e2] px-3 text-[13px] outline-none focus:border-[#000d0f]"
          />
          <button type="submit" className="h-11 rounded-[6px] bg-[#000d0f] px-5 text-[14px] text-white">
            Check
          </button>
        </form>
        {pinMsg && <p className="mt-2 text-[12px] text-[#01414b]">{pinMsg}</p>}
      </div>

      <div className="mt-6 flex items-center justify-between gap-4 rounded-[10px] bg-[#eaf6ef] px-5 py-4">
        <div className="flex items-center gap-3 text-[12px] font-medium text-[#1f4d3a]">
          <VideoIcon />
          Book your private video consultation
        </div>
        <a href="#" className="shrink-0 text-[13px] font-medium text-[#1f6b40] underline">
          Schedule Now!
        </a>
      </div>

      {!gold && (
        <a href="#" className="mt-4 flex items-center justify-between gap-4 rounded-[10px] border border-[#e6e6e6] px-5 py-4 transition-colors hover:border-[#bbb]">
          <div>
            <p className={`${serif} flex items-center gap-2 text-[18px] font-medium leading-[1.3] text-[#171717]`}>
              <DiamondIcon className="h-4 w-4" />
              Pick a Unique Diamond
            </p>
            <p className="mt-1 text-[12px] leading-[1.2] text-[#777]">Explore rare diamonds crafted to make every design extraordinary.</p>
          </div>
          <ArrowRight />
        </a>
      )}

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {PP.ratings.map((r) => (
          <RatingRing key={r.label} label={r.label} value={r.value} />
        ))}
      </div>

      <div className="mt-8 border-t border-[#e6e6e6]">
        <Accordion title="Product Information" open>
          {gold ? (
            <p>
              The {product.name} is made in solid {purity} {PP.metals[metal].name.toLowerCase()}, BIS hallmarked with HUID for
              guaranteed purity. Finished and polished by hand in our Mumbai workshop, with no stones, so it is made to be worn
              every day.
            </p>
          ) : (
            <p>
              The {product.name} is crafted in BIS hallmarked {purity} {PP.metals[metal].name.toLowerCase()} and set with
              natural or lab grown diamonds of your choice. Every stone is hand-selected for brilliance and set by our artisans so the piece
              looks as good in ten years as it does today.
            </p>
          )}
        </Accordion>
        <Accordion title="Payments & Shipping" open>
          <p className="mb-2 font-medium text-[#171717]">Payments</p>
          <ul className="mb-4 list-disc space-y-1.5 pl-5">
            {PP.payments.map((t) => <li key={t}>{t}</li>)}
          </ul>
          <p className="mb-2 font-medium text-[#171717]">Shipping & Delivery</p>
          <ul className="list-disc space-y-1.5 pl-5">
            {PP.shipping.map((t) => <li key={t}>{t}</li>)}
          </ul>
        </Accordion>
        <Accordion title="Product Origin & Manufacturer">
          <ul className="space-y-1.5">
            {PP.origin.map((t) => <li key={t}>{t}</li>)}
          </ul>
        </Accordion>
      </div>
      <p className="mt-5 text-[12px] text-[#555]">
        <span className="font-semibold text-[#171717]">SKU:</span> {sku}
      </p>
    </div>
  );
}
