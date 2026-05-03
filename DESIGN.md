# DESIGN.md - Inventory AI

## 1. Visual Theme & Atmosphere

- **Theme**: Blueprint-style technical precision (inspired by Together.ai) meets practical home/small business warmth.
- **Atmosphere**: Clean, organized, and trustworthy. Feels like a digital clipboard with superpowers. Slightly technical but not cold.
- **Density**: Moderate density. Information-rich (inventory tables, item cards) with ample spacing for touch and readability.
- **Philosophy**: "Your inventory's command center" - precise, searchable, and calm.

## 2. Color Palette & Roles

| Role               | Hex                     | Usage                                              |
| ------------------ | ----------------------- | -------------------------------------------------- |
| Primary (Action)   | `#6366F1` (Indigo 500)  | Buttons, links, active states, AI Search trigger   |
| Primary Hover      | `#4F46E5` (Indigo 600)  | Hover state for primary elements                   |
| Secondary (Accent) | `#10B981` (Emerald 500) | Success, "In Stock" indicators, quantity increment |
| Background Base    | `#F8FAFC` (Slate 50)    | Main page background                               |
| Surface Card       | `#FFFFFF`               | Card, modals, sidebars                             |
| Border Default     | `#E2E8F0` (Slate 200)   | Borders, dividers                                  |
| Text Primary       | `#1E293B` (Slate 800)   | Headings, labels, body text                        |
| Text Secondary     | `#64748B` (Slate 500)   | Helper text, timestamps, secondary info            |
| Text Tertiary      | `#94A3B8` (Slate 400)   | Disabled text, placeholders                        |
| Danger             | `#EF4444` (Red 500)     | Delete button, destructive actions                 |
| Warning            | `#F59E0B` (Amber 500)   | Low stock warnings, undo timeout counter           |
| Bg Subtle          | `#F1F5F9` (Slate 100)   | Stripe rows, hover states, code/pre blocks         |
| Accent Glow        | `#818CF8` (Indigo 400)  | Drop shadows, focus rings, AI thinking indicator   |

## 3. Typography Rules

- **Font family**: Inter (sans-serif) for everything - clean, modern, highly readable on screens.
- **Font weights**: Use 400 (regular) for body, 500 (medium) for emphasis, 600 (semibold) for subheadings, and 700 (bold) for page titles.

### Hierarchy

| Element            | Weight | Size            | Line Height    | Letter Spacing | Color            |
| ------------------ | ------ | --------------- | -------------- | -------------- | ---------------- |
| H1 (Page Title)    | 700    | 1.875rem (30px) | 2.25rem (36px) | -0.02em        | Text Primary     |
| H2 (Section Title) | 600    | 1.5rem (24px)   | 2rem (32px)    | -0.01em        | Text Primary     |
| H3 (Card Title)    | 600    | 1.25rem (20px)  | 1.75rem (28px) | 0              | Text Primary     |
| Body (Default)     | 400    | 0.875rem (14px) | 1.5rem (24px)  | 0              | Text Primary     |
| Body (Large)       | 400    | 1rem (16px)     | 1.5rem (24px)  | 0              | Text Primary     |
| Small (Meta, Date) | 400    | 0.75rem (12px)  | 1rem (16px)    | 0              | Text Secondary   |
| Button/Label       | 500    | 0.875rem (14px) | 1rem (16px)    | 0.01em         | Primary or White |

## 4. Component Styling

### 4.1 Buttons

Primary (`bg-primary`, `text-white`)

- Rest: Primary (Indigo 500), rounded-lg (8px), px-4 py-2, text-sm font-medium
- Hover: bg-primary-hover (Indigo 600), transform none, subtle shadow
- Focus: Ring-2 ring-offset-2 ring-primary

Secondary (`bg-white`, `text-primary`, `border-default`)

- Rest: White background, border (Slate 200), rounded-lg, px-4 py-2
- Hover: Bg Subtle (Slate 100)

