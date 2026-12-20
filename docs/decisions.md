# Decisions

- Keep one route and deep links for M3. Pillar entries are anchors suitable for later replacement by dedicated routes.
- Use a layered photographic stage underneath optional WebGL; each layer can disappear independently on a failed request.
- The plastic shell and water are separate physical materials. Native transmission receives a small version of the same optical backdrop in transparent regions; this avoids the default white clear in Three.js without an additional full-resolution compositing pass.
- Wet basalt is a photographic plate; a small planar render target supplies the bottle’s dynamic water reflection. Mobile and tablet use fewer condensation instances, fewer particles, fewer surface subdivisions and a smaller reflection target.
- No scroll lock or mandatory intro. Keep CMS/backend, contact destinations and subsequent milestones out of this gate.
- GitHub Pages has an explicit manual deployment workflow with an approval input. CI verifies pushes without publishing.

For M3.1, the rounded shell and water use separate optical responses. The shell carries narrow strip reflections and occludes rear droplets; the water has a curved meniscus and refracts the existing plate. Refraction follows the plate's scroll zoom in the close-up. A single mipmapped transmission lookup replaces bicubic reconstruction for the low-resolution captured scene; the photographic plate and all render-target sizes are unchanged. Cap rings are in one lathed mesh, and condensation transforms are uploaded once per mesh at mount. Science and business grading is CSS-only, with the same source files, dimensions and alt text.
