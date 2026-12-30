"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Download, ChevronDown, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { profileData } from "@/data/profile";
import {
  HeroEntrance,
  AnimatedCounter,
  EDITORIAL_EASE,
} from "@/components/ui/MotionPrimitives";

export default function Hero() {
  const primaryCv = profileData.cvDownloads[0];

  return (
    <section className="relative overflow-hidden bg-[#F3EEEA] pt-6 pb-16 sm:pb-20 lg:pt-12 lg:pb-24">
      <div className="absolute inset-0 pattern-grid pointer-events-none opacity-55" />
      <motion.div
        aria-hidden="true"
        animate={{ y: [0, -14, 0], scale: [1, 1.04, 1] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-12 right-12 w-72 h-72 rounded-full bg-[#FF8500]/10 blur-3xl pointer-events-none"
      />
      <motion.div
        aria-hidden="true"
        animate={{ y: [0, 12, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-8 left-8 w-60 h-60 rounded-full bg-[#171717]/5 blur-2xl pointer-events-none"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column */}
          <div className="lg:col-span-7 flex flex-col justify-center z-10">
            <HeroEntrance delay={0.05}>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E8E2DC] text-[#171717] w-fit mb-5 border border-[#DDD5CC]">
                <span className="w-2 h-2 rounded-full bg-[#FF8500]" />
                <span className="text-[11px] font-extrabold uppercase tracking-widest">
                  Full-Stack Developer · Bangladesh
                </span>
              </div>
            </HeroEntrance>

            <HeroEntrance delay={0.12}>
              <p className="text-sm sm:text-base font-bold uppercase tracking-widest text-[#FF8500] mb-2">
                Tabassum Aktar Sadia
              </p>
              <h1 className="editorial-heading text-4xl sm:text-6xl xl:text-7xl text-[#171717] tracking-tight mb-6">
                <span className="block leading-[0.94]">BUILDING</span>
                <span className="block leading-[0.94]">
                  <span className="text-[#FF8500] relative inline-block">
                    RELIABLE
                    <span className="absolute -bottom-1 left-0 right-0 h-1.5 bg-[#FF8500]/25 rounded-full" />
                  </span>{" "}
                  WEB
                </span>
                <span className="block leading-[0.94]">EXPERIENCES.</span>
              </h1>
            </HeroEntrance>

            <HeroEntrance delay={0.2}>
              <p className="text-base sm:text-lg text-[#555555] leading-relaxed max-w-xl mb-8">
                Computer Science &amp; Engineering graduate crafting responsive web apps, reliable backend APIs, and quality-tested digital products.
              </p>
            </HeroEntrance>

            <HeroEntrance delay={0.28}>
              <div className="flex flex-wrap items-center gap-3 sm:gap-4 mb-10">
                <Link
                  href="/projects"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#171717] text-white font-bold text-xs sm:text-sm uppercase tracking-wider hover:bg-[#FF8500] transition-colors duration-200 shadow-md hover:shadow-lg active:scale-95 group"
                >
                  <span>View My Projects</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>

                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white text-[#171717] font-bold text-xs sm:text-sm uppercase tracking-wider border-2 border-[#171717] hover:bg-[#171717] hover:text-white transition-colors duration-200 active:scale-95"
                >
                  <span>Contact Me</span>
                </Link>

                <a
                  href={primaryCv.path}
                  download={primaryCv.fileName}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-[#E8E2DC] text-[#171717] font-bold text-xs sm:text-sm uppercase tracking-wider hover:bg-[#DDD5CC] transition-colors duration-200"
                  title="Download CV (PDF)"
                >
                  <Download className="w-4 h-4 text-[#FF8500]" />
                  <span>Download CV</span>
                </a>
              </div>
            </HeroEntrance>

            {/* Compact Animated Key Facts */}
            <HeroEntrance delay={0.36}>
              <div className="grid grid-cols-3 gap-3 sm:gap-6 max-w-lg pt-6 border-t border-[#DDD5CC]">
                <div className="flex flex-col">
                  <span className="text-xl sm:text-3xl font-black text-[#171717] tracking-tight whitespace-nowrap">
                    <AnimatedCounter target={7} suffix="+" />
                  </span>
                  <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#777777]">
                    Client Platforms
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xl sm:text-3xl font-black text-[#171717] tracking-tight whitespace-nowrap">
                    Full-Stack
                  </span>
                  <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#777777]">
                    Web &amp; APIs
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xl sm:text-3xl font-black text-[#171717] tracking-tight whitespace-nowrap">
                    <AnimatedCounter target={3.97} decimals={2} />
                  </span>
                  <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#777777]">
                    AIUB CGPA
                  </span>
                </div>
              </div>
            </HeroEntrance>
          </div>

          {/* Right Column: Portrait */}
          <div className="lg:col-span-5 relative flex flex-col justify-center items-center py-6 lg:py-0">
            <div className="relative flex justify-center items-center">
              <motion.div
                initial={{ opacity: 0, scale: 0.92, rotate: -10 }}
                animate={{ opacity: 1, scale: 1, rotate: -6 }}
                transition={{ duration: 0.7, delay: 0.18, ease: EDITORIAL_EASE }}
                className="absolute w-[270px] sm:w-[350px] h-[340px] sm:h-[430px] bg-[#FF8500] rounded-3xl shadow-2xl"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, rotate: 6 }}
                animate={{ opacity: 1, scale: 1, rotate: 3 }}
                transition={{ duration: 0.7, delay: 0.24, ease: EDITORIAL_EASE }}
                className="absolute w-[270px] sm:w-[350px] h-[340px] sm:h-[430px] border-2 border-[#171717] rounded-3xl pointer-events-none"
              />

              <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.75, delay: 0.15, ease: EDITORIAL_EASE }}
                className="relative w-[260px] sm:w-[340px] h-[350px] sm:h-[450px] rounded-2xl overflow-hidden bg-[#E8E2DC] shadow-xl z-10 border border-[#D9D1C7] group"
              >
                <Image
                  src={profileData.portraitImage}
                  alt="Portrait of Tabassum Aktar Sadia"
                  fill
                  priority
                  className="object-cover object-top filter grayscale contrast-105 group-hover:grayscale-0 transition-all duration-700"
                  sizes="(max-width: 768px) 260px, 340px"
                />
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#171717]/90 via-[#171717]/40 to-transparent flex flex-col justify-end p-4 text-white">
                  <span className="text-xs font-black uppercase tracking-wider text-[#FF8500]">
                    Tabassum Aktar Sadia
                  </span>
                  <span className="text-[11px] text-[#DDDDDD]">
                    Full-Stack Developer · Dhaka, BD
                  </span>
                </div>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.45, ease: EDITORIAL_EASE }}
              className="mt-5 bg-white py-2.5 px-4 rounded-xl shadow-md border border-[#E3DDD6] z-20 flex items-center gap-2.5"
            >
              <div className="w-8 h-8 rounded-full bg-[#FF8500]/15 flex items-center justify-center text-[#FF8500] shrink-0">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-[#171717] leading-tight">
                  Dcastalia Limited
                </span>
                <span className="text-[10px] text-[#777777]">
                  Web Development Intern
                </span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="hidden sm:flex justify-center mt-12">
          <a
            href="#capabilities"
            className="flex flex-col items-center gap-1 text-[#777777] hover:text-[#FF8500] transition-colors"
            aria-label="Scroll to core strengths"
          >
            <span className="text-[10px] uppercase font-bold tracking-widest">
              Scroll
            </span>
            <ChevronDown className="w-4 h-4 text-[#FF8500]" />
          </a>
        </div>
      </div>
    </section>
  );
}
