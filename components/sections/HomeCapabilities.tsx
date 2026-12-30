"use client";

import React from "react";
import Link from "next/link";
import { Layers, Server, ShieldCheck, ArrowRight } from "lucide-react";
import { profileData } from "@/data/profile";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/ui/MotionPrimitives";

const iconMap = {
  Layers,
  Server,
  ShieldCheck,
};

const cardLinks = ["/skills", "/projects", "/experience"];

export default function HomeCapabilities() {
  return (
    <section id="capabilities" className="py-20 bg-[#171717] text-white relative">
      <div className="absolute inset-0 pattern-grid-dark opacity-25 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6 border-b border-[#2A2A2A] pb-8">
          <div>
            <span className="text-[11px] font-extrabold tracking-widest text-[#FF8500] uppercase block mb-2">
              WHAT I DO
            </span>
            <h2 className="editorial-heading text-3xl sm:text-5xl text-white">
              CORE<br />
              <span className="text-[#FF8500]">STRENGTHS.</span>
            </h2>
          </div>
          <p className="text-sm text-[#A0A0A0] max-w-md leading-relaxed">
            Focused on building clean, dependable web applications from database schema to user interface — and testing every flow along the way.
          </p>
        </Reveal>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {profileData.capabilityAreas.map((area, index) => {
            const Icon = iconMap[area.icon as keyof typeof iconMap] || Layers;
            const href = cardLinks[index] || "/skills";
            return (
              <StaggerItem key={area.title}>
                <Link
                  href={href}
                  className="bg-[#1E1E1E] rounded-2xl p-7 sm:p-8 border border-[#2B2B2B] hover:border-[#FF8500] transition-all duration-300 group flex flex-col justify-between h-full hover:-translate-y-1 shadow-lg"
                >
                  <div>
                    <div className="w-12 h-12 rounded-xl bg-[#262626] text-[#FF8500] flex items-center justify-center mb-6 group-hover:bg-[#FF8500] group-hover:text-white transition-colors duration-300">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-3 group-hover:text-[#FF8500] transition-colors">
                      {area.title}
                    </h3>
                    <p className="text-sm text-[#A0A0A0] leading-relaxed">
                      {area.description}
                    </p>
                  </div>

                  <div className="mt-7 pt-5 border-t border-[#292929] flex items-center justify-between text-xs font-bold text-[#FF8500]">
                    <span>Learn More</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </div>
    </section>
  );
}
