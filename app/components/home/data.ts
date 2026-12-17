// ---------------------------------------------------------------------------
// All homepage content lives here: copy, products, links and image URLs.
// Anything marked PLACEHOLDER must be replaced with real NVision details
// before launch.
// ---------------------------------------------------------------------------

/** Image slots. Leave a value empty ("") to show the neutral placeholder. */
// Free-licence stock photos from Unsplash (https://unsplash.com/license).
// Swap for NVision's own product photography when available.
const u = (id: string) => `https://images.unsplash.com/photo-${id}`;

export const IMAGES = {
  hero: u("1605100804763-247f67b3557e"),
  company: [
    u("1780250784120-c83d1bbbebe8"),
    u("1633934542430-0905ccb5f050"),
    u("1762505464446-c0760d740aee"),
    u("1743264385411-57c883bdc0ea"),
    u("1481980235850-66e47651e431"),
    u("1585960622850-ed33c41d6418"),
    u("1744822220368-c380740bfc7f"),
  ],
  products: [
    u("1677045419454-e8b201856472"),
    u("1605100804567-1ffe942b5cd6"),
    u("1607703829739-c05b7beddf60"),
    u("1613945407943-59cd755fd69e"),
    u("1747116404311-55f8d8944e83"),
    u("1735480165343-96034e9528f9"),
    u("1724937721228-f7bf3df2a4d8"),
    u("1589674781759-c21c37956a44"),
    u("1598560917505-59a3ad559071"),
    u("1512163143273-bde0e3cc7407"),
    u("1550368566-f9cc32d7392d"),
    u("1768423685978-42fe24ec39a0"),
    u("1769151591224-2eee6793b885"),
    u("1693213085235-ea6deadf8cee"),
    u("1589128777073-263566ae5e4d"),
    u("1602173574767-37ac01994b2a"),
    u("1543294001-f7cd5d7fb516"),
    u("1588814096146-e7c56156f9f8"),
    // Plain gold pieces (p19-p22)
    u("1567523977592-7959bc5df51e"),
    u("1617038220319-276d3cfab638"),
    u("1787769499628-cc33a6c79ad9"),
    u("1721807550979-6e662d370e92"),
  ],
  // Second photo per product, shown when its card is hovered (same order as
  // products). Mostly worn / lifestyle shots; similar pieces, not identical.
  productHover: [
    u("1695585717983-53e9d69f2ab8"),
    u("1720086171716-5ca9ac60bbb0"),
    u("1600143674013-a690b5d25104"),
    u("1529519195486-16945f0fb37f"),
    u("1720086154258-8e665220b94a"),
    u("1783702722931-52287b52e1ba"),
    u("1762505464426-7467c051ea76"),
    u("1696774665695-2f237304c3b0"),
    u("1616294208582-c2a6d73b467b"),
    u("1559006864-38a01f201f95"),
    u("1673385890456-c50405156d19"),
    u("1512217358397-b68c2bc84682"),
    u("1794905039155-3edfa77bdc76"),
    u("1573717008136-5a9f0820e8bf"),
    u("1618903608417-fa1c1ea7985f"),
    u("1740567389909-b36e9cadbef9"),
    u("1717605877844-b506a1f5b914"),
    u("1631897817977-a1005c199b36"),
    u("1780624195552-7dd4c2bd12d1"),
    u("1671644730555-916aa8d8157f"),
    u("1740567177735-b3a751eb3891"),
    u("1633810542706-90e5ff7557be"),
  ],
  categories: {
    rings: u("1762505464779-17f78cbfa8b4"),
    earrings: u("1588444650733-d0767b753fc8"),
    necklaces: u("1588444837495-c6cfeb53f32d"),
    bracelets: u("1786052347285-3ad7f12c738f"),
    mens: u("1622398925373-3f91b1e275f5"),
  },
  stackProduct: u("1589674668791-4889d2bba4c6"),
  stackModel: u("1762505464529-1a37df13674f"),
  collections: [
    u("1529634597503-139d3726fed5"),
    u("1598560917807-1bae44bd2be8"),
    u("1499899833954-5ecd9439d17f"),
    u("1719924998065-0c60e329ef58"),
    u("1627293509201-cd0c780043e6"),
    u("1654699643507-3047b3e07045"),
    u("1739387162197-71d328b78987"),
    u("1553915632-175f60dd8e36"),
  ],
  customDesign: u("1772442125263-c9dd28bbd938"),
  virtualCall: u("1758876201450-cf77ab8b95bc"),
};

