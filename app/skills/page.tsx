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
  alternates: { canonical: "/skills" },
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
        <div className="pb-12 mb-14 border-b border-[#DDD5CC]">
          <span className="text-[11px] font-extrabold tracking-widest text-[#FF8500] uppercase block mb-2">
            SKILLS &amp; TOOLS
          </span>
          <h1 className="editorial-heading text-4xl sm:text-6xl text-[#171717] mb-4">
            MY TECHNICAL<br />
            <span className="text-[#FF8500]">TOOLKIT.</span>
          </h1>
          <p className="text-sm text-[#666666] max-w-xl leading-relaxed">
            Core technologies and tools I use to build, test, and deploy web applications.
          </p>
        </div>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mb-16">
          {skillCategories.map((cat) => {
            const Icon = iconMap[cat.id as keyof typeof iconMap] || Cpu;
            return (
              <StaggerItem key={cat.id}>
                <div className="bg-white rounded-2xl p-7 border border-[#E3DDD6] shadow-sm hover:shadow-lg hover:border-[#FF8500] transition-all duration-300 h-full flex flex-col">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-11 h-11 rounded-xl bg-[#FFF1E5] text-[#FF8500] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h2 className="text-base font-black text-[#171717] tracking-tight uppercase">
                      {cat.category}
                    </h2>
                  </div>
                  <p className="text-xs text-[#666666] leading-relaxed mb-5">
                    {cat.description}
                  </p>

                  <div className="flex flex-wrap gap-2 mt-auto">
                    {cat.skills.map((skill) => (
                      <span
                        key={skill.name}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs transition-colors ${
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

        <Reveal>
          <div className="bg-[#171717] text-white rounded-3xl p-8 sm:p-12 border border-[#2E2E2E] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h2 className="editorial-heading text-2xl sm:text-3xl text-white mb-2">
                SEE THESE TOOLS IN <span className="text-[#FF8500]">ACTION.</span>
              </h2>
              <p className="text-sm text-[#A0A0A0] max-w-xl">
                Explore live applications, API backends, and quality testing projects built with this stack.
              </p>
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
