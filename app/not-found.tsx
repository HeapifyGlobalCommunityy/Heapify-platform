import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page not found",
};

const links = [
  { href: "/chapters", label: "Chapters" },
  { href: "/team", label: "Team" },
  { href: "/social", label: "Socials" },
  { href: "/forms/contact", label: "Contact" },
];

export default function NotFound() {
  return (
    <section className="flex min-h-[calc(100svh-4rem)] items-center justify-center overflow-hidden bg-foreground px-5 py-16 text-center text-white">
      <div>
        <div
          aria-hidden
          className="flex items-center justify-center font-display text-[clamp(7rem,28vw,17rem)] font-medium leading-none tracking-tight"
        >
          <span className="rise-in">4</span>
          <div className="shark-drift mx-[0.04em]">
            <div className="splash-shark h-[0.82em] w-[0.82em]" />
          </div>
          <span className="rise-in" style={{ animationDelay: "0.12s" }}>4</span>
        </div>

        <div className="rise-in" style={{ animationDelay: "0.35s" }}>
          <h1 className="mt-6 font-display text-display-md font-medium">Page not found</h1>
          <p className="mx-auto mt-4 max-w-md text-balance text-lg leading-8 text-white/75">
            The link may be old, or the address may have a typo.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button size="lg" asChild>
              <Link href="/">
                Back to home
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="ghost"
              className="border-white/30 text-white hover:border-white hover:bg-white/10"
              asChild
            >
              <Link href="/events">See events</Link>
            </Button>
          </div>
          <nav aria-label="Other pages" className="mt-10 flex flex-wrap justify-center gap-x-7 gap-y-3">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-base text-white/75 underline-offset-4 transition-colors hover:text-white hover:underline"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
}
