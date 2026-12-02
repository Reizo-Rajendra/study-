# DESIGN.md: KisiMain

## Product Identity

- **Name**: KisiMain
- **Brand Mark**: Wordmark `KisiMain` in Nunito ExtraBold paired with a bright rounded-square emblem in Duo Green and Duo Blue, rendered as a clean inline SVG.
- **Audience**: Pelajar SMA/SMK, mahasiswa, dan peserta persiapan ujian (UTBK, PTS/PAS, sertifikasi) yang ingin berlatih dari kisi-kisi guru maupun mempelajari materi lain dengan sistem streak.
- **Design Read**: Reading this as: Modern interactive learning web app combining teacher-blueprint quiz generation, structured study paths, daily streaks, and mini-games, in a Bright Modern Duolingo-Inspired (Pure White + Duo Blue + Fresh Green) style, dial ENERGY 2 / RHYTHM 3 / MOTION 2.

## Liveliness Dials

- **ENERGY 2 (Balanced)**: Pure white airy surfaces, generous spacing, soft shadows, and vibrant Duo Blue + Fresh Green 3D tactile action buttons without harsh pixel borders or monospace retro styling.
- **RHYTHM 3 (Varied)**: Sections alternate cleanly between the spacious Kisi-Kisi Studio, the Duolingo-style Unit Banner + S-Curve Stepping Path, the focused white Quiz Arena with bottom verdict dock, and the 3 interactive Mini-Game stages.
- **MOTION 2 (Purposeful)**: Smooth 3D button press (`translateY(2px)`), glossy progress rail fill, interactive flashcard flip, and pausable mini-game movement with `prefers-reduced-motion` support.

## Color System (R-29: 2 Core + 1 Accent + Neutrals)

All foreground/background pairs are verified via WCAG 2.x luminance formula (>= 4.5:1 text, >= 3.0:1 UI boundaries).

### Light Mode (Pure White + Duo Blue + Fresh Green)
- Ground: `#F8FAFC` (Clean Snow White)
- Surface Card: `#FFFFFF` (Pure Crisp White with soft elevation)
- Surface Soft: `#F1F5F9` (Airy Light Slate)
- Ink Primary: `#1E293B` (14.63:1 on white)
- Ink Secondary: `#475569` (7.58:1 on white)
- Interactive Boundary: `#8A94A6` (3.06:1 on white) and `#CBD5E1` subtle card hairlines
- Core Color 1 (Duo Blue): `#0077C2` (`#FFFFFF` text 4.75:1) with `#005A96` bottom lip; soft sky `#E0F2FE` (`#0369A1` text 5.17:1)
- Core Color 2 (Fresh Green): `#167F3B` (`#FFFFFF` text 5.08:1) with `#0F5C2A` bottom lip, plus vibrant `#58CC02` (`#0A2E05` ink 7.15:1) for progress rails and active nodes; soft mint `#DCFCE7` (`#15803D` text 4.57:1)
- Accent Color (Streak Gold): `#FBBF24` (`#1E293B` ink 8.76:1) with `#D97706` lip; soft gold `#FEF3C7`
- Semantic Danger: `#DC2626` (`#FFFFFF` text 4.83:1); soft `#FEE2E2` (`#B91C1C` text 6.47:1)

### Dark Mode (Night Study Mode)
- Ground: `#0F172A`
- Surface Card: `#1E293B` (13.98:1 with `#F8FAFC` text)
- Surface Soft: `#273449`
- Ink Primary: `#F8FAFC`
- Ink Secondary: `#CBD5E1` (9.85:1 on card)
- Interactive Boundary: `#78879E` (4.01:1 on dark card)
- Core Color 1 (Bright Sky): `#38BDF8` (`#082F49` ink 6.48:1)
- Core Color 2 (Bright Mint): `#4ADE80` (`#0F172A` ink 10.25:1)
- Accent Color (Warm Gold): `#FBBF24` (`#0F172A` ink 10.69:1)
- Semantic Danger: `#F87171` (`#0F172A` ink 6.45:1)

## Typography (R-06)

- **Display, Buttons & Score Badges**: `Nunito` (`600, 700, 800, 900`) for rounded, friendly, modern app warmth without monospace or pixel-like austerity.
- **Body & Exam Reading**: `Plus Jakarta Sans` (`400, 500, 600, 700`) for crisp multi-line readability.

## Decision Log (R-31)

- **Palette & Fonts**: Pure white + Duo Blue + Fresh Green with rounded `Nunito` typography fulfills the user's explicit request for a sleek modern Duolingo-style learning app rather than a boxed retro aesthetic.
- **Spacing & Elevation**: Generous padding, `20px+` grid gaps, and subtle layered elevation shadows eliminate cramped boxes-inside-boxes.
- **Layout**: Left rail + top status header + S-curve unit path + full-focus quiz stage with bottom verdict dock keep navigation intuitive across desktop and mobile.