// Contact details from NVision Diamjewel LLP's website (nvisiondiamjewel.co.in).
// PLACEHOLDER: WhatsApp number and Instagram handle still to be confirmed.
export const CONTACT = {
  company: "NVision Diamjewel LLP",
  phone: "+91-22-46075858",
  phoneHref: "tel:+912246075858",
  whatsappHref: "#",
  email: "nvisiondiamjewel@gmail.com",
  address: [
    "NVision Diamjewel LLP",
    "1503, 15th Floor, Magic Square",
    "Off. Poddar Road, Opp. ICICI Bank, Malad East",
    "Mumbai, Maharashtra - 400097",
  ],
  instagramHandle: "@nvision.jewels",
};

export const ANNOUNCEMENT = "VISIT OUR MUMBAI STUDIO - MALAD EAST, BY APPOINTMENT";

export const NAV_LINKS = [
  { label: "Rings", href: "#" },
  { label: "Earrings", href: "#" },
  { label: "Mangalsutra", href: "#" },
  { label: "Bespoke", href: "#" },
  { label: "Gemstones", href: "#" },
  { label: "Diamonds", href: "#" },
];

export const HERO = {
  title: ["Forever Jewellery,", "Bespoke to Your Vision"],
  cta: "Explore Designs",
};

export type Product = {
  id: string;
  name: string;
  price: number | null; // null = "Ask For Price"
  badge?: string;
  tryOn?: boolean;
  image: number; // index into IMAGES.products
  gold?: boolean; // plain 22K BIS hallmarked gold, no diamonds
};

export const PRODUCTS: Product[] = [
  { id: "p1", name: "Round Solitaire Ring with Twisted Pavé Band", price: 42850, tryOn: true, image: 0 },
  { id: "p2", name: "Pear Diamond Chevron Ring in Rose Gold", price: 27990, badge: "BESTSELLER ✦", image: 1 },
  { id: "p3", name: "Marquise Diamond Ring with Vine Detailing", price: 48400, tryOn: true, image: 2 },
  { id: "p4", name: "Oval Diamond Ring with Marquise Side Stones", price: 31250, tryOn: true, image: 3 },
  { id: "p5", name: "Cushion Halo Ring with Hidden Diamond Gallery", price: null, tryOn: true, image: 4 },
  { id: "p6", name: "Classic 2 Carat Round Diamond Studs", price: 44900, image: 5 },
  { id: "p7", name: "Toi Et Moi Pear and Emerald Cut Pendant", price: 46700, badge: "NEW ✦", image: 6 },
  { id: "p8", name: "Three Stone Emerald Cut Diamond Ring", price: 54300, tryOn: true, image: 7 },
  { id: "p9", name: "Round Solitaire Pendant on Fine Chain", price: 21600, image: 8 },
  { id: "p10", name: "1 Carat Round Solitaire Engagement Ring", price: 48900, tryOn: true, image: 9 },
  { id: "p11", name: "Full Eternity Band with Round Diamonds", price: 29800, image: 10 },
  { id: "p12", name: "3 Carat Oval Diamond Statement Ring", price: 96500, tryOn: true, image: 11 },
  { id: "p13", name: "Hexagon Diamond Stud Earrings", price: 18450, badge: "NEW ✦", image: 12 },
  { id: "p14", name: "Leaf Cluster Diamond Drop Earrings", price: 39900, image: 13 },
  { id: "p15", name: "Cushion Halo Diamond Pendant", price: 16800, image: 14 },
  { id: "p16", name: "Classic Gold Link Bracelet", price: 34250, image: 15 },
  { id: "p17", name: "Trio Gold Stacking Rings with Diamonds", price: 26700, tryOn: true, image: 16 },
  { id: "p18", name: "Classic Solitaire on Pavé Band", price: 52300, tryOn: true, image: 17 },
  { id: "p19", name: "22K Gold Engraved Wedding Band", price: 24500, badge: "BIS HALLMARK", tryOn: true, image: 18, gold: true },
  { id: "p20", name: "22K Gold Polished Hoop Earrings", price: 18900, badge: "BIS HALLMARK", image: 19, gold: true },
  { id: "p21", name: "22K Gold Crossover Kada Bangle", price: 68400, badge: "BIS HALLMARK", image: 20, gold: true },
  { id: "p22", name: "22K Gold Curb Link Chain", price: 54800, badge: "BIS HALLMARK", image: 21, gold: true },
];

