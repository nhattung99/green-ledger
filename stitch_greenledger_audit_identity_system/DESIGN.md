---
name: Eco-Carbon
colors:
  surface: '#f8f9ff'
  surface-dim: '#d0dbed'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e6eeff'
  surface-container-high: '#dee9fc'
  surface-container-highest: '#d9e3f6'
  on-surface: '#121c2a'
  on-surface-variant: '#3c4a42'
  inverse-surface: '#27313f'
  inverse-on-surface: '#eaf1ff'
  outline: '#6c7a71'
  outline-variant: '#bbcabf'
  surface-tint: '#006c49'
  primary: '#006c49'
  on-primary: '#ffffff'
  primary-container: '#10b981'
  on-primary-container: '#00422b'
  inverse-primary: '#4edea3'
  secondary: '#2b6954'
  on-secondary: '#ffffff'
  secondary-container: '#adedd3'
  on-secondary-container: '#306d58'
  tertiary: '#52625c'
  on-tertiary: '#ffffff'
  tertiary-container: '#96a69f'
  on-tertiary-container: '#2d3c37'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#6ffbbe'
  primary-fixed-dim: '#4edea3'
  on-primary-fixed: '#002113'
  on-primary-fixed-variant: '#005236'
  secondary-fixed: '#b0f0d6'
  secondary-fixed-dim: '#95d3ba'
  on-secondary-fixed: '#002117'
  on-secondary-fixed-variant: '#0b513d'
  tertiary-fixed: '#d5e6df'
  tertiary-fixed-dim: '#bacac3'
  on-tertiary-fixed: '#101e1a'
  on-tertiary-fixed-variant: '#3b4a44'
  background: '#f8f9ff'
  on-background: '#121c2a'
  surface-variant: '#d9e3f6'
typography:
  display-lg:
    fontFamily: Noto Serif
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Noto Serif
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Noto Serif
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
  headline-sm:
    fontFamily: Noto Serif
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  title-lg:
    fontFamily: Work Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Work Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Work Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-md:
    fontFamily: Work Sans
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Work Sans
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 8px
  container-max: 1280px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 40px
---

## Brand & Style
The design system is built upon the "Eco-Carbon" narrative—a fusion of rigorous data-driven accounting and the vibrant vitality of flourishing ecosystems. The brand personality is **Trustworthy, Environmental, Data-driven, and Vibrant**. 

The design style is **Corporate Modern with Tactile Accents**. It utilizes high-quality typography and structured layouts to convey authority in carbon markets, while employing "glassmorphism" and "tonal layering" to mimic the layers of a forest canopy. The visual response should feel breathable yet precise, evoking the feeling of a high-tech laboratory situated within a rainforest.

**Visual Principles:**
- **Lush Precision:** High-fidelity data visualization paired with organic imagery.
- **Atmospheric Depth:** Use of translucency to represent the "thin blue line" of the atmosphere and the density of carbon sequestration.
- **Vitality:** Motion and color should feel alive, avoiding the static "industrial" feel of traditional fintech.

## Colors
The palette is rooted in the "Emerald Growth" primary (#10B981), a color that signals both environmental health and financial "green" signals.

- **Primary (Emerald Green):** Used for primary actions, success states, and key data points.
- **Secondary (Forest Green):** #064E3B. Used for deep contrast, headers, and professional anchoring. It provides the "weight" needed for financial trust.
- **Supporting (Moss):** #4d7c0f. Used for secondary data categories and organic accents.
- **Backgrounds (Soft Mint):** #ECFDF5. A cooling, low-strain background that distinguishes the interface from generic white-label SaaS.
- **Text (Charcoal):** #1F2937. Ensures AA/AAA accessibility against mint and emerald backgrounds.

## Typography
The typographic strategy balances the editorial authority of **Noto Serif** with the functional clarity of **Work Sans**. 

- **Noto Serif** is reserved for headlines and "Hero" moments. It should always maintain high contrast; when used over Emerald backgrounds, it should transition to white or the deepest Forest Green to ensure legibility.
- **Work Sans** handles all data-heavy tasks, UI labels, and long-form body text. Its neutral, grounded nature ensures that complex carbon ledger data remains readable and professional.
- **Contrast Note:** Avoid using thin weights of Noto Serif on vibrant backgrounds to prevent "vibrations." Stick to semi-bold or bold weights for headlines.

## Layout & Spacing
The layout follows a **Fluid Grid** model with generous "Oxygen" (whitespace) to reflect the environmental theme.

- **Grid System:** A 12-column grid for desktop with 24px gutters. Elements should be grouped in logical "clusters" (e.g., 4-column cards for metrics).
- **Rhythm:** An 8px linear scale is used for all internal component spacing (padding, gaps).
- **Mobile Adaptation:** On mobile devices, the 12-column grid collapses to a single column with 16px side margins. Data tables should transition to card-based views to maintain readability.
- **Imagery Placement:** Full-width forest canopy "breaks" are used between major data sections to provide visual relief.

## Elevation & Depth
This design system utilizes **Tonal Layers** combined with **Atmospheric Blurs**.

- **Surface 0 (Base):** Soft Mint (#ECFDF5).
- **Surface 1 (Cards):** Pure White with a subtle 1px border in Forest Green at 10% opacity.
- **Surface 2 (Floating UI):** Semi-transparent white (80% opacity) with a 16px backdrop blur, used for navigation bars and modal overlays.
- **Shadows:** Avoid heavy black shadows. Use "Tinted Ambient Shadows"—soft, 20% opacity shadows using the Forest Green (#064E3B) hue to create a natural, organic lift.

## Shapes
The shape language is **Rounded**, reflecting the soft curves found in nature (leaves, topography).

- **Standard Elements:** Buttons, inputs, and small cards use a 0.5rem (8px) radius.
- **Large Containers:** Feature sections and dashboard widgets use a 1rem (16px) radius to feel more approachable.
- **Interactive States:** On hover, cards may subtly increase their "lift" via shadow, but the corner radius remains constant to maintain grid integrity.

## Components
- **Buttons:** Primary buttons use the Emerald Green background with white Work Sans text (Bold). Secondary buttons use an Emerald Green outline with Forest Green text.
- **Carbon Chips:** Used for "Metric Tags" (e.g., "CO2e Saved"). These should have a light moss background with dark forest green text and a circular icon prefix.
- **Data Cards:** High-contrast containers with Noto Serif titles. They should feature subtle sparklines in Emerald Green to show carbon trends.
- **Input Fields:** Minimalist style with a focus state that utilizes a 2px Emerald Green bottom border or glow.
- **Navigation:** A top-anchored "Glass" bar that blurs the forest imagery behind it as the user scrolls, maintaining a constant connection to the "Eco" aesthetic.
- **Progress Indicators:** Use organic "leaf" or "seed" icons to represent milestones in sequestration goals.