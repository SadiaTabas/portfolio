import React from "react";
import Link from "next/link";
import { ArrowRight, Briefcase, Calendar, MapPin, Code2, ShieldAlert, Cpu, Search, GitBranch } from "lucide-react";
import { internshipInfo, responsibilityCategories } from "@/data/experience";
import ClientCards from "@/components/experience/ClientCards";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/ui/MotionPrimitives";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Experience | Tabassum Aktar Sadia",
  description:
    "Completed Web Development Intern experience of Tabassum Aktar Sadia at Dcastalia Limited (Webcare Studio), September – December 2026, across 5+ production client projects.",
  alternates: { canonical: "/experience" },
};

const categoryIcons = [Code2, Cpu, ShieldAlert, Search, GitBranch];

export default function ExperiencePage() {
  return (
    <div className="bg-[#F3EEEA]">
      {/* Header */}
      <section className="pt-8 pb-14 border-b border-[#DDD5CC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <span className="text-[11px] font-extrabold tracking-widest text-[#FF8500] uppercase block mb-2">
                EXPERIENCE
              </span>
              <h1 className="editorial-heading text-4xl sm:text-6xl text-[#171717]">
                WHERE I&apos;VE<br />
                <span className="text-[#FF8500]">MADE AN IMPACT.</span>
              </h1>
            </div>
            <p className="text-sm text-[#666666] max-w-md leading-relaxed">
              Hands-on engineering contributions across live client websites, Laravel CMS workflows, and quality testing.
            </p>
          </div>
        </div>
      </section>

      {/* Primary Role */}
      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="bg-white rounded-3xl p-7 sm:p-10 border border-[#E3DDD6] shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-44 h-44 bg-[#FF8500]/5 rounded-bl-full pointer-events-none" />

            <div className="flex flex-col lg:flex-row lg:items-center justify-between pb-6 mb-6 border-b border-[#F0EBE5] gap-4">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF2E5] text-[#FF8500] text-[11px] font-bold uppercase tracking-wider mb-3">
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>Completed · December 2026</span>
                </div>
                <h2 className="editorial-heading text-2xl sm:text-4xl text-[#171717]">
                  {internshipInfo.primaryTitle}
                </h2>
                <p className="text-base sm:text-lg font-bold text-[#555555] mt-1">
                  {internshipInfo.company}
                </p>
              </div>

              <div className="flex flex-wrap lg:flex-col items-start lg:items-end gap-2 text-xs text-[#666666]">
                <div className="inline-flex items-center gap-2 font-mono bg-[#F3EEEA] px-3 py-1.5 rounded-full border border-[#E8E2DC]">
                  <Calendar className="w-3.5 h-3.5 text-[#FF8500]" />
                  <span className="font-bold text-[#171717]">{internshipInfo.periodDisplay}</span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-1">
                  <MapPin className="w-3.5 h-3.5 text-[#FF8500]" />
                  <span>{internshipInfo.location}</span>
                </div>
              </div>
            </div>

            <p className="text-sm text-[#444444] leading-relaxed mb-10 max-w-4xl">
              {internshipInfo.scopeSummary}
            </p>

            {/* Key Responsibilities */}
            <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {responsibilityCategories.map((cat, index) => {
                const Icon = categoryIcons[index] || Code2;
                return (
                  <StaggerItem key={cat.id}>
                    <div className="p-6 rounded-2xl bg-[#FBF9F7] border border-[#E8E2DC] hover:border-[#FF8500] hover:shadow-md hover:-translate-y-1 transition-all duration-300 h-full">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-9 h-9 rounded-lg bg-[#FFF2E5] text-[#FF8500] flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <h3 className="text-base font-extrabold text-[#171717]">
                          {cat.title.replace(/^[A-E]\.\s*/, "")}
                        </h3>
                      </div>
                      <ul className="space-y-2 text-xs sm:text-sm text-[#555555]">
                        {cat.items.slice(0, 4).map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#FF8500] shrink-0 mt-2" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </StaggerItem>
                );
              })}
            </StaggerGrid>
          </div>
        </Reveal>
      </section>

      {/* Client Platforms */}
      <section className="py-16 sm:py-20 bg-[#171717] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6 border-b border-[#2A2A2A] pb-8">
            <div>
              <span className="text-[11px] font-extrabold tracking-widest text-[#FF8500] uppercase block mb-2">
                CLIENT WORK
              </span>
              <h2 className="editorial-heading text-3xl sm:text-5xl text-white">
                SELECTED CLIENT<br />
                <span className="text-[#FF8500]">PLATFORMS.</span>
              </h2>
            </div>
            <p className="text-sm text-[#A0A0A0] max-w-md leading-relaxed">
              Expand any card to view my contributions and live links.
            </p>
          </Reveal>

          <ClientCards />

          <div className="mt-14 text-center">
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#FF8500] text-white font-extrabold text-xs uppercase tracking-widest hover:bg-[#E67700] transition-colors shadow-lg"
            >
              <span>View All Projects</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
