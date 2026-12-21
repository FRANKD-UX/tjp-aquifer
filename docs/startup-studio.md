# M6 · Water Business Startup Studio

## M6.0 — Research, architecture and acceptance

Production baseline: `0a5a1f4b83651f17e138fa8f3b258b5f20e87a39`. The independent visual acceptance of M4 and M5 is consolidated into M8. This milestone keeps the homepage cinematic renderer, Purification Explorer and Water viewer intact.

### What the evidence supports

- [Vutivi founder profile, September 2026](https://vutivibusiness.co.za/business/water-entrepreneur-restoring-dignity-through-local-innovation/): independently reports that Phomello Maluleke founded TJP Aquifer, offering bottled drinking water, refills and custom-branded water for functions in Hammanskraal. It describes equipment, power and testing costs as startup challenges. It does not verify a franchise, funding arrangement, partner, business package, distribution programme, current price or official consultancy contact. The Studio is educational and does not offer any of those services.
- [National Department of Health, R638 (2018), Government Gazette 41730](https://www.gov.za/sites/default/files/gcis_document/201806/41730gon638.pdf), especially regs. 3 and 5–10: hygiene for food premises, handling and transport; ask the local Environmental Health office about a Certificate of Acceptability for the premises and how the rules apply to the activities and transport in question. Premises suitability, land use, sewer and municipal conditions are site-specific.
- [R718 (2006), Government Gazette 29051](https://www.gov.za/sites/default/files/gcis_document/201409/29051a.pdf) and [R455 amendment (2010), Gazette 33219](https://www.gov.za/sites/default/files/gcis_document/201409/33219455.pdf): packaged-water categories, treatment limits, packaging and labelling. Verify applicable requirements with the authority before setting the process or printing a label. The diagram never prescribes RO for every source; refill, sealed retail product and third-party supply are treated separately.
- [DWS, National Water Act Chapter 4, sections 21–22](https://www.dws.gov.za/iwqs/nwa/tmp_Chapter_4.html) and [DWS water-use authorisations guidance](https://ewulaas.dws.gov.za/ewulaas/docs/WaterUseAuthorisationBrochure2025.pdf): taking water from a resource and certain discharges can require authorisation. Verify entitlement, registration/licensing and local requirements for the source and discharge; the Studio never rules on the specific site.
- [SABS Food and Water laboratory](https://www.sabs.co.za/food-and-water-products): explains available testing, including testing drinking water to SANS 241 and relevant standards for different packaged water types. Confirm testing scope and frequency with an appropriate laboratory and the authority; no limits or certification claims are provided.
- [CIPC BizPortal](https://www.bizportal.gov.za/about_bizportal.aspx): official company registration and related services. Entity registration does not substitute for water-use or food-premises requirements.

### Design and assumptions

`/startup/` is a static Next.js App Router export. An editorial landing page uses the approved startup pillar WebP; its provenance is recorded in [asset-provenance.md](asset-provenance.md). A client-side Studio holds model, facility, three independent scenarios, checklist and brief state in memory. One zone dataset drives a labelled plan, an accessible linear flow, and the optional procedural React Three Fiber scene. The rendering stack and capability/failure handling are reused; there are no model downloads or new dependencies. The diagrams omit real dimensions, construction details, sanitation and regulatory approval. Distribution and the illustrated private-label configuration use supplier-filled stock rather than on-site treatment.

Financial inputs start blank. Blank fields count as zero once a scenario has input, with explicit disclosure; unconfigured scenarios show no projection. Use one consistent sale unit in price, variable cost and volume. Monthly packaging is fixed overhead only; include per-unit packaging in variable cost instead. Calculations use integer cents and whole units with documented input limits. Break-even rounds up; cases without a sustainable positive contribution or surplus are explained. Recovery is a simple capital ÷ monthly operating surplus estimate, without taxes, financing, future changes or other unentered costs. No market inputs, forecast or financial data are sent or stored by the site.

| Milestone | Acceptance evidence |
| --- | --- |
| M6.1 | Project-prefixed route, hero, home link, guidance and cross-links. |
| M6.2 | Four model selections with customer, operations, equipment, revenue, costs, risk and regulation. |
| M6.3 | Native facility capture, selectable zones, differing processes, orbit/zoom/reset and static/reduced-motion coverage. |
| M6.4 | Three independent scenarios, documented formulas with verified edge cases and calculator demonstration. |
| M6.5 | Ten actionable checks and authority references; explicitly no approval. |
| M6.6 | Editable brief with calculations and outstanding work; copy, print, local download and reset; full production verification at candidate SHA. |

## Reproducing verification and review evidence

Run `npm run lint`, `npm run typecheck`, `npm run test:finance`, `NEXT_PUBLIC_BASE_PATH=/tjp-aquifer npm run build`, `NEXT_PUBLIC_BASE_PATH=/tjp-aquifer npm run check:export`, and `npm test`. Start `npm run preview`, then run `node scripts/review-startup.mjs <local-homepage-url>`. It uses installed headed Chrome to record the facility, scenario comparison, and brief export; it also measures local LCP, additional gzip script payload, click-to-first-model-frame time and frame intervals during the process trace. Use `REVIEW_MODE=capture` or `REVIEW_MODE=performance` to repeat either part. The sample figures in the exported review brief are demonstration inputs, not market prices. All media and metrics stay in `review/m6/`, outside the static export. Portrait measurements are browser emulation on the native workstation GPU, not physical-phone benchmarks.
