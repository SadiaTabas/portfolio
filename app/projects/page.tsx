import React from "react";
import ProjectsList from "@/components/projects/ProjectsList";
import { projectsData } from "@/data/projects";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Projects | Tabassum Aktar Sadia",
  description: `Explore ${projectsData.length} software engineering projects by Tabassum Aktar Sadia including Dearly Digital Diary, Dhaka Metro Rail, SD Inventory, and production client platforms.`,
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  return (
    <div className="bg-[#F3EEEA] min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="pb-12 mb-12 border-b border-[#DDD5CC]">
          <span className="text-[11px] font-extrabold tracking-widest text-[#FF8500] uppercase block mb-2">
            PROJECTS
          </span>
          <h1 className="editorial-heading text-4xl sm:text-6xl text-[#171717] mb-4">
            SELECTED<br />
            <span className="text-[#FF8500]">WORK &amp; PROJECTS.</span>
          </h1>
          <p className="text-sm text-[#666666] max-w-2xl leading-relaxed">
            {projectsData.length} web applications, backend APIs, testing suites, and client platforms. Use the filters or search below to explore.
          </p>
        </div>

        <ProjectsList />
      </div>
    </div>
  );
}