export type ProductKind = "ring" | "earrings" | "pendant" | "bracelet";

const KIND: Record<string, ProductKind> = {
  p6: "earrings",
  p7: "pendant",
  p9: "pendant",
  p13: "earrings",
  p14: "earrings",
  p15: "pendant",
  p16: "bracelet",
  p20: "earrings",
  p21: "bracelet",
  p22: "pendant",
};

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const productKind = (p: Product): ProductKind => KIND[p.id] ?? "ring";
export const productSlug = (p: Product) => slugify(p.name);
export const productHref = (p: Product) => `/products/${productSlug(p)}`;
export const getProductBySlug = (slug: string) => PRODUCTS.find((p) => productSlug(p) === slug);

// Shared product-page content. PLACEHOLDER policy text: confirm with the business.
export const PRODUCT_PAGE = {
  purities: ["9K", "14K", "18K"],
  purityFactor: { "9K": 1, "14K": 1.14, "18K": 1.28 } as Record<string, number>,
  // Plain gold pieces (Product.gold) are priced at 22K; 18K is cheaper.
  goldPurities: ["22K", "18K"],
  goldPurityFactor: { "22K": 1, "18K": 0.84 } as Record<string, number>,
  centerSizes: ["1ct", "2ct"],
  centerFactor: { "1ct": 1, "2ct": 1.85 } as Record<string, number>,
  ringSizes: Array.from({ length: 18 }, (_, i) => String(i + 5)),
  metals: [
    { name: "Yellow Gold", swatch: "linear-gradient(135deg,#f5e3a1,#d4af37 55%,#b8902a)" },
    { name: "Rose Gold", swatch: "linear-gradient(135deg,#f6d1bf,#d99a7e 55%,#b97a60)" },
    { name: "White Gold", swatch: "linear-gradient(135deg,#f4f4f4,#c9c9c9 55%,#9e9e9e)" },
  ],
  trustBadges: ["IGI Certified", "BIS Hallmarked", "Free Insured Shipping", "Secure Pay"],
  ratings: [
    { label: "Daily Wear", value: 4 },
    { label: "Durability", value: 5 },
    { label: "Exclusivity", value: 4 },
    { label: "Reworkability", value: 5 },
  ],
  deliveryDays: 21,
  payments: [
    "A 50% advance confirms made-to-order pieces; the balance is due before dispatch.",
    "Final prices may vary slightly with the actual gold weight and the gold rate on the day of billing.",
    "We accept UPI, cards, net banking and bank transfer.",
  ],
  shipping: [
    "Made-to-order pieces usually ship within 18 to 21 working days.",
    "Shipping is free and fully insured across India.",
    "International shipping is available on request; charges depend on the destination.",
  ],
  origin: [
    "Country of origin: India",
    "Designed and manufactured by NVision Diamjewel LLP, Malad East, Mumbai, Maharashtra - 400097.",
  ],
};

