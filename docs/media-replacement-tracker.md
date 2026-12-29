# Media Replacement Tracker

Tracks every photographic asset used across the site, distinguishing verified real craftsmanship photographs by Lucas Diniz Inácio from visually verified temporary royalty-free commercial stock placeholders (Unsplash / Pexels).

> **Legal Policy:** Never copy or hotlink copyrighted photos from suppliers or retailers (Home Depot, Prosol, local competitors) without written authorization. All temporary placeholders carry an explicit commercial royalty-free licence, are visually inspected in landscape orientation (`>= 1600px` wide), and are stored locally under `src/assets/photos/stock/` for compile-time Sharp optimization and EXIF stripping.

## Real Project Photography (Lucas Diniz Inácio)

| Asset Path | Resolution | Status | Notes / Action |
| :--- | :--- | :--- | :--- |
| `src/assets/photos/real/lucas-founder-portrait.jpg` | `1200 x 1200` | Production-ready (portrait) | Front-facing portrait of Lucas Diniz Inácio on `/about/`, `/contact/` sidebar, and Home craftsmanship card. |
| `src/assets/photos/real/lucas-mitre-saw.jpg` | `1199 x 1600` | Production-ready (workshop) | Featured in `/about/` and Home craftsmanship section. |
| `src/assets/photos/real/oak-stairs-finished.jpg` | `382 x 510` | Low-res (card-bounded) | Mitred stair landing; constrained container prevents blurring; request uncompressed original. |
| `src/assets/photos/real/hardwood-nailer-install.jpg` | `382 x 510` | Low-res (card-bounded) | Mid-install hardwood with pneumatic nailer; request original. |
| `src/assets/photos/real/lvp-open-living.jpg` | `680 x 510` | Compressed (card-bounded) | Light oak LVP open living room; request original. |
| `src/assets/photos/real/lvp-living-room.jpg` | `680 x 510` | Compressed (card-bounded) | Warm oak wide-plank floor; confirm wood vs LVP and request original. |
| `src/assets/photos/real/lvp-kitchen-nook.jpg` | `680 x 510` | Compressed (card-bounded) | Kitchen nook LVP finish; request original. |
| `src/assets/photos/real/lvp-stairs-entry.jpg` | `680 x 510` | Compressed (card-bounded) | Finished LVP staircase to entry; request original. |
| `src/assets/photos/real/lvp-stairs-top-view.jpg` | `680 x 510` | Compressed (card-bounded) | Top-down view of finished LVP stairs; request original. |

## Visually Verified Commercial Stock Placeholders (Landscape `>= 1600px`)

