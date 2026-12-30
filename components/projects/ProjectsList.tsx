"use client";

import React, { useState, useMemo, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { projectsData, projectCategories, type Project } from "@/data/projects";
import ProjectImage from "@/components/projects/ProjectImage";
import {
  ExternalLink,
  Github,
  Search,
  X,
  CheckCircle2,
  Shield,
  ArrowRight,
  Info,
  Globe,
  Sparkles,
  Briefcase,
  User,
} from "lucide-react";
import { EDITORIAL_EASE } from "@/components/ui/MotionPrimitives";

function FigmaIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 38 57" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M19 28.5C19 23.2533 23.2533 19 28.5 19C33.7467 19 38 23.2533 38 28.5C38 33.7467 33.7467 38 28.5 38C23.2533 38 19 33.7467 19 28.5Z" fill="#1ABCFE" />
      <path d="M0 47.5C0 42.2533 4.25329 38 9.5 38H19V47.5C19 52.7467 14.7467 57 9.5 57C4.25329 57 0 52.7467 0 47.5Z" fill="#0ACF83" />
      <path d="M19 0V19H28.5C33.7467 19 38 14.7467 38 9.5C38 4.25329 33.7467 0 28.5 0H19Z" fill="#FF7262" />
      <path d="M0 9.5C0 14.7467 4.25329 19 9.5 19H19V0H9.5C4.25329 0 0 4.25329 0 9.5Z" fill="#F24E1E" />
      <path d="M0 28.5C0 33.7467 4.25329 38 9.5 38H19V19H9.5C4.25329 19 0 23.2533 0 28.5Z" fill="#A259FF" />
    </svg>
  );
}

type ScopeFilter = "all" | "personal" | "client";

