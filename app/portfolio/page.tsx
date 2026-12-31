import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Download,
  ExternalLink,
  Github,
  Globe,
  GraduationCap,
  Linkedin,
  Mail,
} from "lucide-react";
import { profileData } from "@/data/profile";
import { socialsData } from "@/data/socials";
import { internshipInfo, responsibilityCategories } from "@/data/experience";
import { projectsData } from "@/data/projects";
import { skillCategories } from "@/data/skills";
import { educationData } from "@/data/education";

export const metadata: Metadata = {
  title: "Portfolio Overview | Tabassum Aktar Sadia",
  description:
    "Classic scrollable portfolio overview of Tabassum Aktar Sadia — Full-Stack Developer, AIUB CSE graduate, Dcastalia internship experience, projects, skills, and education.",
  alternates: {
    canonical: "/portfolio",
  },
};

export default function PortfolioOverviewPage() {
  const primaryCv = profileData.cvDownloads[0];
  const coreResponsibilities = responsibilityCategories.filter((c) =>
    ["full-stack", "backend", "sqa"].includes(c.id)
  );
  const featuredProjects = projectsData.slice(0, 6);

  return (
    <div className="bg-[#F8F6F2] min-h-screen py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Top bar back to 3D meadow */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-[#E3DDD6]">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#DDD5CC] hover:border-[#FF8500] text-xs font-extrabold uppercase tracking-wider text-[#171717] hover:text-[#FF8500] transition-colors shadow-sm"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to 3D Meadow</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={primaryCv.path}
              download={primaryCv.fileName}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#171717] hover:bg-[#FF8500] text-white text-xs font-bold uppercase tracking-wider transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download CV</span>
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FF8500] hover:bg-[#E67700] text-white text-xs font-bold uppercase tracking-wider transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Contact</span>
            </Link>
          </div>
        </div>

        {/* Hero Summary */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#FF8500] block mb-2">
              CLASSIC OVERVIEW · FULL-STACK DEVELOPER
            </span>
            <h1 className="editorial-heading text-4xl sm:text-6xl text-[#171717] mb-4">
              TABASSUM AKTAR <span className="text-[#FF8500]">SADIA.</span>
            </h1>
            <p className="text-sm sm:text-base text-[#555555] max-w-2xl leading-relaxed">
              Computer Science and Engineering graduate from American International University-Bangladesh (AIUB) with hands-on industry experience building full-stack web applications, RESTful APIs, and quality-tested software.
            </p>
          </div>

          <div className="lg:col-span-4 grid grid-cols-3 gap-3">
            <div className="bg-white rounded-2xl p-4 border border-[#E3DDD6] text-center shadow-sm">
              <span className="text-2xl font-black text-[#171717] block">5+</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">Client Sites</span>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-[#E3DDD6] text-center shadow-sm">
              <span className="text-2xl font-black text-[#171717] block">3.97</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">CGPA</span>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-[#E3DDD6] text-center shadow-sm">
              <span className="text-2xl font-black text-[#FF8500] block">{projectsData.length}</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#777777]">Projects</span>
            </div>
          </div>
        </section>

        {/* Quick Social Links */}
        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={socialsData.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E3DDD6] hover:border-[#171717] text-xs font-bold text-[#171717] transition-colors"
          >
            <Github className="w-3.5 h-3.5" />
            <span>GitHub</span>
          </a>
          <a
            href={socialsData.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E3DDD6] hover:border-[#0A66C2] text-xs font-bold text-[#171717] transition-colors"
          >
            <Linkedin className="w-3.5 h-3.5 text-[#0A66C2]" />
            <span>LinkedIn</span>
          </a>
          <a
            href={`mailto:${socialsData.email}`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E3DDD6] hover:border-[#FF8500] text-xs font-bold text-[#171717] transition-colors"
          >
            <Mail className="w-3.5 h-3.5 text-[#FF8500]" />
            <span>{socialsData.email}</span>
          </a>
        </div>

        {/* Experience Section */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#E3DDD6] pb-4">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#FF8500] block mb-1">
                EXPERIENCE
              </span>
              <h2 className="editorial-heading text-2xl sm:text-4xl text-[#171717]">
                {internshipInfo.company}
              </h2>
            </div>
            <Link
              href="/experience"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#171717] hover:text-[#FF8500]"
            >
              <span>Full Experience</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#FF8500]" />
            </Link>
          </div>

          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E3DDD6] shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FFF1E5] text-[#FF8500] flex items-center justify-center shrink-0">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-[#171717]">
                    {internshipInfo.primaryTitle}
                  </h3>
                  <p className="text-xs text-[#666666]">{internshipInfo.location}</p>
                </div>
              </div>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#FAF8F6] border border-[#E3DDD6] text-xs font-bold text-[#171717] w-fit">
                {internshipInfo.periodDisplay}
              </span>
            </div>

            <p className="text-sm text-[#555555] leading-relaxed">{internshipInfo.scopeSummary}</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {coreResponsibilities.map((cat) => (
                <div key={cat.id} className="bg-[#FAF8F6] rounded-2xl p-5 border border-[#EBE5DE]">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#171717] mb-3">
                    {cat.sourceCV}
                  </h4>
                  <ul className="space-y-2">
                    {cat.items.slice(0, 3).map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs text-[#555555] leading-relaxed">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#FF8500] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Projects Section */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#E3DDD6] pb-4">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#FF8500] block mb-1">
                SELECTED WORK
              </span>
              <h2 className="editorial-heading text-2xl sm:text-4xl text-[#171717]">
                FEATURED <span className="text-[#FF8500]">PROJECTS.</span>
              </h2>
            </div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#171717] hover:text-[#FF8500]"
            >
              <span>View All {projectsData.length} Projects</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#FF8500]" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProjects.map((project) => {
              const hasGithub = Boolean(project.githubUrl?.trim());
              const hasLive = Boolean(project.liveUrl?.trim() && project.liveVerified);
              return (
                <article
                  key={project.id}
                  className="bg-white rounded-2xl border border-[#E3DDD6] overflow-hidden shadow-sm flex flex-col hover:border-[#FF8500] transition-colors"
                >
                  {project.image && (
                    <div className="relative aspect-[16/10] w-full bg-[#171717] overflow-hidden">
                      <img
                        src={project.image}
                        alt={project.title}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                  )}
                  <div className="p-5 flex flex-col flex-1">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#FF8500] mb-1">
                      {project.category}
                    </span>
                    <h3 className="text-base font-black text-[#171717] mb-1.5">{project.title}</h3>
                    <p className="text-xs text-[#666666] leading-relaxed mb-4 flex-1 line-clamp-3">
                      {project.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {project.technologies.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#F8F6F2] border border-[#E8E2DC] text-[#444444]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                    <div className="pt-3 border-t border-[#F0EBE5] flex flex-wrap gap-2">
                      {hasLive && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FF8500] hover:bg-[#E67700] text-white text-[11px] font-bold uppercase tracking-wider"
                        >
                          <Globe className="w-3 h-3" />
                          <span>Live</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      {hasGithub && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#171717] hover:bg-[#FF8500] text-white text-[11px] font-bold uppercase tracking-wider"
                        >
                          <Github className="w-3 h-3" />
                          <span>GitHub</span>
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Skills & Education Summary */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E3DDD6] shadow-sm flex flex-col">
            <div className="flex items-center justify-between gap-2 mb-5">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#FF8500] block mb-1">
                  TOOLKIT
                </span>
                <h2 className="editorial-heading text-2xl text-[#171717]">SKILLS SUMMARY.</h2>
              </div>
              <Link
                href="/skills"
                className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#171717] hover:text-[#FF8500]"
              >
                <span>All Skills</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#FF8500]" />
              </Link>
            </div>
            <div className="space-y-3 flex-1">
              {skillCategories.slice(0, 4).map((cat) => (
                <div key={cat.id} className="pb-3 border-b border-[#F0EBE5] last:border-b-0">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#171717] mb-1.5">
                    {cat.category}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {cat.skills.slice(0, 5).map((s) => (
                      <span
                        key={s.name}
                        className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-[#FAF8F6] border border-[#E8E2DC] text-[#444444]"
                      >
                        {s.name}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E3DDD6] shadow-sm flex flex-col">
            <div className="flex items-center justify-between gap-2 mb-5">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#FF8500] block mb-1">
                  ACADEMICS
                </span>
                <h2 className="editorial-heading text-2xl text-[#171717]">EDUCATION.</h2>
              </div>
              <Link
                href="/education"
                className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#171717] hover:text-[#FF8500]"
              >
                <span>Full Record</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#FF8500]" />
              </Link>
            </div>
            <div className="space-y-4 flex-1">
              {educationData.map((edu) => (
                <div key={edu.id} className="flex items-start gap-3 pb-4 border-b border-[#F0EBE5] last:border-b-0">
                  <div className="w-9 h-9 rounded-xl bg-[#FFF1E5] text-[#FF8500] flex items-center justify-center shrink-0">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-black text-[#171717]">{edu.degree}</h3>
                    <p className="text-xs text-[#666666]">{edu.institution}</p>
                    <p className="text-[11px] font-bold text-[#FF8500] mt-1">
                      {edu.timeline} · {edu.scoreLabel} {edu.score}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
