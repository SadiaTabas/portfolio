"use client";

import React from "react";
import Link from "next/link";
import { Briefcase, Calendar, MapPin, ArrowRight, ExternalLink } from "lucide-react";
import { internshipInfo, clientPlatforms } from "@/data/experience";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/ui/MotionPrimitives";

export default function HomeExperienceSnapshot() {
  const highlights = [
    "Built full-stack features and Laravel CMS workflows across production client platforms.",
    "Implemented responsive Next.js & React interfaces, REST API integrations, and technical SEO.",
    "Performed functional testing, API checks, accessibility audits, and GitLab CI/CD deployments.",
  ];

  return (
    <section className="py-20 bg-white border-t border-[#E3DDD6]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <span className="text-[11px] font-extrabold tracking-widest text-[#FF8500] uppercase block mb-2">
              EXPERIENCE
            </span>
            <h2 className="editorial-heading text-3xl sm:text-5xl text-[#171717]">
              INDUSTRY<br />
              <span className="text-[#FF8500]">EXPERIENCE.</span>
            </h2>
          </div>
          <Link
            href="/experience"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FF8500] hover:text-[#171717] transition-colors shrink-0"
          >
            <span>Full Experience Details</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </Reveal>

        <Reveal>
          <div className="rounded-3xl bg-[#171717] text-white p-7 sm:p-10 border border-[#2A2A2A]">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 mb-6 border-b border-[#2A2A2A]">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF8500]/15 text-[#FF8500] text-[11px] font-bold uppercase tracking-wider mb-3">
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>{internshipInfo.primaryTitle}</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                  {internshipInfo.company}
                </h3>
              </div>
              <div className="flex flex-wrap gap-3 text-xs text-[#BBBBBB]">
                <span className="inline-flex items-center gap-1.5 bg-[#242424] border border-[#333333] px-3 py-1.5 rounded-full">
                  <Calendar className="w-3.5 h-3.5 text-[#FF8500]" />
                  {internshipInfo.periodDisplay}
                </span>
                <span className="inline-flex items-center gap-1.5 bg-[#242424] border border-[#333333] px-3 py-1.5 rounded-full">
                  <MapPin className="w-3.5 h-3.5 text-[#FF8500]" />
                  {internshipInfo.location}
                </span>
              </div>
            </div>

            <ul className="space-y-3 text-sm text-[#CCCCCC] mb-8">
              {highlights.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF8500] mt-2 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <StaggerGrid className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {clientPlatforms.map((client) => (
                <StaggerItem key={client.id}>
                  {client.liveUrl ? (
                    <a
                      href={client.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#222222] hover:bg-[#2A2A2A] border border-[#333333] hover:border-[#FF8500] text-xs font-semibold text-white transition-colors group"
                    >
                      <span className="truncate">{client.name.replace(" Ltd.", "").replace(" & Concrete Products", "")}</span>
                      <ExternalLink className="w-3 h-3 text-[#FF8500] shrink-0 opacity-70 group-hover:opacity-100" />
                    </a>
                  ) : (
                    <div className="px-3 py-2.5 rounded-xl bg-[#222222] border border-[#333333] text-xs font-semibold text-white truncate">
                      {client.name}
                    </div>
                  )}
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
