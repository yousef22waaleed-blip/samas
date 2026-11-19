import { useMemo, useState } from "react";
import { PlaneLanding, PlaneTakeoff, Search, X } from "lucide-react";
import { clock, expected, statusOf, toneOf, useFlights, type Direction, type Flight, type Tone } from "@/data/flights";
import { openAssistant } from "@/components/site/assistant";
import { cn } from "@/lib/utils";

const TONE: Record<Tone, string> = {
  go: "text-go border-go/40 bg-go/10",
  info: "text-ice border-ice/25 bg-ice/5",
  signal: "text-signal border-signal/45 bg-signal/10",
  alert: "text-alert border-alert/45 bg-alert/10",
  quiet: "text-haze border-haze/20 bg-transparent",
};

/** Text that flips like a split-flap display whenever `k` changes. */
function Flap({ k, children, className }: { k: string | number; children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("inline-block [perspective:400px]", className)}>
      <span key={k} className="flap">{children}</span>
    </span>
  );
}

export default function FlightsPage() {
  const { flights, now, events } = useFlights();
  const [dir, setDir] = useState<Direction>("departure");
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return flights
      .filter((f) => f.direction === dir)
      .filter((f) => !q || [f.code, f.city, f.iata, f.airline, f.gate].some((v) => v.toLowerCase().includes(q)) || f.cityAr.includes(query.trim()))
      .sort((a, b) => a.scheduled - b.scheduled);
  }, [flights, dir, query]);

  return (
    <div className="bg-night pt-16">
      <section className="mx-auto max-w-[1400px] px-4 pt-14 pb-10 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="font-wide text-[clamp(2.4rem,6vw,4.75rem)] leading-[0.98] font-extrabold tracking-[-0.035em] text-paper">
              {dir === "departure" ? "Departures" : "Arrivals"}
            </h1>
            <p className="mt-4 max-w-[52ch] text-lg leading-relaxed text-ice/85">
              The same live board every screen in the terminal shows. Gates, delays and boarding update on their own.
            </p>
          </div>
          <p className="text-right">
            <span className="block text-sm text-haze">Local time</span>
            <span className="font-wide text-[clamp(2.2rem,4.5vw,3.5rem)] leading-none font-bold tabular text-paper">{clock(now, true)}</span>
          </p>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <div role="tablist" aria-label="Board" className="inline-flex rounded-full bg-deep p-1">
            {(["departure", "arrival"] as const).map((d) => (
              <button
                key={d}
                role="tab"
                type="button"
                aria-selected={dir === d}
                onClick={() => setDir(d)}
                className={cn("inline-flex h-11 items-center gap-2 rounded-full px-5 text-[15px] font-semibold transition-colors", dir === d ? "bg-ice text-night" : "text-ice hover:text-paper")}
              >
                {d === "departure" ? <PlaneTakeoff className="size-4" aria-hidden /> : <PlaneLanding className="size-4" aria-hidden />}
                {d === "departure" ? "Departures" : "Arrivals"}
              </button>
            ))}
          </div>
          <div className="relative min-w-[240px] flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-haze" aria-hidden />
            <label htmlFor="flight-search" className="sr-only">Search by flight, city or gate</label>
            <input
              id="flight-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Flight, city or gate"
              dir="auto"
              className="h-12 w-full rounded-full border border-haze/25 bg-deep pr-11 pl-11 text-[15px] text-paper placeholder:text-haze focus:border-ice focus:outline-none"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} className="absolute top-1/2 right-2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-haze hover:text-paper" aria-label="Clear search">
                <X className="size-4" />
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="stack-band bg-deep" aria-label={dir === "departure" ? "Departures board" : "Arrivals board"}>
        <div className="mx-auto grid max-w-[1400px] gap-8 px-4 pt-12 pb-32 sm:px-8 xl:grid-cols-[1fr_300px]">
          <div className="overflow-hidden rounded-[24px] bg-night">
            <div className="hidden grid-cols-[90px_90px_1.6fr_1fr_70px_170px] gap-4 border-b border-haze/15 px-6 py-4 text-sm font-semibold text-haze md:grid">
              <span>Time</span>
              <span>Expected</span>
              <span>{dir === "departure" ? "Destination" : "From"}</span>
              <span>Flight</span>
              <span>{dir === "departure" ? "Gate" : "Belt"}</span>
              <span>Status</span>
            </div>
            {rows.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <p className="text-lg text-paper">No {dir === "departure" ? "departures" : "arrivals"} match "{query}".</p>
                <p className="mt-2 text-ice/80">Check the flight number on your booking, or ask the assistant.</p>
                <button type="button" onClick={() => openAssistant(`flight ${query}`)} className="mt-6 h-11 rounded-full bg-ice px-5 font-semibold text-night">
                  Ask about "{query}"
                </button>
              </div>
            ) : (
              <ul>
                {rows.map((f) => (
                  <Row key={f.id} f={f} now={now} />
                ))}
              </ul>
            )}
          </div>

          <aside aria-label="Latest changes" className="xl:sticky xl:top-24 xl:self-start">
            <h2 className="font-semibold text-paper">Latest changes</h2>
            <ul className="mt-4 space-y-3" aria-live="polite">
              {events.length === 0 && <li className="text-[15px] text-ice/75">Watching for gate changes and delays…</li>}
              {events.map((e) => (
                <li key={e.at} className="rounded-2xl bg-night px-4 py-3">
                  <span className="font-mono text-sm text-haze tabular">{clock(e.at, true)}</span>
                  <p className="mt-0.5 text-[15px] text-paper">{e.text}</p>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </section>
    </div>
  );
}

function Row({ f, now }: { f: Flight; now: number }) {
  const s = statusOf(f, now);
  const tone = toneOf(s);
  const late = f.delayMin > 0 && !f.cancelled;
  const past = s === "Departed" || s === "Baggage on belt";
  return (
    <li className={cn("grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-1 border-b border-haze/10 px-5 py-4 last:border-b-0 md:grid-cols-[90px_90px_1.6fr_1fr_70px_170px] md:gap-4 md:px-6", past && "[&_.text-paper]:text-haze")}>
      <span className="row-span-2 text-xl font-bold tabular text-paper md:row-span-1">{clock(f.scheduled)}</span>
      <span className={cn("hidden text-lg tabular md:block", late ? "text-signal" : "text-ice/70")}>
        <Flap k={`${f.delayMin}-${f.changedAt}`}>{f.cancelled ? "--:--" : clock(expected(f))}</Flap>
      </span>
      <span className="min-w-0">
        <span className="block truncate text-lg font-semibold text-paper">{f.city}</span>
        <span className="block text-sm text-haze md:hidden">
          {f.code} · {f.direction === "departure" ? `Gate ${f.gate}` : `Belt ${f.belt}`}
          {late && <span className="text-signal">, now {clock(expected(f))}</span>}
        </span>
        <span className="hidden text-left text-sm text-haze md:block" dir="rtl" lang="ar">{f.cityAr}</span>
      </span>
      <span className="hidden md:block">
        <span className="block font-mono text-[17px] text-paper">{f.code}</span>
        <span className="block text-sm text-haze">{f.airline}</span>
      </span>
      <span className="hidden font-mono text-xl font-bold text-paper md:block">
        <Flap k={f.gate}>{f.direction === "departure" ? f.gate : f.belt}</Flap>
      </span>
      <span className="row-span-2 justify-self-end md:row-span-1 md:justify-self-start">
        <Flap k={s}>
          <span className={cn("inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold whitespace-nowrap", TONE[tone])}>
            {(s === "Boarding" || s === "Final call") && <span className="size-1.5 animate-pulse rounded-full bg-current" aria-hidden />}
            {s}
          </span>
        </Flap>
      </span>
    </li>
  );
}
