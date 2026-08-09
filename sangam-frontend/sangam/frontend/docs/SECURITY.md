# Frontend security checklist — SANGAM dashboard

Verified mechanically where possible; scan commands included so you can re-run them.

## Verified in this build

| Requirement | Status | How |
|---|---|---|
| No hardcoded secrets | PASS | Regex scan across `src/`, configs, `package.json` — no credential literals. Only two env vars referenced, both `VITE_`-prefixed and non-secret. |
| No unsafe HTML injection | PASS | Zero `dangerouslySetInnerHTML`, zero `innerHTML =`, zero `eval()`. Citizen ticket text renders as a React child (auto-escaped). A test asserts an `<img onerror>` payload renders as literal text. |
| Map markers built safely | PASS | `IncidentMap` uses `document.createElement` + `textContent`, never `innerHTML`, even for dynamic marker labels. |
| Token discipline | PASS | `validate-tokens.cjs --dir src/` reports no violations — no raw hex anywhere; all colour flows primitive → semantic → component. |
| Backend origin not in bundle | PASS | Dev uses a Vite proxy on `/api`; production expects same-origin or a reverse proxy. No backend URL compiled into client JS. |
| Accessibility (priority 1) | PASS | All 12 token colour pairs meet WCAG AA — see the contrast table run during token generation. `#16A34A` was corrected to `#15803D` for `--primary` after measuring 3.30:1. |
| Touch targets (priority 2) | PASS | `min-h-touch` (44px) on every interactive control: rows, buttons, disclosure toggles, map markers (36px visual with 44px hit area via padding). |
| Keyboard operability | PASS | Every control is a real `<button>`; skip-link to `#main`; visible `:focus-visible` ring using `--color-ring`; tested with `user.tab()` + `{Enter}`. |
| Reduced motion | PASS | Global `prefers-reduced-motion` override in `src/styles/index.css`; all transitions 200–300ms per the checklist. |
| Colour not sole meaning | PASS | Hazard and asset badges always carry a text label alongside colour. |

## Re-run the scans

```bash
grep -rn "dangerouslySetInnerHTML\|\.innerHTML\s*=\|eval(" src/
grep -rnE "(api[_-]?key|secret|password|token)\s*[:=]\s*['\"][A-Za-z0-9_-]{8,}" src/
node <design-system>/scripts/validate-tokens.cjs --dir src/
npm audit --omit=dev
```

## Not yet done — carry into the API-wiring step

- **`npm audit`** could not run here (no registry access). Run it after `npm install` and before locking `package-lock.json`.
- **CSP headers** are a server concern; the Vite dev server does not set them. For production, serve `dist/` behind a reverse proxy with at minimum:
  `default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https://tile.openstreetmap.org; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'`
  plus `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`.
  Note: Tailwind compiles to a static stylesheet, so **no `unsafe-inline` is required** — this was a design constraint, not an accident.
- **CORS** — locked to the frontend origin on the FastAPI side, not here. No wildcard.
- **Client validation is UX only.** Every write must be re-validated by Pydantic on the backend before touching Postgres.

## Dependencies and why each is present

| Package | Purpose | Note |
|---|---|---|
| react, react-dom | UI runtime | — |
| vite, @vitejs/plugin-react | Build/dev server | — |
| tailwindcss, postcss, autoprefixer | Utility CSS, compiled at build time | Zero runtime cost; avoids inline styles so CSP stays strict |
| clsx, tailwind-merge | shadcn's `cn()` class composer | Tiny, no transitive deps |
| class-variance-authority | shadcn variant API for Button/Badge | — |
| @radix-ui/react-slot | shadcn `asChild` polymorphism | Radix supplies correct focus/aria behaviour |
| @radix-ui/react-collapsible | Reserved for disclosure patterns | **Currently unused** — remove before locking if the hand-rolled disclosure stays |
| lucide-react | SVG icon set | Checklist forbids emoji as icons |
| maplibre-gl | Map rendering | Lazy-imported inside `useEffect` so it stays out of the initial bundle |
| vitest, jsdom, @testing-library/* | Component tests | devDependencies only |
