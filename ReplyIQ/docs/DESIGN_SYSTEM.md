# Design System: ReplyIQ

## 1. Design Direction

**Style:**  
Clean, Technical, Operational Intelligence (High-clarity SaaS dashboard)

**Mood:**  
Calm, trustworthy, and decisive. Shop owners should feel in complete control of a fast-moving inbox—able to scan queue health, spot escalations, and take over a conversation in under 3 seconds.

**Design Principles:**  
- **3-Second Clarity:** Surface critical status (`Open`, `AI Handling`, `Needs Human`) and channel origin at a glance without visual noise.
- **Clear AI vs. Human Attribution:** Visually distinguish AI-generated replies, human agent replies, and escalated threads using both color and explicit badges/icons.
- **Speed Over Decoration:** Prioritize keyboard-friendly workflows, dense-yet-breathable layouts, and zero-friction one-click actions (like **Override / Take Over**).

---

## 2. Brand

**Brand Name:**  
ReplyIQ

**Logo:**  
- Wordmark: **ReplyIQ** in bold geometric sans-serif (`Reply` in `Text` `#1B2420` / `#E6EDF3` and `IQ` in `Primary` `#2D5A4C` / `#7AA2F7`, or paired with a sleek chat-spark icon mark).
- Minimum clear space: Equal to the height of the `R` cap-height on all sides.
- Minimum size: `24px` height for icon mark; `120px` width for full horizontal lockup.
- Never stretch, rotate, apply drop shadows, or place on low-contrast backgrounds.

**Brand Voice:**  
Direct, helpful, and reassuring. Microcopy uses plain operational language (e.g., *"Take Over"*, *"AI Active"*, *"Needs Attention"*)—never robotic jargon or overly casual slang.

---

## 3. Color Palette

### Light Mode (Default — Nordic Mist & Forest Moss)
**Primary:**  
`#2D5A4C` (Deep Forest Moss — primary actions, active links, focus rings, `IQ` brand accent)

**Secondary:**  
`#5B7083` (Nordic Slate — AI Auto-Pilot indicators, AI message badges, smart-assist accents)

**Background:**  
`#F3F5F4` (Morning Mist — main app canvas behind cards and panes)

**Surface:**  
`#FFFFFF` (Pure White — inbox panels, cards, modals, message composer)

**Text:**  
`#1B2420` (Deep Pine Charcoal — headings, primary copy, customer names)

**Muted Text:**  
`#66736D` (Muted Sage Gray — timestamps, secondary labels, metadata, placeholders)

**Border:**  
`#DFE5E2` (Pale Mist — 1px hairlines, card dividers, input borders)

**Success:**  
`#2E7D5B` (Calm Moss Green — `RESOLVED` status, WhatsApp channel accent, delivery confirmations)

**Warning:**  
`#B86E14` (Soft Amber — `NEEDS_HUMAN` escalation alerts, low-confidence flags; contrast text `#FFFFFF`)

**Error:**  
`#C0392B` (Muted Clay Red — failed message delivery, destructive actions, validation errors)

---

### Dark Mode (Optional Toggle — Soft Midnight)
**Primary:**  
`#7AA2F7` (Soft Periwinkle — primary actions, active links, focus rings, `IQ` brand accent)

**Secondary:**  
`#A78BFA` (Soft Lavender — AI Auto-Pilot indicators, AI message badges, smart-assist accents)

**Background:**  
`#11161D` (Deep Slate Night — main app canvas behind cards and panes)

**Surface:**  
`#18202A` (Soft Charcoal Navy — inbox panels, cards, modals, message composer)

**Text:**  
`#E6EDF3` (Soft Off-White — headings, primary copy, customer names)

**Muted Text:**  
`#8B98A9` (Muted Cool Gray — timestamps, secondary labels, metadata, placeholders)

**Border:**  
`#263140` (Subtle Slate — 1px hairlines, card dividers, input borders)

**Success:**  
`#4ADE80` (Soft Mint — `RESOLVED` status, delivery confirmations)

**Warning:**  
`#FBBF24` (Warm Soft Gold — `NEEDS_HUMAN` escalation alerts, low-confidence flags; contrast text `#11161D`)

**Error:**  
`#F87171` (Soft Coral — failed message delivery, destructive actions, validation errors)

*(Channel Accent Reference: WhatsApp `#2E7D5B` / `#4ADE80`, Instagram `#E11D48` / `#FB7185`, Website Chat `#2D5A4C` / `#7AA2F7`)*

---

## 4. Typography

**Font Family:**  
`Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif` (with `JetBrains Mono, monospace` for thread IDs, timestamps, and telemetry counters)

