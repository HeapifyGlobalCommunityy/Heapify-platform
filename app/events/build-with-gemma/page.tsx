import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { gemmaSprintDate } from "@/lib/site-content";
import { SectionWrapper } from "@/components/site/ui";
import { CollaborationsField } from "@/components/site/collaborations-field";
import { RevealPhoto, RevealText, ScrollRise, Stagger, StaggerItem } from "@/components/site/motion";

const agendaItems = [
  "Hackathon overview and guidelines",
  "Introduction to Google Gemma 4",
  "Features and capabilities of Gemma 4",
  "Tips for building effective AI solutions",
  "Live Q&A session",
];

const facts = [
  { label: "Date", value: gemmaSprintDate },
  { label: "Venue", value: "MSRIT, Bengaluru" },
  { label: "Format", value: "Offline sprint, virtual briefing" },
  { label: "Built with", value: "Google Gemma models" },
];

const sessions = [
  {
    title: "AI Mobile Coders workshop",
    description:
      "Hands-on sessions on mobile AI integrations, lightweight model deployments, and on-device inference using Gemma with Flutter and Android toolchains.",
  },
  {
    title: "Founder and mentor meet",
    description:
      "Ecosystem founders, student leaders, volunteers, and IEEE RITB representatives met to plan longer-term tech initiatives.",
  },
];

export default function BuildWithGemmaPage() {
  return (
    <>
      {/* ── Opening ── */}
      <section className="px-5 pb-16 pt-10 sm:px-8 sm:pt-14">
        <div className="mx-auto max-w-[76rem]">
          <Link
            href="/events"
            className="group inline-flex items-center gap-2 text-base font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4 transition-transform duration-300 ease-brand group-hover:-translate-x-1" />
            All events
          </Link>
          <h1 className="mt-8 max-w-5xl font-display text-display-lg font-medium text-foreground">
            <RevealText text="Build with Gemma: Bengaluru AI Sprint" onLoad />
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">
            Developers, student builders, volunteers, and mentors came together at Ramaiah Institute of
            Technology to build AI applications with Google&apos;s Gemma ecosystem.
          </p>
          <RevealPhoto
            src="/images/eventtitlecard.jpg"
            alt="The stage and title screen at the Build with Gemma sprint"
            className="mt-10 aspect-[4/3] rounded-xl sm:aspect-[21/9]"
            sizes="(max-width: 1216px) 100vw, 1216px"
            priority
          />
          <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-6 lg:grid-cols-4">
            {facts.map((fact) => (
              <div key={fact.label} className="border-t border-foreground/20 pt-4">
                <dt className="text-sm text-muted-foreground">{fact.label}</dt>
                <dd className="mt-1 font-display text-xl font-medium text-foreground">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ── Story and agenda ── */}
      <section className="border-y border-border bg-card px-5 py-16 sm:px-8 md:py-24">
        <div className="mx-auto grid max-w-[76rem] gap-14 lg:grid-cols-12 lg:gap-12">
          <ScrollRise className="lg:col-span-7">
            <h2 className="font-display text-display-md font-medium text-foreground">Inside the sprint</h2>
            <div className="mt-6 max-w-2xl space-y-5 text-lg leading-8 text-muted-foreground">
              <p>
                The sprint opened with an official briefing: hackathon guidelines, the key features of
                Google Gemma 4 models, practical strategies for building AI solutions, and a live Q&amp;A.
              </p>
              <p>
                Guided by 17-time hackathon winner Atharva Patwardhan and mentors from the ecosystem, teams
                then moved into hands-on prototyping. Entry was free and open, run with IEEE RITB and our
                partner communities.
              </p>
            </div>
          </ScrollRise>
          <ScrollRise className="lg:col-span-5">
            <h2 className="font-display text-display-sm font-medium text-foreground">Briefing agenda</h2>
            <ul className="mt-6 border-b border-border">
              {agendaItems.map((item) => (
                <li key={item} className="border-t border-border py-4 text-base text-foreground">
                  {item}
                </li>
              ))}
            </ul>
          </ScrollRise>
        </div>
      </section>

      {/* ── Speaker ── */}
      <SectionWrapper>
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <RevealPhoto
            src="/images/guygivingspeech.jpg"
            alt="Atharva Patwardhan speaking at the briefing session"
            className="aspect-[4/3] rounded-xl lg:col-span-6"
          />
          <ScrollRise className="lg:col-span-6">
            <p className="text-base font-semibold text-primary-ink">Keynote speaker</p>
            <h2 className="mt-2 font-display text-display-md font-medium text-foreground">Atharva Patwardhan</h2>
            <p className="mt-2 text-base font-medium text-foreground">
              17-time hackathon winner, SIH 2025 grand finalist
            </p>
            <p className="mt-4 max-w-xl text-lg leading-8 text-muted-foreground">
              Atharva broke down technical frameworks for working with Google Gemma 4, shared what wins
              hackathons, and answered participant questions live.
            </p>
          </ScrollRise>
        </div>
      </SectionWrapper>

      {/* ── Side sessions ── */}
      <SectionWrapper title="Alongside the sprint" className="pt-0 md:pt-0">
        <Stagger className="grid gap-x-12 gap-y-10 md:grid-cols-2">
          {sessions.map((session) => (
            <StaggerItem key={session.title} className="border-t border-foreground/20 pt-5">
              <h3 className="font-display text-2xl font-medium tracking-tight text-foreground">{session.title}</h3>
              <p className="mt-2 max-w-xl text-base leading-7 text-muted-foreground">{session.description}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </SectionWrapper>

      {/* ── Photos ── */}
      <SectionWrapper title="From the floor" className="pt-0 md:pt-0">
        <div className="grid gap-4 sm:gap-5 md:grid-cols-3">
          <RevealPhoto
            src="/images/picofallparticipants.jpg"
            alt="Participants and volunteers filling the auditorium"
            className="aspect-[3/2] rounded-xl md:col-span-2 md:row-span-2 md:aspect-auto"
            sizes="(max-width: 768px) 100vw, 800px"
          />
          <RevealPhoto
            src="/images/explainingproj2.jpg"
            alt="A team demonstrating its prototype to the jury"
            className="aspect-[3/2] rounded-xl"
            sizes="(max-width: 768px) 100vw, 400px"
          />
          <RevealPhoto
            src="/images/placeholder-hackathon-floor.jpg"
            alt="A presentation during the sprint"
            className="aspect-[3/2] rounded-xl"
            sizes="(max-width: 768px) 100vw, 400px"
          />
        </div>
      </SectionWrapper>

      {/* ── Partners ── */}
      <SectionWrapper title="Made possible with" className="pt-0 md:pt-0">
        <CollaborationsField />
      </SectionWrapper>
    </>
  );
}
