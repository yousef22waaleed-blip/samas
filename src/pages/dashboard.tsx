import { useEffect, useMemo, useState } from "react";
import { Camera, Check, CircleAlert, Luggage, ShieldAlert, TriangleAlert } from "lucide-react";
import { clock, expected, statusOf, useFlights } from "@/data/flights";
import { cn } from "@/lib/utils";

/* ---------- simulated telemetry ---------- */

const HOURS = Array.from({ length: 18 }, (_, i) => i + 5); // 05:00 – 22:00
const FORECAST = [620, 980, 1450, 1720, 1610, 1380, 1290, 1340, 1520, 1690, 1810, 1740, 1560, 1420, 1310, 1120, 860, 540];

type Alert = { id: number; at: number; level: "high" | "medium" | "low"; what: string; where: string; camera: string; ack: boolean };
const ALERT_POOL: Omit<Alert, "id" | "at" | "ack">[] = [
  { level: "high", what: "Blade detected in cabin bag", where: "Security lane 3", camera: "CT-03" },
  { level: "medium", what: "Unattended bag over 4 minutes", where: "Hall B, near gate B6", camera: "CAM-B14" },
  { level: "low", what: "Face match retried twice", where: "e-Gate 7", camera: "EG-07" },
  { level: "medium", what: "Person moving against flow", where: "Pier A exit corridor", camera: "CAM-A02" },
  { level: "low", what: "Liquid over 100 ml", where: "Security lane 1", camera: "CT-01" },
  { level: "high", what: "Door held open, airside", where: "Service door S-12", camera: "CAM-S12" },
];

type Decision = { at: number; text: string; ok: boolean };
const DECISION_POOL: Decision[] = [
  { at: 0, ok: true, text: "Boarding pass issued, booking QX4L2P, passport verified" },
  { at: 0, ok: false, text: "Bag 0157 449 902 held: 26.1 kg over 23 kg allowance, excess paid by card" },
  { at: 0, ok: true, text: "e-Gate 4 cleared passenger, face match 98.7%" },
  { at: 0, ok: false, text: "Tray 3-118 diverted for second scan: liquid 1 L" },
  { at: 0, ok: true, text: "Gate B4 assigned to MS 777, stand 21, turnaround 55 min" },
  { at: 0, ok: true, text: "Lane 5 opened: queue forecast 9 min at security" },
  { at: 0, ok: false, text: "Boarding refused at A2: passenger booked on later flight" },
];

function useTelemetry() {
  const [t, setT] = useState(() => ({
    processed: 18_432,
    avgSeconds: 252,
    bags: { dropped: 412, screening: 96, sorting: 184, loading: 141, loaded: 3_904 },
    misrouted: 2,
    queues: { "Check-in": 42, "Bag drop": 58, "Passport": 17, "Security": 104, "Boarding": 8 },
    actual: FORECAST.map((v, i) => (i < 10 ? Math.round(v * (0.92 + ((i * 37) % 17) / 100)) : 0)),
    alerts: ALERT_POOL.slice(0, 4).map((a, i) => ({ ...a, id: i, at: Date.now() - (i + 1) * 4 * 60_000, ack: i > 1 })) as Alert[],
    decisions: DECISION_POOL.slice(0, 5).map((d, i) => ({ ...d, at: Date.now() - i * 47_000 })),
  }));

  useEffect(() => {
    let n = 100;
    const id = window.setInterval(() => {
      setT((p) => {
        const jitter = (v: number, spread: number, min = 0) => Math.max(min, Math.round(v + (Math.random() - 0.5) * spread));
        const next = { ...p };
        next.processed = p.processed + Math.round(8 + Math.random() * 14);
        next.avgSeconds = jitter(p.avgSeconds, 10, 200);
        next.bags = {
          dropped: jitter(p.bags.dropped, 14),
          screening: jitter(p.bags.screening, 8),
          sorting: jitter(p.bags.sorting, 10),
          loading: jitter(p.bags.loading, 10),
          loaded: p.bags.loaded + Math.round(Math.random() * 9),
        };
        next.queues = Object.fromEntries(Object.entries(p.queues).map(([k, v]) => [k, jitter(v, k === "Security" ? 22 : 10, 4)])) as typeof p.queues;
        if (Math.random() < 0.25) {
          const a = ALERT_POOL[Math.floor(Math.random() * ALERT_POOL.length)];
          next.alerts = [{ ...a, id: n++, at: Date.now(), ack: false }, ...p.alerts].slice(0, 7);
        }
        const d = DECISION_POOL[Math.floor(Math.random() * DECISION_POOL.length)];
        next.decisions = [{ ...d, at: Date.now() }, ...p.decisions].slice(0, 7);
        return next;
      });
    }, 3_000);
    return () => clearInterval(id);
  }, []);

  const ack = (id: number) => setT((p) => ({ ...p, alerts: p.alerts.map((a) => (a.id === id ? { ...a, ack: true } : a)) }));
  return { t, ack };
}

