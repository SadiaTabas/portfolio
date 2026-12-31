"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Download, Menu, X, ArrowUpRight, Github, Linkedin } from "lucide-react";
import { profileData } from "@/data/profile";
import { socialsData } from "@/data/socials";
import { EDITORIAL_EASE } from "@/components/ui/MotionPrimitives";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/experience", label: "Experience" },
  { href: "/projects", label: "Projects" },
  { href: "/skills", label: "Skills" },
  { href: "/education", label: "Education" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Close mobile drawer on Escape and prevent background scroll when open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileMenuOpen]);

  const primaryCv = profileData.cvDownloads[0];
  if (pathname === "/") return null;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-[#F3EEEA]/95 backdrop-blur-md shadow-sm border-b border-[#E3DDD6]/80 py-3"
          : "bg-[#F3EEEA]/85 backdrop-blur-sm py-4 sm:py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3">
          {/* Left: Brand Identity */}
          <Link
            href="/"
            className="flex items-center gap-2.5 sm:gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8500] rounded-lg p-1 shrink-0"
            aria-label="Tabassum Aktar Sadia - Home"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#FF8500] text-white flex items-center justify-center font-black text-xs sm:text-sm tracking-tighter shadow-sm transition-transform duration-300 group-hover:scale-105 shrink-0">
              TS
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-extrabold text-xs sm:text-sm xl:text-base tracking-tight text-[#171717] group-hover:text-[#FF8500] transition-colors whitespace-nowrap">
                TABASSUM AKTAR SADIA
              </span>
              <span className="text-[10px] tracking-widest uppercase font-semibold text-[#777777] whitespace-nowrap">
                Full-Stack Developer
              </span>
            </div>
          </Link>

          {/* Center: Desktop Navigation */}
          <nav
            className="hidden lg:flex items-center space-x-0.5 xl:space-x-1"
            aria-label="Main navigation"
          >
            {navLinks.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative px-2.5 xl:px-3 py-2 text-xs font-semibold tracking-wider uppercase transition-colors duration-200 rounded-md whitespace-nowrap ${
                    isActive
                      ? "text-[#FF8500]"
                      : "text-[#171717] hover:text-[#FF8500] hover:bg-[#EAE4DE]/50"
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="activeNavIndicator"
                      transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                      className="absolute bottom-0 left-2.5 right-2.5 h-[2px] bg-[#FF8500] rounded-full"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right: Compact Social Icons, Download CV & Mobile Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden xl:flex items-center gap-1.5 mr-1">
              <a
                href={socialsData.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile"
                title="GitHub"
                className="p-2 rounded-full text-[#171717] hover:text-white hover:bg-[#171717] transition-colors"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href={socialsData.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile"
                title="LinkedIn"
                className="p-2 rounded-full text-[#171717] hover:text-white hover:bg-[#0A66C2] transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            </div>

            <a
              href={primaryCv.path}
              download={primaryCv.fileName}
              className="hidden sm:inline-flex items-center gap-2 bg-[#171717] text-white px-4 py-2.5 rounded-full text-xs font-bold tracking-wider uppercase hover:bg-[#FF8500] transition-colors duration-200 shadow-sm active:scale-95 whitespace-nowrap"
              title="Download CV (PDF)"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download CV</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-lg bg-[#E8E2DC] text-[#171717] hover:text-[#FF8500] transition-colors"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Backdrop + Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden fixed inset-0 top-[68px] z-40 bg-black/35 backdrop-blur-[2px]"
              aria-hidden="true"
            />
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
              className="lg:hidden relative z-50 overflow-y-auto max-h-[calc(100dvh-4.5rem)] overscroll-contain bg-[#F3EEEA] border-b border-[#E3DDD6] shadow-xl"
            >
            <div className="px-4 pt-3 pb-6">
              <nav className="flex flex-col space-y-1" aria-label="Mobile navigation">
                {navLinks.map((link) => {
                  const isActive =
                    link.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`flex items-center justify-between px-4 py-3 rounded-lg text-sm font-bold tracking-wider uppercase transition-colors ${
                        isActive
                          ? "bg-[#FF8500] text-white"
                          : "text-[#171717] hover:bg-[#EAE4DE]"
                      }`}
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight
                        className={`w-4 h-4 ${
                          isActive ? "text-white" : "text-[#777777]"
                        }`}
                      />
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-4 pt-4 border-t border-[#E3DDD6] space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={socialsData.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Visit GitHub profile"
                    className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white border border-[#E3DDD6] text-xs font-bold text-[#171717] hover:border-[#171717]"
                  >
                    <Github className="w-4 h-4" />
                    <span>GitHub</span>
                  </a>
                  <a
                    href={socialsData.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Visit LinkedIn profile"
                    className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white border border-[#E3DDD6] text-xs font-bold text-[#171717] hover:border-[#0A66C2]"
                  >
                    <Linkedin className="w-4 h-4 text-[#0A66C2]" />
                    <span>LinkedIn</span>
                  </a>
                </div>

                <a
                  href={primaryCv.path}
                  download={primaryCv.fileName}
                  className="flex items-center justify-between px-4 py-3 rounded-xl bg-white border border-[#E3DDD6] text-xs font-bold text-[#171717] hover:border-[#FF8500] shadow-sm"
                >
                  <span className="flex items-center gap-2">
                    <Download className="w-4 h-4 text-[#FF8500]" />
                    <span>Download CV</span>
                  </span>
                  <span className="text-[10px] text-[#FF8500] font-semibold">PDF</span>
                </a>
              </div>
            </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
