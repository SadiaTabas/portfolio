import React from "react";
import { Mail, Phone, MapPin, Github, Linkedin, Download } from "lucide-react";
import { socialsData } from "@/data/socials";
import { profileData } from "@/data/profile";
import ContactForm from "@/components/contact/ContactForm";
import { Reveal } from "@/components/ui/MotionPrimitives";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact | Tabassum Aktar Sadia",
  description:
    "Get in touch with Tabassum Aktar Sadia for full-stack development, backend API engineering, and software quality assurance opportunities.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const primaryCv = profileData.cvDownloads[0];

  return (
    <div className="bg-[#F3EEEA] min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="pb-12 mb-14 border-b border-[#DDD5CC]">
          <span className="text-[11px] font-extrabold tracking-widest text-[#FF8500] uppercase block mb-2">
            CONTACT
          </span>
          <h1 className="editorial-heading text-4xl sm:text-6xl text-[#171717] mb-4">
            LET&apos;S BUILD<br />
            <span className="text-[#FF8500]">SOMETHING GREAT.</span>
          </h1>
          <p className="text-sm text-[#666666] max-w-xl leading-relaxed">
            Have an opportunity, project idea, or just want to say hello? Reach out directly or prepare a message below.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mb-16 items-start">
          {/* Left Column */}
          <Reveal className="lg:col-span-5 space-y-6">
            <div className="bg-[#171717] text-white rounded-3xl p-7 sm:p-9 border border-[#2E2E2E]">
              <h2 className="editorial-heading text-2xl sm:text-3xl text-white mb-3">
                REACH OUT DIRECTLY
              </h2>
              <p className="text-xs sm:text-sm text-[#A0A0A0] leading-relaxed mb-7">
                Available for full-stack, backend, and SQA roles or collaborations.
              </p>

              <div className="flex flex-col gap-3 mb-7">
                <a
                  href={`mailto:${socialsData.email}`}
                  className="w-full py-3.5 px-6 rounded-full bg-[#FF8500] text-white font-extrabold text-xs uppercase tracking-wider hover:bg-[#E67700] transition-colors flex items-center justify-center gap-2 shadow-md"
                >
                  <Mail className="w-4 h-4" />
                  <span>Send an Email</span>
                </a>
                <a
                  href={socialsData.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-6 rounded-full bg-[#242424] text-white border border-[#3A3A3A] font-extrabold text-xs uppercase tracking-wider hover:border-[#FF8500] transition-colors flex items-center justify-center gap-2"
                >
                  <Linkedin className="w-4 h-4 text-[#FF8500]" />
                  <span>Connect on LinkedIn</span>
                </a>
              </div>

              <div className="space-y-4 pt-6 border-t border-[#292929] text-xs">
                <a href={`mailto:${socialsData.email}`} className="flex items-center gap-3 group">
                  <div className="w-9 h-9 rounded-lg bg-[#242424] text-[#FF8500] flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] text-[#888888] uppercase font-bold tracking-wider block">Email</span>
                    <span className="font-bold text-white group-hover:text-[#FF8500] transition-colors break-all">
                      {socialsData.email}
                    </span>
                  </div>
                </a>

                <a href={`tel:${socialsData.phone.replace(/\s+/g, "")}`} className="flex items-center gap-3 group">
                  <div className="w-9 h-9 rounded-lg bg-[#242424] text-[#FF8500] flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] text-[#888888] uppercase font-bold tracking-wider block">Phone / WhatsApp</span>
                    <span className="font-bold text-white group-hover:text-[#FF8500] transition-colors">
                      {socialsData.phone}
                    </span>
                  </div>
                </a>

                <a href={socialsData.github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 group">
                  <div className="w-9 h-9 rounded-lg bg-[#242424] text-[#FF8500] flex items-center justify-center shrink-0">
                    <Github className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] text-[#888888] uppercase font-bold tracking-wider block">GitHub</span>
                    <span className="font-bold text-white group-hover:text-[#FF8500] transition-colors">
                      github.com/SadiaTabas
                    </span>
                  </div>
                </a>

                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#242424] text-[#FF8500] flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] text-[#888888] uppercase font-bold tracking-wider block">Location</span>
                    <span className="font-bold text-white">Dhaka, Bangladesh</span>
                  </div>
                </div>
              </div>
            </div>

            {/* CV Download */}
            <div className="bg-white rounded-3xl p-6 border border-[#E3DDD6] shadow-sm hover:shadow-md hover:-translate-y-0.5 hover:border-[#FF8500]/50 transition-all duration-300">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#FF8500] block mb-1">
                RESUME
              </span>
              <h3 className="text-base font-bold text-[#171717] mb-3">
                Get My Official CV
              </h3>
              <a
                href={primaryCv.path}
                download={primaryCv.fileName}
                className="flex items-center justify-between p-4 rounded-xl bg-[#F3EEEA] hover:bg-[#EAE4DE] transition-colors border border-transparent hover:border-[#FF8500] group"
              >
                <div className="flex items-center gap-2.5">
                  <Download className="w-4 h-4 text-[#FF8500] shrink-0" />
                  <span className="text-xs font-bold text-[#171717] group-hover:text-[#FF8500]">
                    Download CV
                  </span>
                </div>
                <span className="text-[10px] font-mono text-[#FF8500] font-bold bg-white px-2 py-0.5 rounded shrink-0">
                  PDF
                </span>
              </a>
            </div>
          </Reveal>

          {/* Right Column: Form */}
          <Reveal delay={0.1} className="lg:col-span-7">
            <ContactForm />
          </Reveal>
        </div>
      </div>
    </div>
  );
}
