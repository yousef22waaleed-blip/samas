import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Check, CircleAlert, LoaderCircle, RotateCcw, TriangleAlert } from "lucide-react";
import { JOURNEY, type Step } from "@/data/journey";
import { clock, expected, statusOf, useFlights } from "@/data/flights";
import { cn } from "@/lib/utils";
import { PassportCheck } from "@/components/site/passport-check";

type Phase = "idle" | "running" | "passed" | "exception";

const PASSENGER = { name: "Mariam Hassan", booking: "SMS7Q2", flight: "MS 777", seat: "14A", bagTag: "0157 448 213" };
const ALLOWANCE = 23;

const ITEMS = [
  { id: "laptop", label: "Laptop", verdict: "ok", note: "Cleared. No need to take it out with CT screening." },
  { id: "water", label: "Water bottle, 1 L", verdict: "flag", note: "Liquid over 100 ml. Empty it at the water station and run the tray again." },
  { id: "powerbank", label: "Power bank, 20,000 mAh", verdict: "ok", note: "Cleared for the cabin (74 Wh, under the 100 Wh limit)." },
  { id: "knife", label: "Kitchen knife", verdict: "flag", note: "Blade detected. It can't fly in the cabin: move it to checked luggage or leave it in the surrender bin." },
  { id: "perfume", label: "Perfume, 50 ml", verdict: "ok", note: "Cleared. Under 100 ml." },
  { id: "scissors", label: "Nail scissors, 4 cm", verdict: "ok", note: "Cleared. Blades under 6 cm are allowed." },
] as const;
type ItemId = (typeof ITEMS)[number]["id"];

export default function JourneyPage() {
  const { hash } = useLocation();
  const [active, setActive] = useState(0);
  const [phases, setPhases] = useState<Phase[]>(JOURNEY.map(() => "idle"));
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const i = JOURNEY.findIndex((s) => `#${s.id}` === hash);
    if (i >= 0) setActive(i);
  }, [hash]);

  const setPhase = (i: number, p: Phase) => setPhases((ps) => ps.map((x, j) => (j === i ? p : x)));
  const go = (i: number) => {
    setActive(i);
    panel.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const reset = () => {
    setPhases(JOURNEY.map(() => "idle"));
    go(0);
  };
  const done = phases.every((p) => p === "passed");

  return (
    <div className="bg-night pt-16">
      <section className="mx-auto max-w-[1400px] px-4 pt-16 pb-14 sm:px-8">
        <h1 className="max-w-[16ch] font-wide text-[clamp(2.4rem,6vw,4.75rem)] leading-[0.98] font-extrabold tracking-[-0.035em] text-balance text-paper">
          Your journey, checkpoint by checkpoint
        </h1>
        <p className="mt-6 max-w-[60ch] text-lg leading-relaxed text-ice/85">
          You're {PASSENGER.name}, booked on {PASSENGER.flight} to London. Run each checkpoint to see what the system checks,
          then trigger the exception to see how it's handled without a counter.
        </p>
      </section>

      <div id="security" className="stack-band bg-deep" ref={panel}>
        <div className="mx-auto grid max-w-[1400px] grid-cols-[minmax(0,1fr)] gap-8 px-4 pt-14 pb-32 sm:px-8 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-12">
          <nav aria-label="Checkpoints" className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            <ol className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:gap-1 lg:overflow-visible">
              {JOURNEY.map((s, i) => (
                <li key={s.id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-current={active === i ? "step" : undefined}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition-colors",
                      active === i ? "bg-night text-paper ring-1 ring-ice/50" : "text-ice/80 hover:bg-night/30"
                    )}
                  >
                    <StepDot phase={phases[i]} n={i + 1} />
                    <span className="pr-2">
                      <span className="block font-semibold whitespace-nowrap">{s.name}</span>
                      <span className="hidden text-sm text-haze lg:block">{phaseLabel(phases[i])}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            <button type="button" onClick={reset} className="mt-4 hidden items-center gap-2 rounded-full px-3 py-2 text-sm text-haze hover:text-paper lg:inline-flex">
              <RotateCcw className="size-4" aria-hidden /> Start over
            </button>
          </nav>

          <div className="min-w-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              >
                <StepPanel
                  step={JOURNEY[active]}
                  index={active}
                  phase={phases[active]}
                  setPhase={(p) => setPhase(active, p)}
                  onNext={active < JOURNEY.length - 1 ? () => go(active + 1) : undefined}
                />
              </motion.div>
            </AnimatePresence>
            {done && <Boarded onReset={reset} />}
          </div>
        </div>
      </div>
    </div>
  );
}

function phaseLabel(p: Phase) {
  return { idle: "Not started", running: "Checking…", passed: "Passed", exception: "Needs attention" }[p];
}

function StepDot({ phase, n }: { phase: Phase; n: number }) {
  return (
    <span
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-full border-2 font-mono text-sm font-bold",
        phase === "passed" && "border-go bg-go text-night",
        phase === "exception" && "border-signal text-signal",
        phase === "running" && "border-ice text-ice",
        phase === "idle" && "border-haze/50 text-haze"
      )}
    >
      {phase === "passed" ? <Check className="size-4" strokeWidth={3} aria-label="Passed" /> : phase === "running" ? <LoaderCircle className="size-4 animate-spin" aria-label="Checking" /> : n}
    </span>
  );
}

