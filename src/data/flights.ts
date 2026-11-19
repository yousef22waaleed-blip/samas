import { useSyncExternalStore } from "react";

export type Direction = "departure" | "arrival";
export type FlightStatus =
  | "On time"
  | "Check-in open"
  | "Boarding"
  | "Final call"
  | "Gate closed"
  | "Departed"
  | "Delayed"
  | "Cancelled"
  | "Approaching"
  | "Landed"
  | "Baggage on belt";

export type Flight = {
  id: string;
  code: string;
  airline: string;
  city: string;
  cityAr: string;
  iata: string;
  direction: Direction;
  /** Scheduled time, ms since epoch. */
  scheduled: number;
  delayMin: number;
  cancelled: boolean;
  gate: string;
  terminal: string;
  belt?: string;
  /** Last time the status, gate or time changed, for the flip animation. */
  changedAt: number;
};

type Seed = [code: string, airline: string, city: string, cityAr: string, iata: string, offsetMin: number, gate: string, delay?: number, cancelled?: boolean];

const DEPARTURES: Seed[] = [
  ["MS 777", "EgyptAir", "London Heathrow", "لندن", "LHR", 18, "B4"],
  ["EK 924", "Emirates", "Dubai", "دبي", "DXB", 6, "A2"],
  ["TK 691", "Turkish Airlines", "Istanbul", "إسطنبول", "IST", 34, "A7"],
  ["LH 583", "Lufthansa", "Frankfurt", "فرانكفورت", "FRA", 52, "B1", 25],
  ["SV 304", "Saudia", "Jeddah", "جدة", "JED", 75, "C3"],
  ["AF 503", "Air France", "Paris CDG", "باريس", "CDG", 96, "B6"],
  ["QR 1302", "Qatar Airways", "Doha", "الدوحة", "DOH", 120, "A4"],
  ["MS 985", "EgyptAir", "New York JFK", "نيويورك", "JFK", 148, "C1"],
  ["BA 154", "British Airways", "London Heathrow", "لندن", "LHR", 170, "B2", 0, true],
  ["KL 554", "KLM", "Amsterdam", "أمستردام", "AMS", 195, "B8"],
  ["MS 644", "EgyptAir", "Riyadh", "الرياض", "RUH", 222, "C5"],
  ["EY 654", "Etihad", "Abu Dhabi", "أبوظبي", "AUH", 250, "A1"],
  ["MS 2", "EgyptAir", "Rome", "روما", "FCO", -4, "B3"],
];

const ARRIVALS: Seed[] = [
  ["BA 155", "British Airways", "London Heathrow", "لندن", "LHR", 12, "B5"],
  ["EK 927", "Emirates", "Dubai", "دبي", "DXB", -18, "A3"],
  ["MS 986", "EgyptAir", "New York JFK", "نيويورك", "JFK", 41, "C2", 20],
  ["TK 694", "Turkish Airlines", "Istanbul", "إسطنبول", "IST", -6, "A6"],
  ["SV 305", "Saudia", "Jeddah", "جدة", "JED", 63, "C4"],
  ["LH 584", "Lufthansa", "Frankfurt", "فرانكفورت", "FRA", 88, "B7"],
  ["QR 1303", "Qatar Airways", "Doha", "الدوحة", "DOH", 110, "A5"],
  ["AF 504", "Air France", "Paris CDG", "باريس", "CDG", 142, "B9"],
  ["MS 778", "EgyptAir", "London Heathrow", "لندن", "LHR", 205, "B4"],
];

const start = Date.now();
const minute = 60_000;

function build(seeds: Seed[], direction: Direction): Flight[] {
  return seeds.map(([code, airline, city, cityAr, iata, offset, gate, delay = 0, cancelled = false], i) => ({
    id: `${direction}-${code}`,
    code,
    airline,
    city,
    cityAr,
    iata,
    direction,
    scheduled: Math.round((start + offset * minute) / minute) * minute,
    delayMin: delay,
    cancelled,
    gate,
    terminal: gate.startsWith("C") ? "T2" : "T1",
    belt: direction === "arrival" ? String((i % 6) + 1) : undefined,
    changedAt: 0,
  }));
}

