"use client";

import { useRef, type CSSProperties } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { SectionWrapper } from "@/components/site/ui";
import { Stagger, StaggerItem } from "@/components/site/motion";

const steps = [
  { title: "Discover", description: "Join hackathons, tech sessions, and community events.", icon: "/discover-icon.png" },
  { title: "Learn", description: "Learn directly from mentors and hands-on workshops.", icon: "/learn-icon.png" },
  { title: "Build", description: "Turn ideas into real projects, collaborate, and ship.", icon: "/build-icon.png" },
  { title: "Lead", description: "Grow into a mentor, organizer, or chapter leader.", icon: "/lead-icon.png" },
];

export function CommunityJourney() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.6"] });
  const progress = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [0, 1]);

  return (
    <SectionWrapper
      title="From discovery to leadership"
      description="The path every Heapify builder takes, from first event to community leader."
    >
      <div ref={ref} className="relative">
        {/* The line fills along the path as the section scrolls past */}
        <div className="absolute inset-y-0 left-0 w-0.5 bg-border lg:inset-x-0 lg:inset-y-auto lg:top-0 lg:h-0.5 lg:w-full">
          <motion.div style={{ scaleY: progress }} className="h-full w-full origin-top bg-primary lg:hidden" />
          <motion.div style={{ scaleX: progress }} className="hidden h-full w-full origin-left bg-primary lg:block" />
        </div>
        <Stagger className="grid gap-10 pl-7 lg:grid-cols-4 lg:gap-8 lg:pl-0 lg:pt-10">
          {steps.map((step) => (
            <StaggerItem key={step.title}>
              <div
                aria-hidden
                className="icon-mask h-20 w-20 text-primary-deep"
                style={{ "--icon": `url(${step.icon})` } as CSSProperties}
              />
              <h3 className="mt-5 font-display text-2xl font-medium tracking-tight text-foreground">{step.title}</h3>
              <p className="mt-2 max-w-xs text-base leading-7 text-muted-foreground">{step.description}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </SectionWrapper>
  );
}
