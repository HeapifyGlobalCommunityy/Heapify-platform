"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { RevealText } from "@/components/site/motion";

type Action = { label: string; href: string; variant?: "primary" | "ghost" };

export function Hero({
  title,
  tagline,
  description,
  actions,
  photo,
}: {
  title: string;
  tagline: string;
  description: string;
  actions: Action[];
  photo: { src: string; alt: string; caption: string };
}) {
  const photoRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: photoRef,
    offset: ["start 0.35", "start 0.05"],
  });

  // The photo starts as an inset frame and opens to the full page width.
  const inset = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [1, 0]);
  const clipPath = useTransform(
    inset,
    (v) => `inset(0 calc(${v} * max(var(--gutter), (100vw - 76rem) / 2)) round ${v * 12}px)`
  );
  const scale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1.12, 1]);

  return (
    <section className="pt-10 sm:pt-16">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 sm:px-8 lg:grid-cols-12 lg:items-end lg:gap-12">
        <h1 className="font-display text-display-xl font-medium text-foreground lg:col-span-8">
          <RevealText text={title} onLoad delay={0.05} />
        </h1>
        <div className="rise-in lg:col-span-4 lg:pb-2" style={{ animationDelay: "calc(var(--intro-delay, 0s) + 0.3s)" }}>
          <p className="text-lg font-semibold text-foreground">{tagline}</p>
          <p className="mt-2 max-w-md text-base leading-7 text-muted-foreground">{description}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {actions.map((action, i) => (
              <Button key={action.href} variant={action.variant ?? "primary"} asChild>
                <Link href={action.href} className="group">
                  {action.label}
                  {i === 0 && (
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 ease-brand group-hover:translate-x-1" />
                  )}
                </Link>
              </Button>
            ))}
          </div>
        </div>
      </div>

      <figure className="rise-in mt-10 sm:mt-14" style={{ animationDelay: "0.4s" }}>
        <motion.div
          ref={photoRef}
          style={{ clipPath }}
          className="relative h-[56vh] [--gutter:1.25rem] sm:[--gutter:2rem] min-h-[320px] overflow-hidden sm:h-[78vh]"
        >
          <motion.div style={{ scale }} className="absolute inset-0">
            <Image src={photo.src} alt={photo.alt} fill priority sizes="100vw" className="object-cover object-[50%_60%]" />
          </motion.div>
        </motion.div>
        <figcaption className="mx-auto mt-3 max-w-7xl px-5 text-sm text-muted-foreground sm:px-8">
          {photo.caption}
        </figcaption>
      </figure>
    </section>
  );
}
