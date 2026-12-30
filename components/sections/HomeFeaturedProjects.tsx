"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, Github, Globe, Shield } from "lucide-react";
import { projectsData } from "@/data/projects";
import ProjectImage from "@/components/projects/ProjectImage";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/ui/MotionPrimitives";

export default function HomeFeaturedProjects() {
  const featured = projectsData.slice(0, 3);
  const totalCount = projectsData.length;

  return (
    <section className="py-20 bg-[#F3EEEA] text-[#171717] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6 border-b border-[#DDD5CC] pb-8">
          <div>
            <span className="text-[11px] font-extrabold tracking-widest text-[#FF8500] uppercase block mb-2">
              FEATURED WORK
            </span>
            <h2 className="editorial-heading text-3xl sm:text-5xl text-[#171717]">
              SELECTED<br />
              <span className="text-[#FF8500]">PROJECTS.</span>
            </h2>
          </div>
          <div className="flex flex-col items-start md:items-end gap-3">
            <p className="text-sm text-[#666666] max-w-sm leading-relaxed md:text-right">
              Live applications and full-stack builds showcasing frontend craft, backend APIs, and software testing.
            </p>
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FF8500] hover:text-[#171717] transition-colors"
            >
              <span>View All {totalCount} Projects</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </Reveal>

        {/* Top 3 Featured Cards */}
        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {featured.map((project, idx) => {
            const hasGithub = Boolean(project.githubUrl?.trim());
            const hasLive = Boolean(project.liveUrl?.trim() && project.liveVerified);
            const isDearly = project.id === "dearly-journal";

            return (
              <StaggerItem key={project.id} className="h-full">
                <div className="bg-white rounded-2xl overflow-hidden border border-[#E3DDD6] shadow-sm hover:shadow-xl hover:border-[#FF8500]/60 transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1 h-full">
                  <div>
                    {/* Visual Image Header */}
                    <div className="relative aspect-[16/10] w-full bg-[#171717] p-5 flex flex-col justify-between overflow-hidden">
                      <div className="absolute inset-0">
                        <ProjectImage
                          src={project.image}
                          alt={project.title}
                          fallbackLabel={project.imagePlaceholderText}
                          imgClassName="transition-transform duration-500 ease-out group-hover:scale-105"
                          priority={idx === 0}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#171717]/95 via-[#171717]/45 to-[#171717]/60" />
                      </div>

                      <div className="relative z-10 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-mono font-bold text-[#FF8500] drop-shadow-sm">
                          {isDearly ? "FEATURED · 01" : `PROJECT ${project.number}`}
                        </span>
                        {hasLive && (
                          <span className="text-[10px] font-extrabold uppercase tracking-wider bg-green-600/95 text-white px-2.5 py-0.5 rounded-full flex items-center gap-1 shrink-0 shadow-sm">
                            <span className="w-1.5 h-1.5 rounded-full bg-white" />
                            LIVE
                          </span>
                        )}
                      </div>

                      <div className="relative z-10">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-white/80 block mb-1 drop-shadow-sm">
                          {project.category}
                        </span>
                        <h3 className="text-lg font-extrabold text-white group-hover:text-[#FF8500] transition-colors leading-snug drop-shadow-sm">
                          {project.title}
                        </h3>
                      </div>

                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#FF8500] transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left z-10" />
                    </div>

                    {/* Body */}
                    <div className="p-6">
                      <p className="text-sm text-[#555555] leading-relaxed mb-5 line-clamp-3">
                        {project.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5">
                        {project.technologies.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="text-[11px] font-semibold px-2.5 py-0.5 rounded bg-[#F3EEEA] text-[#444444] border border-[#E8E2DC]"
                          >
                            {tech}
                          </span>
                        ))}
                        {project.technologies.length > 4 && (
                          <span className="text-[10px] px-1.5 py-0.5 text-[#888888] self-center">
                            +{project.technologies.length - 4}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Footer Actions */}
                  <div className="px-6 pb-6 pt-4 border-t border-[#F0EBE5] flex items-center justify-between gap-2 mt-auto">
                    <Link
                      href={`/projects?project=${project.id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#171717] group-hover:text-[#FF8500] transition-colors whitespace-nowrap"
                    >
                      <span>Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>

                    <div className="flex items-center gap-2">
                      {project.testingRepoUrl && idx < 3 && (
                        <a
                          href={project.testingRepoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-full bg-[#FFF2E5] text-[#FF8500] hover:bg-[#FF8500] hover:text-white transition-colors"
                          aria-label="Selenium SQA Testing Repository"
                          title="Selenium SQA Testing Repository"
                        >
                          <Shield className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {hasGithub && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-full bg-[#F3EEEA] text-[#171717] hover:bg-[#171717] hover:text-white transition-colors"
                          aria-label={`GitHub repository for ${project.title}`}
                          title="GitHub Repository"
                        >
                          <Github className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {hasLive && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FF8500] text-white hover:bg-[#E67700] transition-colors text-[11px] font-bold shadow-sm whitespace-nowrap"
                          aria-label={`Visit live website for ${project.title}`}
                        >
                          <Globe className="w-3 h-3" />
                          <span>Live Site</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </div>
    </section>
  );
}
