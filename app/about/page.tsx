import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Layers, Server, ShieldCheck } from "lucide-react";
import { profileData } from "@/data/profile";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/ui/MotionPrimitives";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About | Tabassum Aktar Sadia",
  description:
    "Learn about Tabassum Aktar Sadia — Computer Science & Engineering graduate from AIUB specializing in full-stack web development, backend APIs, and software quality assurance.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  const focusAreas = [
    {
      title: "Full-Stack Development",
      description:
        "Responsive Next.js and React interfaces connected cleanly to reliable server-side APIs and CMS workflows.",
      icon: Layers,
    },
    {
      title: "Backend Engineering",
      description:
        "RESTful APIs, authentication, role-based access, and normalized relational databases across Laravel, NestJS, and ASP.NET Core.",
      icon: Server,
    },
    {
      title: "Software Quality Assurance",
      description:
        "Functional and regression testing, API validation with Postman, Selenium UI automation, and accessibility audits.",
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="bg-[#F3EEEA]">
      {/* Header */}
      <section className="pt-8 pb-14 border-b border-[#DDD5CC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-[11px] font-extrabold tracking-widest text-[#FF8500] uppercase block mb-2">
            ABOUT ME
          </span>
          <h1 className="editorial-heading text-4xl sm:text-6xl text-[#171717]">
            BEHIND THE<br />
            <span className="text-[#FF8500]">CODE.</span>
          </h1>
        </div>
      </section>

      {/* Main Dark Bio Section */}
      <section className="py-16 sm:py-20 bg-[#171717] text-white relative overflow-hidden">
        <div className="absolute inset-0 pattern-grid-dark opacity-20 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <Reveal className="lg:col-span-5 relative flex justify-center">
              <div className="absolute w-[270px] sm:w-[340px] h-[340px] sm:h-[430px] bg-[#FF8500] rounded-2xl -rotate-3" />
              <div className="relative w-[260px] sm:w-[330px] h-[335px] sm:h-[420px] rounded-xl overflow-hidden bg-[#242424] border border-[#333333] shadow-2xl z-10 group">
                <Image
                  src={profileData.profileImage}
                  alt="Tabassum Aktar Sadia"
                  fill
                  priority
                  className="object-cover object-top filter grayscale contrast-110 group-hover:grayscale-0 transition-all duration-700"
                  sizes="(max-width: 768px) 260px, 330px"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-4">
                  <span className="text-xs font-bold text-[#FF8500] tracking-wider uppercase block">
                    Tabassum Aktar Sadia
                  </span>
                  <span className="text-[11px] text-[#BBBBBB]">
                    AIUB · BSc CSE (CGPA 3.97 / 4.00)
                  </span>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.1} className="lg:col-span-7">
              <span className="text-xs font-mono font-bold text-[#FF8500] tracking-widest uppercase block mb-2">
                HELLO, I&apos;M SADIA
              </span>
              <h2 className="editorial-heading text-3xl sm:text-5xl text-white mb-6">
                COMPUTER SCIENCE<br />
                <span className="text-[#FF8500]">ENGINEER &amp; DEVELOPER.</span>
              </h2>
              <div className="space-y-4 text-sm sm:text-base text-[#CCCCCC] leading-relaxed">
                <p>
                  I&apos;m a Computer Science and Engineering graduate from American International University-Bangladesh (AIUB) with hands-on experience building full-stack web applications, backend APIs, and quality-tested software.
                </p>
                <p>
                  During my completed internship at Dcastalia Limited (Webcare Studio), I contributed to 5+ production client projects — developing features, integrating APIs, resolving frontend and SEO issues, and verifying reliability before release.
                </p>
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/experience"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FF8500] text-white font-bold text-xs uppercase tracking-wider hover:bg-[#E67700] transition-colors"
                >
                  <span>View Experience</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/projects"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#242424] text-white border border-[#3A3A3A] font-bold text-xs uppercase tracking-wider hover:border-[#FF8500] transition-colors"
                >
                  <span>Browse Projects</span>
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Strengths */}
      <section className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="mb-12">
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#FF8500] block mb-2">
            STRENGTHS
          </span>
          <h2 className="editorial-heading text-3xl sm:text-4xl text-[#171717]">
            HOW I CONTRIBUTE
          </h2>
        </Reveal>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {focusAreas.map((area) => {
            const Icon = area.icon;
            return (
              <StaggerItem key={area.title}>
                <div className="bg-white rounded-2xl p-7 border border-[#E3DDD6] shadow-sm hover:border-[#FF8500] hover:shadow-lg hover:-translate-y-1 transition-all duration-300 h-full">
                  <div className="w-11 h-11 rounded-xl bg-[#FFF1E5] text-[#FF8500] flex items-center justify-center mb-5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-extrabold uppercase text-[#171717] tracking-tight mb-2">
                    {area.title}
                  </h3>
                  <p className="text-sm text-[#666666] leading-relaxed">
                    {area.description}
                  </p>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </section>

      {/* What I Enjoy Working On */}
      <section className="py-16 bg-white border-t border-[#E3DDD6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="mb-10">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#FF8500] block mb-2">
              INTERESTS
            </span>
            <h2 className="editorial-heading text-3xl sm:text-4xl text-[#171717]">
              WHAT I ENJOY WORKING ON
            </h2>
          </Reveal>
          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {profileData.whatIEnjoy.map((item) => (
              <StaggerItem key={item}>
                <div className="p-5 rounded-xl bg-[#F3EEEA] border border-[#E5DFD9] flex items-start gap-3 hover:border-[#FF8500] hover:-translate-y-0.5 hover:shadow-sm transition-all duration-300 h-full">
                  <CheckCircle2 className="w-4 h-4 text-[#FF8500] shrink-0 mt-0.5" />
                  <span className="text-sm font-medium text-[#222222] leading-snug">
                    {item}
                  </span>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>
    </div>
  );
}
