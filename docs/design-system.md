# Blue Health — Design System

Reverse-engineered from `app.bluehealth.co` (Appointments + Account views).
Tokens extracted from the live CSS variable set (`--t0`…`--t270`, ~390 entries).

---

## 1. What I saw on the Account page

**URL:** `https://app.bluehealth.co/account`

**Header**

- Back-arrow (`←`) + breadcrumb: **Blue Health Intelligence / Account** (floating pill spanning content + photo columns).

**Greeting block**

- `Hello` (serif display, oversized)
- `Welliton Gervickas` (monospace, muted)
- Sub-copy: _"Find here all the information relating your personal data and the application."_

**Section 1 — General** (mint-tinted card, bullet marker in royal blue)
| Row | Trailing icon |
|---|---|
| Identity verification | shield-check |
| Email verification | envelope |
| About me | ID card |
| Address | map pin |
| Billing details | credit card |
| Settings | cog |

**Section 2 — Legal Notice** (warm-grey tinted card)

- Terms and Conditions → (right arrow)
- Privacy Policy →

**Section 3 — Support** (white card)

- FAQ — question-bubble icon
- Contact us — question-circle icon

**Footer action**

- `⟶ Sign out` (plain text link with icon, no card, low emphasis)

**Right column**

- Full-height ambient portrait photo (soft-focus person silhouette behind vertical blinds).

**Sidebar footer (persistent)**

- NL / EN language toggle (active = yellow pill)
- Dark-mode moon icon

---

## 2. Brand foundations

### 2.1 Design principles

1. **Editorial, not clinical.** Warm cream backgrounds, serif display type, soft tinted surfaces — closer to a wellness magazine than a hospital portal.
2. **Instrumentation cues.** Monospace type on labels and metadata signals "measurement" and "data" without feeling sterile.
3. **One loud action per view.** A single saturated-blue CTA; everything else is quiet list-links.
4. **Rounded, pill-forward geometry.** Heavy use of full-radius pills for headers, buttons, and toggles.
5. **Ambient imagery over illustration.** Photography functions as atmosphere, never as content.

### 2.2 Logo

- Wordmark **"blue"** set in the proprietary display face (rounded geometric sans, all lowercase).
- On splash, expands to **"blue / Health Intelligence"** — "Health" and "Intelligence" in matching weight, wide letter-spacing.
- Mark: a Libra-like open-ring glyph rendered in sage green `#8fc9a3` — used as a decorative anchor next to appointment copy.

---

## 3. Color

All colors exist in the product as a base hue + **10 alpha ramps** (`05, 10, 20, 30, 40, 50, 60, 70, 80, 90%`). Treat each brand color as a ramp, not a single swatch.

### 3.1 Surfaces & ink

| Role              | Token    | Hex       | Notes                                                                 |
| ----------------- | -------- | --------- | --------------------------------------------------------------------- |
| `surface/canvas`  | `--t222` | `#FCFAF5` | Warm cream — the primary background.                                  |
| `surface/raised`  | `--t254` | `#F3F0EC` | Legal Notice card, hover states.                                      |
| `surface/neutral` | `--t242` | `#F6F6F6` | Generic neutral panel.                                                |
| `surface/mint`    | `--t237` | `#EDF7F3` | Primary accent-card tint (General, My Appointment).                   |
| `surface/white`   | `--t0`   | `#FFFFFF` | Support card, modal.                                                  |
| `ink/primary`     | `--t221` | `#00000F` | Body text, headings (near-black, warm-biased).                        |
| `ink/inverse`     | `--t0`   | `#FFFFFF` | Text on dark / blue fills.                                            |
| `ink/button-dark` | `--t240` | `#1E000A` | Button label on tinted grounds (deep wine-black).                     |
| `ink/warm`        | `--t226` | `#411914` | Warm-bias dark, used for maroon accents and 5–20% tints for dividers. |

### 3.2 Brand / action

