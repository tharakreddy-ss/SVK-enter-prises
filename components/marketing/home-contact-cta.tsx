"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { COMPANY } from "@/lib/constants";

export function HomeContactCta() {
  return (
    <section className="relative overflow-hidden bg-teal-900">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 80% 60% at 10% 20%, #14b8a6 0%, transparent 50%), radial-gradient(ellipse 60% 50% at 90% 80%, #0f766e 0%, transparent 45%)",
        }}
        aria-hidden
      />
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.55 }}
        className="relative mx-auto flex max-w-6xl flex-col gap-8 px-4 py-16 sm:flex-row sm:items-end sm:justify-between sm:px-6 sm:py-20 lg:px-8"
      >
        <div className="max-w-xl">
          <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Need a load this week?
          </h2>
          <p className="mt-3 text-base leading-relaxed text-teal-100/90 sm:text-lg">
            Call the yard or send your list — we&apos;ll confirm stock, rates,
            and delivery from {COMPANY.address.split(",")[0]}.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/order"
            className="inline-flex h-12 items-center justify-center rounded-xl bg-white px-6 text-sm font-semibold text-primary transition hover:bg-teal-50"
          >
            Order materials
          </Link>
          <Link
            href="/contact"
            className="inline-flex h-12 items-center justify-center rounded-xl bg-teal-800 px-6 text-sm font-semibold text-white ring-1 ring-white/20 transition hover:bg-teal-700"
          >
            Contact yard
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
