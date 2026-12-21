# M5 · Water products and supply enquiries

Baseline: `38b4e31be95a89286c11ba742ea3a1fd4b6c18e4`. M4 is accepted for progression. Independent visual validation of the M4 3D system remains open and is deferred to **M8**; M5 does not count as that validation.

## M5.0 · Product discovery

| Subject | Evidence and publishing decision |
| --- | --- |
| Bottled water and refills | [Vutivi's September 2026 founder profile](https://vutivibusiness.co.za/business/water-entrepreneur-restoring-dignity-through-local-innovation/) reports that TJP Aquifer sells purified bottled drinking water in various sizes and offers refills in Hammanskraal. Attribute these offerings to public reporting. Do not reuse its historical price. |
| Exact sizes and pack configurations | The profile does not enumerate sizes or packs. No first-party product specification was verified. The sole bottle model is an illustration with no stated capacity or branded label. |
| Custom branding | The same profile reports custom-branded bottled water for corporate and social functions. No artwork, formats, minimum order, prices or lead times were confirmed. |
| Bulk supply, wholesale and distribution | The profile mentions households, businesses and events. It does not confirm a bulk programme, wholesale terms, distribution arrangements or a delivery area. The studio accepts these topics as visitor requests, not service promises. |
| Contact channels | A [same-name Instagram account](https://www.instagram.com/tjp_aquifer) and [same-name Payhip storefront](https://payhip.com/TJPAQUIFER) surfaced. Neither verified a direct email address or WhatsApp number for bottled-water or bulk enquiries; a Payhip contact URL could not be independently inspected. No handoff is enabled. Contact details for unrelated companies or reposts were excluded. |

No price, stock, minimum, certification, SKU, delivery estimate or service coverage is inferred. Product image, pedestal and procedural geometry are reused from the approved exhibition assets; source records are in [asset-provenance.md](asset-provenance.md). Product copy distinguishes the illustration, the reported offerings, and enquiry-only preferences.

## Delivery checks

- **M5.1:** a static `/water/` exhibition with editorial imagery, visible provenance and a supply enquiry entry point.
- **M5.2:** optional on-demand React Three Fiber bottle inspection; rotation, zoom, detail views, reset and a photographic equivalent. No catalogue selector until specific configurations are verified.
- **M5.3:** draft personal and commercial supply briefs, including partially specified requests; edit both the source details and generated draft.
- **M5.4:** reuse M4's local copy behaviour, with a manual-copy fallback and clear unsent status. Do not send or persist drafts off-page.
- **M5.5:** base-path links, independent responsive compositions, integrated cross-links, and complete static, accessibility, browser and native-renderer checks. GitHub Pages stays on the accepted baseline pending approval.

## Architecture and review

The Water route is a static App Router export. The home navigation links directly to it; the original `#water` chapter also remains accessible from the Solutions index. The Water footer connects to the published Purification Explorer, its consultation form, and the existing Business Startup chapter. There is no route pretending the future Startup Studio is live.

The initial Water page uses the existing WebP plates and a photographic close-up interface. The studio scene is a deferred client chunk and uses the existing Bottle, Studio, Three.js and React Three Fiber code. It renders on demand, shares the existing bottle materials, and substitutes studio fill for the cinematic background in refraction. Motion preference disables easing and the introductory light movement. WebGL loss restores the photograph without discarding the selected detail. Rotation is available in 3D; the photograph supports zoom and the same three details.

The Water and Purification forms share local copy and manual selection. Only a category is required for a Water draft. Rebuilding from the form is explicit and replaces draft edits. No enquiry is sent or stored on a server; the draft is lost after navigating away or reloading. No email or WhatsApp destination is configured.

Run `NEXT_PUBLIC_BASE_PATH=/tjp-aquifer npm run build`, `NEXT_PUBLIC_BASE_PATH=/tjp-aquifer npm run check:export`, and `npm test`. With the production preview running, `node scripts/review-water.mjs <homepage-url>` records the complete desktop flow, captures portrait and tablet stills, and measures first frame, frame intervals while rotating, LCP and gzip script payloads. Use `REVIEW_MODE=capture` or `REVIEW_MODE=performance` to run only one part. Native headed Chrome, viewport emulation and forced SwiftShader are reported separately. `review/m5/` is outside the static export.
