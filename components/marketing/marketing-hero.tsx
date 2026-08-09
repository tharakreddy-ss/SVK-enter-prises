"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { HERO } from "@/lib/marketing";

export function MarketingHero() {
  return (
    <section className="relative min-h-dvh overflow-hidden">
      <motion.div
        className="absolute inset-0"
        initial={{ scale: 1.08 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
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
        className="absolute inset-0 bg-gradient-to-t from-[#0b1620] via-[#0b1620]/55 to-[#0b1620]/25"
        aria-hidden
      />
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#0b1620]/70 via-transparent to-transparent"
        aria-hidden
      />

      <div className="relative z-10 mx-auto flex min-h-dvh max-w-7xl flex-col justify-end px-4 pb-16 pt-28 sm:px-6 sm:pb-20 lg:px-8 lg:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl"
        >
          <p className="font-display text-[clamp(2.75rem,8vw,5.75rem)] font-extrabold leading-[0.95] tracking-tight text-white">
            {HERO.brand}
          </p>
          <h1 className="mt-5 max-w-xl text-xl font-medium leading-snug text-white/92 sm:text-2xl">
            {HERO.headline}
          </h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-300 sm:text-lg">
            {HERO.support}
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              href="/order"
              className="inline-flex h-12 items-center justify-center rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-[0_12px_28px_-12px_rgba(15,118,110,0.85)] transition hover:bg-teal-600"
            >
              Order materials
            </Link>
            <Link
              href="/store"
              className="inline-flex h-12 items-center justify-center rounded-xl bg-white/10 px-6 text-sm font-semibold text-white ring-1 ring-white/35 backdrop-blur-sm transition hover:bg-white/18"
            >
              Open store
            </Link>
            <Link
              href="/directions"
              className="inline-flex h-12 items-center justify-center rounded-xl px-6 text-sm font-semibold text-white/90 transition hover:text-white"
            >
              Directions
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
