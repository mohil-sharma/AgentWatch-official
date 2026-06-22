---
feature: world-class-saas-elevation
status: delivered
specs: []
plans:
  - docs/compose/plans/world-class-saas-elevation.md
branch: main
commits: (local changes, not yet committed)
---

# AgentWatch World-Class SaaS Elevation — Final Report

## What Was Built

A comprehensive visual polish pass across the AgentWatch marketing website, targeting 5 specific areas that separate the current site from top-tier SaaS products like Linear, Vercel, and Resend. The changes are purely visual — no new sections, no new copy, no new functionality.

**Typography:** Hero headline increased from `clamp(2.6rem, 6.5vw, 5.2rem)` to `clamp(3rem, 8vw, 6rem)` with tighter letter-spacing (`-0.04em`). Section subtitle bumped to `17px` with improved line-height.

**Hero:** Replaced the two-column layout with a centered single-column design. Primary CTA is now pill-shaped. Secondary CTA converted to a text link. Added an inline "Trusted by" social proof strip between CTAs and the terminal block. Glow orb behind terminal enlarged for more visual impact.

**Glass Cards:** Updated `.glass`, `.feature-card`, `.metric-card`, and `.card-hover` surfaces with visible borders (`rgba(255,255,255,0.06)` base, `0.1` on hover), inset top-edge highlight (`inset 0 1px 0 rgba(255,255,255,0.06)`), and improved hover box-shadows with a subtle blue glow ring.

**Spacing & Rhythm:** Features section vertical padding increased from `py-16 md:py-24` to `py-20 md:py-32`. Section divider max-width expanded to `560px` with stronger opacity.

**Nav:** Nav links changed from `border-radius: 6px` to `100px` (pill shape). Hover background reduced to `rgba(255,255,255,0.05)`. Scrolled state uses `rgba(255,255,255,0.06)` border for frosted glass effect.

## Architecture

All changes are confined to the Astro website components and global CSS:

### Files Modified

| File | Changes |
|------|---------|
| `website/src/styles/global.css` | Card surface improvements, pill buttons, nav link hover, section divider, inset highlights |
| `website/src/components/Hero.astro` | Centered layout, larger headline, text-link secondary CTA, trusted-by strip, enlarged glow |
| `website/src/components/Nav.astro` | Pill-shaped nav links, frosted glass scrolled border |
| `website/src/components/SocialProof.astro` | New `.metric-card` class with proper glass treatment |
| `website/src/components/Features.astro` | New `.feature-card` class, increased section padding, subtitle sizing |

### Design Decisions

- **Pill buttons everywhere:** Changed `.btn-primary`, `.btn-secondary`, and `.btn-hero` to `border-radius: 100px` for consistency with Linear/Vercel's CTA style.
- **Text link for secondary CTA:** Replaced the ghost button with a plain text link in the hero — reduces visual competition with the primary CTA.
- **Inset top-edge highlight:** Added `inset 0 1px 0 rgba(255,255,255,0.06)` to all card surfaces — creates a frosted glass effect with a lit top edge, matching Linear/Clerk's card aesthetic.
- **Metric cards as standalone component:** SocialProof metrics use a dedicated `.metric-card` class instead of generic `.glass` — allows independent tuning without affecting other glass elements.

## Usage

No configuration changes required. The visual updates are applied automatically when the website is built:

```bash
cd website
npm run build
```

## Verification

- `npm run build` completed successfully with zero errors
- All 9 static pages generated without warnings
- Tailwind CSS compiled without issues

## Journey Log

- [lesson] Centered single-column hero layout reads as more confident than two-column — the terminal block serves as the visual weight on its own.
- [lesson] Converting secondary CTA to a text link reduces cognitive load — users focus on the single primary action.
- [lesson] Inset top-edge highlight (`inset 0 1px 0`) is the key differentiator between flat dark cards and premium frosted glass.
