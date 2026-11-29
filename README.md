# EVRD Lab website

Static company site in English (`/`), German (`/de/`) and Italian (`/it/`), built with [Astro](https://astro.build).

## Run it

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # outputs static files to dist/
```

## Where things live

| What | File |
| --- | --- |
| Email, booking link, contact-form endpoint | `src/config.ts` |
| All text (one file per language) | `src/i18n/en.ts`, `de.ts`, `it.ts` |
| Page structure | `src/components/Home.astro` |
| Colors, fonts, layout | `src/styles/global.css` (tokens at the top) |
| 3D scene (Three.js) | `src/scripts/stage.ts`: one canvas for the whole page. Each section marks an empty spot with `data-stage="hero|process|services|work|contact"`, and the blocks rearrange into that section's formation (defined near the top of the file) |
| Domain (used for SEO links) | `astro.config.mjs` |

To add a language: copy `src/i18n/en.ts`, translate it, register it in `src/i18n/index.ts` and `locales` in `src/config.ts`, and add `src/pages/<code>/index.astro`.

## Before going live

- [ ] Real email, booking URL and Formspree endpoint in `src/config.ts`
- [ ] Real domain in `astro.config.mjs`
- [ ] Logo: replace the text wordmark in `Home.astro` and `public/favicon.svg`
- [ ] Have a native speaker review the German and Italian text
- [ ] Add Impressum / privacy pages (legally required for German-speaking markets)

## Deploy

Push to GitHub and connect the repo to Netlify, Vercel or Cloudflare Pages (build command `npm run build`, output folder `dist`). All three are free for a site like this.
# evrd-lab