let flights: Flight[] = [...build(DEPARTURES, "departure"), ...build(ARRIVALS, "arrival")];
let now = Date.now();
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;
let lastEvent = 0;

export type FlightEvent = { at: number; text: string };
let events: FlightEvent[] = [];

function emit() {
  listeners.forEach((l) => l());
}

/** Every few seconds something changes on the board: a delay, a gate move, a delay recovered. */
function tick() {
  now = Date.now();
  if (now - lastEvent > 9_000) {
    lastEvent = now;
    const candidates = flights.filter((f) => !f.cancelled && minutesUntil(f, now) > 20);
    const f = candidates[Math.floor(Math.random() * candidates.length)];
    if (f) {
      const roll = Math.random();
      let text: string;
      if (roll < 0.4 && f.delayMin === 0) {
        f.delayMin = [10, 15, 20, 30][Math.floor(Math.random() * 4)];
        text = `${f.code} ${f.direction === "departure" ? "to" : "from"} ${f.city} delayed ${f.delayMin} min`;
      } else if (roll < 0.75 && f.direction === "departure") {
        const prev = f.gate;
        const pier = f.gate[0];
        f.gate = `${pier}${((Number(f.gate.slice(1)) + 2) % 9) + 1}`;
        text = `${f.code} gate changed ${prev} → ${f.gate}`;
      } else if (f.delayMin > 0) {
        f.delayMin = Math.max(0, f.delayMin - 10);
        text = `${f.code} recovered time, now ${f.delayMin ? `${f.delayMin} min late` : "on time"}`;
      } else {
        text = `${f.code} on schedule, gate ${f.gate}`;
      }
      f.changedAt = now;
      flights = [...flights];
      events = [{ at: now, text }, ...events].slice(0, 8);
    }
  }
  emit();
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  if (!timer) timer = setInterval(tick, 1_000);
  return () => {
    listeners.delete(cb);
    if (listeners.size === 0 && timer) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}

let snapshot = { flights, now, events };
function getSnapshot() {
  if (snapshot.flights !== flights || snapshot.now !== now || snapshot.events !== events) {
    snapshot = { flights, now, events };
  }
  return snapshot;
}

export function useFlights() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function getFlights() {
  return flights;
}

export function expected(f: Flight) {
  return f.scheduled + f.delayMin * minute;
}

export function minutesUntil(f: Flight, at = Date.now()) {
  return (expected(f) - at) / minute;
}

export function statusOf(f: Flight, at = Date.now()): FlightStatus {
  if (f.cancelled) return "Cancelled";
  const m = minutesUntil(f, at);
  if (f.direction === "departure") {
    if (m <= 0) return "Departed";
    if (m <= 5) return "Gate closed";
    if (m <= 12) return "Final call";
    if (m <= 40) return "Boarding";
    if (f.delayMin > 0) return "Delayed";
    if (m <= 180) return "Check-in open";
    return "On time";
  }
  if (m <= -15) return "Baggage on belt";
  if (m <= 0) return "Landed";
  if (f.delayMin > 0) return "Delayed";
  if (m <= 20) return "Approaching";
  return "On time";
}

export type Tone = "go" | "info" | "signal" | "alert" | "quiet";

export function toneOf(s: FlightStatus): Tone {
  switch (s) {
    case "Boarding":
    case "Landed":
    case "Baggage on belt":
      return "go";
    case "Final call":
    case "Delayed":
      return "signal";
    case "Cancelled":
    case "Gate closed":
      return "alert";
    case "Departed":
      return "quiet";
    default:
      return "info";
  }
}

export function clock(ms: number, seconds = false) {
  return new Date(ms).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", ...(seconds ? { second: "2-digit" } : {}) });
}
