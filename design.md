# Design: ICE Computer Institute

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.

## System
- Genre: modern-minimal
- Shape of the first page: Split Studio (Stage hero with framed lab photograph, asymmetrical lab showcase, filterable course specification table, portal switcher plate, ink campus schedule band, FAQ rows, mast footer)
- Theme: Terrazzo (deal 1/3, seed modern-stylish-attractive-computer-60be·2985452f·2026-12-02·r0)
- Axes: light/geometric-sans/warm · posture: restrained

## Tokens
`src/app/tokens.css` is the source of truth:
- Paper: `oklch(96% 0.009 82)` (`--color-paper`), `-paper-2` (`oklch(92% 0.012 82)`), `-paper-3` (`oklch(87.5% 0.014 80)`), plate `oklch(99.5% 0.003 82)` (`--color-plate`)
- Ink: `oklch(16% 0.006 60)` (`--color-ink`), `-ink-2` (`oklch(27% 0.006 60)`), `-muted` (`oklch(46% 0.01 60)`), `-rule` (`oklch(81% 0.012 80)`)
- Accent: `oklch(53% 0.15 38)` (`--color-accent` rust), `-accent-soft` (`oklch(91% 0.035 45)`), `-accent-ink` (`oklch(99.5% 0.003 82)`), `-focus` (`oklch(50% 0.16 38)`)
- Faces: `Syne` 700 (`--font-display`), `Onest` 400/500 (`--font-body`), `JetBrains Mono` 500 (`--font-outlier`)
- Geometry: `--radius-card: 0`, `--radius-pill: 0`, `--rule-hair: 1px`, `--rule-bar: 2px`, `--shadow-card: 14px 14px 0 var(--color-paper-3)`

## Controls
- Primary: ink-filled (`--color-paper` on `--color-ink`), square corners, 48px marketing / 38px app
- Secondary: 2px inset border in `currentColor`, square corners, same height

## Motion
- Character: still; instant border/shadow swap (`--dur-micro`) on linked cards and state changes only.

## Exports
`src/app/tokens.css` and `src/app/base.css` imported into `src/app/globals.css`.
