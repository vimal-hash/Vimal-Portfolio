# Vimal — Portfolio

Portfolio site for Vimal, design engineer. A 3D room in the hero, a horizontal-scroll work section, and a `/projects` archive.

Live: https://vimal-portfolio-blond.vercel.app

## Quick start

```bash
pnpm install
pnpm dev                    # http://localhost:3000
pnpm build && pnpm start    # production build
pnpm lint
```

Use pnpm (`packageManager: pnpm@9.12.3`). `.npmrc` sets `shamefully-hoist=true`, which `@react-three/drei` needs to resolve its nested dependencies.

## Editing content

All copy lives in `lib/content.ts`: identity and resume path, hero text, nav links, projects, stack, stats, about, contact, socials, footer and SEO. Set `featured: true` on a project to show it in the work section; every project appears on `/projects`.

The contact form posts to `app/api/contact/route.ts`, which sends through Resend. It needs `RESEND_API_KEY` set in the Vercel project.

## Hero performance

- Phones get `Portfolio3-mobile.glb`, one cheap shader (`components/hero-lite-material.ts`), no shadows and no post-processing.
- Meshes whose materials differ only in colour are merged at load (`components/hero-batch.ts`), which cuts the desktop scene from about 257 draw calls a frame to about 73.
- Resolution follows a pixel budget per device, and drops further if the frame rate does (`PerformanceMonitor`).
- Shaders compile behind the loading bar, so the first frames don't stall.
- The camera pulls back on narrow screens so the whole room fits above the headline (`components/CameraRig.tsx`).

## Public assets

```
public/
├── Portfolio3-draco.glb, Portfolio3-mobile.glb   hero models
├── Cw/, Wood/                                      KTX2 textures
├── decoders/                                       Draco and Basis decoders
├── hero-poster-phone.jpg, hero-poster-wide.jpg     shown while the scene loads
├── modulus.jpg, new-wings-theatre.webp, Sphere.webp, man.svg
├── watch_sample2.json, omnitrix-ativado.mp3        About section watch
└── resume/Vimalraj_Murugan_Resume.pdf
```

`scripts/compress-models.mjs` rebuilds the GLBs and `scripts/generate-hero-poster.mjs` regenerates the posters.

## Stack

Next.js 14 (App Router), React 18, React Three Fiber 8 with drei and postprocessing, three 0.169, Framer Motion 11, Lenis, Tailwind CSS 3.4, Lottie.
