// Shared design tokens for the marketing homepage.
// Colours are taken from the reference theme: near-black ink, peach accent, teal price.
export const C = {
  ink: "#000d0f",
  text: "#171717",
  peach: "#ffddbf",
  teal: "#01414b",
  shapeLine: "#c49a7e",
  soft: "#fafafa",
  blush: "#fdf8f5",
  footer: "#171717",
  footerAlt: "#1f1f1f",
} as const;

// Full-width layout: content runs edge to edge with a small side gutter.
export const container = "w-full px-4 md:px-6";
export const serif = "font-(family-name:--font-amiri)";
export const sectionTitle = `${serif} text-[clamp(28px,2.5vw,44px)] leading-[1.4] tracking-[-0.01em] text-[#000d0f] font-normal`;
export const cardRadius = "rounded-[clamp(10px,1.053vw,20px)]";
export const blockTopRadius = "rounded-t-[27px]";

// Pill button. Pair with <ButtonFill/> as first child and wrap the label in
// `btnLabel`, so the reference site's rising-oval hover fill plays.
export const pillOutline =
  "group/btn relative isolate inline-flex items-center overflow-hidden rounded-full border border-current px-[26px] py-[18px] text-[clamp(14px,0.904vw,17px)] leading-none";
/** Label inside a ButtonFill button: sits above the fill, recolours just after it starts. */
export const btnLabel =
  "relative z-[1] inline-flex items-center gap-2 transition-colors delay-100 duration-500 ease-[cubic-bezier(0.3,1,0.3,1)]";
/** Underlined text link: the line retracts to the right on hover and redraws from the left. */
export const textLink =
  "inline-block bg-[linear-gradient(currentColor,currentColor)] bg-no-repeat bg-[length:100%_1px] bg-[position:0%_100%] pb-0.5 text-[14px] text-[#000d0f] transition-[background-size,color] duration-500 ease-[cubic-bezier(0.3,1,0.3,1)] pointer-fine:hover:bg-[length:0%_1px] pointer-fine:hover:bg-[position:100%_100%]";
export const noScrollbar =
  "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