**Heading Font:**  
`Inter`

**Body Font:**  
`Inter`

**H1:**  
`24px` / `700 (Bold)` / `32px` (Page titles, dashboard headers)

**H2:**  
`18px` / `600 (Semibold)` / `26px` (Section headers, panel titles)

**H3:**  
`15px` / `600 (Semibold)` / `22px` (Card titles, customer thread names)

**Body:**  
`14px` / `400 (Regular)` / `20px` (Chat messages, KB content, descriptions)

**Small:**  
`12px` / `500 (Medium)` / `16px` (Status badges, timestamps, helper text, telemetry labels)

---

## 5. Spacing

**Base Unit:**  
`4px`

**Spacing Scale:**  
- `4px` — Tight inline icon/badge gaps
- `8px` — Compact element spacing (button icon gap, chip padding)
- `12px` — Dense list item padding, form label-to-input gap
- `16px` — Standard card/panel inner padding, grid gutters
- `24px` — Section spacing, modal padding
- `32px` — Major layout block separation
- `48px` — Page-level vertical rhythm
- `64px` — Empty state / onboarding hero padding
- `96px` — Marketing / auth page outer breathing room

---

## 6. Border Radius

**Small:**  
`6px` (Inputs, small badges, icon buttons)

**Medium:**  
`8px` (Standard buttons, dropdown menus, chat bubbles)

**Large:**  
`12px` (Cards, inbox containers, modals, Knowledge Base items)

**Pill:**  
`9999px` (Status tags like `AI Active` / `Needs Human`, channel pills, avatars)

---

## 7. Shadows

**Small:**  
`0 1px 2px 0 rgba(15, 23, 42, 0.05)` (Cards, subtle surface separation, input containers)

**Medium:**  
`0 4px 12px -2px rgba(15, 23, 42, 0.08)` (Dropdowns, popovers, floating chat widget)

**Large:**  
`0 12px 32px -4px rgba(15, 23, 42, 0.14)` (Modals, confirmation dialogs, slide-over drawers)

---

## 8. Buttons

**Primary Button:**  
- Light: Background `#2D5A4C`, text `#FFFFFF` (Hover `#23473C`, Active `#1B382F`). Dark: Background `#7AA2F7`, text `#11161D` (Hover `#6490F5`).
- Radius `8px`, height `36px` (default) / `32px` (compact), padding `0 16px`, font `14px / 500`.

**Secondary Button:**  
- Background `Surface`, text `Text`, border `1px solid Border`, radius `8px`, height `36px`.
- Hover: `Background` (`#F3F5F4` light / `#1E2734` dark).

**Danger Button:**  
- Background `Error` (`#C0392B` light / `#F87171` dark), text `#FFFFFF` (light) / `#11161D` (dark), radius `8px`, height `36px` (used for destructive actions like deleting KB entries or disconnecting a channel).
- *(Note: The **Override / Take Over** button uses a high-visibility `Warning` or `Primary` treatment with a clear hand/shield icon so it stands out immediately.)*

**Disabled:**  
- `opacity: 0.5`, `cursor: not-allowed`, no hover color shift.

**Loading:**  
- Displays an inline `16px` spinner to the left of the label (or replaces icon), disables clicks (`pointer-events: none`), preserves button width to prevent layout shift.

---

## 9. Inputs

**Default:**  
- Height `38px` (single-line) or min-height `84px` (textarea/composer), background `Surface`, border `1px solid Border`, radius `6px`, padding `8px 12px`, text `14px` `Text`.

**Focus:**  
- Border `Primary`, outer focus ring `0 0 0 3px rgba(45, 90, 76, 0.16)` (light) / `0 0 0 3px rgba(122, 162, 247, 0.22)` (dark), outline `none`.

**Error:**  
- Border `Error`, outer ring `0 0 0 3px rgba(192, 57, 43, 0.15)` (light) / `0 0 0 3px rgba(248, 113, 113, 0.2)` (dark), accompanied by a `12px` `Error` message directly below the input.

**Disabled:**  
- Background `Background`, text `Muted Text`, border `Border`, `cursor: not-allowed`, `opacity: 0.65`.

**Placeholder:**  
- Text `Muted Text` at `14px` regular weight.

---

## 10. Cards

