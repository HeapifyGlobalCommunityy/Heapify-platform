"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { Menu, X } from "lucide-react";
import { HeapifyLogo } from "@/components/layout/logo";
import { navigationLinks } from "@/lib/site-content";
import { useAuth } from "@/components/auth/AuthProvider";
import { motion, AnimatePresence } from "framer-motion";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Navbar({ isChapterLead = false }: { isChapterLead?: boolean }) {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const auth = useAuth();
  const user = auth.user;
  const profile = auth.profile;
  const [canCreateEvents, setCanCreateEvents] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const isProd =
    process.env.NEXT_PUBLIC_STAGE === "production" ||
    process.env.NODE_ENV === "production";

  const filteredLinks = navigationLinks.filter((link) => {
    if (isProd) {
      return !["/challenges", "/open-source", "/resources"].includes(link.href);
    }
    return true;
  });

  const allNavLinks = [
    { href: "/", label: "Home" },
    ...(isChapterLead ? [{ href: "/chapter", label: "Chapter" }] : []),
    ...filteredLinks,
  ];

  useEffect(() => {
    setMounted(true);
    setIsAdmin(["core_team", "super_admin"].includes(profile?.role));
    if (
      profile &&
      (["core_team", "super_admin"].includes(profile.role) ||
        (profile.role === "chapter_admin" && profile.chapter_id) ||
        isChapterLead)
    ) {
      setCanCreateEvents(true);
    } else {
      setCanCreateEvents(false);
    }
  }, [profile, isChapterLead]);

  // Close the menu and bring the bar back whenever the route changes
  useEffect(() => {
    setVisible(true);
    setOpen(false);
  }, [pathname]);

  // Hide while scrolling down, return as soon as the visitor scrolls up
  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      setScrolled(currentY > 24);

      if (currentY < 80 || currentY < lastScrollY.current - 4) {
        setVisible(true);
      } else if (currentY > lastScrollY.current + 4) {
        setVisible(false);
        setOpen(false);
      }
      lastScrollY.current = currentY;
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleSignOut = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      setOpen(false);
      await auth.signOut();
    } catch (error) {
      console.error("Sign out failed:", error);
      setIsSigningOut(false);
    }
  };

  return (
    <motion.nav
      className="fixed top-0 left-0 right-0 z-50"
      initial={false}
      animate={{ y: visible ? 0 : "-110%" }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      suppressHydrationWarning
    >
      {/* Main bar */}
      <div
        className={cn(
          "border-b transition-colors duration-300",
          scrolled || open ? "border-border bg-background" : "border-transparent bg-transparent"
        )}
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex h-16 items-center justify-between gap-6">

            {/* Brand */}
            <Link href="/" className="group flex items-center gap-2.5 shrink-0">
              <HeapifyLogo className="h-6 w-6 rounded-md" />
              <span className="font-display text-lg font-semibold tracking-tight text-foreground whitespace-nowrap">
                Heapify
                <span className="hidden sm:inline ml-1 font-normal text-muted-foreground">
                  Global
                </span>
              </span>
            </Link>

            {/* Desktop nav links */}
            <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5 text-xs xl:text-sm shrink min-w-0" aria-label="Main navigation">
              {allNavLinks.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "relative px-2.5 xl:px-3 py-1.5 font-medium transition-colors duration-200 select-none whitespace-nowrap",
                      active
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {link.label}
                    {active && (
                      <motion.span
                        layoutId="navbar-active-underline"
                        className="absolute bottom-0 left-2 right-2 h-[2px] rounded-full bg-primary "
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Right side actions */}
            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              {mounted && user ? (
                <>
                  {isAdmin && (
                    <Link
                      href="/admin"
                      className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "hidden sm:inline-flex")}
                    >
                      Admin
                    </Link>
                  )}
                  {canCreateEvents && !isAdmin && (
                    <Link
                      href="/chapter/events/new"
                      className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "hidden sm:inline-flex")}
                    >
                      + Event
                    </Link>
                  )}
                  {!isProd && (
                    <Link
                      href="/dashboard"
                      className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "hidden sm:inline-flex")}
                    >
                      Dashboard
                    </Link>
                  )}
                  <Link
                    href="/profile"
                    className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "hidden sm:inline-flex")}
                  >
                    Profile
                  </Link>
                  <button
                    onClick={handleSignOut}
                    disabled={isSigningOut}
                    className={cn(buttonVariants({ variant: "primary", size: "sm" }), "hidden sm:inline-flex")}
                  >
                    {isSigningOut ? "…" : "Sign out"}
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "hidden sm:inline-flex")}
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/signup"
                    className={cn(buttonVariants({ variant: "primary", size: "sm" }), "hidden sm:inline-flex")}
                  >
                    Join free
                  </Link>
                </>
              )}

              {/* Mobile hamburger */}
              <button
                className="flex h-11 w-11 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-card lg:hidden"
                onClick={() => setOpen(!open)}
                aria-label="Toggle menu"
                aria-expanded={open}
              >
                {open ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="border-b border-border/80 bg-background px-5 py-6 space-y-1 lg:hidden max-h-[calc(100dvh-4.5rem)] overflow-y-auto overscroll-contain"
          >
            {allNavLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex rounded-lg px-3 py-2.5 font-display text-2xl font-medium tracking-tight transition-colors duration-200",
                  isActive(link.href)
                    ? "text-primary-ink"
                    : "text-foreground/80 hover:bg-muted/50 hover:text-foreground"
                )}
              >
                {link.label}
              </Link>
            ))}

            <div className="pt-3 mt-3 border-t border-border/60 flex flex-col gap-2">
              {mounted && user ? (
                <>
                  {isAdmin && (
                    <Link href="/admin" onClick={() => setOpen(false)} className="text-sm font-medium text-foreground/80 py-2.5 px-3.5 rounded-xl hover:bg-muted/50 hover:text-foreground transition-colors">
                      Admin
                    </Link>
                  )}
                  {!isProd && (
                    <Link href="/dashboard" onClick={() => setOpen(false)} className="text-sm font-medium text-foreground/80 py-2.5 px-3.5 rounded-xl hover:bg-muted/50 hover:text-foreground transition-colors">
                      Dashboard
                    </Link>
                  )}
                  <Link href="/profile" onClick={() => setOpen(false)} className="text-sm font-medium text-foreground/80 py-2.5 px-3.5 rounded-xl hover:bg-muted/50 hover:text-foreground transition-colors">
                    Profile
                  </Link>
                  <button onClick={handleSignOut} disabled={isSigningOut} className="text-left text-sm font-medium text-foreground/80 py-2.5 px-3.5 rounded-xl hover:bg-muted/50 hover:text-foreground transition-colors">
                    {isSigningOut ? "Signing out…" : "Sign out"}
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                    className={buttonVariants({ variant: "ghost", size: "md" })}
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setOpen(false)}
                    className={buttonVariants({ variant: "primary", size: "md" })}
                  >
                    Join free
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
