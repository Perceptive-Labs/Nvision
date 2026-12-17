import Image from "next/image";

type Props = {
  src?: string;
  alt: string;
  sizes: string;
  className?: string;
  preload?: boolean;
  /** Must be listed in images.qualities in next.config.ts. */
  quality?: number;
  /** Placeholder tone shown while no photo is set. */
  tone?: "dark" | "light";
};

/**
 * Fills its (relative) parent. When no src is configured yet it renders a
 * neutral gradient so the layout still reads correctly.
 */
export function HomeImage({
  src,
  alt,
  sizes,
  className = "",
  preload,
  quality,
  tone = "light",
}: Props) {
  if (!src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`absolute inset-0 flex items-center justify-center ${
          tone === "dark"
            ? "bg-[radial-gradient(circle_at_50%_45%,#3a3a3a_0%,#0b0b0b_70%)] text-white/25"
            : "bg-[linear-gradient(135deg,#f6f1ec_0%,#ece4dc_100%)] text-[#c49a7e]/60"
        } ${className}`}
      >
        <svg viewBox="0 0 64 64" className="h-1/5 max-h-16 w-1/5 max-w-16" fill="none" stroke="currentColor" strokeWidth="1.2">
          <path d="M14 24 22 14h20l8 10-18 26Z" />
          <path d="M14 24h36M22 14l10 10 10-10M26 24l6 26 6-26" />
        </svg>
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      preload={preload}
      quality={quality}
      className={`object-cover ${className}`}
    />
  );
}