/* ---------- page ---------- */

export default function DashboardPage() {
  const { t, ack } = useTelemetry();
  const open = t.alerts.filter((a) => !a.ack);
  const mm = Math.floor(t.avgSeconds / 60);
  const ss = String(t.avgSeconds % 60).padStart(2, "0");

  return (
    <div className="bg-night pt-16">
      <section className="mx-auto max-w-[1400px] px-4 pt-14 pb-10 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="font-wide text-[clamp(2.4rem,6vw,4.75rem)] leading-[0.98] font-extrabold tracking-[-0.035em] text-paper">Control room</h1>
            <p className="mt-4 max-w-[56ch] text-lg leading-relaxed text-ice/85">
              What the airport's operators supervise: passenger flow, security alerts, baggage, gates and every automated
              decision, live.
            </p>
          </div>
          <p className={cn("inline-flex items-center gap-2.5 rounded-full border px-4 py-2 text-[15px] font-medium", open.length ? "border-signal/50 text-signal" : "border-go/50 text-go")} aria-live="polite">
            {open.length ? <TriangleAlert className="size-4" aria-hidden /> : <Check className="size-4" aria-hidden />}
            {open.length ? `${open.length} alert${open.length > 1 ? "s" : ""} need acknowledging` : "All systems normal"}
          </p>
        </div>
      </section>

      <div className="stack-band bg-deep">
        <div className="mx-auto max-w-[1400px] space-y-5 px-4 pt-12 pb-32 sm:px-8">
          {/* KPI strip: one row, one panel, divided rather than boxed */}
          <dl className="grid grid-cols-2 overflow-hidden rounded-[24px] bg-night lg:grid-cols-4">
            <Kpi label="Passengers processed today" value={t.processed.toLocaleString("en-GB")} note="+6.2% on last Thursday" />
            <Kpi label="Average curb to gate" value={`${mm}m ${ss}s`} note="Target under 5 minutes" good={t.avgSeconds < 300} />
            <Kpi label="Bags in the system" value={(t.bags.dropped + t.bags.screening + t.bags.sorting + t.bags.loading).toLocaleString("en-GB")} note={`${t.misrouted} misrouted, both caught`} />
            <Kpi label="Open security alerts" value={String(open.length)} note={`${t.alerts.length} raised in the last hour`} warn={open.length > 0} />
          </dl>

          <div className="grid gap-5 xl:grid-cols-[1.7fr_1fr]">
            <Panel title="Passenger flow by hour" subtitle="People through security, today against forecast">
              <FlowChart actual={t.actual} />
            </Panel>
            <Panel title="Wait at each checkpoint" subtitle="Seconds, now">
              <Queues queues={t.queues} />
            </Panel>
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            <Panel id="security" title="Security alerts" subtitle="From CT scanners, e-gates and hall cameras">
              <ul className="divide-y divide-haze/10" aria-live="polite">
                {t.alerts.map((a) => (
                  <li key={a.id} className={cn("flex items-start gap-3 py-3.5", a.ack && "opacity-60")}>
                    <Severity level={a.level} />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-paper">{a.what}</p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm text-haze">
                        <span>{a.where}</span>
                        <span className="inline-flex items-center gap-1"><Camera className="size-3.5" aria-hidden />{a.camera}</span>
                        <span className="font-mono tabular">{clock(a.at)}</span>
                      </p>
                    </div>
                    {a.ack ? (
                      <span className="pt-1 text-sm text-haze">Acknowledged</span>
                    ) : (
                      <button type="button" onClick={() => ack(a.id)} className="h-9 shrink-0 rounded-full border border-ice/40 px-4 text-sm font-semibold text-ice hover:bg-ice hover:text-night">
                        Acknowledge
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </Panel>

            <Panel id="baggage" title="Baggage pipeline" subtitle="Bags at each stage, read by RFID">
              <Pipeline bags={t.bags} />
              <div className="mt-6 rounded-2xl border border-signal/40 bg-signal/5 p-4">
                <p className="flex items-center gap-2 font-medium text-paper">
                  <Luggage className="size-4 text-signal" aria-hidden /> Misrouted bags caught
                </p>
                <ul className="mt-2 space-y-1.5 text-[15px] text-ice/90">
                  <li><span className="font-mono text-paper">0157 448 991</span> on belt 4 for DXB, belongs to IST. Rerouted to belt 2.</li>
                  <li><span className="font-mono text-paper">0157 450 117</span> missed the LHR loading window. Booked on MS 778.</li>
                </ul>
              </div>
            </Panel>
          </div>

          <div className="grid gap-5 xl:grid-cols-[1.3fr_1fr]">
            <Panel title="Gate allocation" subtitle="Assigned by AI from schedule and turnaround time">
              <Gates />
            </Panel>
            <Panel title="Decision log" subtitle="Every automated decision, with its reason">
              <ol className="space-y-3" aria-live="polite">
                {t.decisions.map((d, i) => (
                  <li key={`${d.at}-${i}`} className="flex gap-3 text-[15px]">
                    <span className="w-16 shrink-0 font-mono text-sm text-haze tabular">{clock(d.at, true)}</span>
                    {d.ok ? <Check className="mt-0.5 size-4 shrink-0 text-go" aria-label="Passed" /> : <CircleAlert className="mt-0.5 size-4 shrink-0 text-signal" aria-label="Exception" />}
                    <span className="text-ice/90">{d.text}</span>
                  </li>
                ))}
              </ol>
            </Panel>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- pieces ---------- */

function Kpi({ label, value, note, good, warn }: { label: string; value: string; note: string; good?: boolean; warn?: boolean }) {
  return (
    <div className="border-haze/10 p-5 sm:p-6 [&:not(:first-child)]:border-l max-lg:[&:nth-child(3)]:border-l-0 max-lg:[&:nth-child(n+3)]:border-t">
      <dt className="text-sm text-haze">{label}</dt>
      <dd className={cn("mt-2 font-wide text-[clamp(1.6rem,2.6vw,2.25rem)] leading-none font-extrabold tabular", warn ? "text-signal" : "text-paper")}>{value}</dd>
      <dd className={cn("mt-2 text-sm", good ? "text-go" : "text-ice/75")}>{note}</dd>
    </div>
  );
}

function Panel({ id, title, subtitle, children }: { id?: string; title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${title}-h`} className="scroll-mt-24 rounded-[24px] bg-night p-5 sm:p-6">
      <h2 id={`${title}-h`} className="text-lg font-semibold text-paper">{title}</h2>
      <p className="text-sm text-haze">{subtitle}</p>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Severity({ level }: { level: Alert["level"] }) {
  const map = {
    high: { cls: "bg-alert/15 text-alert", label: "High", Icon: ShieldAlert },
    medium: { cls: "bg-signal/15 text-signal", label: "Medium", Icon: TriangleAlert },
    low: { cls: "bg-ice/10 text-ice", label: "Low", Icon: CircleAlert },
  }[level];
  return (
    <span className={cn("mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[13px] font-semibold", map.cls)}>
      <map.Icon className="size-3.5" aria-hidden /> {map.label}
    </span>
  );
}

function FlowChart({ actual }: { actual: number[] }) {
  const [hover, setHover] = useState<number | null>(null);
  // phones get a taller, narrower drawing so labels stay readable instead of shrinking with the width
  const [compact, setCompact] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 639px)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const on = () => setCompact(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  const W = compact ? 420 : 720, H = compact ? 300 : 240, padL = compact ? 46 : 40, padB = compact ? 30 : 26, padT = compact ? 22 : 10;
  const label = compact ? "text-[17px]" : "text-[12px]";
  const every = compact ? 3 : 2;
  const max = 2000;
  const bw = (W - padL) / HOURS.length;
  const y = (v: number) => padT + (H - padB - padT) * (1 - v / max);
  const line = FORECAST.map((v, i) => `${i ? "L" : "M"}${padL + bw * i + bw / 2},${y(v)}`).join(" ");
  const nowIdx = actual.findIndex((v) => v === 0) - 1;

  return (
    <div className="relative">
      <div className="mb-3 flex gap-5 text-sm text-ice/85">
        <span className="inline-flex items-center gap-2"><span className="h-3 w-2.5 rounded-sm bg-haze" aria-hidden /> Today</span>
        <span className="inline-flex items-center gap-2"><span className="w-5 border-t-2 border-dashed border-paper" aria-hidden /> Forecast</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Bar chart of passengers per hour today, with a dashed forecast line">
        {[0, 500, 1000, 1500, 2000].map((g) => (
          <g key={g}>
            <line x1={padL} x2={W} y1={y(g)} y2={y(g)} className="stroke-haze" strokeOpacity={g ? 0.18 : 0.4} />
            <text x={padL - 8} y={y(g) + 4} textAnchor="end" className={cn("fill-haze tabular", label)}>{g ? `${g / 1000}k` : "0"}</text>
          </g>
        ))}
        {HOURS.map((h, i) => {
          const v = actual[i];
          const x = padL + bw * i + 3;
          const top = y(v);
          return (
            <g key={h}>
              {v > 0 && (
                <path
                  d={`M${x},${H - padB} V${top + 4} q0,-4 4,-4 h${Math.max(2, bw - 14)} q4,0 4,4 V${H - padB} Z`}
                  className={cn("transition-opacity", i === nowIdx ? "fill-ice" : "fill-haze", hover !== null && hover !== i ? "opacity-50" : "")}
                />
              )}
              {i === nowIdx && v > 0 && (
                <text x={padL + bw * i + bw / 2} y={top - 8} textAnchor="middle" className={cn("fill-paper font-semibold", label)}>Now</text>
              )}
              {i % every === 0 && <text x={padL + bw * i + bw / 2} y={H - 8} textAnchor="middle" className={cn("fill-haze tabular", label)}>{String(h).padStart(2, "0")}</text>}
              <rect x={padL + bw * i} y={padT} width={bw} height={H - padB - padT} fill="transparent" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} />
            </g>
          );
        })}
        <path d={line} fill="none" className="stroke-paper" strokeWidth={2} strokeDasharray="5 5" pointerEvents="none" />
        {hover !== null && <line x1={padL + bw * hover + bw / 2} x2={padL + bw * hover + bw / 2} y1={padT} y2={H - padB} className="stroke-paper" strokeOpacity={0.35} pointerEvents="none" />}
      </svg>
      {hover !== null && (
        <div
          className="pointer-events-none absolute top-8 z-10 rounded-xl bg-deep px-3 py-2 text-sm shadow-[0_12px_28px_-10px_rgba(0,0,0,0.7)]"
          style={{ left: `clamp(0px, calc(${((padL + bw * hover + bw / 2) / W) * 100}% - 70px), calc(100% - 150px))` }}
        >
          <p className="text-haze tabular">{String(HOURS[hover]).padStart(2, "0")}:00</p>
          <p className="text-paper">Today: {actual[hover] ? actual[hover].toLocaleString("en-GB") : "not yet"}</p>
          <p className="text-ice/80">Forecast: {FORECAST[hover].toLocaleString("en-GB")}</p>
        </div>
      )}
      <table className="sr-only">
        <caption>Passengers per hour</caption>
        <thead><tr><th>Hour</th><th>Today</th><th>Forecast</th></tr></thead>
        <tbody>{HOURS.map((h, i) => <tr key={h}><td>{h}:00</td><td>{actual[i] || "not yet"}</td><td>{FORECAST[i]}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

const TARGET: Record<string, number> = { "Check-in": 60, "Bag drop": 90, Passport: 30, Security: 120, Boarding: 15 };

function Queues({ queues }: { queues: Record<string, number> }) {
  return (
    <ul className="space-y-4">
      {Object.entries(queues).map(([k, v]) => {
        const target = TARGET[k];
        const over = v > target;
        return (
          <li key={k}>
            <div className="flex items-baseline justify-between text-[15px]">
              <span className="text-paper">{k}</span>
              <span className={cn("font-semibold tabular", over ? "text-signal" : "text-ice")}>
                {v}s <span className="text-haze">/ {target}s</span>
              </span>
            </div>
            <div className="relative mt-1.5 h-2 rounded-full bg-deep">
              <div className={cn("h-full rounded-full transition-[width] duration-700 ease-out", over ? "bg-signal" : "bg-haze")} style={{ width: `${Math.min(100, (v / (target * 1.5)) * 100)}%` }} />
              <span className="absolute top-[-3px] h-3.5 w-0.5 rounded bg-paper" style={{ left: `${(1 / 1.5) * 100}%` }} aria-hidden />
            </div>
            {over && <p className="mt-1 text-sm text-signal">Over target. Opening another lane.</p>}
          </li>
        );
      })}
    </ul>
  );
}

function Pipeline({ bags }: { bags: Record<"dropped" | "screening" | "sorting" | "loading" | "loaded", number> }) {
  const stages = [
    ["Dropped", bags.dropped],
    ["Screening", bags.screening],
    ["Sorting", bags.sorting],
    ["Loading", bags.loading],
    ["On aircraft", bags.loaded],
  ] as const;
  return (
    <ol className="grid grid-cols-5 gap-1">
      {stages.map(([name, n], i) => (
        <li key={name} className={cn("relative rounded-xl bg-deep px-2 py-3 text-center", i === stages.length - 1 && "bg-ice/10")}>
          <p className="text-xl font-bold tabular text-paper sm:text-2xl">{n.toLocaleString("en-GB")}</p>
          <p className="mt-1 text-[13px] text-haze sm:text-sm">{name}</p>
        </li>
      ))}
    </ol>
  );
}

function Gates() {
  const { flights, now } = useFlights();
  const gates = useMemo(() => {
    const ids = ["A1", "A2", "A3", "A4", "A5", "A6", "A7", "B1", "B2", "B3", "B4", "B5", "B6", "B7", "B8", "C1", "C2", "C3", "C4", "C5"];
    return ids.map((g) => {
      const f = flights
        .filter((x) => x.gate === g && !x.cancelled && x.direction === "departure" && statusOf(x, now) !== "Departed")
        .sort((a, b) => expected(a) - expected(b))[0];
      return { g, f, s: f ? statusOf(f, now) : null };
    });
  }, [flights, now]);
  return (
    <ul className="grid grid-cols-4 gap-2 sm:grid-cols-5">
      {gates.map(({ g, f, s }) => (
        <li key={g} className={cn("rounded-xl border px-3 py-2.5", f ? (s === "Boarding" || s === "Final call" ? "border-go/40 bg-go/10" : "border-haze/25 bg-deep") : "border-dashed border-haze/20")}>
          <p className="font-mono text-lg font-bold text-paper">{g}</p>
          <p className="truncate text-[13px] text-ice/80">{f ? `${f.code} ${f.iata}` : "Free"}</p>
          {f && <p className="truncate text-[13px] text-haze">{s === "Boarding" || s === "Final call" ? s : clock(expected(f))}</p>}
        </li>
      ))}
    </ul>
  );
}
