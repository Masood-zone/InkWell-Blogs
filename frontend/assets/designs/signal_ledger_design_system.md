---
name: "Signal & Ledger Design System"
description: "Editorial blue-accented design system for a tech and business news blog, combining crisp Source Serif 4 headlines, Source Sans 3 body copy, hairline borders, and subtle scroll-reveal motion."
---

## Overview

Signal & Ledger is a modern tech and business news publication built for founders, engineers, operators, and market analysts. The interface pairs authoritative editorial typography with the calm precision of a financial ledger: cool alabaster paper surfaces, deep cobalt blue primary actions, hairline structural borders, and restrained motion that guides attention without noise.

The aesthetic draws from high-craft independent software publications: generous whitespace, unhurried reading widths, floating preview cards with soft ambient depth, live status indicators, and tactile pill controls.

## Colors

The palette anchors on a deep cobalt blue (`#0037B0` primary, `#1D4ED8` primary container) over a cool alabaster paper surface (`#FAF8FF`) with crisp white elevated cards (`#FFFFFF`). Ink hierarchy uses deep slate-navy (`#1A1B23`) for headlines and body copy, muted slate (`#434655`) for metadata and secondary text, and delicate cool-gray hairlines (`#C4C5D7`) for card and section dividers.

- **Primary & Primary Container:** Cobalt blue drives primary CTAs, active navigation states, links, and editorial category highlights.
- **Surfaces:** Layered cool-tinted off-whites (`surface`, `surface-container-low`, `surface-container`) separate reading canvas, sidebars, and interactive cards without heavy drop shadows.
- **Status:** Semantic green and amber tokens are reserved strictly for live publishing status, draft states, and reading-time or market indicators.

```yaml
colors:
  success: "#15803D"
  on-success: "#FFFFFF"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  light:
    primary: "#0037B0"
    on-primary: "#FFFFFF"
    primary-container: "#1D4ED8"
    on-primary-container: "#FFFFFF"
    primary-tint: "#EFEFFF"
    on-primary-tint: "#002682"
    secondary: "#4D5B94"
    on-secondary: "#FFFFFF"
    secondary-container: "#DCE1FF"
    on-secondary-container: "#1D2C63"
    tertiary: "#7F2500"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFDBCF"
    on-tertiary-container: "#390C00"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FAF8FF"
    on-background: "#1A1B23"
    surface: "#FAF8FF"
    surface-dim: "#D9D9E5"
    surface-bright: "#FAF8FF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F3F2FE"
    surface-container: "#EDEDF9"
    surface-container-high: "#E8E7F3"
    surface-container-highest: "#E2E1ED"
    on-surface: "#1A1B23"
    surface-variant: "#E0E1F4"
    on-surface-variant: "#434655"
    outline: "#747686"
    outline-variant: "#C4C5D7"
    inverse-surface: "#2E3039"
    inverse-on-surface: "#F0F0FB"
    inverse-primary: "#B7C4FF"
  dark:
    primary: "#B7C4FF"
    on-primary: "#002682"
    primary-container: "#1D4ED8"
    on-primary-container: "#CAD3FF"
    primary-tint: "#1D2C63"
    on-primary-tint: "#EFEFFF"
    secondary: "#B7C4FF"
    on-secondary: "#1D2C63"
    secondary-container: "#35437B"
    on-secondary-container: "#A4B2F1"
    tertiary: "#FFB59C"
    on-tertiary: "#5C1900"
    tertiary-container: "#A73400"
    on-tertiary-container: "#FFC9B7"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#11131B"
    on-background: "#E2E1ED"
    surface: "#11131B"
    surface-dim: "#11131B"
    surface-bright: "#373942"
    surface-container-lowest: "#0C0E16"
    surface-container-low: "#1A1B23"
    surface-container: "#1E1F27"
    surface-container-high: "#282932"
    surface-container-highest: "#33343D"
    on-surface: "#E2E1ED"
    surface-variant: "#434655"
    on-surface-variant: "#C4C5D7"
    outline: "#8E90A0"
    outline-variant: "#434655"
    inverse-surface: "#E2E1ED"
    inverse-on-surface: "#2E3039"
    inverse-primary: "#2151DA"
```

