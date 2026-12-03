# SHILO Production

SHILO Production is a bilingual (English and Amharic) React portfolio for a
photography and video production studio based in Addis Ababa, Ethiopia. The
site presents services, portfolio work, TikTok video links, social profiles,
and contact information. Its contact form validates and encodes an email draft
for the visitor's email application; it does not submit information to a
server.

- **Website:** [shilo-pro.vercel.app](https://shilo-pro.vercel.app/)
- **Repository:** [Teke28/shilo-pro](https://github.com/Teke28/shilo-pro)

## Features

- English and Amharic language switching with the selected language saved in
  local storage.
- Responsive navigation and layouts, with reduced-motion support.
- Portfolio categories, optimized responsive images, captions, and an
  accessible image lightbox.
- TikTok video cards that link to the supplied TikTok posts without hosting or
  embedding video files.
- Shared social links, contact details, and service and portfolio data.
- Client-side contact validation and an encoded `mailto:` email draft.
- Search and social-sharing metadata, a sitemap, and a robots file.

## Technology

- React 19 and JavaScript (ES modules)
- Vite 6 for development and production builds
- Tailwind CSS 4 Vite integration and project styles in CSS
- Framer Motion for animation
- Lucide React and custom SVG brand icons
- Vitest, jsdom, and React Testing Library
- Prettier for formatting

## Project structure

```text
public/
  favicon.svg
  images/                  Original JPEGs and optimized WebP variants
  robots.txt
  sitemap.xml
src/
  app/App.jsx              Homepage composition and interactions
  components/
    common/                Shared icons, reveal UI, and service icon mapping
    layout/                Site header and footer
  config/socialLinks.js    Shared social destinations
  data/                    Brand, portfolio, service, social, and TikTok data
  i18n/                    Language context and English/Amharic translations
  sections/SocialFollow/   Social follow section
  styles/                  Global and brand/responsive stylesheets
  tests/                   Homepage tests and Vitest setup
  utils/                   Responsive image and contact form helpers
index.html                 Application entry point and SEO metadata
vite.config.js             Vite plugins and Vitest configuration
vercel.json                Static asset and page cache headers
```

Portfolio and service records live in separate `src/data/projects.js` and
`src/data/services.js` modules. `src/data/content.js` re-exports both for
compatibility with existing imports.

## Requirements

- Node.js 20 or newer
- npm

No environment variables are required for the current client-side application.

## Install and run locally

From the repository root:

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite.

## Quality checks and production build

Run the test suite once:

```bash
npm run test -- --run
```

Other available checks and build commands:

```bash
npm run format:check
npm run format
npm run build
npm run preview
```

The production build is written to `dist/`. `npm run preview` serves that
build locally for a production-style check.

## Content and configuration

- Edit business name, description, phone, email, location, and profile image in
  `src/data/config.js`.
- Edit services in `src/data/services.js` and portfolio records in
  `src/data/projects.js`. Sample entries use `isSample`; the selected-work
  count excludes those entries. `src/data/content.js` re-exports both modules
  for compatibility.
- Edit the four configured TikTok posts in `src/data/vlogs.js`. The cards link
  out to TikTok. `src/data/tiktokVideos.js` is retained as a compatibility
  adapter for the earlier data shape.
- Edit Facebook, Instagram, TikTok, Telegram, and WhatsApp destinations in
  `src/config/socialLinks.js`.
- Add translations for new visible text in `src/i18n/translations.js`.
- Keep original photographs in `public/images/` and their responsive WebP
  derivatives in `public/images/optimized/`. The responsive image helper
  expects each requested variant to exist.

## Deployment

The production site is [https://shilo-pro.vercel.app/](https://shilo-pro.vercel.app/)
and the repository is [https://github.com/Teke28/shilo-pro](https://github.com/Teke28/shilo-pro).

To deploy with Vercel, import the GitHub repository into a Vercel project and
use the Vite defaults:

- Install command: `npm install` (or `npm ci`)
- Build command: `npm run build`
- Output directory: `dist`
- Environment variables: none required

The checked-in `vercel.json` configures cache headers for the page, sitemap,
robots file, static assets, images, and favicon. Keep that configuration when
changing deployment settings. The site is a static client-side application;
the contact form opens a `mailto:` draft and requires a visitor-configured
email application to send a message.

## Contributing

Before proposing a change, preserve the existing English and Amharic content,
social destinations, portfolio sources, and responsive image variants. Add
translations with new user-facing copy, then run the formatting check, tests,
and production build listed above.

## License

No license file is currently included in this repository.
