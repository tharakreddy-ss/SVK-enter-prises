"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { LoginForm } from "@/components/forms/login-form";
import { APP_NAME, APP_TAGLINE, COMPANY } from "@/lib/constants";
import { HERO } from "@/lib/marketing";

const ease = [0.22, 1, 0.36, 1] as const;

export function LoginView() {
  return (
    <div className="relative min-h-dvh overflow-hidden bg-[#0b1620]">
      <motion.div
        className="absolute inset-0"
        initial={{ scale: 1.06 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.5, ease }}
      >
        <Image
          src={HERO.image}
          alt={HERO.imageAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
      </motion.div>

      <div
        className="absolute inset-0 bg-gradient-to-t from-[#0b1620] via-[#0b1620]/70 to-[#0b1620]/35"
        aria-hidden
      />
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#0b1620]/85 via-[#0b1620]/45 to-[#0b1620]/20"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-primary/25 blur-3xl"
        aria-hidden
      />

      <div className="relative z-10 mx-auto grid min-h-dvh max-w-6xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14 lg:px-8 lg:py-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease }}
          className="max-w-xl"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-white/70 transition hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Back to website
          </Link>

          <p className="mt-10 font-display text-[clamp(2.5rem,7vw,4.25rem)] font-extrabold leading-[0.95] tracking-tight text-white">
            {COMPANY.legalName}
          </p>
          <p className="mt-4 text-lg font-medium text-teal-200/95 sm:text-xl">
            {APP_NAME}
          </p>
          <p className="mt-3 max-w-md text-base leading-relaxed text-slate-300">
            {APP_TAGLINE}. Sign in to run materials, sales, and yard operations
            from Auto Nagar.
          </p>
          <p className="mt-6 text-sm text-slate-400">{COMPANY.tagline}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.22, ease }}
          className="w-full max-w-md justify-self-end lg:max-w-none"
        >
          <div className="overflow-hidden rounded-2xl border border-white/20 bg-white/95 shadow-[0_28px_64px_-28px_rgba(0,0,0,0.55)] backdrop-blur-md">
            <div className="border-b border-primary/10 bg-gradient-to-br from-primary/[0.08] via-white to-sky-50/80 px-6 py-5 sm:px-7">
              <p className="module-panel-title text-primary">Staff portal</p>
              <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-foreground sm:text-[1.65rem]">
                Sign in
              </h1>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Use your SVK ERP account email and password.
              </p>
            </div>

            <div className="px-6 py-6 sm:px-7 sm:py-7">
              <LoginForm />

              <details className="mt-6 rounded-xl border border-border/80 bg-muted/40 px-3.5 py-2.5">
                <summary className="cursor-pointer select-none text-xs font-semibold text-muted-foreground outline-none">
                  Demo accounts
                </summary>
                <ul className="mt-2 space-y-1.5 pb-1 font-mono text-[11px] leading-relaxed text-slate-600">
                  <li>superadmin@svk.local · superadmin123</li>
                  <li>admin@svk.local · admin123</li>
                  <li>customer@svk.local · customer123</li>
                </ul>
              </details>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
