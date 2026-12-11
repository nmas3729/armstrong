This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Media optimisation

Run `npm run optimize-images`, `npm run optimize-videos`, or `npm run optimize-media` to process media. `npm run check-new-media` scans for newly added or modified files, updates `media-manifest.json`, and optimises them. SHA-256 comparisons avoid reprocessing unchanged files and identify unique renamed files. Use `npm run media-report` to report the most recent scan, including saved size, files that were not optimised, and exact duplicates. `npm run media:optimise -- --full` forces a full rescan and re-optimisation.

The workflow preserves source media and writes generated WebP, H.264 MP4, and video poster files to the ignored `public/media-optimized/` folder. It detects common raster and video formats recursively, skips SVG conversion, and preserves animated images where supported. `npm run dev` performs an initial scan and watches for new or changed media while Next.js is running; `npm run build` scans before building. Application references are switched only to smaller generated files. The manifest is tracked; generated files are not. FFmpeg and ffprobe must be installed for video optimisation.

Pre-sized video thumbnails and a generic thumbnail fallback are tracked in `public/video-posters/`. Keeping these deployment-critical images outside `public/media-optimized/` allows production deployments to serve video thumbnails even when FFmpeg is unavailable.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