| Role                                     | Token    | Hex       |
| ---------------------------------------- | -------- | --------- |
| `brand/primary` — CTA, active dot        | `--t239` | `#0000FF` |
| `brand/secondary` — steel blue           | `--t238` | `#517887` |
| `brand/highlight` — active toggle fill   | `--t229` | `#FFE100` |
| `brand/highlight-tint` — chip background | `--t241` | `#FFFFBE` |

### 3.3 Semantic / status

Each comes with the full 10-step alpha ramp for tints and borders.

| Role                        | Base                 | Deep                 | Use                                                                                                 |
| --------------------------- | -------------------- | -------------------- | --------------------------------------------------------------------------------------------------- |
| **Success / "green" zone**  | `#48BB84` (`--t250`) | `#007A55` (`--t232`) | Positive trend, good range. Sage family: `#8FC9A3` / `#456F4D` / `#B9E1D2` for decorative tints.    |
| **Warning / "yellow" zone** | `#F2C94C` (`--t246`) | `#E8A155` (`--t247`) | Attention, mid range.                                                                               |
| **Caution / "orange"**      | `#FFA94C` (`--t251`) | `#E05F3B` (`--t252`) | Elevated risk.                                                                                      |
| **Error / "red" zone**      | `#C55538` (`--t248`) | `#7B2925` (`--t249`) | Out-of-range, danger. Also `#D6575E`, `#C74C52`, `#FD6C74`, `#F98C8D` for notification/pink family. |

> **Health-threshold mapping (useful for a metrics tracker):**
> `green = #48BB84` • `yellow = #F2C94C` • `orange = #FFA94C` • `red = #C55538`

### 3.4 Neutrals (warm grey scale)

`#262626` → `#424242` → `#525252` → `#8C8C8C` → `#989692` → `#A1A1A1` → `#C9C7C2` → `#DEDCD8` → `#E5E5E5` → `#F6F6F6`

Body dividers use `#411914` at 10% alpha (`#4119141A`) — a warm hairline rather than a cold grey.

---

## 4. Typography

### 4.1 Families

| Family            | Style                                  | Role                                                                                                                      |
| ----------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **BSTSymbol**     | Display serif (custom)                 | Headings, hero words (`Hello`, section titles like _Blue Health Amsterdam_, _Prepare for your visit_).                    |
| **BSTSymbolMono** | Monospace (custom)                     | User metadata, nav labels, breadcrumb subline, tag-style labels (_My appointment_, _General_, _Legal Notice_, _Support_). |
| **Dot**           | Dotted display (custom)                | Reserved — likely numerics/accents.                                                                                       |
| _System fallback_ | `ui-sans-serif, system-ui, sans-serif` | Body text, form inputs.                                                                                                   |

### 4.2 Type scale (observed)

| Token           | Size    | Weight | Family           | Example                                           |
| --------------- | ------- | ------ | ---------------- | ------------------------------------------------- |
| `display/xl`    | 64 / 72 | 400    | BSTSymbol        | "Hello"                                           |
| `display/lg`    | 32 / 40 | 600    | BSTSymbol        | "Blue Health Amsterdam", "Prepare for your visit" |
| `display/md`    | 24 / 32 | 600    | BSTSymbol        | Row titles ("Identity verification")              |
| `label/section` | 16 / 24 | 400    | BSTSymbolMono    | "• My appointment", "• General"                   |
| `label/nav`     | 14 / 20 | 400    | BSTSymbolMono    | Sidebar items, language toggle                    |
| `body/md`       | 16 / 24 | 400    | Sans / BSTSymbol | Paragraph copy                                    |
| `body/sm`       | 13 / 20 | 400    | Sans             | Helper ("more about this location")               |
| `button/md`     | 16 / 24 | 500    | BSTSymbol        | "Book your check →"                               |

### 4.3 Rules

- **One serif title per section.** Never two large serifs adjacent.
- **Mono for metadata.** Breadcrumbs, user names, section kickers — always monospace.
- **Sentence case** throughout. No all-caps except for the `NL` / `EN` toggle.
- **Underlines reserved for links in copy.** Never underline nav.

