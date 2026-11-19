import { Link } from "react-router-dom";
import { Mark } from "./site-header";

export function SiteFooter() {
  return (
    <footer className="stack-band bg-ice text-night">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-4 pt-20 pb-12 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <Mark className="size-9 [&_rect]:fill-night [&_path]:fill-ice" />
            <span className="font-wide text-xl font-extrabold tracking-[-0.02em]">SAMAS</span>
          </div>
          <p className="mt-4 max-w-[44ch] text-[15px] leading-relaxed text-deep">
            AI-Driven Smart Airport Management and Automation System. A graduation project for an airport where every
            checkpoint is automated, every decision is logged, and no one stands between a passenger and their flight.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-bold text-night">Passengers</h2>
          <ul className="mt-3 space-y-2 text-[15px] text-deep">
            <li><Link className="hover:underline" to="/journey">Your journey</Link></li>
            <li><Link className="hover:underline" to="/flights">Departures and arrivals</Link></li>
            <li><Link className="hover:underline" to="/journey#security">What you can carry</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold text-night">Operations</h2>
          <ul className="mt-3 space-y-2 text-[15px] text-deep">
            <li><Link className="hover:underline" to="/dashboard">Control room</Link></li>
            <li><Link className="hover:underline" to="/dashboard#baggage">Baggage tracking</Link></li>
            <li><Link className="hover:underline" to="/dashboard#security">Security alerts</Link></li>
          </ul>
        </div>
      </div>
      <div className="mx-auto max-w-[1400px] border-t border-night/15 px-4 py-6 text-sm text-deep sm:px-8">
        Graduation project, academic year 2026–2027. Flight data on this site is simulated.
      </div>
    </footer>
  );
}