Ghost (`transparent`, `text-primary`)

- Rest: Transparent, rounded-lg, px-3 py-1.5
- Hover: Bg Subtle

Danger (`bg-white`, `text-danger`, `border-danger/20`)

- Rest: White bg, red border, rounded-lg
- Hover: Bg-red-50

Icon-only (`p-2`): Square, rounded-md, subtle hover background.

### 4.2 Cards

- Background: White surface
- Border: border-default (1px solid)
- Rounded-lg (8px corners)
- Shadow-sm (0 1px 2px 0 rgba(0,0,0,0.05))
- Padding: p-4 or p-5
- Hover (for item cards): Shadow-md, border-primary/20 transition.

### 4.3 Form Inputs (Text, Number, Select, Textarea)

- Border: border-default, rounded-md (6px)
- Padding: px-3 py-2
- Text: Text Primary, text-sm
- Focus: border-primary, ring-1 ring-primary, outline-none
- Disabled: bg-subtle, text-tertiary

### 4.4 Search Bar (Primary interaction)

- Combines input and instant search
- Background: White
- Border: border-default, rounded-full (pill) or rounded-lg
- Icon: Magnifying glass inside left
- Debounced indicator: small spinner or "..." when typing

### 4.5 AI Search Trigger Button

- Prominent button next to search bar
- Icon: ✨ or magic/sparkle
- Primary color with subtle glow animation on hover
- Disabled state when AI API is unavailable

### 4.6 Barcode Card/Display

- Background: Bg Subtle or white with dashed border
- Centered barcode (SVG) with numeric representation below
- Font-mono for numbers
- "Print Label" button directly below

### 4.7 Image Gallery (Up to 5)

- Grid: 2-3 columns for thumbnails (depending on screen)
- Thumbnail: 320x520 preview, object-cover, rounded-md
- Upload area: Dashed border, center-aligned "Drag or click to upload"
- Cropper modal: Client-side with resizable frame
- Enlarge modal: Click thumbnail to open full-size (1024x768 max) centered overlay.

### 4.8 Tags

- Display: Inline-flex
- Background: Bg Subtle
- Text: Text Secondary, text-xs
- Rounded-full (20px) or rounded-md
- Padding: px-2 py-0.5

### 4.9 Delete Undo Toast

- Fixed bottom-center or top-right
- Background: Dark slate (Slate 800)
- Text: White
- Action button: Warning (Amber) or White
- Countdown timer: Progress bar or numeric "Undo in 8s"

## 5. Layout Principles

### Spacing System (based on 8px grid)

- Base unit: 0.25rem (4px)
- Common gaps: 4, 8, 12, 16, 24, 32, 48, 64px.

### Page Layout

- Max-width: 1280px (xl) for main content, centered with auto margins
- Padding: px-4 sm:px-6 lg:px-8

### Navigation (Simple for single user)

- Top bar: app title "Inventory AI", Settings link, Logout button
- No complex sidebar in v1.

### Grid (Inventory List)

- Responsive grid:
  - Mobile: 1 column
  - sm (640px): 2 columns
  - lg (1024px): 3 columns
  - xl (1280px): 4 columns

### Whitespace

- Card grid: gap-4 or gap-5
- Forms: vertical rhythm space-y-4

## 6. Depth & Elevation

- Shadow system: Use shadows only for cards, modals, dropdowns, and toasts.

| Level                    | Usage                            | Token                                         |
| ------------------------ | -------------------------------- | --------------------------------------------- |
| 1 (Card default)         | Cards, input groups              | shadow-sm (0 1px 2px 0 rgb(0 0 0 / 0.05))     |
| 2 (Card hover, dropdown) | Item card hover, select dropdown | shadow (0 1px 3px 0 rgb(0 0 0 / 0.1))         |
| 3 (Modal, Toast)         | Modals, floating actions         | shadow-lg (0 10px 15px -3px rgb(0 0 0 / 0.1)) |
| 4 (AI glow)              | AI Search button glow            | 0 0 0 3px `#818CF8` / 50%                     |

