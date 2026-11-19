# SAMAS: AI-Driven Smart Airport Management and Automation System

Website frontend for the graduation project. Vite + React + TypeScript + Tailwind CSS v4, shadcn structure
(`components.json`, `src/lib/utils.ts`, `src/components/ui`).

## Run

```powershell
npm install
npm run dev
```

Node.js was installed as a portable copy at `%LOCALAPPDATA%\node-portable\node-v26.13.1-win-x64`.
Add that folder to PATH (or install Node LTS normally) so `npm` works in a new terminal.

## Pages

| Route | What it is |
|---|---|
| `/` | Hook headline with the jet fly-in on scroll, the five-checkpoint route, the stacking feature cards, links onward |
| `/journey` | Interactive walk through check-in, bag drop, passport control, security (pack a bag and scan it) and boarding, following the use-case model's «include» checks and «extend» exceptions |
| `/flights` | Live departures and arrivals board with search, split-flap updates and a change feed |
| `/dashboard` | Control room: KPIs, passenger flow, checkpoint waits, security alerts, baggage pipeline, gate allocation, decision log |

The airport assistant (bottom right on every page) answers in English or Arabic from the same live flight data.
It is a local rules engine; swap `answer()` in `src/components/site/assistant.tsx` for a real model call later.

## Integrated components (`src/components/ui`)

- `hero-section-3.tsx` ScrollFlyIn, the jet crossing the hook text
- `scroll-stacking-cards.tsx` ProjectDeck, the feature cards (sample screenshots removed, captions added)
- `button-7.tsx` expanding circle button (Start)
- `button.tsx` icon button with the sweeping highlight

Fixes made when integrating: broken template strings in the pasted code (`- ${x} px`, `${n} svh`), the split
class string in `button.tsx`, and `React.ReactElement<Icon>` replaced with `LucideProps`. Colours moved to the palette.

## Palette

`#021024` night · `#052659` deep · `#5483B3` steel · `#7DA0CA` haze · `#C1E8FF` ice, defined in `src/index.css`.
Sections stack night to daylight down the home page, like the palette card.

Flight, baggage and alert data are simulated.
