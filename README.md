<div align="center">

<img src="docs/banner.svg" alt="SAMAS — AI-Driven Smart Airport Management and Automation System" width="100%" />

<br />

<p>
  <strong>An airport where check-in, bag drop, passport control, security screening, and boarding run without a single counter — supervised live from one unified control room.</strong>
</p>

<p>
  <a href="https://yousef22waaleed-blip.github.io/samas/">
    <img src="https://img.shields.io/badge/Live_Demo-Open_SAMAS-052659?style=for-the-badge&logo=vercel&logoColor=C1E8FF" alt="Live Demo" />
  </a>
  <a href="https://github.com/yousef22waaleed-blip/samas/actions/workflows/deploy.yml">
    <img src="https://img.shields.io/github/actions/workflow/status/yousef22waaleed-blip/samas/deploy.yml?branch=main&style=for-the-badge&label=Build%20%26%20Deploy&color=2e7d63" alt="Build & Deploy Status" />
  </a>
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-3F6FA8?style=for-the-badge" alt="MIT License" />
  </a>
</p>

<p>
  <img src="https://img.shields.io/badge/React-19-021024?style=flat-square&logo=react&logoColor=C1E8FF" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-021024?style=flat-square&logo=typescript&logoColor=C1E8FF" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-8-021024?style=flat-square&logo=vite&logoColor=C1E8FF" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-021024?style=flat-square&logo=tailwindcss&logoColor=C1E8FF" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/TensorFlow.js-Face_API-021024?style=flat-square&logo=tensorflow&logoColor=FFC857" alt="TensorFlow.js Face API" />
  <img src="https://img.shields.io/badge/Framer_Motion-Animations-021024?style=flat-square&logo=framer&logoColor=C1E8FF" alt="Framer Motion" />
</p>

<p>
  <a href="https://yousef22waaleed-blip.github.io/samas/"><strong>Live Demo</strong></a>
  &nbsp;·&nbsp;
  <a href="#-screenshots"><strong>Screenshots</strong></a>
  &nbsp;·&nbsp;
  <a href="#-quick-start"><strong>Quick Start</strong></a>
  &nbsp;·&nbsp;
  <a href="#-key-features"><strong>Features</strong></a>
  &nbsp;·&nbsp;
  <a href="#-system-architecture"><strong>Architecture</strong></a>
  &nbsp;·&nbsp;
  <a href="#-tech-stack"><strong>Tech Stack</strong></a>
</p>

</div>

---

## ✨ Overview

**SAMAS** (*AI-Driven Smart Airport Management and Automation System*) is a graduation project web platform (Academic Year **2026–2027**) that demonstrates how a modern terminal operates end-to-end with **automated passenger checkpoints**, **real on-device biometric verification**, **computer-vision security screening**, **RFID baggage tracking**, and a **centralized operations control room**.

Everything runs **100% client-side** — no backend keys, no database setup, and no `.env` files needed. Clone or download the repository, run one command (or double-click `start.bat`), and the entire smart airport launches immediately in your browser.

---

## 📸 Screenshots

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/home-hero.png" alt="SAMAS Home Hero" width="100%" />
      <br />
      <strong>Home — Scroll-Driven Hero & Live Boarding Pill</strong>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/journey-security.png" alt="Interactive 5-Checkpoint Journey & CT Bag Scanner" width="100%" />
      <br />
      <strong>Passenger Journey — 5 Automated Checkpoints & CT Scanner</strong>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/flights-board.png" alt="Live Split-Flap Departures and Arrivals Board" width="100%" />
      <br />
      <strong>Live Flights — Split-Flap Board, Bilingual Search & Change Feed</strong>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/dashboard-control.png" alt="Operations Control Room Dashboard" width="100%" />
      <br />
      <strong>Control Room — Live KPIs, Passenger Forecast & Security Alerts</strong>
    </td>
  </tr>
</table>

---

## 🚀 Quick Start

Choose whichever method suits you best — **no API keys or environment configuration required**.

### Option 1 — Open Live Demo (Zero Installation)

Try the full interactive experience right now in your browser:

