"use client";

import Image from "next/image";
import { motion, MotionConfig, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { cn } from "@/lib/utils";

/** One easing curve for the whole site: quick start, long settle. */
export const EASE = [0.22, 1, 0.36, 1] as const;

/** Honours the visitor's reduced-motion setting for every framer animation. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/** Heading text that rises word by word from behind a mask. */
export function RevealText({
  text,
  delay = 0,
  onLoad = false,
}: {
  text: string;
  delay?: number;
  /** Play immediately instead of waiting for the text to scroll into view. */
  onLoad?: boolean;
}) {
  // Plain CSS on page load, so titles never wait for JavaScript to appear
  if (onLoad) {
    return (
      <>
        <span className="sr-only">{text}</span>
        <span aria-hidden>
          {text.split(" ").map((word, i) => (
            <span key={i}>
              <span className="-mb-[0.2em] inline-block overflow-hidden pb-[0.2em] align-bottom">
                <span className="word-rise inline-block" style={{ animationDelay: `calc(var(--intro-delay, 0s) + ${(delay + i * 0.055).toFixed(3)}s)` }}>
                  {word}
                </span>
              </span>{" "}
            </span>
          ))}
        </span>
      </>
    );
  }

  return (
    <>
      <span className="sr-only">{text}</span>
      <motion.span
        aria-hidden
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.4 }}
        transition={{ staggerChildren: 0.055, delayChildren: delay }}
      >
        {text.split(" ").map((word, i) => (
          <span key={i}>
            {/* Padding keeps descenders inside the mask */}
            <span className="-mb-[0.2em] inline-block overflow-hidden pb-[0.2em] align-bottom">
              <motion.span
                className="inline-block"
                variants={{
                  hidden: { y: "115%" },
                  show: { y: "0%", transition: { duration: 0.85, ease: EASE } },
                }}
              >
                {word}
              </motion.span>
            </span>{" "}
          </span>
        ))}
      </motion.span>
    </>
  );
}

/** Photo that uncovers upwards once, then drifts slightly as the page scrolls. */
export function RevealPhoto({
  src,
  alt,
  className,
  sizes = "(max-width: 768px) 100vw, 50vw",
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["-5%", "5%"]);

  return (
    // The wrapper is observed, because a fully clipped element never counts as in view.
    <motion.div
      ref={ref}
      className={cn("relative overflow-hidden bg-muted", className)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.15 }}
    >
      <motion.div
        className="absolute inset-0"
        variants={{
          hidden: { clipPath: "inset(100% 0% 0% 0%)" },
          show: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 1.1, ease: EASE } },
        }}
      >
        <motion.div style={{ y }} className="absolute -inset-y-[6%] inset-x-0">
          <Image src={src} alt={alt} fill priority={priority} sizes={sizes} className="object-cover" />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/** Fades list items up in sequence. Wrap direct children in <StaggerItem>. */
export function Stagger({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.1 }}
      transition={{ staggerChildren: 0.07 }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
      }}
    >
      {children}
    </motion.div>
  );
}

/** A single block that fades up once when it scrolls into view. */
export function ScrollRise({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.6, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
