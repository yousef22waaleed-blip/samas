import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, Moon, Sun, X } from "lucide-react";
import { Component as ExpandButton } from "@/components/ui/button-7";
import { cn } from "@/lib/utils";
import { useTheme } from "@/lib/theme";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/journey", label: "Your journey" },
  { to: "/flights", label: "Flights" },
  { to: "/dashboard", label: "Control room" },
];

export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="9" className="fill-ice" />
      <path d="M7 18.5 25 11l-4.5 10.5-4-3.2-3.3 3.2-.6-4.6z" className="fill-night" />
    </svg>
  );
}

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const [theme, setTheme] = useTheme();
  const light = theme === "light";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-300",
        scrolled || open ? cn(open ? "bg-night" : "bg-night/95 backdrop-blur-xl", light ? "shadow-[0_10px_28px_-20px_rgba(5,38,89,0.35)]" : "shadow-[0_12px_32px_-20px_rgba(0,0,0,0.6)]") : "bg-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-6 px-4 sm:px-8">
        <Link to="/" className="flex items-center gap-2.5 rounded-md" aria-label="SAMAS home">
          <Mark className="size-8" />
          <span className="font-wide text-lg font-extrabold tracking-[-0.02em] text-paper">SAMAS</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === "/"}
              className={({ isActive }) =>
                cn(
                  "rounded-full px-4 py-2 text-[15px] font-medium transition-colors",
                  isActive ? "bg-ice/12 text-ice" : "text-haze hover:text-paper"
                )
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setTheme(light ? "dark" : "light")}
            aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
            title={light ? "Dark mode" : "Light mode"}
            className="grid size-11 place-items-center rounded-full border border-haze/30 text-paper transition-colors hover:border-ice hover:bg-ice/10"
          >
            {light ? <Moon className="size-5" aria-hidden /> : <Sun className="size-5" aria-hidden />}
          </button>
          <ExpandButton label="Start" href="/journey" className="hidden sm:inline-flex" />
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full text-paper md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Main" className="border-t border-border px-4 pt-2 pb-6 md:hidden">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === "/"}
              className={({ isActive }) =>
                cn("block rounded-xl px-4 py-3.5 text-lg font-semibold", isActive ? "bg-ice/10 text-ice" : "text-paper")
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
