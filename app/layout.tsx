import { SplashScreen } from "@/components/site/splash-screen";
import type { Metadata, Viewport } from "next";
import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { createClient } from "@/lib/supabase/server";
import { ThemeProvider } from "@/components/layout/theme-provider";
import NavbarWithAuth from "@/components/layout/NavbarWithAuth";
import { Footer } from "@/components/layout/footer";
import { MotionProvider } from "@/components/site/motion";
import { SmoothScroll } from "@/components/layout/smooth-scroll";
import { BackToTop } from "@/components/layout/back-to-top";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Heapify Global - Build with People Who Ship",
    template: "%s - Heapify Global",
  },
  description:
    "A global community of engineers, builders, and open-source contributors. Learn, build, contribute, lead.",
  metadataBase: new URL("https://heapify.community"),
  openGraph: {
    title: "Heapify Global",
    description:
      "A global community of engineers, builders, and open-source contributors.",
    type: "website",
  },
  icons: {
    icon: "/Heapify_withbg.jpeg",
    apple: "/heapify-mascot.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Heapify",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#FF7A00",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  let isChapterLead = false;

  if (supabase) {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: chapter } = await supabase
        .from("chapters")
        .select("id")
        .eq("lead_id", user.id)
        .maybeSingle();
      isChapterLead = !!chapter;
    }
  }

  return (
    <html lang="en" suppressHydrationWarning className={`light ${fraunces.variable} ${inter.variable} ${jetbrainsMono.variable}`}>
      <body
        suppressHydrationWarning
        className={`${fraunces.variable} ${inter.variable} ${jetbrainsMono.variable} font-sans antialiased overflow-x-hidden`}
      >
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} forcedTheme="light">
          <SplashScreen />
          <MotionProvider>
          <SmoothScroll>
            <NavbarWithAuth isChapterLead={isChapterLead} />
            <main className="min-h-screen pt-16">
              {children}
            </main>
            <Footer />
            <BackToTop />
          </SmoothScroll>
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
