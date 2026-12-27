"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { EASE } from "@/components/site/motion";
import { brand } from "@/lib/site-content";
import { HeapifyLogo } from "@/components/layout/logo";
import { TurnstileWidget } from "@/components/captcha/turnstile-widget";
import { GoogleSignInButton } from "@/components/auth/google-signin-button";
import { EmailSignInForm } from "@/components/auth/email-signin-form";

export function AuthCard({ mode = "login" }: { mode?: "login" | "signup" }) {
  const isLogin = mode === "login";
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaWidgetKey, setCaptchaWidgetKey] = useState(0);

  const resetCaptcha = () => {
    setCaptchaToken(null);
    setCaptchaWidgetKey((current) => current + 1);
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-24">

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE }}
        className="relative z-10 w-full max-w-[440px]"
      >
        {/* Logo and title */}
        <div className="flex flex-col items-center space-y-4 text-center mb-8">
          <HeapifyLogo className="h-12 w-12" />
          <div className="space-y-1">
            <h1 className="font-display text-3xl font-bold tracking-tight text-foreground">
              {isLogin ? "Welcome back" : "Create your account"}
            </h1>
            <p className="text-sm text-muted-foreground">
              {isLogin
                ? `Sign in to ${brand.name}`
                : `Join ${brand.name}`}
            </p>
          </div>
        </div>

        {/* Auth form card */}
        <div className="rounded-xl border border-border bg-card p-8 shadow-warm-lg">
          <div className="grid gap-5">
            <GoogleSignInButton
              mode={mode}
              captchaToken={captchaToken}
              onCaptchaReset={resetCaptcha}
            />

            <div className="grid gap-2">
              <TurnstileWidget
                key={captchaWidgetKey}
                action={mode === "login" ? "login" : "signup"}
                onTokenChange={setCaptchaToken}
              />
            </div>

            <div className="relative my-2">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-card px-3 text-muted-foreground">
                  Or continue with email
                </span>
              </div>
            </div>

            <EmailSignInForm
              mode={mode}
              captchaToken={captchaToken}
              onCaptchaReset={resetCaptcha}
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