---

## 5. Spacing, radius & elevation

### 5.1 Spacing scale

`4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96`

- Cards use **24–32** inner padding, **16** between rows.
- Sections stacked with **32** gap.
- Sidebar items: **12** vertical / **16** horizontal.

### 5.2 Radius tokens

| Token         | Value    | Use                                                                   |
| ------------- | -------- | --------------------------------------------------------------------- |
| `radius/pill` | `9999px` | Buttons, breadcrumb bar, language toggle, yellow active chip.         |
| `radius/xl`   | `32px`   | Large sidebar panel, sectioned cards.                                 |
| `radius/lg`   | `16px`   | Standard cards (Support, Legal Notice).                               |
| `radius/md`   | `12px`   | Inner surfaces, asymmetric corners (`0 0 12px 12px` for bottom-only). |
| `radius/sm`   | `10px`   | Small tags.                                                           |

Asymmetric radii (`0 0 0 16px`, `0 0 12px 12px`) are used intentionally where a card meets a fixed chrome edge.

### 5.3 Elevation

Very restrained. Two observed shadows:

| Token            | Value                                                                                                                                             |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `elevation/card` | `0 2px 10px rgba(40, 0, 20, 0.05)` — floating breadcrumb                                                                                          |
| `elevation/glow` | `inset 0 0 10px rgba(217,119,87,.5), inset 0 0 20px rgba(217,119,87,.3), inset 0 0 30px rgba(217,119,87,.1)` — ambient inset glow on hero element |

No drop-shadows on list rows — depth comes from **background tint**, not shadow.

---

## 6. Iconography

- **Style:** thin-line (≈1.5px stroke), rounded terminals, 24×24 grid.
- **Color:** inherit current ink color (`#00000F`) at ~80% opacity; active state inherits `brand/primary`.
- **Placement:** left-anchored for nav, right-anchored for list rows.
- **Pairing:** every account list row has a **matching iconographic metaphor** (shield → identity, envelope → email, credit card → billing, cog → settings, map pin → address, ID card → about me, question → help).

---

## 7. Components

### 7.1 Button

```
┌─────────────────────────────────┐
│  Book your check  →             │   bg: #0000FF
└─────────────────────────────────┘   color: #FFFFFF
                                      radius: 9999px
                                      padding: 14 24
                                      font: BSTSymbol 16/24 medium
```

| Variant          | Background                | Label     | Use                                    |
| ---------------- | ------------------------- | --------- | -------------------------------------- |
| **Primary**      | `brand/primary` `#0000FF` | white     | One per view.                          |
| **Ghost / link** | transparent               | ink + `→` | Inline list rows ("What to expect →"). |
| **Tonal-warn**   | `#FFFFBE`                 | `#1E000A` | Informational highlight.               |
| **Toggle-on**    | `#FFE100` pill            | ink       | Language selector.                     |

### 7.2 Card

- Radius **16–32px**, no border, solid tinted background.
- **Kicker** (`• General` in mono, with `brand/primary` bullet) → **title** (serif) → **row list**.
- Rows: label left, icon right, hairline divider `#4119141A` between.

Tint semantics:

- **Mint `#EDF7F3`** → primary/active content
- **Warm grey `#F3F0EC`** → secondary/legal
- **White** → tertiary/support
- **Cream `#FCFAF5`** → page canvas, no card

### 7.3 Breadcrumb bar

Floating pill spanning the content column and bleeding into the photo area. Two-line content: **title** (sans/semibold) over **context** (mono). Leading `←` when inside a subsection.

### 7.4 List row

```
Identity verification ───────────────  🛡
Email verification   ───────────────  ✉
```

- Single line, 56px tall.
- Label left (sans 16/24), icon right.
- Hairline divider below (not above).
- Hover: background lifts to `#FCFAF5` inside a mint card, cursor pointer.

### 7.5 Sidebar

