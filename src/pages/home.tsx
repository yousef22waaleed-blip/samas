import { useNavigate } from "react-router-dom";
import { Bot, LayoutDashboard, PlaneTakeoff, ScanFace } from "lucide-react";
import { ScrollFlyIn } from "@/components/ui/hero-section-3";
import { ProjectDeck, type Project } from "@/components/ui/scroll-stacking-cards";
import { Component as IconButton } from "@/components/ui/button";
import { Component as ExpandButton } from "@/components/ui/button-7";
import { openAssistant } from "@/components/site/assistant";
import { clock, expected, statusOf, useFlights } from "@/data/flights";
import { JOURNEY } from "@/data/journey";
import { useTheme } from "@/lib/theme";

const u = (id: string, w = 1800) => `https://images.unsplash.com/photo-${id}?w=${w}&q=75&auto=format&fit=crop`;

const FEATURES: Project[] = [
  {
    name: "Your journey",
    display: "Walk through check-in",
    url: "/journey",
    summary: "Self-service check-in with booking validation, passport verification and boarding pass issue.",
    image: u("1504150558240-0b4fd8946624"),
    accent: "#052659",
    title: "Your face is your boarding pass",
    text: "Kiosks validate the booking, read the passport chip and match your face to it. The boarding pass is issued in under a minute, and every gate after that recognises you.",
    facts: ["Face match < 2 s", "Liveness check", "e-Passport chip read"],
  },
  {
    name: "Security screening",
    display: "Try the bag scanner",
    url: "/journey#security",
    summary: "Computer-vision security screening and suspicious-activity detection.",
    image: u("1550751827-4bd374c3f58b"),
    accent: "#052659",
    title: "Screening that never looks away",
    text: "CT scanners and computer vision find knives, liquids and batteries without opening your bag. Cameras in the halls flag unattended items and unusual movement to the control room.",
    facts: ["3D CT scan", "Threat detection", "Unattended-bag alerts"],
  },
  {
    name: "Smart baggage",
    display: "Track every bag",
    url: "/dashboard#baggage",
    summary: "Intelligent baggage tracking from drop to aircraft, with alerts for delayed or misrouted bags.",
    image: u("1565026057447-bc90a3dceb87"),
    accent: "#052659",
    title: "Every bag, read at every belt",
    text: "The bag drop weighs your suitcase against your allowance and tags it with RFID. Each belt reads the tag, so a bag heading for the wrong flight is caught before it leaves the building.",
    facts: ["Auto weigh-in", "RFID at each stage", "Misroute alerts"],
  },
  {
    name: "Flow and gates",
    display: "See the control room",
    url: "/dashboard",
    summary: "AI passenger-flow analysis, flight scheduling support and resource allocation.",
    image: u("1542296332-2e4473faf563"),
    accent: "#052659",
    title: "Crowds predicted, gates assigned",
    text: "AI reads passenger flow and the flight schedule to open lanes before queues form and to give every aircraft a gate and a stand that fit its time on the ground.",
    facts: ["Queue forecast", "Gate allocation", "Stand planning"],
  },
  {
    name: "Live flights",
    display: "Open the board",
    url: "/flights",
    summary: "Live departures and arrivals with gate, time and status.",
    image: u("1517400508447-f8dd518b86db"),
    accent: "#052659",
    title: "London lands at 14:20. You'll know at 14:19.",
    text: "Every screen in the terminal and on your phone shows the same live data: boarding, delays, gate changes and the belt your bags arrive on.",
    facts: ["Live gate changes", "Delay alerts", "Baggage belt"],
  },
  {
    name: "Control room",
    display: "Open the dashboard",
    url: "/dashboard",
    summary: "A centralised dashboard for operational status, alerts, baggage, passenger flow and resources.",
    image: u("1526628953301-3e589a6a8b74"),
    accent: "#052659",
    title: "One screen for the whole airport",
    text: "Operators supervise from a single dashboard: security alerts, baggage status, passenger flow, flights and resource use, with every automated decision logged.",
    facts: ["Live KPIs", "Incident feed", "Audit log"],
  },
  {
    name: "Airport assistant",
    display: "Ask a question",
    url: "/#assistant",
    summary: "An AI assistant that answers passengers in English and Arabic.",
    image: u("1507146153580-69a1fe6d8aa1"),
    accent: "#052659",
    title: "Stuck? Ask, in English or Arabic",
    text: "The assistant knows your flight, your gate and the rules for what you can carry. It's on every kiosk, every screen and on this site, bottom right.",
    facts: ["English and Arabic", "Knows your flight", "24 hours"],
  },
];

