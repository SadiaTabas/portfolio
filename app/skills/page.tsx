import React from "react";
import Link from "next/link";
import {
  Code,
  Server,
  Database,
  ShieldCheck,
  Search,
  Wrench,
  Cpu,
  ArrowRight,
} from "lucide-react";
import { skillCategories } from "@/data/skills";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/ui/MotionPrimitives";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Skills | Tabassum Aktar Sadia",
  description:
    "Technical toolkit of Tabassum Aktar Sadia across Frontend (Next.js, React), Backend (Laravel, NestJS, ASP.NET Core), Databases, SQA Testing, and SEO.",
  alternates: {
    canonical: "/skills",
  },
};

const iconMap = {
  frontend: Code,
  backend: Server,
  databases: Database,
  "testing-qa": ShieldCheck,
  "security-performance-seo": Search,
  tools: Wrench,
};

export default function SkillsPage() {
  return (
    <div className="bg-[#F3EEEA] min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="pb-10 mb-12 border-b border-[#DDD5CC] flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-[11px] font-extrabold tracking-widest text-[#FF8500] uppercase block mb-2">
              SKILLS &amp; TOOLS
            </span>
            <h1 className="editorial-heading text-4xl sm:text-6xl text-[#171717]">
              MY TECHNICAL<br />
              <span className="text-[#FF8500]">TOOLKIT.</span>
            </h1>
          </div>
          <p className="text-sm text-[#666666] max-w-md leading-relaxed">
            Core technologies and tools I use to build, test, and ship web applications — organized cleanly by discipline.
          </p>
        </div>

        {/* Equal-size, equal-height 3-column grid across all 6 skill cards */}
        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-fr items-stretch mb-16">
          {skillCategories.map((cat) => {
            const Icon = iconMap[cat.id as keyof typeof iconMap] || Cpu;

            return (
              <StaggerItem key={cat.id} className="h-full">
                <div className="h-full flex flex-col rounded-2xl p-6 sm:p-7 bg-white border border-[#E3DDD6] shadow-sm hover:border-[#FF8500] hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-[#FFF1E5] text-[#FF8500] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-base font-black text-[#171717] tracking-tight uppercase leading-tight line-clamp-1">
                          {cat.category}
                        </h2>
                        <span className="text-[11px] font-medium text-[#777777] block line-clamp-1">
                          {cat.badge}
                        </span>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono font-bold text-[#777777] bg-[#F3EEEA] px-2 py-0.5 rounded-full shrink-0">
                      {cat.skills.length}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-[#666666] leading-relaxed min-h-[2.75rem] line-clamp-2 mb-5">
                    {cat.description}
                  </p>

                  <div className="flex-1 flex flex-wrap content-start gap-2">
                    {cat.skills.map((skill) => (
                      <span
                        key={skill.name}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs leading-none ${
                          skill.highlight
                            ? "bg-[#FFF6ED] border-[#FF8500]/35 text-[#171717] font-bold"
                            : "bg-[#FAF8F6] border-[#E8E2DC] text-[#444444] font-medium"
                        }`}
                      >
                        {skill.highlight && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#FF8500] shrink-0" />
                        )}
                        {skill.name}
                      </span>
                    ))}
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>

        {/* Legend + CTA */}
        <Reveal>
          <div className="bg-[#171717] text-white rounded-3xl p-7 sm:p-10 border border-[#2E2E2E] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#FF8500] mb-2">
                <span className="w-2 h-2 rounded-full bg-[#FF8500]" />
                Highlighted skills represent core daily tools
              </p>
              <h2 className="editorial-heading text-2xl sm:text-3xl text-white">
                SEE THESE TOOLS IN <span className="text-[#FF8500]">ACTION.</span>
              </h2>
            </div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#FF8500] text-white font-bold text-xs uppercase tracking-wider hover:bg-[#E67700] transition-colors shrink-0"
            >
              <span>Browse Projects</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