function ProjectCard({
  project,
  onOpenModal,
}: {
  project: Project;
  onOpenModal: (p: Project) => void;
}) {
  const hasGithub = Boolean(project.githubUrl?.trim());
  const hasLive = Boolean(project.liveUrl?.trim() && project.liveVerified);
  const isDearly = project.id === "dearly-journal";

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
      id={project.id}
      className={`bg-white rounded-2xl overflow-hidden border shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1 ${
        isDearly
          ? "border-[#FF8500]/50 ring-1 ring-[#FF8500]/20"
          : "border-[#E3DDD6] hover:border-[#FF8500]/60"
      }`}
    >
      <div>
        {/* Card Image Header */}
        <div className="relative aspect-[16/10] w-full bg-[#171717] p-5 flex flex-col justify-between overflow-hidden">
          <div className="absolute inset-0">
            <ProjectImage
              src={project.image}
              alt={project.title}
              fallbackLabel={project.imagePlaceholderText}
              imgClassName="transition-transform duration-500 ease-out group-hover:scale-105"
              priority={isDearly}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#171717]/95 via-[#171717]/45 to-[#171717]/60" />
          </div>

          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="text-[11px] font-mono font-bold text-[#FF8500] flex items-center gap-1 drop-shadow-sm">
              {isDearly && <Sparkles className="w-3 h-3" />}
              {isDearly
                ? "FEATURED · 01"
                : project.isClientProject
                ? `CLIENT · ${project.number}`
                : `PROJECT ${project.number}`}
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
                className="text-[11px] font-medium px-2.5 py-0.5 rounded bg-[#F3EEEA] text-[#444444] border border-[#E8E2DC]"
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

      {/* Actions */}
      <div className="px-6 pb-6 pt-4 border-t border-[#F0EBE5] flex items-center justify-between gap-2 mt-auto">
        <button
          type="button"
          onClick={() => onOpenModal(project)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#171717] hover:text-[#FF8500] transition-colors whitespace-nowrap"
        >
          <span>View Details</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>

        <div className="flex items-center gap-1.5">
          {hasGithub && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-full bg-[#F3EEEA] text-[#171717] hover:bg-[#171717] hover:text-white transition-colors"
              title="GitHub Repository"
              aria-label={`GitHub repository for ${project.title}`}
            >
              <Github className="w-3.5 h-3.5" />
            </a>
          )}

          {project.testingRepoUrl && (
            <a
              href={project.testingRepoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-full bg-[#FFF2E5] text-[#FF8500] hover:bg-[#FF8500] hover:text-white transition-colors"
              title="Selenium SQA Testing Repository"
              aria-label={`Testing repository for ${project.title}`}
            >
              <Shield className="w-3.5 h-3.5" />
            </a>
          )}

          {project.figmaUrl && (
            <a
              href={project.figmaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-full bg-[#F3EEEA] text-[#171717] hover:bg-[#A259FF] hover:text-white transition-colors"
              title="Figma Prototype"
              aria-label={`Figma prototype for ${project.title}`}
            >
              <FigmaIcon className="w-3.5 h-3.5" />
            </a>
          )}

          {hasLive && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#FF8500] text-white hover:bg-[#E67700] transition-colors text-[11px] font-bold whitespace-nowrap"
              aria-label={`Visit live website for ${project.title}`}
            >
              <Globe className="w-3 h-3" />
              <span>Live Site</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>
    </motion.article>
  );
}

function ProjectsListInner() {
  const searchParams = useSearchParams();
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("All Projects");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeModalProject, setActiveModalProject] = useState<Project | null>(null);

  useEffect(() => {
    const projectId = searchParams.get("project");
    if (projectId) {
      const match = projectsData.find((p) => p.id === projectId);
      if (match) setActiveModalProject(match);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!activeModalProject) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveModalProject(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeModalProject]);

  const personalTotal = useMemo(
    () => projectsData.filter((p) => !p.isClientProject).length,
    []
  );
  const clientTotal = useMemo(
    () => projectsData.filter((p) => p.isClientProject).length,
    []
  );

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return projectsData.filter((project) => {
      const matchesScope =
        scopeFilter === "all" ||
        (scopeFilter === "personal" && !project.isClientProject) ||
        (scopeFilter === "client" && project.isClientProject);

      const matchesCategory =
        selectedCategory === "All Projects" ||
        project.category === selectedCategory ||
        project.allCategories.includes(selectedCategory);

      const matchesSearch =
        query === "" ||
        project.title.toLowerCase().includes(query) ||
        project.description.toLowerCase().includes(query) ||
        project.technologies.some((t) => t.toLowerCase().includes(query));

      return matchesScope && matchesCategory && matchesSearch;
    });
  }, [scopeFilter, selectedCategory, searchQuery]);

  const personalProjects = filteredProjects.filter((p) => !p.isClientProject);
  const clientProjects = filteredProjects.filter((p) => p.isClientProject);

  const resetAll = () => {
    setScopeFilter("all");
    setSelectedCategory("All Projects");
    setSearchQuery("");
  };

  return (
    <div>
      {/* Primary Scope Switcher (Personal vs Client) */}
      <div className="flex flex-wrap items-center gap-2 mb-5">
        <button
          type="button"
          onClick={() => setScopeFilter("all")}
          className={`px-4 py-2 rounded-full text-xs font-extrabold uppercase tracking-wider transition-colors ${
            scopeFilter === "all"
              ? "bg-[#FF8500] text-white shadow-sm"
              : "bg-white text-[#171717] border border-[#DDD5CC] hover:border-[#FF8500]"
          }`}
        >
          All Projects ({projectsData.length})
        </button>
        <button
          type="button"
          onClick={() => setScopeFilter("personal")}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold uppercase tracking-wider transition-colors ${
            scopeFilter === "personal"
              ? "bg-[#171717] text-white shadow-sm"
              : "bg-white text-[#171717] border border-[#DDD5CC] hover:border-[#171717]"
          }`}
        >
          <User className="w-3.5 h-3.5" />
          <span>Personal &amp; Academic ({personalTotal})</span>
        </button>
        <button
          type="button"
          onClick={() => setScopeFilter("client")}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold uppercase tracking-wider transition-colors ${
            scopeFilter === "client"
              ? "bg-[#171717] text-white shadow-sm"
              : "bg-white text-[#171717] border border-[#DDD5CC] hover:border-[#171717]"
          }`}
        >
          <Briefcase className="w-3.5 h-3.5" />
          <span>Dcastalia Client Projects ({clientTotal})</span>
        </button>
      </div>

      {/* Secondary Category & Search Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-10 pb-6 border-b border-[#DDD5CC]">
        <div className="flex flex-wrap items-center gap-2">
          {projectCategories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition-colors ${
                  isSelected
                    ? "bg-[#171717] text-white"
                    : "bg-[#EAE4DE]/70 text-[#555555] hover:bg-[#EAE4DE] hover:text-[#171717]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72 shrink-0">
          <Search className="w-4 h-4 text-[#888888] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="project-search"
            name="search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects or tech..."
            aria-label="Search projects"
            className="w-full pl-10 pr-9 py-2.5 rounded-full bg-white border border-[#DDD5CC] text-xs text-[#171717] placeholder-[#888888] focus:outline-none focus:border-[#FF8500] focus:ring-1 focus:ring-[#FF8500] transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#888888] hover:text-[#171717]"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Empty State */}
      {filteredProjects.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#E3DDD6]">
          <Info className="w-10 h-10 text-[#FF8500] mx-auto mb-3" />
          <h3 className="text-lg font-bold text-[#171717] mb-2">No matching projects</h3>
          <p className="text-xs text-[#666666] mb-5">
            Try clearing your search or switching filters.
          </p>
          <button
            type="button"
            onClick={resetAll}
            className="px-5 py-2.5 rounded-full bg-[#171717] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#FF8500] transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-16">
          {/* Section A: Personal & Academic Projects */}
          {personalProjects.length > 0 && (
            <section aria-labelledby="personal-projects-heading">
              <div className="mb-8">
                <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-widest text-[#FF8500] mb-1.5">
                  <User className="w-3.5 h-3.5" />
                  <span>Independent &amp; University Work</span>
                </div>
                <h2
                  id="personal-projects-heading"
                  className="editorial-heading text-2xl sm:text-4xl text-[#171717] mb-2"
                >
                  PERSONAL &amp; ACADEMIC PROJECTS ({personalProjects.length})
                </h2>
                <p className="text-sm text-[#666666] max-w-2xl">
                  Applications, APIs, and testing suites I designed and built independently or for academic coursework — including my featured live app, Dearly.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {personalProjects.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    onOpenModal={setActiveModalProject}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Section B: Professional Client Projects — Dcastalia */}
          {clientProjects.length > 0 && (
            <section
              aria-labelledby="client-projects-heading"
              className={personalProjects.length > 0 ? "pt-12 border-t border-[#DDD5CC]" : ""}
            >
              <div className="mb-8">
                <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-widest text-[#FF8500] mb-1.5">
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>Dcastalia Limited · Webcare Studio</span>
                </div>
                <h2
                  id="client-projects-heading"
                  className="editorial-heading text-2xl sm:text-4xl text-[#171717] mb-2"
                >
                  PROFESSIONAL CLIENT PROJECTS ({clientProjects.length})
                </h2>
                <p className="text-sm text-[#666666] max-w-2xl">
                  Client platforms I contributed to as part of a team during my internship at Dcastalia Limited — focused on full-stack features, API integrations, technical SEO, and quality assurance.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {clientProjects.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    onOpenModal={setActiveModalProject}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Project Detail Modal */}
      <AnimatePresence>
        {activeModalProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={() => setActiveModalProject(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-project-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
              className="bg-white rounded-3xl max-w-2xl w-full max-h-[88vh] overflow-y-auto shadow-2xl border border-[#E3DDD6]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Image Header */}
              <div className="relative aspect-[16/9] sm:h-56 w-full bg-[#171717] overflow-hidden border-b border-[#2A2A2A]">
                <ProjectImage
                  src={activeModalProject.image}
                  alt={activeModalProject.title}
                  fallbackLabel={activeModalProject.imagePlaceholderText}
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#171717]/95 via-[#171717]/40 to-[#171717]/50" />

                <button
                  type="button"
                  onClick={() => setActiveModalProject(null)}
                  className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/50 backdrop-blur-sm hover:bg-[#FF8500] text-white transition-colors shrink-0 border border-white/15"
                  aria-label="Close project details"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 z-10">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="text-[11px] font-mono font-bold text-[#FF8500]">
                      {activeModalProject.isClientProject
                        ? "CLIENT PLATFORM · DCASTALIA"
                        : `PROJECT ${activeModalProject.number}`}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-white/15 backdrop-blur-sm text-white px-2 py-0.5 rounded">
                      {activeModalProject.category}
                    </span>
                    {activeModalProject.liveUrl && activeModalProject.liveVerified && (
                      <span className="text-[10px] font-extrabold uppercase tracking-wider bg-green-600 text-white px-2 py-0.5 rounded-full">
                        LIVE
                      </span>
                    )}
                  </div>
                  <h2 id="modal-project-title" className="text-xl sm:text-2xl font-extrabold text-white leading-tight drop-shadow-sm">
                    {activeModalProject.title}
                  </h2>
                  <p className="text-xs text-[#FF8500] mt-1 font-medium drop-shadow-sm">
                    {activeModalProject.subtitle}
                  </p>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-6 sm:p-8 space-y-6">
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#777777] mb-2">
                    Overview
                  </h3>
                  <p className="text-sm text-[#444444] leading-relaxed">
                    {activeModalProject.longDescription}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#777777] mb-2.5">
                    Technologies
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {activeModalProject.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="text-xs font-semibold px-3 py-1 rounded-full bg-[#F3EEEA] text-[#171717] border border-[#E5DFD9]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {activeModalProject.features.length > 0 && (
                  <div>
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#777777] mb-2.5">
                      {activeModalProject.isClientProject
                        ? "Contributions & Features"
                        : "Key Features"}
                    </h3>
                    <ul className="space-y-2">
                      {activeModalProject.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5 text-sm text-[#444444]">
                          <CheckCircle2 className="w-4 h-4 text-[#FF8500] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="pt-6 border-t border-[#F0EBE5] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {activeModalProject.liveUrl?.trim() && activeModalProject.liveVerified && (
                      <a
                        href={activeModalProject.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FF8500] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#E67700] transition-colors"
                      >
                        <Globe className="w-4 h-4" />
                        <span>Visit Live Website</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}

                    {activeModalProject.githubUrl?.trim() && (
                      <a
                        href={activeModalProject.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#171717] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#FF8500] transition-colors"
                      >
                        <Github className="w-4 h-4" />
                        <span>GitHub</span>
                      </a>
                    )}

                    {activeModalProject.testingRepoUrl?.trim() && (
                      <a
                        href={activeModalProject.testingRepoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FFF2E5] text-[#FF8500] border border-[#FF8500]/30 text-xs font-bold uppercase tracking-wider hover:bg-[#FF8500] hover:text-white transition-colors"
                      >
                        <Shield className="w-4 h-4" />
                        <span>Testing Repo</span>
                      </a>
                    )}

                    {activeModalProject.figmaUrl?.trim() && (
                      <a
                        href={activeModalProject.figmaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#242424] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#A259FF] transition-colors"
                      >
                        <FigmaIcon className="w-4 h-4" />
                        <span>Figma</span>
                      </a>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveModalProject(null)}
                    className="text-xs font-bold text-[#777777] hover:text-[#171717] px-2 py-1"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ProjectsList() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-[#777777]">Loading projects...</div>}>
      <ProjectsListInner />
    </Suspense>
  );
}