const PLANE = "https://cdn.21st.dev/assets/mirror/f8/f807350ced7c5e2b79dd250c7de73eebcd402442c40f562e3003c95752a75b5c.webp";

function NowBoarding() {
  const { flights, now } = useFlights();
  const next = flights
    .filter((f) => f.direction === "departure" && ["Boarding", "Final call"].includes(statusOf(f, now)))
    .sort((a, b) => expected(a) - expected(b))[0];
  if (!next) return null;
  return (
    <p className="mx-auto mt-10 inline-flex items-center gap-3 rounded-full border border-haze/25 bg-deep/60 py-2 pr-5 pl-3 text-[15px] text-ice backdrop-blur">
      <span className="relative grid size-2.5 place-items-center" aria-hidden>
        <span className="absolute size-2.5 animate-ping rounded-full bg-go/70" />
        <span className="size-2 rounded-full bg-go" />
      </span>
      <span>
        Now boarding: <strong className="font-semibold text-paper">{next.code}</strong> to {next.city}, gate {next.gate}, departs{" "}
        <span className="tabular">{clock(expected(next))}</span>
      </span>
    </p>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const [theme] = useTheme();
  // the deck's cut-out corner is painted with the band colour, so it follows the theme
  const deckGround = theme === "light" ? { ground: "#A7C0DB", ink: "#0E2140" } : { ground: "#3F6FA8", ink: "#EAF6FF" };

  return (
    <div className="w-full bg-background text-foreground">
      {/* Hero: the hook holds still while the jet crosses it */}
      <ScrollFlyIn
        imageUrl={PLANE}
        imageAlt="Top view of a jet flying across the screen"
        className="bg-[radial-gradient(120%_70%_at_50%_0%,var(--color-deep)_0%,var(--color-night)_62%)]"
      >
        <div className="mx-auto max-w-5xl px-4 text-center">
          <h1 className="font-wide text-[clamp(2.9rem,8.4vw,6rem)] leading-[0.95] font-extrabold tracking-[-0.035em] text-balance text-paper">
            The airport that runs itself.
          </h1>
          <p className="mx-auto mt-7 max-w-[56ch] text-[clamp(1.05rem,1.6vw,1.3rem)] leading-relaxed text-ice/85">
            From the moment you walk through the entrance to the moment you board, AI handles check-in, passport control,
            security and baggage. No queues to jump, no counters, and no one to pay off.
          </p>
          <NowBoarding />
          <p className="mt-14 flex flex-col items-center gap-3 text-sm text-haze" aria-hidden>
            Scroll to watch it take off
            <span className="relative block h-10 w-px overflow-hidden bg-haze/25">
              <span className="absolute inset-x-0 top-0 h-4 animate-[scan_1.8s_ease-in-out_infinite] bg-ice" />
            </span>
          </p>
        </div>
      </ScrollFlyIn>

      {/* The journey, as a route with five stops */}
      <section aria-labelledby="route-title" className="stack-band bg-deep">
        <div className="mx-auto max-w-[1400px] px-4 pt-24 pb-36 sm:px-8">
          <div className="grid gap-6 md:grid-cols-[1.1fr_1fr] md:items-end">
            <h2 id="route-title" className="font-wide text-[clamp(2.2rem,5vw,4rem)] leading-[1] font-extrabold tracking-[-0.03em] text-balance text-paper">
              Five checkpoints. Not one counter.
            </h2>
            <p className="max-w-[52ch] text-lg leading-relaxed text-ice/85">
              The whole departure runs on automated checkpoints. Each one decides in seconds, logs why, and hands you on to
              the next. Curb to gate takes under five minutes when nothing goes wrong, and when something does, the
              system handles the exception, not a clerk.
            </p>
          </div>

          <ol className="relative mt-16 grid gap-10 md:grid-cols-5 md:gap-6">
            <span aria-hidden className="absolute top-6 right-[10%] left-[10%] hidden h-0.5 bg-[repeating-linear-gradient(90deg,var(--color-haze)_0_14px,transparent_14px_26px)] md:block" />
            <span aria-hidden className="absolute top-0 bottom-0 left-6 w-0.5 bg-[repeating-linear-gradient(180deg,var(--color-haze)_0_14px,transparent_14px_26px)] md:hidden" />
            {JOURNEY.map((s, i) => (
              <li key={s.id} className="relative grid grid-cols-[3rem_1fr] gap-5 md:block">
                <span className="relative z-10 grid size-12 place-items-center rounded-full border-2 border-ice bg-deep font-mono text-lg font-bold text-ice md:mx-auto">
                  {i + 1}
                </span>
                <div className="md:mt-6 md:text-center">
                  <h3 className="text-xl font-bold text-paper">{s.name}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-ice/80">{s.short}</p>
                  <p className="mt-3 font-mono text-sm text-haze">{s.time}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Features, dealt as a deck of cards */}
      <section aria-labelledby="features-title" className="stack-band bg-steel">
        <div className="mx-auto max-w-[1400px] px-4 pt-24 sm:px-8">
          <div className="grid gap-6 md:grid-cols-[1.1fr_1fr] md:items-end">
            <h2 id="features-title" className="font-wide text-[clamp(2.2rem,5vw,4rem)] leading-[1] font-extrabold tracking-[-0.03em] text-balance text-paper">
              Everything that used to need a person
            </h2>
            <p className="max-w-[52ch] text-lg leading-relaxed text-paper">
              Seven systems replace the counter, the officer and the paperwork. Every decision they make is logged, so
              there is nothing to negotiate and nobody to bribe. Keep scrolling to deal through them.
            </p>
          </div>
        </div>
        <ProjectDeck projects={FEATURES} ground={deckGround.ground} ink={deckGround.ink} label="Airport features" className="pb-24" />
      </section>

      {/* Where to go next */}
      <section aria-labelledby="next-title" className="stack-band bg-haze pb-24">
        <div className="mx-auto grid max-w-[1400px] gap-12 px-4 pt-24 sm:px-8 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <h2 id="next-title" className="font-wide text-[clamp(2.2rem,5vw,4rem)] leading-[1] font-extrabold tracking-[-0.03em] text-balance text-night">
              Walk through it yourself.
            </h2>
            <p className="mt-6 max-w-[48ch] text-lg leading-relaxed text-night">
              Check in with a sample booking, pack a bag and send it through the scanner, watch the departures board
              change, or sit in the control room.
            </p>
            <div className="mt-8 flex items-center gap-4 text-night">
              <ExpandButton label="Start" href="/journey" />
              <span className="text-[15px] font-medium">Begin at check-in</span>
            </div>
          </div>
          <div className="grid gap-4">
            <IconButton icon={<ScanFace />} title="Your journey" subtitle="Check in, drop a bag, pass security, board" onClick={() => navigate("/journey")} />
            <IconButton icon={<PlaneTakeoff />} title="Live flights" subtitle="Every departure and arrival, updating" onClick={() => navigate("/flights")} />
            <IconButton icon={<LayoutDashboard />} title="Control room" subtitle="What the airport sees, in one screen" onClick={() => navigate("/dashboard")} />
            <IconButton icon={<Bot />} title="Ask the airport" subtitle="The assistant, in English or Arabic" onClick={() => openAssistant()} />
          </div>
        </div>
      </section>
    </div>
  );
}
