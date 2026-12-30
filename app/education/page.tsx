import React from "react";
import Image from "next/image";
import Link from "next/link";
import { GraduationCap, Award, Calendar, ArrowRight } from "lucide-react";
import { educationData, achievementsData } from "@/data/education";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/ui/MotionPrimitives";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Education | Tabassum Aktar Sadia",
  description:
    "Academic qualifications and honors of Tabassum Aktar Sadia — BSc in CSE at AIUB (CGPA 3.97/4.00) and Dean's Honorable Mention.",
  alternates: { canonical: "/education" },
};

export default function EducationPage() {
  return (
    <div className="bg-[#F3EEEA] min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="pb-12 mb-14 border-b border-[#DDD5CC]">
          <span className="text-[11px] font-extrabold tracking-widest text-[#FF8500] uppercase block mb-2">
            EDUCATION &amp; HONORS
          </span>
          <h1 className="editorial-heading text-4xl sm:text-6xl text-[#171717] mb-4">
            ACADEMIC<br />
            <span className="text-[#FF8500]">BACKGROUND.</span>
          </h1>
        </div>

        {/* Qualifications */}
        <div className="space-y-6 mb-16">
          <div className="flex items-center gap-2.5">
            <GraduationCap className="w-5 h-5 text-[#FF8500]" />
            <h2 className="text-lg font-extrabold uppercase tracking-tight text-[#171717]">
              Qualifications
            </h2>
          </div>

          <StaggerGrid className="grid grid-cols-1 gap-6">
            {educationData.map((edu) => (
              <StaggerItem key={edu.id}>
                <div className="bg-white rounded-3xl p-7 sm:p-9 border border-[#E3DDD6] shadow-sm hover:border-[#FF8500] hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div>
                      <span className="inline-block text-[10px] font-bold uppercase tracking-wider bg-[#FFF2E5] text-[#FF8500] px-2.5 py-0.5 rounded mb-2">
                        {edu.field}
                      </span>
                      <h3 className="editorial-heading text-xl sm:text-3xl text-[#171717]">
                        {edu.degree}
                      </h3>
                      <p className="text-sm font-bold text-[#555555] mt-1">
                        {edu.institution}
                      </p>
                      <div className="flex items-center gap-1.5 text-xs text-[#777777] font-mono mt-2">
                        <Calendar className="w-3.5 h-3.5 text-[#FF8500]" />
                        <span>{edu.timeline}</span>
                      </div>
                    </div>

                    <div className="bg-[#171717] text-white px-5 py-3 rounded-2xl text-center shrink-0 w-fit">
                      <span className="text-[10px] uppercase font-bold text-[#FF8500] block">
                        {edu.scoreLabel}
                      </span>
                      <span className="text-lg font-black tracking-tight whitespace-nowrap">
                        {edu.score}
                      </span>
                    </div>
                  </div>

                  {edu.coursework && (
                    <div className="mt-6 pt-5 border-t border-[#F0EBE5]">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#777777] block mb-2.5">
                        Key Coursework
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {edu.coursework.map((course) => (
                          <span
                            key={course}
                            className="text-[11px] font-medium px-2.5 py-1 rounded bg-[#F3EEEA] text-[#333333] border border-[#E5DFD9]"
                          >
                            {course}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>

        {/* Honors */}
        <Reveal>
          <div className="bg-[#171717] text-white rounded-3xl p-7 sm:p-12 border border-[#2E2E2E] mb-14">
            <div className="flex items-center gap-2.5 mb-8">
              <Award className="w-5 h-5 text-[#FF8500]" />
              <h2 className="text-lg font-extrabold uppercase tracking-tight text-white">
                Awards &amp; Distinctions
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 flex justify-center">
                <div className="relative w-full max-w-[360px] aspect-[4/3] rounded-2xl overflow-hidden border-2 border-[#FF8500]/50 shadow-2xl bg-[#242424] group">
                  <Image
                    src={achievementsData[0].verifiedAssetPath || "/images/deans-honorable.jpeg"}
                    alt="Dean's Honorable Mention Certificate"
                    fill
                    className="object-contain p-2 group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 768px) 100vw, 360px"
                  />
                </div>
              </div>

              <div className="lg:col-span-7 space-y-4">
                {achievementsData.map((ach) => (
                  <div
                    key={ach.id}
                    className="p-6 rounded-2xl bg-[#202020] border border-[#2C2C2C] hover:border-[#FF8500] transition-colors"
                  >
                    <span className="text-xs font-mono font-bold text-[#FF8500] block mb-1">
                      {ach.organization}
                    </span>
                    <h3 className="text-lg font-bold text-white mb-2">
                      {ach.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#B0B0B0] leading-relaxed">
                      {ach.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>

        <div className="text-center pb-8">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#171717] text-white font-extrabold text-xs uppercase tracking-widest hover:bg-[#FF8500] transition-colors shadow-lg"
          >
            <span>Get In Touch</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