/** Instagram-style looks. `product` is an index into PRODUCTS; `spot` places the
 *  pulsing hotspot on the photo, in % from the left / top (default 50 / 55). */
export const COMPANY_POSTS: { caption: string; product: number; spot?: { x: number; y: number } }[] = [
  { caption: "Proposal day with our Oval Halo Solitaire", product: 3, spot: { x: 48, y: 52 } },
  { caption: "Unboxing the Pear Chevron Ring", product: 1, spot: { x: 40, y: 45 } },
  { caption: "Everyday sparkle: the Solitaire Pendant", product: 8, spot: { x: 58, y: 42 } },
  { caption: "Statement sparkle for the evening", product: 14, spot: { x: 43, y: 81 } },
  { caption: "Our Three Stone Ring at golden hour", product: 7, spot: { x: 48, y: 39 } },
  { caption: "Layered gold, worn every day", product: 6, spot: { x: 35, y: 52 } },
  { caption: "A pendant that steals the evening", product: 8, spot: { x: 52, y: 72 } },
];

export const CATEGORIES = [
  { key: "rings", label: "Rings", href: "#" },
  { key: "earrings", label: "Earrings", href: "#" },
  { key: "necklaces", label: "Mangalsutra & Pendants", href: "#" },
  { key: "bracelets", label: "Bracelets", href: "#" },
  { key: "mens", label: "Men's Rings", href: "#" },
] as const;

// What NVision does, shown in the scrolling strip (where the reference shows press logos).
export const TRUST_MARKS = [
  "Customised Diamond Jewellery",
  "Bespoke Jewellery",
  "Natural Diamonds & Solutions",
  "Lab Grown Diamonds & Solitaires",
  "Gemstones",
  "Customised Gemstone Jewellery",
  "Calibrated Shapes & Sizes in Diamonds",
  "BIS Hallmark Jewellery",
];

export const OCCASIONS: { label: string; products: string[] }[] = [
  { label: "Engagement", products: ["p1", "p10", "p2", "p3", "p5", "p12", "p4"] },
  { label: "Wedding Bands", products: ["p11", "p2", "p8", "p1", "p4"] },
  { label: "Dailywear", products: ["p6", "p9", "p7", "p11", "p2"] },
  { label: "Gifting", products: ["p9", "p6", "p7", "p2", "p11"] },
  { label: "Gold Jewellery", products: ["p19", "p20", "p21", "p22"] },
];

export const SHAPES = [
  "Round",
  "Radiant",
  "Oval",
  "Asscher",
  "Marquise",
  "Cushion",
  "Pear",
  "Princess",
  "Heart",
  "Emerald",
] as const;

export const COLLECTIONS = [
  { name: "All Rings", count: 240, tagline: "Browse every ring we make", featured: true },
  { name: "Lumière", count: 28, tagline: "Light, airy, open settings" },
  { name: "Vela", count: 14, tagline: "Sweeping curves, modern lines" },
  { name: "Halo", count: 36, tagline: "Hidden halos, extra brilliance" },
  { name: "Noor", count: 30, tagline: "Graceful, elegant, radiant" },
  { name: "Bloom", count: 40, tagline: "Floral motifs, classic twist" },
  { name: "Pure", count: 22, tagline: "Simple, subtle, timeless" },
  { name: "Edge", count: 26, tagline: "Bezel set, bold and different" },
];

// Customer testimonials published on NVision Diamjewel LLP's website.
export const REVIEWS = [
  { name: "Gurvinder Kapoor", text: "Exceptional quality! Every detail reflects a commitment to excellence. I'm beyond impressed with the performance and durability." },
  { name: "Bhagwan Singh", text: "Most trusted products at NVision Diamjewel LLP." },
  { name: "Dinesh Lodhi", text: "Remarkable innovation, ahead of its time." },
  { name: "Rajesh Veldandi", text: "The product exceeded my expectations. Quality and attention to detail are evident." },
  { name: "N Rathi", text: "Stellar quality evident in every detail." },
  { name: "Puneeth V", text: "An absolute game-changer! This product delivers on its promises and then some. The quality is impeccable." },
  { name: "Ashish", text: "They are the best manufacturer in the city, strongly recommended." },
  { name: "Samarth Grover", text: "This organization serves with great quality products at reasonable price, I am delighted." },
];