👉 **[https://yousef22waaleed-blip.github.io/samas/](https://yousef22waaleed-blip.github.io/samas/)**

---

### Option 2 — One-Click Local Run *(Easiest)*

1. Download the project using **Code → Download ZIP** (or `git clone`) and extract it.
2. Make sure **[Node.js 22.12+ LTS](https://nodejs.org/)** is installed.
3. Launch with one click:
   - **Windows:** Double-click **`start.bat`**
   - **macOS / Linux:** Run `./start.sh`

> The launcher automatically checks Node.js, runs `npm install` on the first launch, starts Vite, and opens **http://localhost:5173** in your browser.

---

### Option 3 — Developer CLI Setup

```bash
# 1. Clone the repository
git clone https://github.com/yousef22waaleed-blip/samas.git
cd samas

# 2. Install dependencies
npm install

# 3. Start the development server (opens automatically in your browser)
npm start
```

<details>
<summary><strong>Available npm Scripts & One-Click Vercel Deploy</strong></summary>

<br />

| Script | Description |
| :--- | :--- |
| `npm start` | Starts Vite dev server and automatically opens the app in your browser |
| `npm run dev` | Alias for starting the local dev server with hot module reload |
| `npm run typecheck` | Runs strict TypeScript verification (`tsc --noEmit`) |
| `npm run build` | Builds the optimized production bundle into `dist/` |
| `npm run preview` | Previews the production build locally |

<br />

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yousef22waaleed-blip/samas)

</details>

---

## 🎯 Key Features

- **Five-Checkpoint Interactive Passenger Journey (`/journey`)**
  Walks through **Check-in → Bag Drop → Passport Control → Security Screening → Boarding**, modeling every UML `«include»` verification check and `«extend»` exception path (overweight bag fee, unreadable RFID tag, face mismatch escalation, prohibited item diversion, wrong gate alert).
- **On-Device AI Biometric Passport Matching**
  Powered by **TensorFlow.js** (`@vladmandic/face-api`) running **SSD MobileNet v1**, **68-point facial landmarks**, and **128-D face descriptors** directly inside the browser (strict passport match threshold `0.55`). Supports live webcam capture, photo upload, or instant same/different demo faces — **no photo ever leaves your device**.
- **Interactive 3D CT Security Bag Scanner**
  Pack cabin items (laptop, 1 L water bottle, 20,000 mAh power bank, kitchen knife, 50 ml perfume, 4 cm nail scissors) and run the tray through simulated CT screening to observe automated clearance and threat-diversion verdicts.
- **Live Terminal Flight Board (`/flights`)**
  Real-time Departures and Arrivals board with animated **split-flap transitions**, live local clock, automatic gate/delay updates, change feed sidebar, and **bilingual search** (English & Arabic city names, flight numbers, and gates).
- **Operations Control Room Dashboard (`/dashboard`)**
  Unified supervision view with live KPIs (passengers processed, curb-to-gate time, active bags, open alerts), hourly passenger flow vs. AI forecast chart, per-checkpoint wait gauges, acknowledgeable security alerts, RFID baggage pipeline with misrouted-bag interception, gate allocation, and an automated decision audit log.
- **Bilingual AI Airport Assistant (English & Arabic)**
  Accessible from the bottom-right button on every page. Responds naturally in **English or Arabic** using live flight schedules, baggage RFID tag lookup, weight allowances, security rules, and e-gate guidance.
- **Night-to-Daylight Theme & Responsive UI**
  Dark mode and soft low-glare light mode persisted via `localStorage`, built for phones, tablets, and desktop monitors with accessible keyboard navigation and `prefers-reduced-motion` support.

---

## 🧭 Pages & Modules

| Route | Module | Highlights |
| :--- | :--- | :--- |
| `/` | **Home** | Scroll-driven jet fly-in hero, live boarding badge, 5-checkpoint route map, 3D stacking feature deck |
| `/journey` | **Passenger Journey** | Interactive 5-checkpoint simulator, live TensorFlow.js passport face matching, interactive CT bag scanner |
| `/flights` | **Live Flights** | Split-flap Departures & Arrivals board, EN/AR instant search, real-time gate/delay change feed |
| `/dashboard` | **Control Room** | Live KPIs, passenger flow forecast chart, checkpoint wait meters, security alerts, RFID baggage pipeline, audit log |
| *Global* | **Airport Assistant** | Bilingual EN/AR passenger chatbot connected to live flight data (`src/components/site/assistant.tsx`) |

---

## 🏗 System Architecture

```mermaid
flowchart LR
  subgraph Passenger["Passenger Curb-to-Gate Flow"]
    direction LR
    C1["1. Self Check-In<br/>Booking & MRZ"] --> C2["2. Smart Bag Drop<br/>Scale & RFID Tag"]
    C2 --> C3["3. Passport Control<br/>On-Device Face Match"]
    C3 --> C4["4. CT Security<br/>AI Threat Scan"]
    C4 --> C5["5. Biometric Boarding<br/>Gate Sync"]
  end

  subgraph Intelligence["Client-Side AI & Real-Time Stores"]
    FA["@vladmandic/face-api<br/>TensorFlow.js WebGL"]
    FD["Live Flight Store<br/>Departures / Arrivals"]
    AS["Bilingual Assistant<br/>English & Arabic"]
  end

  subgraph Ops["Operations Control Room"]
    KPI["Live KPIs & Flow Forecast"]
    SEC["Security Alerts & Audit Log"]
    BAG["RFID Baggage Pipeline"]
  end

  C3 -.-> FA
  C4 -.-> SEC
  C2 -.-> BAG
  FD --> C5
  FD --> AS
  Passenger --> KPI
```

---

## 🛠 Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Core Framework** | [React 19](https://react.dev/) · [TypeScript](https://www.typescriptlang.org/) · [Vite 8](https://vite.dev/) · [React Router 7](https://reactrouter.com/) |
| **Styling & UI** | [Tailwind CSS v4](https://tailwindcss.com/) · [Framer Motion](https://www.framer.com/motion/) · [Lucide Icons](https://lucide.dev/) · shadcn-style primitives |
| **On-Device AI** | [`@vladmandic/face-api`](https://github.com/vladmandic/face-api) (TensorFlow.js SSD MobileNet v1, 68-point Landmarks, Face Recognition) |
| **Typography** | `Archivo` (Display/UI) · `B612 Mono` (Aviation Data) · `IBM Plex Sans Arabic` (Arabic RTL) |
| **CI / Deployment** | GitHub Actions (`typecheck` + `build`) · GitHub Pages · Vercel (`vercel.json`) |

---

## 🎨 Design System Palette

Sections transition from night sky to daylight down the page, switching cleanly between dark and soft light modes:

| Role | Token | Hex | Swatch |
| :--- | :--- | :--- | :--- |
| **Night** *(Base)* | `--color-night` | `#021024` | ![#021024](https://img.shields.io/badge/%20-021024?style=flat-square&color=021024) |
| **Deep** *(Raised)* | `--color-deep` | `#052659` | ![#052659](https://img.shields.io/badge/%20-052659?style=flat-square&color=052659) |
| **Steel** *(Accent)* | `--color-steel` | `#3F6FA8` | ![#3F6FA8](https://img.shields.io/badge/%20-3F6FA8?style=flat-square&color=3F6FA8) |
| **Haze** *(Muted)* | `--color-haze` | `#86AEDB` | ![#86AEDB](https://img.shields.io/badge/%20-86AEDB?style=flat-square&color=86AEDB) |
| **Ice** *(Action)* | `--color-ice` | `#C1E8FF` | ![#C1E8FF](https://img.shields.io/badge/%20-C1E8FF?style=flat-square&color=C1E8FF) |
| **Paper** *(Primary Ink)* | `--color-paper` | `#EAF6FF` | ![#EAF6FF](https://img.shields.io/badge/%20-EAF6FF?style=flat-square&color=EAF6FF) |
| **Status Signals** | `go` · `signal` · `alert` | `#7EE0B5` · `#FFC857` · `#FF8A80` | ![go](https://img.shields.io/badge/Clear-7EE0B5?style=flat-square&color=7EE0B5) ![signal](https://img.shields.io/badge/Warning-FFC857?style=flat-square&color=FFC857) ![alert](https://img.shields.io/badge/Alert-FF8A80?style=flat-square&color=FF8A80) |

---

## 📁 Project Structure

```text
samas/
├── .github/
│   ├── workflows/deploy.yml       # Automated typecheck, build & GitHub Pages deploy
│   ├── ISSUE_TEMPLATE/            # Bug report & feature request templates
│   └── pull_request_template.md   # Pull request checklist
├── docs/
│   ├── banner.svg                 # Repository hero banner
│   └── screenshots/               # Application showcase screenshots
├── public/
│   ├── favicon.svg                # SAMAS brand mark
│   └── models/                    # Local TensorFlow.js face-recognition weights (~12 MB)
├── src/
│   ├── components/
│   │   ├── site/                  # Header, Footer, PassportCheck, Bilingual Assistant
│   │   └── ui/                    # ScrollFlyIn hero, ProjectDeck cards, interactive buttons
│   ├── data/                      # Live flight engine & 5-checkpoint journey model
│   ├── lib/                       # On-device face matching, theme manager, utilities
│   ├── pages/                     # Home, Journey, Flights, Control Room Dashboard
│   ├── App.tsx                    # Routes & layout shell
│   ├── index.css                  # Theme tokens, animations & dark/light variables
│   └── main.tsx                   # App entry point & Router base path
├── start.bat                      # One-click Windows launcher
├── start.sh                       # One-click macOS / Linux launcher
├── vercel.json                    # Vercel SPA rewrite configuration
└── vite.config.ts                 # Vite + React + Tailwind CSS v4 configuration
```

---

## 🎓 Academic Note

Developed as a graduation project for the **2026–2027** academic year.

- **Simulated Data:** Flight schedules, baggage telemetry, passenger flow forecasts, and security alerts are generated client-side to simulate real airport operations.
- **Real On-Device Biometrics:** Face detection, landmark extraction, and face-descriptor matching in `/journey` (Passport Control) run real neural networks locally in your browser via WebGL.
- **Extensibility:** The bilingual assistant in `src/components/site/assistant.tsx` uses a deterministic local rules engine over the live flight store and is structured so `answer()` can be swapped for an LLM API call when desired.

---

## 📄 License

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for details.