/** Runs the «include» checks one after another; `failAt` stops the chain there and raises the «extend» path. */
function useChecks(count: number, phase: Phase, setPhase: (p: Phase) => void) {
  const [reached, setReached] = useState(phase === "passed" ? count : 0);
  const [failedAt, setFailedAt] = useState<number | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const run = (failAt: number | null = null) => {
    timers.current.forEach(clearTimeout);
    setFailedAt(null);
    setReached(0);
    setPhase("running");
    const stop = failAt ?? count;
    for (let i = 0; i <= stop; i++) {
      timers.current.push(
        window.setTimeout(() => {
          if (i === stop) {
            if (failAt !== null) {
              setFailedAt(failAt);
              setPhase("exception");
            } else setPhase("passed");
          } else setReached(i + 1);
        }, 750 * (i + 1))
      );
    }
  };
  return { reached, failedAt, run };
}

function StepPanel({ step, index, phase, setPhase, onNext }: {
  step: Step; index: number; phase: Phase; setPhase: (p: Phase) => void; onNext?: () => void;
}) {
  const { reached, failedAt, run } = useChecks(step.checks.length, phase, setPhase);
  const Icon = step.icon;

  return (
    <article aria-labelledby={`step-${step.id}`} className="rounded-[28px] bg-night p-6 sm:p-10">
      <header className="flex flex-wrap items-start gap-5">
        <span className="grid size-14 place-items-center rounded-2xl bg-ice text-night">
          <Icon className="size-7" aria-hidden />
        </span>
        <div className="flex-1">
          <p className="text-[15px] text-haze">Checkpoint {index + 1} of {JOURNEY.length}, {step.time}</p>
          <h2 id={`step-${step.id}`} className="font-wide text-[clamp(1.8rem,3.4vw,2.6rem)] leading-tight font-extrabold tracking-[-0.03em] text-paper">
            {step.name}
          </h2>
          <p className="mt-2 max-w-[60ch] text-[17px] leading-relaxed text-ice/85">{step.short}</p>
        </div>
      </header>

      <div className="mt-8 grid gap-8 xl:grid-cols-[1.05fr_1fr]">
        <div>
          <StepWidget step={step} phase={phase} run={run} />
        </div>

        <div className="space-y-6">
          <section aria-label="What the system checks">
            <h3 className="text-sm font-semibold text-haze">What the system checks</h3>
            <ol className="mt-3 space-y-2">
              {step.checks.map((c, i) => {
                const ok = i < reached;
                const failed = failedAt === i;
                const busy = phase === "running" && i === reached;
                return (
                  <li
                    key={c}
                    className={cn(
                      "flex items-center gap-3 rounded-xl border px-4 py-3 text-[15px] transition-colors duration-300",
                      ok ? "border-go/40 bg-go/10 text-paper" : failed ? "border-signal/50 bg-signal/10 text-paper" : "border-haze/20 text-ice/80"
                    )}
                  >
                    <span className="grid size-6 place-items-center" aria-hidden>
                      {ok ? <Check className="size-5 text-go" /> : failed ? <TriangleAlert className="size-5 text-signal" /> : busy ? <LoaderCircle className="size-5 animate-spin text-ice" /> : <span className="size-2 rounded-full bg-haze/50" />}
                    </span>
                    <span className="flex-1">{c}</span>
                    <span className="sr-only">{ok ? "passed" : failed ? "failed" : busy ? "checking" : "waiting"}</span>
                  </li>
                );
              })}
            </ol>
          </section>

          <section aria-label="If something goes wrong" className={cn("rounded-2xl border p-5 transition-colors", phase === "exception" ? "border-signal/60 bg-signal/10" : "border-haze/20")}>
            <h3 className="flex items-center gap-2 font-semibold text-paper">
              <CircleAlert className={cn("size-5", phase === "exception" ? "text-signal" : "text-haze")} aria-hidden />
              {phase === "exception" ? `Exception: ${step.exception.when.toLowerCase()}` : `If ${step.exception.when.toLowerCase()}`}
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-ice/85">{step.exception.then}</p>
          </section>

          <section aria-label="Sensors at this checkpoint">
            <h3 className="text-sm font-semibold text-haze">Sensors at this checkpoint</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {step.sensors.map((s) => (
                <li key={s} className="rounded-full border border-haze/25 px-3 py-1.5 text-sm text-ice">{s}</li>
              ))}
            </ul>
          </section>

          {phase === "passed" && onNext && (
            <button type="button" onClick={onNext} className="inline-flex h-12 items-center gap-2 rounded-full bg-ice px-6 font-semibold text-night transition-transform hover:-translate-y-0.5">
              Continue to {JOURNEY[index + 1].name.toLowerCase()}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

function RunBar({ phase, onRun, onFail, failLabel, runLabel, disabled }: {
  phase: Phase; onRun: () => void; onFail?: () => void; failLabel?: string; runLabel: string; disabled?: boolean;
}) {
  const busy = phase === "running";
  return (
    <div className="mt-5 flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={onRun}
        disabled={busy || disabled}
        className="inline-flex h-12 items-center gap-2 rounded-full bg-ice px-6 font-semibold text-night transition-[transform,opacity] hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-50"
      >
        {busy && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
        {busy ? "Checking…" : phase === "idle" ? runLabel : "Run again"}
      </button>
      {onFail && (
        <button type="button" onClick={onFail} disabled={busy} className="inline-flex h-12 items-center rounded-full border border-haze/40 px-5 text-[15px] font-medium text-ice transition-colors hover:border-signal hover:text-signal disabled:opacity-50">
          {failLabel}
        </button>
      )}
    </div>
  );
}

function Frame({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("relative overflow-hidden rounded-2xl border border-haze/20 bg-deep/60 p-5", className)}>{children}</div>;
}

function StepWidget({ step, phase, run }: { step: Step; phase: Phase; run: (failAt?: number | null) => void }) {
  switch (step.id) {
    case "checkin":
      return <CheckinWidget phase={phase} run={run} />;
    case "baggage":
      return <BaggageWidget phase={phase} run={run} />;
    case "passport":
      return <PassportWidget phase={phase} run={run} />;
    case "security":
      return <SecurityWidget phase={phase} run={run} />;
    case "boarding":
      return <BoardingWidget phase={phase} run={run} />;
  }
}

function CheckinWidget({ phase, run }: { phase: Phase; run: (f?: number | null) => void }) {
  const [ref, setRef] = useState(PASSENGER.booking);
  const valid = /^[A-Z0-9]{6}$/.test(ref);
  return (
    <Frame>
      <h3 className="font-semibold text-paper">Self-service kiosk</h3>
      <label htmlFor="booking" className="mt-4 block text-sm text-haze">Booking reference</label>
      <input
        id="booking"
        value={ref}
        onChange={(e) => setRef(e.target.value.toUpperCase().slice(0, 6))}
        aria-invalid={!valid}
        aria-describedby="booking-help"
        className="mt-1.5 h-14 w-full rounded-xl border border-haze/30 bg-night px-4 font-mono text-2xl tracking-[0.2em] text-paper uppercase focus:border-ice focus:outline-none"
      />
      <p id="booking-help" className={cn("mt-2 text-sm", valid ? "text-haze" : "text-signal")}>
        {valid ? "Six letters or numbers, from your e-ticket." : "Enter all six characters of your booking reference."}
      </p>
      <dl className="mt-5 grid grid-cols-2 gap-3 text-[15px]">
        <div><dt className="text-haze">Passenger</dt><dd className="text-paper">{PASSENGER.name}</dd></div>
        <div><dt className="text-haze">Flight</dt><dd className="text-paper">{PASSENGER.flight} to London</dd></div>
      </dl>
      <RunBar phase={phase} disabled={!valid} runLabel="Check in" onRun={() => run(null)} onFail={() => run(0)} failLabel="Try an expired booking" />
    </Frame>
  );
}

function BaggageWidget({ phase, run }: { phase: Phase; run: (f?: number | null) => void }) {
  const [kg, setKg] = useState(21.4);
  const over = kg > ALLOWANCE;
  return (
    <Frame>
      <h3 className="font-semibold text-paper">Bag drop belt</h3>
      <div className="mt-4 flex items-end justify-between">
        <p className="font-wide text-5xl font-extrabold tabular text-paper">
          {kg.toFixed(1)}<span className="ml-1 text-xl text-haze">kg</span>
        </p>
        <p className={cn("text-[15px] font-medium", over ? "text-signal" : "text-go")}>
          {over ? `${(kg - ALLOWANCE).toFixed(1)} kg over` : `${(ALLOWANCE - kg).toFixed(1)} kg under`} your {ALLOWANCE} kg allowance
        </p>
      </div>
      <label htmlFor="weight" className="sr-only">Bag weight</label>
      <input id="weight" type="range" min={5} max={32} step={0.1} value={kg} onChange={(e) => setKg(Number(e.target.value))} className="mt-4 w-full accent-ice" />
      <div className="mt-1 flex justify-between text-sm text-haze"><span>5 kg</span><span>{ALLOWANCE} kg limit</span><span>32 kg</span></div>
      {phase === "passed" && (
        <p className="mt-4 rounded-xl bg-night px-4 py-3 text-[15px] text-ice">
          Tag <span className="font-mono text-paper">{PASSENGER.bagTag}</span> printed and read. Your bag is on its way to sorting.
        </p>
      )}
      {phase === "exception" && over && (
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => run(null)} className="h-11 rounded-full bg-signal px-5 text-[15px] font-semibold text-night">Pay excess by card</button>
          <button type="button" onClick={() => { setKg(ALLOWANCE); }} className="h-11 rounded-full border border-haze/40 px-5 text-[15px] text-ice">Repack to {ALLOWANCE} kg</button>
        </div>
      )}
      <RunBar phase={phase} runLabel="Drop bag" onRun={() => run(over ? 0 : null)} onFail={() => run(2)} failLabel="Try a damaged tag" />
    </Frame>
  );
}

function PassportWidget({ phase, run }: { phase: Phase; run: (f?: number | null) => void }) {
  return <PassportCheck phase={phase} run={run} />;
}

function SecurityWidget({ phase, run }: { phase: Phase; run: (f?: number | null) => void }) {
  const [packed, setPacked] = useState<Set<ItemId>>(new Set(["laptop", "powerbank", "knife"]));
  const [scanned, setScanned] = useState<ItemId[] | null>(null);
  const flagged = useMemo(() => (scanned ?? []).filter((id) => ITEMS.find((i) => i.id === id)?.verdict === "flag"), [scanned]);

  const toggle = (id: ItemId) => {
    setScanned(null);
    setPacked((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  };
  const scan = () => {
    const list = [...packed];
    setScanned(list);
    const bad = list.some((id) => ITEMS.find((i) => i.id === id)?.verdict === "flag");
    run(bad ? 1 : null);
  };
  const removeFlagged = () => {
    setPacked((s) => new Set([...s].filter((id) => !flagged.includes(id))));
    setScanned(null);
  };

  return (
    <Frame>
      <h3 className="font-semibold text-paper">Pack your cabin bag</h3>
      <p className="mt-1 text-[15px] text-ice/80">Choose what goes in, then send the tray through the CT scanner.</p>
      <fieldset className="mt-4 grid gap-2 sm:grid-cols-2">
        <legend className="sr-only">Items in your cabin bag</legend>
        {ITEMS.map((it) => {
          const on = packed.has(it.id);
          const hit = flagged.includes(it.id) && phase !== "running";
          return (
            <label key={it.id} className={cn("flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 text-[15px] transition-colors", hit ? "border-signal/60 bg-signal/10 text-paper" : on ? "border-ice/50 bg-ice/10 text-paper" : "border-haze/20 text-ice/75")}>
              <input type="checkbox" checked={on} onChange={() => toggle(it.id)} className="size-4 accent-ice" />
              {it.label}
            </label>
          );
        })}
      </fieldset>

      <div className="relative mt-5 h-28 overflow-hidden rounded-xl bg-night" aria-hidden>
        <div className="absolute inset-y-0 left-0 w-full bg-[repeating-linear-gradient(90deg,transparent_0_22px,rgba(125,160,202,0.12)_22px_24px)]" />
        {phase === "running" && <div className="absolute inset-y-0 left-0 w-1/3 animate-[scan-x_1.2s_linear_infinite] bg-gradient-to-r from-transparent via-ice/35 to-transparent" />}
        <div className="absolute inset-0 flex items-center justify-center gap-3 px-4">
          {[...packed].map((id) => (
            <span key={id} className={cn("rounded-md px-2 py-1 font-mono text-[13px]", flagged.includes(id) && phase !== "running" ? "bg-signal text-night" : "bg-steel/40 text-ice")}>
              {ITEMS.find((i) => i.id === id)?.label.split(",")[0]}
            </span>
          ))}
          {packed.size === 0 && <span className="text-sm text-haze">Empty tray</span>}
        </div>
      </div>

      {scanned && phase !== "running" && (
        <ul className="mt-4 space-y-2" aria-live="polite">
          {scanned.map((id) => {
            const it = ITEMS.find((i) => i.id === id)!;
            return (
              <li key={id} className="flex gap-2.5 text-[15px] leading-snug">
                {it.verdict === "flag" ? <TriangleAlert className="mt-0.5 size-4 shrink-0 text-signal" aria-label="Flagged" /> : <Check className="mt-0.5 size-4 shrink-0 text-go" aria-label="Cleared" />}
                <span className="text-ice/90"><strong className="font-semibold text-paper">{it.label}.</strong> {it.note}</span>
              </li>
            );
          })}
        </ul>
      )}
      {phase === "exception" && flagged.length > 0 && (
        <button type="button" onClick={removeFlagged} className="mt-4 h-11 rounded-full bg-signal px-5 text-[15px] font-semibold text-night">
          Remove flagged items and rescan
        </button>
      )}
      <RunBar phase={phase} runLabel="Scan tray" onRun={scan} />
    </Frame>
  );
}

function BoardingWidget({ phase, run }: { phase: Phase; run: (f?: number | null) => void }) {
  const { flights, now } = useFlights();
  const f = flights.find((x) => x.code === PASSENGER.flight && x.direction === "departure");
  const status = f ? statusOf(f, now) : "On time";
  return (
    <Frame className="p-0">
      <div className="grid sm:grid-cols-[1fr_auto]">
        <div className="p-5">
          <p className="text-sm text-haze">Boarding pass</p>
          <p className="mt-1 text-lg font-semibold text-paper">{PASSENGER.name}</p>
          <div className="mt-4 flex items-center gap-4">
            <div>
              <p className="font-wide text-4xl font-extrabold text-paper">CAI</p>
              <p className="text-sm text-haze">Cairo</p>
            </div>
            <svg viewBox="0 0 80 12" className="h-3 flex-1 text-haze" aria-hidden>
              <path d="M0 6h72" stroke="currentColor" strokeDasharray="4 4" />
              <path d="M72 1l8 5-8 5z" fill="currentColor" />
            </svg>
            <div className="text-right">
              <p className="font-wide text-4xl font-extrabold text-paper">LHR</p>
              <p className="text-sm text-haze">London</p>
            </div>
          </div>
          <dl className="mt-5 grid grid-cols-4 gap-3 font-mono text-[15px]">
            <div><dt className="font-sans text-[13px] text-haze">Flight</dt><dd className="text-paper">{PASSENGER.flight}</dd></div>
            <div><dt className="font-sans text-[13px] text-haze">Gate</dt><dd className="text-paper">{f?.gate}</dd></div>
            <div><dt className="font-sans text-[13px] text-haze">Seat</dt><dd className="text-paper">{PASSENGER.seat}</dd></div>
            <div><dt className="font-sans text-[13px] text-haze">Departs</dt><dd className="text-paper tabular">{f ? clock(expected(f)) : "--:--"}</dd></div>
          </dl>
          <p className="mt-4 text-[15px] text-ice">Live status: <strong className="text-paper">{status}</strong></p>
        </div>
        <div className="grid place-items-center border-t border-dashed border-haze/30 p-5 sm:border-t-0 sm:border-l">
          <PassCode />
        </div>
      </div>
      <div className="border-t border-haze/20 p-5 pt-0">
        <RunBar phase={phase} runLabel="Walk through the gate" onRun={() => run(null)} onFail={() => run(0)} failLabel="Try the wrong gate" />
      </div>
    </Frame>
  );
}

/** A deterministic 2D code drawn from the booking reference. */
function PassCode() {
  const cells = useMemo(() => {
    let seed = [...PASSENGER.booking].reduce((a, c) => a * 31 + c.charCodeAt(0), 7);
    return Array.from({ length: 121 }, () => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed % 3 !== 0;
    });
  }, []);
  return (
    <svg viewBox="0 0 11 11" className="size-28 rounded-lg border border-haze/30 bg-white p-1.5" role="img" aria-label="Boarding pass code">
      {cells.map((on, i) => on && <rect key={i} x={i % 11} y={Math.floor(i / 11)} width="1" height="1" fill="#021024" />)}
    </svg>
  );
}

function Boarded({ onReset }: { onReset: () => void }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="mt-6 rounded-[28px] bg-ice p-8 text-night sm:p-10"
      aria-live="polite"
    >
      <h2 className="font-wide text-3xl font-extrabold tracking-[-0.03em]">You're on board.</h2>
      <p className="mt-3 max-w-[56ch] text-lg leading-relaxed text-deep">
        Five checkpoints in about four minutes, with no counter, no queue and no one asking for anything. Every decision
        above was logged with its reason, for the control room and for you.
      </p>
      <button type="button" onClick={onReset} className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-night px-6 font-semibold text-ice">
        <RotateCcw className="size-4" aria-hidden /> Walk through again
      </button>
    </motion.section>
  );
}