export const FAQS = [
  {
    q: "What does NVision make?",
    a: "We are a Mumbai based manufacturer, exporter and supplier of diamond jewellery, established in 2019. We make rings, earrings, bracelets, mangalsutra, nose pins and pendants, and supply natural diamonds, lab grown diamonds and solitaires, and gemstones.",
  },
  {
    q: "Do you work with natural diamonds or lab grown diamonds?",
    a: "Both. We offer natural diamonds and solutions as well as lab grown diamonds and solitaires, so you can choose the stone that suits your design and budget.",
  },
  {
    q: "Can you make a custom or bespoke piece?",
    a: "Yes. Customised diamond jewellery and bespoke jewellery are at the heart of what we do. Share your idea or reference and we will design and craft it for you.",
  },
  {
    q: "Do you make gemstone jewellery?",
    a: "Yes. We supply gemstones and create customised gemstone jewellery, on their own or combined with diamonds.",
  },
  {
    q: "What are calibrated diamonds?",
    a: "Calibrated diamonds are cut to precise, consistent shapes and sizes so they sit perfectly in a setting. We supply calibrated shapes and sizes for manufacturers and for our own designs.",
  },
  {
    q: "Is your gold jewellery hallmarked?",
    a: "Yes. Our gold jewellery is BIS hallmarked, so the purity of the gold is certified.",
  },
  {
    q: "Can I visit you?",
    a: "Yes. Our studio is at Magic Square, Malad East, Mumbai. Call us on +91-22-46075858 or email nvisiondiamjewel@gmail.com to book a visit.",
  },
  {
    q: "Do you supply in bulk or export?",
    a: "Yes. As a manufacturer, exporter and supplier we work with trade buyers in Mumbai, across India and overseas. Get in touch with your requirement.",
  },
];

export const FOOTER_COLUMNS = [
  {
    title: "Useful links",
    links: [
      "Book A Video Call",
      "Submit Your Requirement",
      "Returns & Exchange Policy",
      "Privacy Policy",
      "Terms and Conditions",
      "Shipping & Delivery",
      "FAQ",
    ],
  },
  {
    title: "What We Do",
    links: [
      "Customised Diamond Jewellery",
      "Bespoke Jewellery",
      "Natural Diamonds",
      "Lab Grown Diamonds & Solitaires",
      "Gemstones & Gemstone Jewellery",
      "Calibrated Diamonds",
    ],
  },
  {
    title: "About NVision",
    links: ["About Us", "BIS Hallmark Jewellery", "Ring Size Guide", "Contact Us"],
  },
];

export const FOOTER_SEO = [
  {
    title: "Diamond Jewellery",
    links: ["Diamond Rings", "Solitaire Diamond Rings", "Diamond Earrings", "Diamond Bracelets", "Diamond Mangalsutra", "Diamond Nose Pins", "Diamond Pendants"],
  },
  {
    title: "Men's Diamond Jewellery",
    links: ["Men's Diamond Rings", "Men's Stylish Diamond Rings", "Men's Silver Diamond Rings", "Men's Designer Diamond Bracelets"],
  },
  {
    title: "Diamonds & Gemstones",
    links: ["Natural Diamonds", "Lab Grown Diamonds", "Solitaires", "Calibrated Shapes & Sizes", "Gemstones"],
  },
  {
    title: "Custom Jewellery",
    links: ["Customised Diamond Jewellery", "Bespoke Jewellery", "Customised Gemstone Jewellery", "BIS Hallmark Jewellery"],
  },
];
