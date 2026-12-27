import { Button } from "@/components/ui/button";
import Link from "next/link";
import Image from "next/image";
import { Calendar, MapPin, Trophy } from "lucide-react";

export default function NotFound() {
  const quickLinks = [
    { href: "/events", label: "Upcoming Events", icon: Calendar, desc: "Hackathons, meetups, and workshops" },
    { href: "/challenges", label: "Active Challenges", icon: Trophy, desc: "Monthly builds with real prizes" },
    { href: "/chapters", label: "Local Chapters", icon: MapPin, desc: "Connect with builders in your city" },
  ];

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
      <div className="max-w-2xl w-full text-center space-y-8">
        {/* Mascot & 404 Header */}
        <div className="relative inline-block">
          <div className="w-28 h-28 sm:w-36 sm:h-36 mx-auto relative mb-6">
            <Image
              src="/heapify-mascot.png"
              alt="Heapify Mascot"
              fill
              className="object-contain"
              priority
            />
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-bold tracking-tight text-foreground mt-2">
            Page not found
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base mt-3 max-w-md mx-auto leading-relaxed">
            The page you are looking for doesn&apos;t exist or has moved.
          </p>
        </div>

        {/* Primary Return Button */}
        <div className="flex justify-center">
          <Button size="lg" asChild>
            <Link href="/">Back to home</Link>
          </Button>
        </div>

        {/* Quick Links Grid */}
        <div className="pt-8 border-t border-border">
          <p className="text-xs text-muted-foreground mb-4">
            Popular pages
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {quickLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="p-4 rounded-xl border border-border bg-card hover:border-foreground/40 transition-all text-left group flex flex-col justify-between"
                >
                  <div>
                    <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary-ink flex items-center justify-center mb-3">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="font-semibold text-sm text-foreground group-hover:text-primary-ink transition-colors">
                      {link.label}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1 line-clamp-2">
                      {link.desc}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
