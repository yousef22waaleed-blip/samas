"use client";

import * as React from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";

interface ScrollFlyInProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode; // For the static text content
  imageUrl: string;
  imageAlt?: string;
}

const ScrollFlyIn = React.forwardRef<HTMLDivElement, ScrollFlyInProps>(
  ({ children, imageUrl, imageAlt = "Animated image", className, ...props }, _ref) => {
    const targetRef = React.useRef<HTMLDivElement>(null);
    const screenWidth = typeof window === "undefined" ? 1440 : window.innerWidth;

    const { scrollYProgress } = useScroll({
      target: targetRef,
      offset: ["start end", "end start"],
    });

    // Using a more aggressive value for x-transform to ensure the plane is completely off-screen.
    const x = useTransform(scrollYProgress, [0.1, 0.8], [`-${5 * screenWidth}px`, `${2.5 * screenWidth}px`]);

    const opacity = useTransform(scrollYProgress, [0.1, 0.25, 0.7, 0.8], [0, 1, 1, 0]);

    return (
      <div ref={targetRef} className={cn("relative h-[200vh]", className)} {...props}>
        {/* The sticky container no longer has overflow-hidden, which prevents clipping */}
        <div className="sticky top-0 flex h-screen items-center justify-center">
          {/* Static Text Content */}
          <div className="z-10 text-center">{children}</div>

          {/* Animated Image (Plane) */}
          <motion.div
            style={{ x, opacity }}
            className="pointer-events-none absolute top-0 left-0 z-20 flex h-full w-full items-center"
          >
            <img
              src={imageUrl}
              alt={imageAlt}
              // sized to the screen so the screen-width-based travel keeps it off-screen at rest on phones too
              className="h-auto w-[min(2000px,130vw)] max-w-none"
              onError={(e) => {
                e.currentTarget.src = `https://cdn.21st.dev/assets/mirror/1f/1fc1cc87bf58406056e825358749e9cd26c0b98170fd8b786dccf0b71f8192c6.svg`;
              }}
            />
          </motion.div>
        </div>
      </div>
    );
  }
);

ScrollFlyIn.displayName = "ScrollFlyIn";

export { ScrollFlyIn };
