# Architecture

One statically exported App Router route. Server-rendered HTML owns content and chapter anchors; a progressive client enhancement owns motion preferences, graphics detection and one shared R3F canvas. The first three chapters share a sticky background stage and a GSAP timeline; the science and possibilities chapters are editorial HTML and image compositions. Mobile uses the same content in ordinary flow.

The scene is split into camera choreography, optics/geometry, lighting, a shader surface, and atmosphere. Canvas resources mount only after first paint and are disposed on unmount by R3F, with explicit cleanup for externally owned geometry and render targets. The stage swaps to layered imagery if initialization, compilation or the context fails. Pause renders on demand; visibility gates continuous frames; reduced motion is photographic from first paint.

Targets: initial JS ≤160 KiB gzip, opening imagery ≤450 KiB desktop / ≤300 KiB portrait, deferred 3D JS ≤400 KiB gzip, LCP ≤2.5s and CLS <0.1 on a representative mobile profile, 60 FPS desktop / ≥30 FPS mobile. DPR capped at 1.5 (1.25 mobile); one small environment map and one bounded reflection buffer; target ≤64 MiB scene render attachments at 1920×1080, excluding driver, browser compositor, and decoded DOM images.
