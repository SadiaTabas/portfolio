"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { clientPlatforms } from "@/data/experience";
import { ChevronDown, ExternalLink, Globe, ArrowUpRight } from "lucide-react";
import { EDITORIAL_EASE, StaggerGrid, StaggerItem } from "@/components/ui/MotionPrimitives";

export default function ClientCards() {
  // Independent per-card state so expanding one card never affects another.
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const toggleCard = (id: string) => {
    setExpandedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
      {clientPlatforms.map((client) => {
        const isExpanded = Boolean(expandedIds[client.id]);
        const hasVerifiedLive = Boolean(client.liveUrl && client.liveVerified);
        const panelId = `client-details-${client.id}`;

        return (
          <StaggerItem key={client.id}>
          <article
            className={`rounded-2xl border transition-all duration-300 flex flex-col overflow-hidden hover:-translate-y-1 ${
              isExpanded
                ? "bg-white border-[#FF8500] shadow-xl ring-2 ring-[#FF8500]/20"
                : "bg-white/95 border-[#E3DDD6] hover:border-[#D0C7BE] hover:shadow-lg"
            }`}
          >
            {/* Non-interactive card content area — clicking here does NOT toggle details */}
            <div className="p-6">
              <div className="flex items-start justify-between gap-2 mb-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#FF8500] bg-[#FFF2E5] px-2.5 py-1 rounded-md">
                  {client.category}
                </span>
                {hasVerifiedLive && (
                  <a
                    href={client.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 px-2 py-1 rounded-full transition-colors shrink-0"
                    aria-label={`Visit live site for ${client.name}`}
                    title={`Visit ${client.liveUrl}`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                    LIVE
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                )}
              </div>

              <h3 className="text-lg font-extrabold text-[#171717] tracking-tight mb-1">
                {client.name}
              </h3>
              <p className="text-xs font-semibold text-[#777777] mb-3">
                {client.role}
              </p>
              <p className="text-xs text-[#555555] leading-relaxed mb-4">
                {client.description}
              </p>

              <div className="flex flex-wrap gap-1.5">
                {client.techStack.slice(0, 4).map((tech) => (
                  <span
                    key={tech}
                    className="text-[10px] font-medium px-2 py-0.5 rounded bg-[#F3EEEA] text-[#444444] border border-[#E8E2DC]"
                  >
                    {tech}
                  </span>
                ))}
                {client.techStack.length > 4 && (
                  <span className="text-[10px] font-medium px-1.5 py-0.5 text-[#888888]">
                    +{client.techStack.length - 4}
                  </span>
                )}
              </div>

              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    id={panelId}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                    className="overflow-hidden"
                  >
                    <div className="mt-4 pt-4 border-t border-[#F0EBE5]">
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#171717] mb-2">
                        Contributions
                      </h4>
                      <ul className="space-y-1.5 text-xs text-[#555555]">
                        {client.keyContributions.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#FF8500] shrink-0 mt-1.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>

                      {(hasVerifiedLive || client.portalUrl) && (
                        <div className="mt-4 flex flex-wrap items-center gap-3">
                          {hasVerifiedLive && (
                            <a
                              href={client.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF8500] hover:underline"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>Visit Live Site</span>
                            </a>
                          )}
                          {client.portalUrl && (
                            <a
                              href={client.portalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#171717] hover:text-[#FF8500] hover:underline"
                            >
                              <Globe className="w-3.5 h-3.5" />
                              <span>Client Portal</span>
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Dedicated accessible toggle button */}
            <div className="px-6 py-3 border-t border-[#F0EBE5] bg-[#FAF8F6]">
              <button
                type="button"
                onClick={() => toggleCard(client.id)}
                className="w-full flex items-center justify-between text-xs font-bold text-[#171717] hover:text-[#FF8500] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8500] rounded py-0.5"
                aria-expanded={isExpanded}
                aria-controls={panelId}
              >
                <span>{isExpanded ? "Collapse Details" : "View Contributions"}</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    isExpanded ? "rotate-180 text-[#FF8500]" : "text-[#777777]"
                  }`}
                />
              </button>
            </div>
          </article>
          </StaggerItem>
        );
      })}
    </StaggerGrid>
  );
}
