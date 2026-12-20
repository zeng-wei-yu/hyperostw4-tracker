# TW HyperOS Tracker — Visual System

> Ownership rule: Canva defines visual direction. GitHub owns the actual website, page structure, behavior, data, and deployment.

## Team responsibilities

### Canva — Visual Design
- Brand identity, logo usage, color palette, typography, icon style, illustration and visual assets.
- Reusable visual component appearance: cards, buttons, badges, labels, borders, gradients, and shadows.
- Visual proposals and design references for future changes.
- Keep the design system independent from page architecture. Canva layouts are references, not the website source.

### GitHub — Website Engineering
- HTML page structure, CSS implementation, JavaScript interactions, responsive behavior, accessibility, SEO, and deployment.
- Shared components and styles across all six pages.
- Firmware data model and `data/firmware.json` as the single source of truth.
- Version control, review, testing, and release management.

### ChatGPT — Integration and Quality
- Translate approved visual direction into maintainable code.
- Keep all six pages consistent and ensure mobile/desktop usability.
- Validate data, links, navigation, accessibility, and regressions before changes are considered complete.
- Never publish v2.0 as the official site without the owner's explicit approval.

## Current visual tokens

These values are the current implementation baseline, extracted from `assets/css/style.css`. Canva may propose refinements, but GitHub code remains the implementation source of truth until a visual change is approved and implemented.

| Token | Value | Usage |
|---|---|---|
| Background | `#071426` | Main midnight-navy canvas |
| Panel | `#102840` | Header and base panels |
| Cyan | `#55D7E8` | Brand accent, links, highlights |
| Blue | `#669CFF` | Secondary accent |
| Green | `#6CE0B1` | Confirmed/released states |
| Text | `#EDF6FF` | Primary text |
| Muted | `#91A8BF` | Secondary text |
| Border | `rgba(158,190,220,.16)` | Subtle dividers and card outlines |

### Typography
- Latin: DM Sans
- Traditional Chinese: Noto Sans TC
- Use clear hierarchy, readable line-height, and avoid overly condensed text.
- Small metadata must remain legible on mobile.

## Visual principles
1. Technical and trustworthy, not noisy or overly decorative.
2. Midnight-navy foundation with restrained cyan/blue highlights.
3. Strong hierarchy: page title, section heading, card title, metadata.
4. Cards should feel deliberate and consistent, with subtle borders and depth.
5. Status colors must be consistent and must not rely on color alone.
6. Mobile readability takes priority over decorative density.
7. Preserve the HY/TW brand signature without forcing the Canva-era page layout into GitHub.

## Change workflow
1. Canva proposes a visual change as a style reference or component study.
2. Owner reviews and approves the visual direction.
3. GitHub implements the approved visual change in shared CSS/components.
4. Test all affected pages at mobile and desktop widths.
5. Commit only to `site-v1` during development; do not change `main`.
6. Keep the current old site as the official site until v2.0 is explicitly approved for release.

## Non-goals for Canva
Canva does not own HTML structure, navigation, responsive breakpoints, data, URLs, JavaScript behavior, or deployment. A Canva website or page is never treated as the production source code.
