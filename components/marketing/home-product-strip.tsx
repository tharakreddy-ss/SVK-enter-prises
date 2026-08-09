"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { PRODUCT_LINES } from "@/lib/marketing";

export function HomeProductStrip() {
  return (
    <section className="bg-[#e8eef0]">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.55 }}
        >
          <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            What we supply
          </h2>
          <p className="mt-3 max-w-xl text-base text-slate-600 sm:text-lg">
            Three lines, one yard — materials you can count on for the pour,
            the fab shop, and the field.
          </p>
        </motion.div>
      </div>

      <div className="space-y-0">
        {PRODUCT_LINES.map((line, index) => (
          <motion.article
            key={line.id}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.55, delay: index * 0.06 }}
            className="relative min-h-[22rem] overflow-hidden sm:min-h-[26rem]"
          >
            <Image
              src={line.image}
              alt={line.imageAlt}
              fill
              sizes="100vw"
              className="object-cover"
            />
            <div
              className={`absolute inset-0 ${
                index % 2 === 0
                  ? "bg-gradient-to-r from-[#0b1620]/88 via-[#0b1620]/55 to-transparent"
                  : "bg-gradient-to-l from-[#0b1620]/88 via-[#0b1620]/55 to-transparent"
              }`}
            />
            <div
              className={`relative z-10 mx-auto flex min-h-[22rem] max-w-6xl items-center px-4 py-14 sm:min-h-[26rem] sm:px-6 lg:px-8 ${
                index % 2 === 0 ? "justify-start" : "justify-end"
              }`}
            >
              <div className="max-w-md text-white">
                <p className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                  {line.name}
                </p>
                <p className="mt-3 text-base leading-relaxed text-slate-200">
                  {line.blurb}
                </p>
                <Link
                  href={`/store`}
                  className="mt-6 inline-flex text-sm font-semibold text-teal-300 underline-offset-4 transition hover:text-teal-200 hover:underline"
                >
                  Browse store
                </Link>
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
