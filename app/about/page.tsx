"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { brand, coreValues, timeline } from "@/lib/site-content";
import { FeatureCard, SectionWrapper } from "@/components/site/ui";
import { RevealPhoto, ScrollRise, Stagger, StaggerItem } from "@/components/site/motion";

function Timeline() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.8", "end 0.6"] });
  const scaleY = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [0, 1]);

  return (
    <div ref={ref} className="relative">
      {/* The line fills as the visitor reads down the timeline */}
      <div className="absolute inset-y-0 left-0 w-0.5 bg-border md:left-44">
        <motion.div style={{ scaleY }} className="h-full w-full origin-top bg-primary" />
      </div>
      <ol className="space-y-12">
        {timeline.map((item) => (
          <li key={item.title}>
            <ScrollRise className="grid gap-1 pl-7 md:grid-cols-[11rem_1fr] md:gap-0 md:pl-0">
              <p className="text-base font-semibold text-primary-ink md:pt-1">{item.year}</p>
              <div className="md:pl-10">
                <h3 className="font-display text-2xl font-medium tracking-tight text-foreground">{item.title}</h3>
                <p className="mt-2 max-w-2xl text-base leading-7 text-muted-foreground">{item.description}</p>
              </div>
            </ScrollRise>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function AboutPage() {
  return (
    <>
      <SectionWrapper
        page
        title="A home for people who build"
        description="What Heapify is for, what we value, and how a small local group got here."
      >
        <RevealPhoto
          src="/images/eventtitlecard.jpg"
          alt="The stage at the Build with Gemma sprint"
          className="aspect-[4/3] rounded-xl sm:aspect-[21/9]"
          sizes="(max-width: 1216px) 100vw, 1216px"
          priority
        />
        <Stagger className="mt-14 grid gap-12 md:grid-cols-2">
          {[
            { label: "Mission", text: brand.mission },
            { label: "Vision", text: brand.vision },
          ].map((item) => (
            <StaggerItem key={item.label} className="border-t border-foreground/20 pt-5">
              <h2 className="text-base font-semibold text-primary-ink">{item.label}</h2>
              <p className="mt-3 font-display text-display-sm font-medium text-foreground">{item.text}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </SectionWrapper>

      <SectionWrapper title="The principles that guide us" className="border-y border-border bg-card">
        <Stagger className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {coreValues.map((value) => (
            <FeatureCard key={value.title} title={value.title} description={value.description} />
          ))}
        </Stagger>
      </SectionWrapper>

      <SectionWrapper title="Our journey so far" description="From a small local group to a growing network of builders.">
        <Timeline />
      </SectionWrapper>
    </>
  );
}
