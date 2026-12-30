# Deepak Kushwaha — 3D Particle Portfolio (Next.js)

A high-performance, interactive 3D particle portfolio built with **Next.js 16.5.3 (App Router, JavaScript)**, **Tailwind CSS v4**, **Lenis**, and a custom **WebGL1 particle & halftone shader engine**.

## Folder Structure

```text
public/
├── data/
│   └── portrait.bin               # Binary Int16Array 3D portrait point cloud (lazy-fetched)
└── images/
    └── previews/                  # WebP screenshots for the 3D marquee belt

src/
├── app/
│   ├── layout.js                  # Local variable fonts (Anybody, Instrument Sans) & SEO metadata
│   ├── page.js                    # Server Component assembling all sections from src/data/*
│   ├── globals.css                # Tailwind v4 + modular styles entrypoint
│   ├── robots.js                  # Dynamic/static robots.txt route
│   └── sitemap.js                 # Static sitemap.xml route
├── components/
│   ├── layout/
│   │   ├── PortfolioShell.jsx     # Client WebGL + Lenis wrapper & SceneContext provider
│   │   ├── Navbar.jsx             # Adaptive floating navigation pill & mobile menu
│   │   └── FooterSection.jsx      # Footer + client-side live IST clock
│   ├── sections/                  # Props-driven section components (zero hardcoded copy)
│   │   ├── HeroSection.jsx
│   │   ├── PreviewsMarquee.jsx
│   │   ├── AboutSection.jsx
│   │   ├── ServicesSection.jsx
│   │   ├── JourneySection.jsx
│   │   ├── TechStackSection.jsx
│   │   ├── ProjectsSection.jsx
│   │   ├── AskSection.jsx         # DeepakGPT interactive Q&A
│   │   ├── GitHubSection.jsx      # 3D isometric skyline canvas + 53-week heatmap
│   │   ├── TestimonialsSection.jsx
│   │   └── ContactSection.jsx     # Clipboard email copy + mailto form + 3D plane launch
│   ├── seo/
│   │   └── JsonLd.jsx             # Safe JSON-LD structured data script renderer
│   └── ui/
│       ├── ActionButton.jsx       # Reusable 3D-extruded CTA button
│       ├── SectionHeading.jsx     # Scroll-reactive variable-width heading
│       ├── StackIcon.jsx          # SVG icon lookup for tech stack cards
│       └── ProjectArtwork.jsx     # Multi-layered 3D isometric SVG artwork lookup
├── data/                          # Centralized content — edit here to update the site
│   ├── site.js                    # Author, SEO, navigation, hero, about, contact, footer
│   ├── services.js                # 5 service offerings
│   ├── journey.js                 # Education & work milestones
│   ├── stack.js                   # 8 tech stack cards
│   ├── projects.js                # Featured projects & marquee preview images
│   ├── testimonials.js            # Client & mentor testimonials
│   ├── github.js                  # 365-day contribution levels & calendar builder
│   └── chat.js                    # DeepakGPT greeting, starter chips & Q&A rules
├── fonts/                         # Bundled .woff2 variable font files (offline-safe)
├── lib/
│   ├── seo.js                     # Schema.org @graph builder (WebSite, ProfilePage, Person, etc.)
│   └── scene/
│       ├── shaders.js             # WebGL1 particle & 45° halftone backdrop shaders
│       ├── forms.js               # 17 procedural 3D particle generators + portrait.bin loader
│       ├── skyline.js             # 2D canvas 3D isometric GitHub bar chart renderer
│       ├── tween.js               # Lightweight zero-dependency keyframe tween helper
│       └── createScene.js         # WebGL + Lenis + CSS scroll-variable controller
└── styles/
    ├── tokens.css                 # Theme palettes ([data-sec]), typography & base rules
    ├── components.css             # Reusable Tailwind @layer components (ui-btn, ui-heading, etc.)
    └── sections.css               # Section-prefixed styles (hero-*, about-*, services-*, etc.)
```

## Updating Content

All copy, links, projects, stack items, milestones, testimonials, GitHub contribution data, and DeepakGPT Q&A rules live under `src/data/` and are passed as props from `src/app/page.js`. You can update any section without editing component JSX.

## CSS Conventions

- **Shared UI classes** (`src/styles/components.css`): `.ui-wrap`, `.ui-heading`, `.ui-lead`, `.ui-btn` (`--navy`, `--blue`), `.ui-ghost`, `.ui-chip`, `.ui-icon-btn`, `.ui-input`, `.ui-select`, `.ui-textarea`.
- **Section classes** (`src/styles/sections.css`): Prefixed cleanly by section (`nav-*`, `hero-*`, `belt-*`, `about-*`, `services-*`, `journey-*`, `stack-*`, `projects-*`, `ask-*`, `github-*`, `testimonials-*`, `contact-*`, `footer-*`).

## SEO & Structured Data

- Configure your production domain via `NEXT_PUBLIC_SITE_URL` (defaults to `https://deepakkushwaha.dev` in `src/data/site.js`).
- `src/app/layout.js` exports full Next.js `Metadata` (canonical, OpenGraph, Twitter, Robots).
- `src/lib/seo.js` generates Schema.org JSON-LD (`WebSite`, `ProfilePage`, `Person`, `ItemList`, `OfferCatalog`) rendered via `src/components/seo/JsonLd.jsx`.

## Scripts

```powershell
npm run dev     # Start local development server
npm run lint    # Run ESLint
npm run build   # Build production bundle
npm run start   # Serve production build
```
