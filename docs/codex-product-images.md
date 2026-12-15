# Codex task: product photos for the NVision storefront

You are generating product photography for a lab grown diamond jewellery
storefront (Next.js app, this repository). Your only job is to create image
files. **Do not edit any code, config or other files.** The app is already being
wired to read the exact paths below.

## Where to save

Two images per product, in one folder per product inside `public/products/`,
named with the product's slug from the table below:

```
public/products/<slug>/main.webp    shown on the card and the product page
public/products/<slug>/hover.webp   fades in when the card is hovered
```

Example: `public/products/classic-gold-link-bracelet/hover.webp`

Use the slugs exactly as written (lowercase, hyphens, no accents). 18 folders,
36 files in total. Do not add any other files to these folders.

## File format

- Square, **1200 x 1200 px**, WebP, quality around 80, under ~200 KB each.
- sRGB colour, no transparency, no borders, no text, no watermark, no logo.
- The storefront card is portrait (4:5) and crops the left and right edges of
  each square. Keep the jewellery centred, with about 15% clear space on the
  left and right, so nothing important is cut off.

## The two shots

1. **`main.webp`: product shot.** The piece alone on a deep near-black
   background (around `#0b0b0b`), soft studio light, crisp diamond sparkle, a
   slight 3/4 view. This is the hero image on the card and on the product page.
2. **`hover.webp`: worn shot.** The same piece being worn, cropped close so the
   jewellery is the subject, with a warm neutral background and natural skin
   tones:
   - ring: on a hand
   - earrings: on an ear (side of the face, no full face)
   - pendant: on the neckline / collarbone
   - bracelet: on a wrist

   It cross-fades over the main shot on hover, so place the jewellery roughly
   in the same part of the frame as in `main.webp`.

## Consistency rules

- Both images of a product must clearly show **the same piece**: same metal
  colour, stone shape, stone count and design.
- Keep lighting, background, angle and framing consistent across **all 18
  products** (all main shots alike, all hover shots alike), so the grid looks
  like one brand.
- Metal colour: use the colour the product name says (rose gold, gold). If the
  name doesn't say, match the metal in the current reference photo listed
  below.
- The design must match the product name (e.g. "Leaf Cluster" earrings really
  have leaf-shaped clusters; "Three Stone Emerald Cut" really has three emerald
  cut stones).
- Photorealistic jewellery photography. No illustration look, no distorted
  hands or fingers, no extra or melted prongs, no floating stones.

## Products

The "current photo" is the stock photo the site uses today. Use it only as a
guide to the look and the metal. Create new original images; do not copy or
trace it.

| ID | Product name | Slug (folder name) | Type | Current photo |
|----|--------------|--------------------|------|---------------|
| p1 | Round Solitaire Ring with Twisted Pavé Band | `round-solitaire-ring-with-twisted-pave-band` | ring | https://images.unsplash.com/photo-1677045419454-e8b201856472 |
| p2 | Pear Diamond Chevron Ring in Rose Gold | `pear-diamond-chevron-ring-in-rose-gold` | ring | https://images.unsplash.com/photo-1605100804567-1ffe942b5cd6 |
| p3 | Marquise Diamond Ring with Vine Detailing | `marquise-diamond-ring-with-vine-detailing` | ring | https://images.unsplash.com/photo-1607703829739-c05b7beddf60 |
| p4 | Oval Diamond Ring with Marquise Side Stones | `oval-diamond-ring-with-marquise-side-stones` | ring | https://images.unsplash.com/photo-1613945407943-59cd755fd69e |
| p5 | Cushion Halo Ring with Hidden Diamond Gallery | `cushion-halo-ring-with-hidden-diamond-gallery` | ring | https://images.unsplash.com/photo-1747116404311-55f8d8944e83 |
| p6 | Classic 2 Carat Round Diamond Studs | `classic-2-carat-round-diamond-studs` | earrings | https://images.unsplash.com/photo-1735480165343-96034e9528f9 |
| p7 | Toi Et Moi Pear and Emerald Cut Pendant | `toi-et-moi-pear-and-emerald-cut-pendant` | pendant | https://images.unsplash.com/photo-1724937721228-f7bf3df2a4d8 |
| p8 | Three Stone Emerald Cut Diamond Ring | `three-stone-emerald-cut-diamond-ring` | ring | https://images.unsplash.com/photo-1589674781759-c21c37956a44 |
| p9 | Round Solitaire Pendant on Fine Chain | `round-solitaire-pendant-on-fine-chain` | pendant | https://images.unsplash.com/photo-1598560917505-59a3ad559071 |
| p10 | 1 Carat Round Solitaire Engagement Ring | `1-carat-round-solitaire-engagement-ring` | ring | https://images.unsplash.com/photo-1512163143273-bde0e3cc7407 |
| p11 | Full Eternity Band with Round Diamonds | `full-eternity-band-with-round-diamonds` | ring | https://images.unsplash.com/photo-1550368566-f9cc32d7392d |
| p12 | 3 Carat Oval Diamond Statement Ring | `3-carat-oval-diamond-statement-ring` | ring | https://images.unsplash.com/photo-1768423685978-42fe24ec39a0 |
| p13 | Hexagon Diamond Stud Earrings | `hexagon-diamond-stud-earrings` | earrings | https://images.unsplash.com/photo-1769151591224-2eee6793b885 |
| p14 | Leaf Cluster Diamond Drop Earrings | `leaf-cluster-diamond-drop-earrings` | earrings | https://images.unsplash.com/photo-1693213085235-ea6deadf8cee |
| p15 | Cushion Halo Diamond Pendant | `cushion-halo-diamond-pendant` | pendant | https://images.unsplash.com/photo-1589128777073-263566ae5e4d |
| p16 | Classic Gold Link Bracelet | `classic-gold-link-bracelet` | bracelet | https://images.unsplash.com/photo-1602173574767-37ac01994b2a |
| p17 | Trio Gold Stacking Rings with Diamonds | `trio-gold-stacking-rings-with-diamonds` | ring | https://images.unsplash.com/photo-1543294001-f7cd5d7fb516 |
| p18 | Classic Solitaire on Pavé Band | `classic-solitaire-on-pave-band` | ring | https://images.unsplash.com/photo-1588814096146-e7c56156f9f8 |

## When you are done

1. Check that every one of the 18 folders has exactly `main.webp` and
   `hover.webp`, each 1200 x 1200.
2. Reply with the list of folders, and flag any product where the two images
   don't clearly show the same piece, so it can be regenerated.

If you can only finish some products, save those in full (both images) and
list which ones are missing. The site keeps its current photo for any product
without a folder.
