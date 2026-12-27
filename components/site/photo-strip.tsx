"use client";

import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

const photos = [
  { src: "/images/eventtitlecard.jpg", alt: "The Build with Gemma title screen above a filling auditorium" },
  { src: "/images/explainingproj2.jpg", alt: "A team explaining their project to two reviewers" },
  { src: "/images/guygivingspeech.jpg", alt: "A speaker presenting on stage at the sprint" },
  { src: "/images/picofallparticipants.jpg", alt: "Participants seated across the full auditorium" },
];

/** Row of event photos that slides sideways as the page scrolls. Swipeable on touch screens. */
export function PhotoStrip() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["0%", "-24%"]);

  return (
    <div
      ref={ref}
      tabIndex={0}
      role="group"
      aria-label="Photos from the Build with Gemma sprint"
      className="overflow-x-auto [scrollbar-width:none] md:overflow-hidden [&::-webkit-scrollbar]:hidden"
    >
      <motion.ul style={{ x }} className="flex w-max gap-4 px-5 sm:gap-5 sm:px-8">
        {photos.map((photo) => (
          <li key={photo.src} className="relative h-60 w-[21rem] shrink-0 overflow-hidden rounded-xl bg-white/10 sm:h-80 sm:w-[30rem]">
            <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 640px) 336px, 480px" className="object-cover" />
          </li>
        ))}
      </motion.ul>
    </div>
  );
}
