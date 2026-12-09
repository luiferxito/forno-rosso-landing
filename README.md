# Forno Rosso — Artisanal Pizzeria Landing Page

Static promotional landing page and direct WhatsApp ordering experience for **Forno Rosso**, designed to showcase the brand story, signature menu, promotions, gallery, and customer testimonials with zero client-side frameworks or database overhead.

## Commercial Objective

- **Lead & Order Conversion:** Streamline customer discovery from hero and menu cards directly into a pre-filled WhatsApp order flow (`https://wa.me/<NUMBER>?text=...`).
- **Performance & Accessibility:** Deliver fast First Contentful Paint via local optimized WebP assets, strict HTML/CSS/JS separation, WCAG AA contrast, and full keyboard navigation.
- **Zero-Friction Hosting:** Deploy cleanly on Railway with automatic Bun or Node runtime support.

---

## Tech Stack

- **Markup:** Semantic HTML5 (`index.html`, Schema.org JSON-LD, OpenGraph/Twitter meta tags, CSP policy)
- **Styling:** Modular CSS3 (`css/styles.css` with design tokens, CSS Grid/Flexbox, `aspect-ratio` layout stability, `prefers-reduced-motion` support, plus `css/noscript.css` fallback)
- **Client Logic:** Vanilla ES6+ JavaScript (`js/script.js` — accessible mobile drawer with `Escape` & focus trap, inline form validation, URL-encoded WhatsApp serialization, `IntersectionObserver` scroll reveals)
- **Server Runtime:** Express 5 static server (`server.js`) compatible with both **Node.js** and **Bun**

## Directory Structure

```text
forno-rosso-landing/
├── index.html            # Main semantic landing page
├── favicon.svg           # Brand vector favicon
├── server.js             # Express server (0.0.0.0:PORT, MIME headers, 404 fallback)
├── package.json          # Bun/Node-compatible scripts & Express dependency
├── bun.lock              # Lockfile for deterministic installs
├── metadata.json         # App metadata
├── css/
│   ├── styles.css        # Design tokens, layout, components, animations, media queries
│   └── noscript.css      # Navigation fallback when JavaScript is disabled
├── js/
│   └── script.js         # Mobile drawer, inline validation, WhatsApp integration
├── img/
│   ├── hero.webp         # Hero background (1600x900)
│   ├── hero-800.webp     # Responsive hero variant (800x450)
│   ├── nosotros.webp     # Brand story feature image (800x960)
│   ├── pizza-01..06.webp # Six menu product images (800x600)
│   ├── promo.webp        # Promotional offer image (800x800)
│   └── galeria-01..04.webp # Gallery square tiles (600x600)
└── README.md
```

---

## Local Setup

### Prerequisites

- **Node.js** `>= 18` or **Bun** `>= 1.1`

### Install & Run

```bash
# Using npm / Node.js
npm install
npm start

# Or using Bun
bun install
bun run start
```

Open `http://localhost:3000` in your browser.

### Available Scripts

| Script | Purpose |
| :--- | :--- |
| `npm start` / `bun run start` | Starts `server.js` using Node.js or Bun automatically |
| `npm run dev` | Starts `server.js` directly with Node.js |
| `npm run build` | Validates server/client JS syntax (`node --check`) |
| `npm run lint` | Runs syntax checks on `server.js` and `js/script.js` |

---

## Railway Deployment

This repository is configured for **zero-config Railway deployment** (Railpack / Nixpacks):

1. Push the repository to GitHub and connect it to a new Railway service.
2. Railway automatically installs dependencies (`bun install` or `npm install`) and executes `start` from `package.json`.
3. `server.js` binds strictly to host `0.0.0.0` and reads `process.env.PORT || 3000`, matching Railway's dynamically injected `PORT` environment variable.
4. Optional environment variable:
   - `ENFORCE_FRAME_DENY=true` — adds `X-Frame-Options: DENY` response header when running outside embedded preview iframes.

### Pre-Launch Configuration Checklist

- Update `WHATSAPP_NUMBER` in `js/script.js` with the authorized E.164 business phone number (digits only, e.g., `573001234567`).
- Replace sample address, hours, phone, prices, and fictional testimonials (`(Testimonio ficticio)`) in `index.html` with verified business details.

---

## Live Railway URL

> **Production URL:** `https://<your-service-name>.up.railway.app` *(replace with your deployed Railway domain)*

---

## AI Model Comparison (OpenCode Evaluation)

| Dimension | Model 1 | Model 2 |
| :--- | :--- | :--- |
| **Model Identifier** | `<Model 1 Name / Version>` | `<Model 2 Name / Version>` |
| **HTML/CSS Layout Fidelity** | _TBD_ | _TBD_ |
| **JS Accessibility & Validation** | _TBD_ | _TBD_ |
| **Asset & Performance Optimization** | _TBD_ | _TBD_ |
| **Deployment Readiness (Railway)** | _TBD_ | _TBD_ |
| **Overall Notes** | _TBD_ | _TBD_ |