## Typography

A three-role editorial pairing from the Adobe Source family: **Source Serif 4** brings literary weight and authority to display headlines and article titles; **Source Sans 3** handles navigation, UI controls, and long-form reading with open counters and clean legibility; **Source Code Pro** anchors timestamps, ticker/market tags, reading times, and markdown/code blocks.

```yaml
typography:
  display-lg:
    fontFamily: "Source Serif 4"
    fontSize: 56px
    fontWeight: 600
    lineHeight: 62px
    letterSpacing: -1.2px
  display-lg-mobile:
    fontFamily: "Source Serif 4"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.6px
  display-md:
    fontFamily: "Source Serif 4"
    fontSize: 40px
    fontWeight: 600
    lineHeight: 46px
    letterSpacing: -0.8px
  display-md-mobile:
    fontFamily: "Source Serif 4"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.4px
  headline-lg:
    fontFamily: "Source Serif 4"
    fontSize: 30px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Source Serif 4"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.3px
  headline-sm:
    fontFamily: "Source Serif 4"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.2px
  title-lg:
    fontFamily: "Source Sans 3"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Source Sans 3"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Source Sans 3"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Source Sans 3"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Source Sans 3"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Source Sans 3"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Source Sans 3"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Source Code Pro"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.4px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop screens use a **Fixed-Max-Width Grid** (`max-w-7xl`, 1280px) with 24px–32px horizontal page gutters and generous vertical section rhythm (48px–64px between major editorial bands). Reading and authoring views constrain prose columns to `max-w-prose` (65–72ch) for comfortable scanning. Spacing follows a strict 4px/8px base grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 32px
```

## Elevation & Depth

Hierarchy relies on **tonal surface stepping** and **hairline outlines** (`1px solid` `outline-variant`) rather than heavy drop shadows. Primary editorial cards sit on `surface-container-lowest` (`#FFFFFF`) over `surface` (`#FAF8FF`), framed by a 1px hairline border. Only floating hero preview cards, dropdowns, and sticky navigation bars use a soft, diffused ambient shadow (`0 12px 32px -8px rgba(0, 21, 81, 0.08)`).

## Shapes

Containers use clean, approachable radii: 12px–16px (`rounded-md` / `rounded-lg`) for article cards, editor canvases, and auth panels; 8px (`rounded`) for inputs and small thumbnails; and full pills (`rounded-full`) for primary CTA buttons, category filter chips, and status badges.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, editorial, and purposeful—never bouncy or distracting. Sections and article cards enter with a subtle upward reveal (`translateY(12px)` to `0` + opacity fade), interactive cards lift gently on hover (`-2px` translateY with hairline border deepening), and live indicators (such as "Live Dispatch" or "Published") use a calm 2s ping pulse. All transitions respect `prefers-reduced-motion` and animate only `transform`, `opacity`, and color.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  card-hover:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  surface-enter:
    duration: 420ms
    delay: 0ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  marquee-scroll:
    duration: 28000ms
    delay: 0ms
    timingFunction: linear
```

## Voice & Content Strategy

- **Tone of voice:** Sharp, analytical, and direct—like a senior tech & business briefing. No hype, no filler adjectives ("revolutionary", "game-changing").
- **Capitalisation:** Sentence case for UI controls, navigation links, and form labels; headline-style or sentence-case for editorial article titles.
- **Terminology:** Use **Article** or **Post** consistently for user-authored stories, **Draft** for unpublished work, **Published** for live posts, and **Dispatch** for the main feed.
- **Button labels:** Verb-first and specific (`Publish Post`, `Save Draft`, `Update Article`, `Create Account`, `Sign In`).
- **Numbers & dates:** Tabular numerals (`tabular-nums`) for all view counts, reading times (`6 min read`), and dates (`Dec 15, 2026`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Avatar** → `@components/avatar.html` — `avatar-image`, `avatar-editable`
- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
