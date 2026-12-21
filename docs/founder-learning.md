# M7 · The People Behind the Water

Published M6 baseline: `6723b303cc2e614a0e6abd7de746908de85d6d72`. [Exact candidate verification](https://github.com/FRANKD-UX/tjp-aquifer/actions/runs/50813968755) passed; [Pages publication](https://github.com/FRANKD-UX/tjp-aquifer/actions/runs/50816589093) succeeded. The published Startup Studio and homepage link were checked before M7. Independent visual acceptance of M4–M6 remains deferred to M8.

## M7.0 · Founder and company sources

| Evidence | Publication decision |
| --- | --- |
| [Mpho Maduana's Vutivi founder interview](https://vutivibusiness.co.za/business/water-entrepreneur-restoring-dignity-through-local-innovation/), displayed 10 September 2026 | Publicly identifies **Phomello Maluleke** as founder, dates the start to September 2024, and reports local bottled water, refills and custom-branded bottled water for functions. Her interview identifies equipment, storage, electricity, testing and customer trust as practical challenges. Plans to create jobs for local young people are aspirations, not achieved milestones. Historical prices and unrelated personal details are omitted. |
| [Instagram profile `@pros.pe.r`](https://www.instagram.com/pros.pe.r) | The publicly indexed bio says “Founder: TJP AQUIFER” and uses the display name “PROSPER.” This is self-description consistent with the press profile; it does not prove a legal alternate name. The site names Phomello Maluleke based on the named interview and labels this link as a founder profile, not an official company or order channel. The personal bio contact is not used for business handoff. |
| `@tjp_aquifer`, same-name Payhip storefront, indexed posts and community mentions | No independent published cross-link confirms an official corporate profile or a current direct business email, phone or WhatsApp. Do not publish these as official or use unrelated contacts. |
| Education, wider media and portraits | The Vutivi profile is the named media reference. No company-run education initiative or additional interview was independently confirmed. The Learning Hub is an editorial resource on this site, not an existing TJP training programme. The press portrait has no verified permission or reusable licence, so the About page uses typography and existing concept photography with **no founder likeness**. |

## Educational approach

Articles use SABS and South African government sources for local context, the CDC for general water-quality and filtration principles, the US EPA for the RO process and conservation concepts, the Watts LC-40 manual for commercial pretreatment context, and DFFE's design-for-recyclability guideline for packaging. Linked jurisdiction-specific examples are not represented as South African requirements. Each article links its evidence directly. Existing WebPs are credited as illustrations; see [asset provenance](asset-provenance.md). No invented authors, publication dates or endorsements.

## Architecture and acceptance

- Static About, Learning, Contact and article routes. The typed article collection feeds the index and `generateStaticParams`; only category/search controls need client JavaScript. No extra 3D dependencies.
- About preserves a clear distinction between sourced founder facts and editorial interpretation. Learning search combines a category and text query, with a visible empty result. Article links and all legacy anchors remain stable.
- Contextual links connect applicable articles to the Purification Explorer, Startup calculations or Water viewer. Contact reuses local enquiry tools; nothing is sent or stored off-page.
- Verify all pages in the project-prefixed export, check internal paths and fragments, exercise navigation and search in Playwright, scan with axe, and capture desktop, tablet and mobile evidence. Keep GitHub Pages on M6 pending M7 approval.

The collection has seven articles: source-water assessment; filtration and pretreatment; RO streams; operating models; break-even; conservation and wastewater; and packaging and recovery. Finance uses the US SBA for general calculation concepts, not local pricing or business rules. Environmental material uses published DFFE guidance and DWS authorisation resources, with no claim that one installation or material is universally compliant. Illustrative hero images are drawn only from the existing asset manifest.

To reproduce the review, build with `NEXT_PUBLIC_BASE_PATH=/tjp-aquifer npm run build`, run `NEXT_PUBLIC_BASE_PATH=/tjp-aquifer npm run check:export`, and start `npm run preview`. `node scripts/review-editorial.mjs <local-home-url>` captures the About-to-Learning walkthrough and responsive stills in `review/m7/`, outside the export. Run `npm run lint`, `npm run typecheck`, `npm run test:finance` and `npm test` for the full regression suite.
