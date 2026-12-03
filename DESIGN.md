# DESIGN.md — IDS Learning Lab System Specifications

> Source of truth for Google Stitch and AI coding agents designing the IDS Learning Lab workstation.

## 1. Visual Theme & Atmosphere
- **Concept**: An authoritative, restrained cybersecurity workstation built for SMK TJKT students acting as Junior SOC Analysts.
- **Mood**: Academic precision meets professional Incident Response console.
- **Density**: High-density information architecture without clutter; distinct visual separation between educational heuristic guidance (editorial warm surface) and live telemetry / logs (dark terminal surface).
- **Anti-patterns**: No cartoon hacker tropes, neon green text on black everywhere, or ungrounded gamification badges.

---

## 2. Color Palette & Semantic Roles
- **Canvas / Background**: Warm Architectural Off-White (`#F5F2ED`)
- **Card Surface**: Pure White (`#FFFFFF`) / Soft Warm Neutral (`#ECE7E0`)
- **Primary Brand**: Deep Teal (`#0D7377`) / Primary Strong (`#095255`)
- **Accent**: Amber Gold (`#B8860B`) for heuristic questions and insights
- **Terminal Surface (Logs)**: Obsidian (`#14171A`), Card Border (`#2A2E39`)
- **Text Primary**: Charcoal Obsidian (`#1A1A1A`)
- **Text Muted**: Warm Slate (`#6B6560`)
- **Text Monospace / Code**: Cream Code (`#E6EDF3`)
- **Border**: Architectural Stone (`#E0DCD6`)
- **Status Indicators**:
  - Valid / Flag Solved / True Positive: Forest Green (`#2F7A4D`, bg: `#EAF5EE`)
  - Warning / Suspicious / Needs Review: Amber (`#B8860B`, bg: `#FDF8ED`)
  - Incident Alert / Intrusion / Malicious: Crimson (`#C53030`, bg: `#FDF2F2`)
  - Heuristic Guidance / Scaffolding: Teal (`#0D7377`, bg: `#EAF4F4`)

---

## 3. Typography System
- **Display & Headings**: `Source Serif 4`, Georgia, serif (Weight: 600, 700; Tracking: `-0.01em`)
- **Body & Controls**: `Inter` / `Source Sans 3`, system-ui, sans-serif (Weight: 400, 500, 600)
- **Telemetry & Packet Code**: `JetBrains Mono`, Consolas, monospace (Weight: 400, 500; `tabular-nums`)

---

## 4. Component Stylings
- **Buttons**:
  - Primary: Deep Teal (`#0D7377`), white text, `border-radius: 6px`, subtle box shadow.
  - Triage TP: Crimson (`#C53030`), white text, high urgency.
  - Triage FP: Neutral Slate (`#6B6560`), muted styling.
  - Triage Need Evidence: Teal outline with light teal fill.
- **Telemetry Log Viewer**:
  - Dark background (`#14171A`), line numbers in `#565f89`, keywords highlighted (Timestamp in gray, IP in cyan, Alert signature in red/amber).
- **3-Tier Hint Accordion**:
  - Tier 1: Konseptual (Teal light border)
  - Tier 2: Operasional (Amber subtle glow)
  - Tier 3: Analisis Mendalam (Deep teal badge)

---

## 5. Layout & Spatial Principles
- **Grid Scale**: 4px base, 8px rhythm (`8px, 16px, 24px, 32px, 48px`).
- **Investigation Workspace**: Split-screen (40% Heuristic Context & Scaffolding / 60% Telemetry Terminal & Triage Matrix).
- **Responsive Stacking**: On tablet/mobile, left panel collapses into a sticky tab or top drawer.

---

## 6. Depth & Elevation
- Multi-tier elevation using `1px solid var(--color-border)` and soft subtle shadows (`0 1px 3px rgba(0,0,0,0.05), 0 4px 12px rgba(0,0,0,0.03)`).
- Avoid excessive blur or dark glowing outer shadows.
