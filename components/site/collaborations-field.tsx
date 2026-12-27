import Image from "next/image";
import { Stagger, StaggerItem } from "@/components/site/motion";

const partners = [
  {
    name: "Google Developer Groups",
    logo: "/partners/gdg.png",
  },
  {
    name: "Google Gemma Community",
    logo: "/partners/gemma.png",
  },
  {
    name: "Kaggle",
    logo: "/partners/kaggle.webp",
  },
  {
    name: "IEEE CIS",
    logo: "/partners/ieee.png",
  },
  {
    name: "Devfolio",
    logo: "/partners/devfolio.png",
  },
  {
    name: "Red Bull",
    logo: "/partners/redbull.png",
  },
  {
    name: "MSRIT - ISE",
    logo: "/partners/msrit.png",
  },
  {
    name: "Nexus SOC",
    logo: "/partners/nexus.png",
  },
  {
    name: "AI Mobile Coders",
    logo: "/partners/aimobile.png",
  },
  {
    name: "Enetopia",
    logo: "/partners/enetopia.png",
  },
  {
    name: "Open Source Connect",
    logo: "/partners/opensource.png",
  },
  {
    name: "Hackhere",
    logo: "/partners/hackhere.jpeg",
  },
];

export function CollaborationsField() {
  return (
    // Hairlines come from the 1px gap showing the border colour underneath
    <Stagger className="grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-4 lg:grid-cols-6">
      {partners.map((p) => (
        <StaggerItem key={p.name} className="bg-card">
          <div className="group flex aspect-[4/3] items-center justify-center p-5 sm:p-7">
            <div className="relative h-full w-full transition-transform duration-500 ease-brand group-hover:scale-105">
              <Image
                src={p.logo}
                alt={p.name}
                fill
                sizes="(max-width: 640px) 30vw, 180px"
                className="object-contain"
              />
            </div>
          </div>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
