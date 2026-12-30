"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, Github, Linkedin, Mail, Phone, MapPin, Download } from "lucide-react";
import { profileData } from "@/data/profile";
import { socialsData } from "@/data/socials";

export default function Footer() {
  const pathname = usePathname();
  if (pathname === "/") return null;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const primaryCv = profileData.cvDownloads[0];

  return (
    <footer className="bg-[#171717] text-white pt-16 pb-10 border-t border-[#292929]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-[#292929]">
          {/* Col 1: Identity */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#FF8500] text-white flex items-center justify-center font-black text-sm tracking-tighter shrink-0">
                TS
              </div>
              <div>
                <h3 className="font-extrabold text-base tracking-tight text-white">
                  TABASSUM AKTAR SADIA
                </h3>
                <p className="text-[11px] uppercase tracking-wider text-[#FF8500] font-semibold">
                  Full-Stack Developer
                </p>
              </div>
            </div>
            <p className="text-sm text-[#A0A0A0] leading-relaxed">
              CSE graduate from AIUB building responsive web applications, reliable APIs, and quality-tested software.
            </p>
            <div className="flex items-center gap-2 text-xs text-[#888888]">
              <MapPin className="w-3.5 h-3.5 text-[#FF8500] shrink-0" />
              <span>Dhaka, Bangladesh</span>
            </div>
          </div>

          {/* Col 2: Navigation */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold tracking-widest uppercase text-[#FF8500]">
              Navigation
            </h4>
            <ul className="space-y-2 text-sm text-[#BBBBBB]">
              <li><Link href="/" className="hover:text-[#FF8500] transition-colors">Home</Link></li>
              <li><Link href="/about" className="hover:text-[#FF8500] transition-colors">About</Link></li>
              <li><Link href="/experience" className="hover:text-[#FF8500] transition-colors">Experience</Link></li>
              <li><Link href="/projects" className="hover:text-[#FF8500] transition-colors">Projects</Link></li>
              <li><Link href="/skills" className="hover:text-[#FF8500] transition-colors">Skills</Link></li>
              <li><Link href="/education" className="hover:text-[#FF8500] transition-colors">Education</Link></li>
              <li><Link href="/contact" className="hover:text-[#FF8500] transition-colors">Contact</Link></li>
            </ul>
          </div>

          {/* Col 3: Resume */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold tracking-widest uppercase text-[#FF8500]">
              Resume
            </h4>
            <a
              href={primaryCv.path}
              download={primaryCv.fileName}
              className="flex items-center justify-between p-3 rounded-xl bg-[#222222] hover:bg-[#2A2A2A] border border-[#333333] hover:border-[#FF8500] text-[#DDDDDD] transition-all group text-xs"
            >
              <span className="font-semibold group-hover:text-[#FF8500]">
                Download CV (PDF)
              </span>
              <Download className="w-4 h-4 text-[#888888] group-hover:text-[#FF8500]" />
            </a>
          </div>

          {/* Col 4: Connect */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold tracking-widest uppercase text-[#FF8500]">
              Connect
            </h4>
            <ul className="space-y-2.5 text-xs text-[#BBBBBB]">
              <li>
                <a
                  href={`mailto:${socialsData.email}`}
                  className="flex items-center gap-2 hover:text-[#FF8500] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#FF8500] shrink-0" />
                  <span className="break-all">{socialsData.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:${socialsData.phone.replace(/\s+/g, "")}`}
                  className="flex items-center gap-2 hover:text-[#FF8500] transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#FF8500] shrink-0" />
                  <span>{socialsData.phone}</span>
                </a>
              </li>
              <li>
                <a
                  href={socialsData.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-[#FF8500] transition-colors"
                >
                  <Github className="w-4 h-4 text-[#FF8500] shrink-0" />
                  <span>github.com/SadiaTabas</span>
                </a>
              </li>
              <li>
                <a
                  href={socialsData.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-[#FF8500] transition-colors"
                >
                  <Linkedin className="w-4 h-4 text-[#FF8500] shrink-0" />
                  <span>LinkedIn Profile</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#888888]">
          <p>© 2026 Tabassum Aktar Sadia. All rights reserved.</p>
          <button
            type="button"
            onClick={scrollToTop}
            className="flex items-center gap-1.5 text-white hover:text-[#FF8500] transition-colors px-4 py-2 rounded-full bg-[#242424] hover:bg-[#2A2A2A] border border-[#333333]"
            aria-label="Scroll back to top"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