## 7. Responsive Behavior

### Breakpoints

- **Mobile (default)**: < 640px. Single column, full-width inputs, stacked buttons.
- **Tablet (sm)**: >= 640px. 2-column grid, inline forms where possible.
- **Desktop (lg)**: >= 1024px. 3-column grid, side-by-side layout for filters.
- **Wide (xl)**: >= 1280px. 4-column grid, max-width container.

### Touch Targets

- Minimum 44x44px for all interactive elements (buttons, links, inputs).

### Image Cropper

- Full-screen modal on mobile, centered modal on larger screens.

## 8. Motion & Interaction

- Transitions: default duration-200 (200ms), ease-in-out
- Hover: subtle scaling disabled; use color and shadow transitions.
- Deleting undo: countdown timer linear progress.

## 9. Do's and Dont's

✅ Do:

- Use consistent spacing (multiples of 8px)
- Provide immediate visual feedback (disabled states, loading spinners)
- Display barcodes prominently on item detail
- Use primary color for AI Search and main actions

❌ Don't:

- Use more than 2 font families
- Clutter the card with too much metadata (show on hover or detail)
- Forget to show debouncing indicator for live search
- Hide the quantity field

## 10. Agent Prompt Guide (Quick Reference)

When generating UI components for Inventory AI:

- **Color calls**: Use Tailwind classes (bg-indigo-500, text-slate-700, border-slate-200).
- **Font**: Always `font-sans` (Inter is default).
- **Shadows**: Keep minimal (`shadow-sm` for cards, `shadow` for modals).
- **AI feature**: Use "✨ AI Search" button with primary color and glow on hover.
- **Barcode**: Use monospace font for numbers and SVG barcode generation.
- **Undo flow**: After delete confirmation, show a fixed toast for 8 seconds with an undo action that reverts the `deleted_at` flag.

This design system is a **blueprint**. It prioritizes inventory management tasks (search, scanning, editing) and makes the AI search feature feel special but not gimmicky.

---

## How to Use This DESIGN.md

1. Save this file as `DESIGN.md` in the **root** of your `inventory-ai` project (alongside your `prompt.md`).
2. When you ask your AI coding agent (Cursor, Windsurf, Claude, etc.) to build any UI component or page, tell it:
   > "Use the guidelines in DESIGN.md to style this component."

The agent will read the file and generate Tailwind CSS classes and layout patterns that match your blueprint-style inventory system.

---

## Optional: Getting the Together.ai Starter

Since you liked Together.ai's style, you can also run the getdesign CLI to preview its base design:

```bash
npx getdesign@latest add together.ai
```


## Left Pane (Sidebar)
- Width: 280px
- Background: Slate-50 (light) or Slate-900 (dark)
- Border-right: 1px solid Slate-200
- Padding: p-4
- Sticky positioning, full height

## List View Row
- Height: auto, min-height 100px
- Border-bottom: 1px solid Slate-200
- Photo thumbnail: 80x80px, object-cover, rounded-md
- Hover: bg-subtle

## Grid View Card
- Width: 320px (fixed on desktop, responsive on mobile)
- Photo: 320x240px, object-cover, rounded-t-lg
- Padding: p-3
- Hover: shadow-md, border-primary/20

## Sort Row
- Flex justify-between
- Sort dropdown: border rounded-md, px-3 py-1
- Record count: text-sm, text-secondary

## Quick Filter Chip
- Rounded-full, px-3 py-1, text-sm
- Inactive: bg-subtle, text-secondary
- Active: bg-primary, text-white
- Count badge: opacity-70

## Settings Accordion
- Summary: font-medium, py-2, flex justify-between
- Content: pl-4, border-l-2 border-primary
- Inline forms: space-y-3