- **Background:** `Surface` (`#FFFFFF` light / `#18202A` dark)
- **Border:** `1px solid Border` (`#DFE5E2` light / `#263140` dark)
- **Border Radius:** `12px`
- **Padding:** `16px` (compact telemetry/list cards) to `24px` (settings/KB panels)
- **Shadow:** Small (`0 1px 2px 0 rgba(15, 23, 42, 0.05)`)
- **Interactive Cards (e.g., Inbox Thread Row):** Subtle hover (`#F3F5F4` light / `#1F2937` dark); selected state (`#EAF1EE` light / `#1E293B` dark) with `2px` left accent bar in `Primary` (or `Warning` when `NEEDS_HUMAN`).

---

## 11. Navigation

**Header:**  
- Sticky top bar (`56px` height, `Surface` background, `1px solid Border` bottom border).
- Displays Live Queue Telemetry pills (`Open`, `AI Handling`, `Needs Human`), active workspace name, theme toggle (Light/Dark), and quick simulator/widget test trigger.

**Sidebar:**  
- Fixed left navigation rail (`240px` expanded, `64px` collapsed on smaller desktop viewports), `Surface` background, `1px solid Border` right border.
- Primary items: **Inbox**, **Knowledge Base**, **Channels & Simulators**, **Settings**.
- Active item: `#EAF1EE` (light) / `#212B3B` (dark) background, `Primary` text and icon, `8px` radius.

**Mobile Navigation:**  
- Collapses sidebar into a slide-over drawer triggered by a top-left menu button, or a compact bottom tab bar (`56px` height) for Inbox, Knowledge Base, and Settings.
- Inbox switches between **Thread List** view and **Active Chat** view rather than side-by-side split panes.

---

## 12. States

**Loading:**  
- Use neutral `Border` (`#DFE5E2` light / `#263140` dark) shimmer skeletons matching the exact layout of thread rows, telemetry counters, and chat bubbles—avoid full-screen blocking spinners after initial auth.

**Empty:**  
- Centered muted icon (`40px`, `Muted Text`), clear heading (e.g., *"No conversations yet"*), one-line explanation, and a primary CTA (e.g., *"Open Chat Simulator"* or *"Add Knowledge Base Entry"*).

**Error:**  
- Inline alert banner (subtle tinted `Error` background with `1px solid Error` border) with a clear message and a **Retry** button.

**Success:**  
- Non-blocking top-right toast (subtle tinted `Success` background with `1px solid Success` border, auto-dismiss after `3.5s`) for actions like *"KB entry saved"* or *"AI resumed for thread"*.

**Disabled:**  
- Reduced contrast (`opacity: 0.5`), muted `Background` surface where applicable, non-interactive pointer, and tooltip explaining why when helpful (e.g., *"Take over thread to send manual reply"*).

---

## 13. Icons

**Icon Library:**  
Lucide Icons (`lucide-react`)

**Default Size:**  
`16px` inside buttons/badges, `20px` in sidebar navigation and headers, `40px` in empty states

**Icon Style:**  
Outline (`1.75px` stroke width, rounded caps/joins) for UI chrome; simple recognizable brand/channel glyphs for WhatsApp, Instagram, and Web Chat.

---

## 14. Responsive Design

**Mobile:**  
- Single-column layout; inbox list and conversation detail occupy full width sequentially with a back button.
- Telemetry bar wraps into a compact 3-column summary strip.

**Tablet:**  
- Collapsible `64px` icon-only sidebar + 2-column split (thread list + active conversation).

**Desktop:**  
- Full 3-pane Operational Intelligence layout: `240px` sidebar + `340px` thread queue + fluid conversation & context pane.

**Breakpoints:**  
- **Mobile:** `0px – 767px`
- **Tablet:** `768px – 1023px`
- **Desktop:** `1024px+` (optimal experience at `1280px+`)

---

## 15. Accessibility

- Use semantic HTML (`<nav>`, `<main>`, `<aside>`, `<header>`, `<button>`, `<article>`) for all layout regions and interactive controls.
- Maintain sufficient contrast (minimum `4.5:1` for normal text, `3:1` for large text and UI components; both Light `#1B2420` on `#FFFFFF` and Dark `#E6EDF3` on `#18202A` exceed WCAG AA).
- Support full keyboard navigation (Tab/Shift+Tab through inbox threads, `Enter` to open/send, `Escape` to close modals/drawers).
- Provide visible focus states (`2px` `Primary` outline or `3px` focus ring) on all focusable elements—never remove `outline` without a visible replacement.
- Provide accessible labels (`aria-label`, `aria-live="polite"` for incoming message/telemetry updates, and explicit `<label>` elements on all form inputs).
- Do not rely only on color: pair every status and channel color with text labels and/or distinct icons (e.g., `Needs Human` badge + warning icon, `AI` badge + spark icon).
