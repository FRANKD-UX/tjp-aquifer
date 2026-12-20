# TJP Aquifer — The Fluid Experience

Website 007 of FRANKD-UX’s 100 Websites Challenge. The M0–M3 experience follows an unbranded bottle from a basalt waterline into the details, depth, science and possible uses of water.

## Local production preview

Use Node.js 22 or newer:

```sh
npm ci
NEXT_PUBLIC_BASE_PATH=/tjp-aquifer npm run build
NEXT_PUBLIC_BASE_PATH=/tjp-aquifer npm run check:export
npm run preview
```

Open <http://127.0.0.1:4173/tjp-aquifer/>. Use `npm run dev` for a root-hosted development session. The `out/` export is the Pages artifact.

## Visual approval gate

Review the bottle, light, water, type, opening composition and scroll at desktop and portrait sizes. The project-path build is verified in GitHub Actions. Once approved, configure Pages to use GitHub Actions in repository settings and manually run **Publish approved Pages build** with the approval box selected. Normal pushes only run verification.

Copy and imagery are illustrative. The navigation uses chapter anchors, and the optional contact destination lives in `src/content/editorial.ts`.

- [Architecture and budgets](docs/architecture.md)
- [Art direction](docs/art-direction.md)
- [Asset provenance](docs/asset-provenance.md)
- [Implementation plan](docs/implementation-plan.md)
- [Decisions](docs/decisions.md)
- [Testing and review captures](docs/testing.md)
