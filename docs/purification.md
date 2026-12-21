# M4 · Purification Explorer

## M4.0 — architecture and reference

The accepted baseline is `b678a1054bf938c8c47f68dea7c998fbe42146e7`. The App Router exports static HTML with trailing slashes and the configured `/tjp-aquifer` prefix. Homepage editorial sections are server-rendered; the sticky cinematic stage is a separate client island using GSAP, React Three Fiber and existing photographic plates. The homepage gains one editorial link. Its stage, lighting, navigation and choreography are independent of this work.

The new `/purification/` route server-renders the industrial hero, process reading, component directory and FAQs. A client island owns the viewer selection and playback. Its separate WebGL chunk loads only on request, with a diagram and ordinary HTML controls available before loading and after failure. The model uses the existing Three.js/R3F dependencies and procedural geometry; no remote 3D assets, server endpoints or new runtime dependencies. Exported route links use the same base path as assets. Enquiries are prepared locally in the browser, without delivery or persistence of personal information across sessions.

### Engineering reference

- [Watts LC-40 Installation, Operation and Maintenance Manual, IOM-WQ-LC-40 (2535)](https://www.watts.com/dfsmedia/0533dbba17714b1ab581ab07a4cbb521/665503-source/639107578820000000/iom-wq-lc-40-2535.pdf): p. 4 documents the LC-4040-02-1 two-vessel `1:1` array; p. 5 describes feed-dependent, separately supplied pretreatment and the downstream cartridge; p. 6 identifies instruments, check valve, pump and controller; p. 11 shows the flow diagram. These establish the topology and functional parts, not the model's dimensions or finish.
- [US EPA WaterSense reverse osmosis supporting statement](https://www.epa.gov/system/files/documents/2024-11/ws-products-ro-systems-spec-supporting-statement_508.pdf): introductory definitions of feed, membrane permeate and concentrate. Its residential specification and performance figures are outside the scope of this commercial illustration.
- [CDC: About Home Water Treatment Systems](https://www.cdc.gov/drinking-water/about/about-home-water-treatment-systems.html): background on choosing treatment based on measured water quality and the limits of any single treatment step.
- [Vutivi: Water entrepreneur restoring dignity through local innovation](https://vutivibusiness.co.za/business/water-entrepreneur-restoring-dignity-through-local-innovation): independent reporting describes TJP Aquifer offering bottled water, refills and custom-branded water. It does not establish that TJP manufactures, supplies, installs or services the illustrated system. No first-party equipment catalogue or authorised enquiry address was confirmed. Similar company names were excluded.

**Illustrative path:** incoming feed → optional activated carbon on a chlorinated example feed → final sediment cartridge → high-pressure pump → two RO vessels in series. The first vessel's concentrate side feeds the second vessel; permeate from both joins one product header. The final concentrate leaves via its own flow instrument and control path. Pretreatment can instead or additionally include other processes chosen after testing; the reference skid's optional recycle, flush plumbing, switches, post-treatment and storage are omitted from the educational geometry. Materials, fittings and spatial placement are artist interpretations. No operating values, capacity, guarantee, certification or TJP installation is implied. Animation communicates direction only; explosion communicates grouping only.

### Acceptance by milestone

| Step | Evidence required before progression |
| --- | --- |
| M4.0 | Recorded reference, assumptions, provenance, existing boundaries and this checklist. |
| M4.1 | Static route and project-prefixed link; industrial hero, reading sections, directory, consultation entry and FAQ; homepage regression retained. |
| M4.2 | Native rendered skid with connected staged pipework, two vessels, accessible component selection and static alternate. |
| M4.3 | Selection and camera controls; directional playback in both directions; exploded relationships and reassembly; normal page scrolling. |
| M4.4 | All components expose purpose, importance, position and limitations; portrait, keyboard, reduced-motion and fallback checks. |
| M4.5 | Validated copyable enquiry with no mock delivery; complete export, browser, accessibility, performance and review evidence. |

The existing purification pillar graphic is used as an illustration in the opening composition. Its provenance remains in [asset-provenance.md](asset-provenance.md). The diagram and 3D model are authored for this project.
