/**
 * Project Deck (scroll-stacking-cards). Designed & built by Aakash Mehra; adapted for the
 * smart-airport features.
 *
 * A scroll-dealt deck. As you scroll, the next card rises from below leaning toward you in 3D and
 * out of focus, and flattens and sharpens as it lands in the middle of the window; the cards beneath
 * lean back a touch, sink back and dim. The bottom-right corner of each card is cut away to hold the
 * visit button.
 *
 * Changes from the original: the embedded sample screenshots are removed, each card can carry a
 * caption (title, text, facts) over its image, and links starting with "/" are in-app routes.
 */
"use client";

import { useRef, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { MotionConfig, motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type Project = {
  name: string;
  /** One sentence for screen readers: what the card is. */
  summary: string;
  url: string;
  /** Short text shown on the button under the name. */
  display?: string;
  /** A 16:9 image. */
  image: string;
  /** The arrow's colour. */
  accent: string;
  /** Optional caption laid over the image. */
  title?: string;
  text?: string;
  facts?: string[];
};

const host = (url: string) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export type ProjectDeckProps = {
  projects: Project[];
  /** The page ground; the cut-out corner that holds the visit button is filled with it. */
  ground?: string;
  /** Text colour of the visit button, chosen to read on `ground`. */
  ink?: string;
  label?: string;
  className?: string;
  children?: ReactNode;
};

export function ProjectDeck({ projects, ground = "#E7E8EA", ink = "#021024", label = "Projects", className, children }: ProjectDeckProps) {
  const deck = useRef(null as HTMLElement | null);
  const reduce = useReducedMotion() ?? false;
  const count = projects.length;
  const { scrollYProgress } = useScroll({ target: deck, offset: ["start start", "end end"] });
  // a light, critically damped smoothing: it follows the wheel closely and never overshoots
  const progress = useSpring(scrollYProgress, { stiffness: 380, damping: 48, mass: 0.35 });

  return (
    <MotionConfig reducedMotion="user">
      {/* one screen of scroll per card; the stage stays pinned while they are dealt onto it */}
      <section ref={deck} className={cn("relative w-full", className)} style={{ height: `${Math.max(1, count) * 100}svh` }} aria-label={label}>
        <div className="sticky top-0 grid h-[100svh] place-items-center overflow-hidden px-5 [perspective:1800px] sm:px-10 lg:px-14">
          {projects.map((p, i) => (
            <Card key={p.name} p={p} i={i} count={count} progress={progress} still={reduce} ground={ground} ink={ink} />
          ))}
        </div>
      </section>
      {children}
    </MotionConfig>
  );
}

const easeOut = (t: number) => 1 - (1 - t) ** 3;
const ENTER = 0.72; // share of each card's screen spent arriving; the rest it rests in place

/** How far card `j` has arrived (0 below the window, 1 landed) at deck progress `v`. */
function arrived(j: number, v: number, count: number) {
  if (j <= 0) return 1;
  const span = Math.max(1, count - 1);
  return easeOut(clamp01((v * span - (j - 1)) / ENTER));
}

function Card({ p, i, count, progress, still, ground, ink }: {
  p: Project; i: number; count: number; progress: MotionValue<number>; still: boolean; ground: string; ink: string;
}) {
  // cards now lying on top of this one, counted smoothly
  const above = (v: number) => {
    let n = 0;
    for (let j = i + 1; j < count; j++) n += arrived(j, v, count);
    return Math.min(3, n);
  };
  const y = useTransform(progress, (v) => `${(1 - arrived(i, v, count)) * 108 - above(v) * 5}svh`); // covered cards lift so their edges show
  const rotateX = useTransform(progress, (v) => -(1 - arrived(i, v, count)) * 30 + above(v) * 5);
  const scale = useTransform(progress, (v) => 0.9 + 0.1 * arrived(i, v, count) - above(v) * 0.05);
  const filter = useTransform(progress, (v) => `blur(${((1 - arrived(i, v, count)) ** 2 * 12 + above(v) * 1.1).toFixed(2)}px)`);
  const dim = useTransform(progress, (v) => above(v) * 0.15);
  // reduced motion: no travel, each card simply appears in place when its turn comes
  const stillY = useTransform(progress, (v) => (arrived(i, v, count) >= 0.5 ? "0svh" : "110svh"));

  return (
    <motion.article
      aria-label={`${p.name}: ${p.summary}`}
      className="col-start-1 row-start-1 mt-[4svh] w-[min(100%,calc(80svh*16/9),1400px)] origin-[50%_25%] will-change-[transform,filter] max-sm:w-full"
      style={{ zIndex: i + 1, ...(still ? { y: stillY } : { y, rotateX, scale, filter }) }}
    >
      <div className="relative overflow-hidden rounded-[24px] shadow-[0_50px_90px_-35px_rgba(2,16,36,0.6)]" style={{ background: ground }}>
        <img
          src={p.image}
          alt=""
          loading={i < 2 ? "eager" : "lazy"}
          decoding="async"
          className="block aspect-[16/9] w-full object-cover max-sm:aspect-[3/4]"
        />
        {p.title && <Caption p={p} />}
        <Visit p={p} ground={ground} ink={ink} />
        <motion.div aria-hidden className="pointer-events-none absolute inset-0 bg-[#021024]" style={{ opacity: still ? 0 : dim }} />
      </div>
    </motion.article>
  );
}

/** Title, text and facts set over the image, on a scrim that only darkens where the words sit. */
function Caption({ p }: { p: Project }) {
  return (
    <div className="absolute inset-0 flex flex-col justify-start bg-gradient-to-br from-[#021024]/90 via-[#021024]/45 to-transparent p-6 pr-[30%] sm:p-10 sm:pr-[40%] lg:p-14 max-sm:pr-6">
      <h3 className="font-wide text-[clamp(1.75rem,3.6vw,3.5rem)] leading-[1.02] font-extrabold tracking-[-0.03em] text-balance text-[#EAF6FF]">
        {p.title}
      </h3>
      {p.text && <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-[#C1E8FF] sm:text-lg">{p.text}</p>}
      {p.facts && (
        <ul className="mt-6 flex flex-wrap gap-2">
          {p.facts.map((f) => (
            <li key={f} className="rounded-full border border-[#C1E8FF]/30 bg-[#021024]/50 px-3 py-1.5 font-mono text-[12px] text-[#C1E8FF] sm:text-[13px]">
              {f}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** The visit button, set into a corner cut out of the card. */
function Visit({ p, ground, ink }: { p: Project; ground: string; ink: string }) {
  const R = 18;
  const corner = (
    <svg aria-hidden width={R} height={R} viewBox={`0 0 ${R} ${R}`} className="block">
      <path d={`M${R} 0 V${R} H0 A${R} ${R} 0 0 0 ${R} 0 Z`} fill={ground} />
    </svg>
  );
  const internal = p.url.startsWith("/");
  const className =
    "group flex items-center gap-4 rounded-tl-[20px] py-3 pr-1 pl-5 outline-none sm:gap-5 sm:py-4 sm:pl-7";
  const content = (
    <>
      <span className="flex flex-col leading-tight">
        <span className="text-[16px] font-semibold tracking-[-0.015em] sm:text-[19px]">{p.name}</span>
        <span className="text-[13px] font-medium underline-offset-4 group-hover:underline group-focus-visible:underline sm:text-[15px]">{p.display ?? host(p.url)}</span>
      </span>
      <span
        className="grid size-11 place-items-center rounded-full text-white transition-transform duration-200 ease-out group-hover:rotate-45 group-active:scale-90 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 sm:size-[52px]"
        style={{ background: p.accent, outlineColor: p.accent }}
      >
        <ArrowUpRight className="size-5 sm:size-6" strokeWidth={2.2} />
      </span>
    </>
  );
  return (
    <div className="absolute right-0 bottom-0 z-10">
      <div className="absolute right-0 bottom-full">{corner}</div>
      <div className="absolute right-full bottom-0">{corner}</div>
      {internal ? (
        <Link to={p.url} aria-label={`${p.name}: ${p.display ?? "open"}`} className={className} style={{ background: ground, color: ink }}>
          {content}
        </Link>
      ) : (
        <a
          href={p.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Visit ${p.name} at ${host(p.url)} (opens in a new tab)`}
          className={className}
          style={{ background: ground, color: ink }}
        >
          {content}
        </a>
      )}
    </div>
  );
}
