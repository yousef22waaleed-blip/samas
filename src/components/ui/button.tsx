import React from "react";
import type { LucideProps } from "lucide-react";
import { cn } from "@/lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ReactElement<LucideProps>;
  title: string;
  subtitle?: string;
  size?: "sm" | "md" | "lg";
  gradientLight?: { from: string; via: string; to: string };
  gradientDark?: { from: string; via: string; to: string };
}

/**
 * Icon button with a sweeping highlight (button.tsx). Original structure kept; the indigo palette
 * is replaced by the airport palette and the class string is repaired.
 */
export const Component: React.FC<ButtonProps> = ({
  icon,
  title,
  subtitle,
  size = "md",
  gradientLight = { from: "from-[#052659]/90", via: "via-[#052659]/80", to: "to-[#021024]/90" },
  gradientDark = { from: "dark:from-[#052659]/90", via: "dark:via-[#021024]/80", to: "dark:to-[#021024]" },
  className,
  ...props
}) => {
  const sizes = {
    sm: "p-3 rounded-xl",
    md: "p-4 rounded-2xl",
    lg: "p-6 rounded-3xl",
  };

  return (
    <button
      {...props}
      className={cn(
        "group relative w-full overflow-hidden border-2 cursor-pointer transition-all duration-500 ease-out",
        "shadow-[0_24px_48px_-24px_rgba(2,16,36,0.55)] hover:shadow-[0_28px_56px_-20px_rgba(5,38,89,0.6)] hover:scale-[1.02] hover:-translate-y-1 active:scale-95",
        sizes[size],
        "border-[#86AEDB]/40 bg-gradient-to-br",
        gradientLight.from,
        gradientLight.via,
        gradientLight.to,
        gradientDark.from,
        gradientDark.via,
        gradientDark.to,
        className
      )}
    >
      {/* Moving gradient layer */}
      <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#C1E8FF]/25 to-transparent transition-transform duration-1000 ease-out group-hover:translate-x-full"></div>

      {/* Overlay glow */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-[#86AEDB]/20 via-[#C1E8FF]/10 to-[#86AEDB]/20 opacity-0 transition-opacity duration-500 group-hover:opacity-100"></div>

      {/* Content */}
      <div className="relative z-10 flex items-center gap-4">
        {/* Icon */}
        <div className="rounded-lg bg-gradient-to-br from-[#3F6FA8]/60 to-[#86AEDB]/30 p-3 backdrop-blur-sm transition-all duration-300 group-hover:from-[#86AEDB]/70 group-hover:to-[#3F6FA8]/40">
          {React.cloneElement(icon, {
            className:
              "w-7 h-7 text-white group-hover:text-white/90 transition-all duration-300 group-hover:scale-110 drop-shadow-lg",
            "aria-hidden": true,
          })}
        </div>

        {/* Texts */}
        <div className="flex-1 text-left">
          <p className="text-lg font-bold text-white drop-shadow-sm transition-colors duration-300 group-hover:text-white/90">
            {title}
          </p>
          {subtitle && (
            <p className="text-sm text-[#C1E8FF]/80 transition-colors duration-300 group-hover:text-[#C1E8FF]">{subtitle}</p>
          )}
        </div>

        {/* Arrow */}
        <div className="opacity-40 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100">
          <svg viewBox="0 0 24 24" stroke="currentColor" fill="none" className="h-5 w-5 text-white" aria-hidden>
            <path d="M9 5l7 7-7 7" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round"></path>
          </svg>
        </div>
      </div>
    </button>
  );
};