- Fixed width ≈ 200px, `surface/raised` `#F3F0EC`.
- Logo top, nav middle, language + theme toggle bottom.
- Active item: icon-filled, label bold; inactive: icon-outline, label regular.
- No separator lines — spacing alone carries hierarchy.

### 7.6 Language / theme toggles

- Pill container `#DEDCD8` with two segments.
- Active segment: solid `#FFE100` pill, ink label.
- Theme toggle sits outside the pill as a bare icon button.

### 7.7 Hero portrait

- Right 30–40% of viewport, full-height, `object-fit: cover`.
- Soft-focus, high-key, warm-cool contrast.
- Never carries text or UI — purely atmospheric.

---

## 8. Layout

### 8.1 Grid

- **3 zones:** `sidebar 200px` • `content 560–640px` • `hero image flex`.
- Single column on mobile; hero becomes a 240px header band.
- Max content width: **640px**, left-aligned inside its column (not centered).

### 8.2 Rhythm

- Page top padding: **48**.
- Between sections: **32**.
- Within a card: **24** around, **16** between rows.

---

## 9. Motion (observed + inferred)

- **Page transition:** short fade + splash lockup ("blue / Health Intelligence") on route loads >300ms.
- **Loader:** small blue dot tracing a circle — same blue as `brand/primary`.
- **Micro-interactions:** opacity + 1px translate on hover; never scale. Duration ~120ms, easing `ease-out`.

---

## 10. Accessibility notes

- Contrast: `#00000F` on `#FCFAF5` = 19.4:1 ✅. White on `#0000FF` = 8.6:1 ✅.
- Watch: mono labels at 13/20 on `#EDF7F3` drop to ~4.8:1 — acceptable for body, borderline for small helper text.
- All icons in list rows are **decorative** — keep the label as the accessible name, mark icons `aria-hidden`.
- Language toggle needs `aria-pressed`; the yellow active state is currently the only affordance.

---

## 11. Quick-start tokens (CSS)

```css
:root {
  /* Surfaces */
  --bh-canvas: #fcfaf5;
  --bh-raised: #f3f0ec;
  --bh-mint: #edf7f3;
  --bh-white: #ffffff;

  /* Ink */
  --bh-ink: #00000f;
  --bh-ink-warm: #411914;
  --bh-ink-deep: #1e000a;
  --bh-ink-inv: #ffffff;

  /* Brand */
  --bh-blue: #0000ff;
  --bh-steel: #517887;
  --bh-yellow: #ffe100;

  /* Status */
  --bh-green: #48bb84;
  --bh-green-dk: #007a55;
  --bh-amber: #f2c94c;
  --bh-orange: #ffa94c;
  --bh-red: #c55538;
  --bh-red-dk: #7b2925;

  /* Sage decorative */
  --bh-sage-50: #edf7f3;
  --bh-sage-200: #b9e1d2;
  --bh-sage-400: #8fc9a3;
  --bh-sage-700: #456f4d;

  /* Radii */
  --bh-r-pill: 9999px;
  --bh-r-xl: 32px;
  --bh-r-lg: 16px;
  --bh-r-md: 12px;
  --bh-r-sm: 10px;

  /* Type */
  --bh-font-display: "BSTSymbol", ui-serif, Georgia, serif;
  --bh-font-mono: "BSTSymbolMono", ui-monospace, SFMono-Regular, monospace;
  --bh-font-body: ui-sans-serif, system-ui, sans-serif;

  /* Elevation */
  --bh-shadow-card: 0 2px 10px rgba(40, 0, 20, 0.05);
}
```

---

## 12. Don'ts

- ✗ Don't use cold greys or pure white as the page canvas — always cream.
- ✗ Don't stack two serif headings adjacent.
- ✗ Don't add a second primary-blue button per view.
- ✗ Don't use drop-shadows on list content; use tinted surfaces.
- ✗ Don't use icons without a text label.
- ✗ Don't use the sage/mint tint for error or warning states — it reads as "safe".
