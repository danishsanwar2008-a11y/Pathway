# Roadmap redesign: direction notes (Nov 29, 2026)

Mockups: `public/mockups/roadmap-calm.html` and `public/mockups/landing-demo.html`
(served at http://localhost:5173/mockups/... by `npm run dev`). Nothing here changes the app
until the founder picks a look.

## Founder's brief (Nov 29)
- Cleaner, no AI-made look. Simple is best. Students want to see their ECs and get to the
  research tool, not learn an interface.
- No small text that does nothing: every word on screen must help the student act.
- Keep the raised, slightly 3D cards. Keep the columns (9th to 12th).
- A thin gold line runs through the years as a visual path, with no arrows and no
  "this leads to that".
- The checklist stays under each EC, behind a "Completion items" dropdown.
- The goal is a normal card in its year, titled "Your goal" and highlighted: a personal
  project or build to enter into competitions like ISEF. Not binding.
- Visible actions: Explore ECs, Edit my answers, Remix, Download PDF, as well-made buttons.
- The bar: Apple, Linear, well-made product apps. Landing: a Linear-style live demo of a
  sample student, smooth and readable, replacing the laggy scroll story.

## System
- **Colour:** the tokens in `src/index.css`, nothing new. Warm off-white ground, white cards,
  near-black ink (#0A0A0A), muted ink for meta. Gold appears only on the timeline line, the
  "You are here" dot, the goal card and the focus ring. Black is the one main button.
- **Type:** Instrument Serif for the page title and the goal title only. Inter 400/500 for
  everything else: EC names 17px/500, body 16px, meta 14px, labels 13px. Sentence case, no
  tracked capitals, nothing under 13px.
- **Cards:** white, 1px hairline (ink at 8%), radius 16px, a soft two-layer shadow at rest,
  lifting 2px on hover. Inner elements use radius 10px.
- **Buttons:** one black pill per screen (Explore ECs). Secondary actions are white pills with a
  hairline and an icon. A two-option segmented control for the layout. Press shrinks to .97.
- **Motion:** hover 150ms, press 90ms, one ease cubic-bezier(.2,.8,.2,1); transform, opacity and
  colour only. Under reduced motion only colours change.

## Influences
- Apple: pill-shaped actions, the press-shrink, generous type.
- Linear: restraint, hairline borders, one accent used sparingly.
- Stripe: quiet two-layer card shadows instead of heavy borders.
Nothing copied from any brand's identity; the look stays Pathway's gold, black and white.
