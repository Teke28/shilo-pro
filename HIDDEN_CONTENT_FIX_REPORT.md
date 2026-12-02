# SHILO Production — Hidden Content Audit and Fix Report

## Findings and fixes

| Area                        | Cause                                                                                                                                                                                                                                                                                        | Fix                                                                                                                                                                                                |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mobile hero location        | The small-screen `.hero-place` rule hid the Addis Ababa location label with `display: none`.                                                                                                                                                                                                 | The label now appears as a second line under the hero overline, with spacing that allows it to wrap.                                                                                               |
| Small-screen header tagline | At 380px and below, `.brand small` hid the brand slogan to save horizontal space.                                                                                                                                                                                                            | The slogan stays visible and wraps inside the brand column with a smaller tracking value.                                                                                                          |
| Hero content flow           | The base hero rule used a viewport-based fixed height, while another responsive rule used a fixed 810px height and a viewport max-height. The later brand stylesheet already changed the hero to content-driven height, but the duplicate constraints made the source cascade contradictory. | Normalized the base and small-screen hero rules to `height: auto`, an appropriate `min-height`, and no max-height cap. The mobile hero uses a column flow so the caption follows the hero content. |
| Hero scroll label           | The base stylesheet absolutely positioned `.hero-bottom`, and the narrow-screen rule assigned a negative bottom offset. A later brand rule had already made the label static, so the offset was ineffective in the current cascade but left a misleading/conflicting declaration.            | `.hero-bottom` is defined in normal flow; removed the stale negative offset.                                                                                                                       |
| Responsive buttons          | Mobile buttons had a fixed 46px height while the shared button style uses `overflow: hidden`. A translated label that wraps could therefore be clipped vertically.                                                                                                                           | Mobile buttons now use content-driven height, a 46px minimum, responsive padding, and a readable line height.                                                                                      |

## Audit scope

Reviewed `src/App.jsx`, the shared components in `src/components/`, both
stylesheets, `src/data/`, and the language context/translations. Portfolio cards,
Vlog cards, and images use intentional fixed thumbnail frames with `object-fit`
and/or `overflow: hidden`; those rules preserve image presentation and were not
removed. The closed mobile navigation, closed navigation submenu, and inactive
lightbox are intentionally hidden interaction states. The four configured Vlog
records pass the existing HTTPS/TikTok-host filter. No additional unintended
conditional-rendering hiding issue was identified in the source review.

## Files changed

- `src/index.css` — content-driven hero sizing and scroll-label flow; mobile
  button sizing; removed a redundant hidden hero-location declaration and stale
  negative offset.
- `src/brand.css` — show and wrap the mobile hero location; keep the hero
  caption in normal flow on small screens.
- `HIDDEN_CONTENT_FIX_REPORT.md` — this report.

## Responsive and language verification

The responsive rules for the requested width range (320px–1920px) and the
English/Amharic style overrides were reviewed in source. Rendered screenshots
were not available: the browser connector reported that local browser access was
unavailable, and the desktop Chrome control was stopped because it could not
determine the active browser URL with sufficient confidence. Therefore, no
viewport or rendered-language visual test is claimed. Manual visual review is
still needed at 320, 360, 375, 390, 414, 480, 768, 1024, 1280, 1440, and 1920px
in both languages.

## Automated verification

- `npm run format:check` — passed.
- `npm run test -- --run` — passed: 1 test file, 15 tests.
- `npm run build` — passed with Vite 6.4.6; 1,996 modules transformed.
- `git diff --check` — passed; Git printed LF-to-CRLF working-copy notices,
  with no whitespace errors.

## Remaining issues

No unresolved source-level visibility issue was found during this audit. The
remaining limitation is rendered visual verification at the listed sizes and
in both languages, which requires browser access.