| Asset Path | Dimensions | Source ID / Licence | Swap Priority |
| :--- | :--- | :--- | :--- |
| `src/assets/photos/stock/hero-living-room.jpg` | `1600 x 1200` | Unsplash `photo-1723641876143-e92eb116a51c` (Unsplash License) | High (replace with Lucas's clean horizontal hero shot) |
| `src/assets/photos/stock/service-vinyl-plank.jpg` | `1600 x 1068` | Unsplash `photo-1569152811536-fb47aced8409` (Unsplash License) | Medium |
| `src/assets/photos/stock/service-hardwood.jpg` | `1600 x 1067` | Unsplash `photo-1665507299418-87f6abb3c846` (Unsplash License, Zac Gudakov) | Medium |
| `src/assets/photos/stock/service-carpet-tile.jpg` | `1920 x 1280` | Pexels `5511130` (Pexels License, Mike van Schoonderwalt) | Medium |
| `src/assets/photos/stock/service-baseboards-trim.jpg` | `1600 x 1067` | Unsplash `photo-1646592474151-d3841bff594a` (Unsplash License) | Medium |
| `src/assets/photos/stock/service-interior-refresh.jpg` | `1920 x 1280` | Pexels `3935327` (Pexels License, Curtis Adams) | Medium |
| `src/assets/photos/stock/service-vinyl-decking.jpg` | `1600 x 1067` | Unsplash `photo-1696846911635-83b97e53fb65` (Unsplash License) | High (replace with real Okanagan deck job) |
| `src/assets/photos/stock/sample-white-oak.jpg` | `1920 x 1415` | Unsplash `photo-1611072337226-1140ab367200` (Unsplash License) | High (replace with physical showroom board) |
| `src/assets/photos/stock/sample-honey-oak.jpg` | `1920 x 1080` | Pexels `326862` (Pexels License) | High (replace with physical showroom board) |
| `src/assets/photos/stock/sample-warm-greige.jpg` | `1600 x 900` | Pexels `368754` (Pexels License) | High (replace with physical showroom board) |
| `src/assets/photos/stock/sample-chestnut.jpg` | `1600 x 899` | Unsplash `photo-1792787425736-e15d4202ab6b` (Unsplash License) | High (replace with physical showroom board) |
| `src/assets/photos/stock/sample-honey-driftwood.jpg` | `1600 x 927` | Unsplash `photo-1737091956698-b28bbcf338d6` (Unsplash License, Maria Kovalets) | High (replace with physical showroom board) |
| `src/assets/photos/stock/sample-warm-limestone.jpg` | `1600 x 1067` | Unsplash `photo-1788204997096-e47f1ca20e4b` (Unsplash License, Pawel Czerwinski) | High (replace with physical showroom board) |
| `src/assets/photos/stock/sample-smoked-walnut.jpg` | `1600 x 1067` | Unsplash `photo-1690983322335-ddb0eca0229e` (Unsplash License, Sergey Kotenev) | High (replace with physical showroom board) |
| `src/assets/photos/stock/sample-coastal-sand-oak.jpg` | `1600 x 1200` | Unsplash `photo-1675783453128-cdb7ffad8595` (Unsplash License, Ali Gorjinejad) | High (replace with physical showroom board) |
| `src/assets/photos/stock/sample-charcoal-ash.jpg` | `1600 x 1067` | Unsplash `photo-1690983321303-f510e0575644` (Unsplash License, Sergey Kotenev) | High (replace with physical showroom board) |
| `src/assets/photos/stock/sample-raw-european-oak.jpg` | `1600 x 1067` | Unsplash `photo-1737100907308-67f6b49ba15f` (Unsplash License, Maria Kovalets) | High (replace with physical showroom board) |
| `src/assets/photos/stock/sample-canadian-maple.jpg` | `1600 x 1067` | Unsplash `photo-1737043832810-04d0c4d9a305` (Unsplash License, Maria Kovalets) | High (replace with physical showroom board) |
| `src/assets/photos/stock/sample-saddle-hickory.jpg` | `1600 x 1067` | Unsplash `photo-1597113366853-fea190b6cd82` (Unsplash License, Andrey Haimin) | High (replace with physical showroom board) |
| `src/assets/photos/stock/sample-blonde-oak-laminate.jpg` | `1600 x 1067` | Unsplash `photo-1605367615038-4e3f139fa991` (Unsplash License, MeSSrro) | High (replace with physical showroom board) |
| `src/assets/photos/stock/sample-fumed-espresso-laminate.jpg` | `1600 x 997` | Unsplash `photo-1690983324075-11a43439505d` (Unsplash License, Sergey Kotenev) | High (replace with physical showroom board) |
| `src/assets/photos/stock/sample-warm-oatmeal-carpet.jpg` | `1600 x 900` | Unsplash `photo-1763928801168-c4801758c5d0` (Unsplash License, Logan Voss) | High (replace with physical showroom board) |
| `src/assets/photos/stock/sample-desert-sand-deck.jpg` | `1600 x 1067` | Unsplash `photo-1636477889313-a8f8e5f0779a` (Unsplash License, Gabriella Clare Marino) | High (replace with physical showroom board) |
