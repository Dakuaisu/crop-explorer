# AgriApp design system

## 1. Atmosphere & identity

Keep the existing quiet, practical student-project interface: muted agricultural greens, readable forms, and lightly elevated white panels. This release extends the existing interface rather than redesigning it.

## 2. Color

The Tailwind theme in `AgricultureApp/src/index.css` owns the existing brand tokens: `text` (pale yellow), `background` (dark green), `primary` (muted green), and `secondary` (olive green). Use Tailwind's white and gray neutrals for panels, input surfaces, borders, and body text; use red-600/red-700 for invalid borders and error text.

## 3. Typography

Use the existing Tailwind sans-serif stack. Page titles use `text-3xl`/`sm:text-4xl` and extra-bold weight; section headings use `text-xl` and bold; body copy uses the default size; labels, hints, and errors use `text-sm`.

## 4. Spacing & layout

Use Tailwind's spacing scale. Content is centered at `max-w-xl` or `max-w-3xl`, with `px-4` page gutters, `gap-4` form spacing, and `p-4`/`sm:p-6` panel padding. Form fields stack on mobile and use two columns at `sm`; comparisons must remain readable on narrow screens.

## 5. Components

- **Field**: associated label, numeric input, persistent guidance, and an associated error when invalid. Focus uses the existing secondary ring; errors use the red border and text tokens.
- **Button**: rounded green fill, light text, primary hover, and a visible keyboard focus indication. Use native button semantics.
- **Panel**: rounded, translucent white surface with the existing small shadow and responsive padding. Use semantic headings and ordinary document flow.
- **Navigation**: shared `Navigation` and `Footer` components frame both routes. Links retain their native keyboard behavior.

## 6. Motion & interaction

No decorative animation is required. State changes should be explicit and accessible without relying on motion, color alone, or hover.

## 7. Depth & surface

The existing strategy is mixed: translucent white panels with `shadow-sm`, input borders, and a solid navigation bar. Do not introduce a different elevation language.

## 8. Accessibility constraints & accepted debt

Controls need visible labels, keyboard access, focus indication, and programmatically connected guidance and errors. Result language must identify dataset limitations. Preserve readable reflow at mobile, tablet, and desktop widths. Existing brand-color contrast and legacy visual inconsistencies are outside this feature release and are not represented as newly approved debt.
