# Testing

Run `npm ci`, `npm run lint`, `npm run typecheck`, `NEXT_PUBLIC_BASE_PATH=/tjp-aquifer npm run build`, `NEXT_PUBLIC_BASE_PATH=/tjp-aquifer npm run check:export`, `npx playwright install chromium`, and `npm test`. Playwright serves the actual export under the project prefix. Use `PLAYWRIGHT_CHROMIUM_EXECUTABLE` only if you need an alternate installed browser.

The functional suite verifies navigation, title, layout and lack of horizontal overflow at 320, 375, 390, 768, 1024, 1440 and 1920 px. It also exercises the camera timeline’s photographic counterpart, pause, reduced motion, missing images, a software WebGL render and context loss. Axe scans the exported document at 390 and 1440 px against WCAG 2.0/2.1 A and AA rule tags.

For the review media, keep `npm run preview` running and run `CAPTURE_VIDEO=1 node scripts/capture-review.mjs`. The `review/` files stay outside `out/`. Desktop review renders in Chromium’s SwiftShader via an explicit capture-only capability override. Portrait captures include both photographic and software WebGL variants. The timing report uses Chrome PerformanceObserver, measures unique WebP and script resources, and calculates gzip sizes from the exported chunks. The throttled mobile data is a cold local run (150 ms latency, 1.6 Mbps downstream, 4× CPU slowdown), useful as a lab sample rather than a field Core Web Vitals report. Desktop uses unthrottled localhost.

Real-GPU frame rates, VRAM, Safari and Firefox are not measured by this suite. Three.js can log a Clock deprecation warning from the current R3F dependency; the WebGL smoke test asserts no browser errors.

## M3 verification results

ESLint, TypeScript, production build and export check passed. The export check verified 22 unique local references, 11 anchors, and all 11 copied original WebPs by SHA-256. Playwright passed 13 tests, including both axe scans (no violations reported).

| Metric | Measured |
| --- | ---: |
| Initial JavaScript (gzip) | 142.1 KiB |
| Motion module / additional 3D code (gzip) | 43.7 / 267.1 KiB |
| Desktop photographic / desktop WebGL opening WebPs | 430.7 / 445.0 KiB |
| Desktop photographic / desktop WebGL total sampled WebPs | 666.6 / 680.9 KiB |
| Portrait photographic total sampled WebPs | 219.8 KiB |
| Desktop photographic / throttled portrait photographic LCP | 0.43 / 1.59 s |
| Desktop photographic / throttled portrait photographic CLS | 0.0015 / 0.0016 |

Chromium also fetched the lazy purification image in the desktop startup window; it accounts for the difference between the opening and total desktop WebP payloads. The 60/30 FPS targets and the GPU attachment budget remain unverified on real hardware.

## M3.1 visual polish verification

Baseline: `668fa03e655d8ce26dd4cb8b8afaeff7fd234844`. ESLint, TypeScript, production build, and static export passed. Playwright passed all 13 existing tests, including photographic fallback, reduced motion, context-loss recovery, and axe at 390 and 1440 px (zero reported violations). The provenance check passed for all 11 original WebPs.

Both builds were recaptured on the same host using the procedure above. The payload numbers count distinct fetched resources; timing is a single cold observation per profile, not a field metric.

| Metric | M3 baseline | M3.1 |
| --- | ---: | ---: |
| Initial JavaScript (gzip) | 142.1 KiB | 142.1 KiB |
| Deferred GSAP / additional 3D JavaScript (gzip) | 43.7 / 267.1 KiB | 43.7 / 268.2 KiB |
| Opening WebPs, desktop WebGL / portrait fallback | 445.0 / 219.8 KiB | 445.0 / 219.8 KiB |
| All sampled WebPs, desktop WebGL / portrait fallback | 680.9 / 219.8 KiB | 680.9 / 219.8 KiB |
| LCP, desktop / throttled portrait fallback | 0.76 / 1.72 s | 0.48 / 1.57 s |
| CLS, desktop / throttled portrait fallback | 0.0015 / 0.0016 | 0.0015 / 0.0016 |
| Median WebGL draw submissions per Arrival frame, SwiftShader | 17 | 13 |

The additional 1.1 KiB of deferred code covers the rounded mould, separate optical treatments, and one-time placement of condensation instances. No texture payload, render-target size, or dependency changed. Run `node scripts/compare-render.mjs <baseline-preview-url> <refined-preview-url>` to repeat the alternating software draw comparison. Both builds rendered at an observed 1120×720 drawing buffer. SwiftShader frame timings were too variable and sparsely sampled (2–4 intervals per run in the alternating comparison) to establish a frame-time or FPS change. The draw counts describe CPU submissions, not GPU performance.

The local review bundle contains both sets of desktop and portrait captures, three before/after comparison boards, the raw measurements, and a 24-second scroll recording. The recording and WebGL stills used SwiftShader. The review files are outside `out/` and are served only by the local preview.

### Bottle visibility correction

On baseline `4cb66afa4c0b9233bc8ddd9c5cd22d2070595d87`, delaying the 3D chunk isolated the reported change: the bright bottle was the photographic preload (`photo opacity: 1`); the faint bottle was the settled WebGL render (`canvas opacity: 1`, `--dive: 0`) at both Arrival and Details. The camera was stationary at the first handoff. The previous liquid transmitted a close match to the plate behind it, and the shell's strongest highlights were confined to thin, angle-dependent strips. The opening key and environment ramp further reduced early specular light.

The corrected liquid retains the refracted plate with a broad transmitted studio fill; the shell adds a wider front softbox and a stable opacity floor. The key and environment start closer to their established exposure. The transparent renderer, cap geometry, camera path, preload/fallback artwork, and intended dive exit are unchanged.

On 1152 × 720 SwiftShader captures, the mean of an 8-bit grayscale patch inside the body was **42–46/255** at baseline Arrival and Details, and **109–112/255** after correction across handoff, rest, and the 25%, 50%, 75%, and 100% scroll stops. Eight diagnostic mesh angles around the bottle measured **105–110/255**. These are matched screenshot samples of the displayed image, not photometric or hardware measurements. The published scene retains its fixed bottle pose and approved camera parallax; the angle probe exists only in the local review script.

Run `node scripts/capture-bottle.mjs` against the production preview to reproduce the screenshots and recording. The reviewed clip is 28.24 seconds at 1152 × 720 and shows preload, settled hero, pointer parallax, and the scroll into Details. Portrait WebGL and reduced-motion fallback stills are included in `review/bottle-correction/`.

The changed initial chunk is **+1 byte gzip** and the main deferred scene chunk is **+247 bytes gzip** against the approved M3.1 export. Static asset payloads are byte-identical. Both builds submitted **13 draws per sampled Arrival frame** at an observed 1120 × 720 drawing buffer. No slowdown was observed in the short alternating SwiftShader runs; they do not establish real-device frame rates.
