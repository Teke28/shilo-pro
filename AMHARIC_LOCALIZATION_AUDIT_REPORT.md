# SHILO Production Amharic Localization Audit

## Summary

Reviewed the active English-to-Amharic interface, interactive copy, and portfolio
data. Refined awkward phrasing and voice, added missing Amharic labels and
portfolio captions, and fixed two section headings that were falling back to
English fragments. English copy, destinations, and website behavior were
preserved.

## Issues corrected

- The About section described an individual creator with plural wording. Its
  Amharic copy now consistently uses first-person singular where the English
  does, while retaining plural language for work done together.
- Several slogans and section headings were literal or unclear. The hero and
  portfolio titles now use concise, natural Amharic phrasing.
- The Contact heading was assembled from English fragments, leaving “in” in
  the Amharic version. It now renders a complete Amharic sentence, while the
  English heading remains unchanged.
- The social heading translated “CONNECT WITH” as an awkward isolated phrase.
  It now uses a complete localized heading in Amharic.
- Motion controls and the creator portrait description lacked Amharic labels.
  These labels are now translated.
- Ten newer portfolio titles and their captions lacked Amharic entries and
  could appear in English. They now have Amharic translations.
- Video-production terms, contact prompts, navigation actions, and other
  interactive labels were refined for consistency and polite tone. Duplicate
  translation keys were removed so a later entry cannot silently override an
  earlier one.

## Areas reviewed

- Hero, navigation, language controls, mobile menu, About, services, portfolio,
  TikTok profile and Vlog, social follow section, Contact, form, and footer.
- Contact form labels, placeholders, validation messages, email-draft status,
  and accessibility names.
- Portfolio filters and lightbox controls, image alternative text, social link
  names, and motion controls.
- Creator, service, and portfolio data translations, including all 20 portfolio
  project titles and their displayed notes.

## Terminology and voice

The copy now distinguishes the creator’s individual voice from SHILO
Production’s company voice. Video capture, cinematography, editing,
post-production, and photography labels use consistent Amharic terminology;
established platform names and handles remain unchanged.

## Interactive checks

Automated tests verify language switching and persistence, the Amharic contact
social-links group name, all empty-field validation messages, malformed email
validation, and the localized valid email-draft status. They also cover
localized navigation open/closed labels, portfolio filters, lightbox controls,
and all configured portfolio titles. The email handoff remains mocked in tests,
so no real email application is opened.

The form currently creates a `mailto:` draft locally; the project has no remote
submission, loading, or server-failure state to localize. The valid draft
handoff and its visible status were tested.

## Visual review and limitations

The local development server started, but the available in-app browser could
not connect to `http://127.0.0.1:5173/` and returned a connection timeout. No
desktop or mobile screenshot review was completed, and no viewport dimensions
are claimed as visually tested. Automated DOM tests and source-level inspection
were completed instead.

The Amharic copy was reviewed for grammar, meaning, tone, consistency, and
clarity, but it should receive a final review from a fluent native Ethiopian
Amharic editor before production publication.

## Files changed

- `src/i18n/translations.js` — humanized and completed Amharic translations.
- `src/App.jsx` — localized the Contact heading without changing its English
  presentation.
- `src/components/SocialFollow.jsx` — localized the social section heading.
- `src/App.test.jsx` — expanded bilingual and Amharic interaction coverage.
- `AMHARIC_LOCALIZATION_AUDIT_REPORT.md` — this report.

## Validation

- `npm run format:check` — passed; all checked files match Prettier formatting.
- `npm run test -- --run` — passed; 15 tests passed.
- `npm run build` — passed; Vite generated the production bundle.
- `git diff --check` — passed. Git printed only its line-ending notices for the
  four modified source files.

No changes were committed or pushed.
