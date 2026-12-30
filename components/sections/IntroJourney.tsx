"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { RotateCcw, FastForward, Check } from "lucide-react";
import ChibiDeveloper from "@/components/sections/intro/ChibiDeveloper";
import { EDITORIAL_EASE } from "@/components/ui/MotionPrimitives";

const STORAGE_KEY = "portfolio_intro_seen";

const STORY_LINES = [
  "Every journey begins with curiosity.",
  "Building. Testing. Creating.",
  "Quality in every detail.",
  "Turning ideas into real experiences.",
  "Welcome to my world.",
];

// Character x positions (%) along the stepping-stone path
const PATH_X = [-6, 12, 34, 57, 76, 76];

// Subtle confetti particle positions
const CONFETTI = [
  { x: -46, y: -48, color: "#FF8500", size: 8, rotate: 24 },
  { x: -24, y: -64, color: "#FFFFFF", size: 6, rotate: -18 },
  { x: 0, y: -74, color: "#FFB35C", size: 9, rotate: 40 },
  { x: 26, y: -60, color: "#171717", size: 6, rotate: -32 },
  { x: 48, y: -44, color: "#FF8500", size: 7, rotate: 16 },
  { x: -34, y: -22, color: "#FFE3BF", size: 7, rotate: 52 },
  { x: 38, y: -20, color: "#FF8500", size: 6, rotate: -40 },
];

export default function IntroJourney() {
  const prefersReduced = Boolean(useReducedMotion());
  const [isVisible, setIsVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [phase, setPhase] = useState(0); // 0..5
  const [isPageVisible, setIsPageVisible] = useState(true);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const markSeen = useCallback(() => {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, "true");
    } catch {
      // ignore storage restrictions
    }
  }, []);

  const finishIntro = useCallback(() => {
    clearTimers();
    markSeen();
    setIsExiting(true);
    setIsVisible(false);
  }, [clearTimers, markSeen]);

  const startJourney = useCallback(() => {
    clearTimers();
    setIsExiting(false);
    setPhase(0);
    setIsVisible(true);

    // 4.4s total coordinated journey timeline
    const schedule = [
      { delay: 450, next: 1 },  // Walk to </> cube
      { delay: 1400, next: 2 }, // Walk to QA shield
      { delay: 2300, next: 3 }, // Walk to Dearly diary
      { delay: 3200, next: 4 }, // Arrive at arch + sparkles & confetti
      { delay: 3850, next: 5 }, // Wave & begin smooth fade/zoom exit
    ];

    schedule.forEach(({ delay, next }) => {
      timersRef.current.push(
        window.setTimeout(() => {
          setPhase(next);
          if (next === 5) {
            markSeen();
            setIsExiting(true);
            setIsVisible(false);
          }
        }, delay)
      );
    });
  }, [clearTimers, markSeen]);

  // Play once per session; auto-skip if prefers-reduced-motion
  useEffect(() => {
    if (prefersReduced) {
      markSeen();
      setIsVisible(false);
      return;
    }

    let alreadySeen = false;
    try {
      alreadySeen = window.sessionStorage.getItem(STORAGE_KEY) === "true";
    } catch {
      alreadySeen = false;
    }

    if (!alreadySeen) {
      startJourney();
    }

    return () => clearTimers();
  }, [prefersReduced, markSeen, startJourney, clearTimers]);

  // Pause decorative shimmer when tab is hidden
  useEffect(() => {
    const onVisibility = () => setIsPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Lock page scroll while overlay is active & allow Escape to skip
  useEffect(() => {
    if (!isVisible) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") finishIntro();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isVisible, finishIntro]);

  const handleReplay = () => {
    if (prefersReduced) return;
    startJourney();
  };

  const devActive = phase >= 1;
  const qaActive = phase >= 2;
  const dearlyActive = phase >= 3;
  const archActive = phase >= 4;
  const storyIndex = Math.min(phase, STORY_LINES.length - 1);

  return (
    <>
      {/* Subtle Replay Intro button once intro has finished (hidden when reduced-motion) */}
      {!isVisible && !prefersReduced && (
        <button
          type="button"
          onClick={handleReplay}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/90 hover:bg-[#171717] text-[#171717] hover:text-white border border-[#DDD5CC] shadow-md backdrop-blur-sm text-[11px] font-bold uppercase tracking-wider transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8500]"
          aria-label="Replay intro animation"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#FF8500]" />
          <span>Replay Intro</span>
        </button>
      )}

      <AnimatePresence>
        {isVisible && (
          <motion.div
            key="intro-journey-overlay"
            initial={{ opacity: 0 }}
            animate={
              isExiting
                ? { opacity: 0, scale: 1.045 }
                : { opacity: 1, scale: 1 }
            }
            exit={{ opacity: 0, scale: 1.045 }}
            transition={{ duration: 0.52, ease: EDITORIAL_EASE }}
            className="fixed inset-0 z-[100] bg-[#F3EEEA] flex flex-col items-center justify-center overflow-hidden px-4"
            role="region"
            aria-label="Animated portfolio introduction"
          >
            {/* Soft warm studio glow */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(255,255,255,0.85),rgba(243,238,234,0.95)_58%,rgba(232,224,215,1))]"
            />

            {/* Floating soft-cream clay clouds */}
            <motion.div
              aria-hidden="true"
              animate={isPageVisible ? { x: [0, 14, 0] } : {}}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-[12%] left-[8%] w-24 sm:w-36 h-10 sm:h-12 rounded-full bg-white/85 shadow-[0_12px_28px_rgba(23,23,23,0.06)]"
            >
              <span className="absolute -top-4 left-5 w-10 h-10 rounded-full bg-white/90" />
              <span className="absolute -top-6 left-12 w-12 h-12 rounded-full bg-white/95" />
            </motion.div>

            <motion.div
              aria-hidden="true"
              animate={isPageVisible ? { x: [0, -16, 0] } : {}}
              transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-[18%] right-[9%] w-20 sm:w-32 h-9 sm:h-11 rounded-full bg-white/80 shadow-[0_12px_28px_rgba(23,23,23,0.06)]"
            >
              <span className="absolute -top-4 left-4 w-9 h-9 rounded-full bg-white/90" />
              <span className="absolute -top-5 left-10 w-10 h-10 rounded-full bg-white/95" />
            </motion.div>

            {/* Minimal Synchronized Storyline Caption */}
            <div className="relative z-20 mb-8 sm:mb-12 text-center min-h-[3.5rem] flex flex-col items-center justify-center">
              <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#FF8500] mb-1.5">
                TABASSUM AKTAR SADIA
              </span>
              <AnimatePresence mode="wait">
                <motion.p
                  key={storyIndex}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                  className="text-base sm:text-xl font-extrabold text-[#171717] tracking-tight"
                >
                  {STORY_LINES[storyIndex]}
                </motion.p>
              </AnimatePresence>
            </div>

            {/* 3D Floating Miniature Island Diorama */}
            <div
              className="relative z-10 w-full max-w-[760px] h-[250px] sm:h-[300px] flex items-center justify-center"
              style={{ perspective: "1200px" }}
            >
              <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
                className="relative w-full h-full flex items-end justify-center pb-8 sm:pb-10"
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* Ground Ambient Shadow beneath Floating Island */}
                <div
                  aria-hidden="true"
                  className="absolute bottom-2 sm:bottom-3 w-[88%] h-10 rounded-full bg-[#171717]/15 blur-xl"
                />

                {/* Rounded 3D Clay Island Base */}
                <div
                  className="relative w-[96%] sm:w-[94%] h-[112px] sm:h-[132px] rounded-[36px] sm:rounded-[48px] bg-gradient-to-b from-[#FFFDFB] via-[#EFE7DE] to-[#E2D6C8] border border-white/80 shadow-[0_18px_0_#242428,0_24px_0_#FF8500,0_38px_40px_rgba(23,23,23,0.18)]"
                  style={{ transform: "rotateX(22deg)" }}
                >
                  {/* Curved Stepping-Stone Path */}
                  <div className="absolute inset-x-[6%] top-1/2 -translate-y-1/2 flex items-center justify-between pointer-events-none">
                    {Array.from({ length: 11 }).map((_, idx) => (
                      <span
                        key={idx}
                        className={`block rounded-full bg-[#D9CCB9] shadow-[inset_0_-2px_0_rgba(23,23,23,0.12),0_3px_6px_rgba(23,23,23,0.08)] ${
                          idx % 2 === 0
                            ? "w-5 sm:w-8 h-3.5 sm:h-4.5 -translate-y-1"
                            : "w-4 sm:w-6 h-3 sm:h-4 translate-y-1.5"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Scene Actors Row positioned right on top of the island */}
                <div className="absolute inset-x-[4%] bottom-[78px] sm:bottom-[92px] h-[145px] sm:h-[165px] pointer-events-none">
                  {/* Milestone 1: Floating 3D </> Development Cube */}
                  <motion.div
                    className="absolute left-[18%] sm:left-[20%] bottom-[52px] sm:bottom-[42px] -translate-x-1/2 flex flex-col items-center"
                    animate={
                      devActive
                        ? { y: [0, -14, -8], scale: [1, 1.18, 1.08] }
                        : { y: [0, -4, 0], scale: 1 }
                    }
                    transition={
                      devActive
                        ? { duration: 0.45, ease: EDITORIAL_EASE }
                        : { duration: 2.6, repeat: Infinity, ease: "easeInOut" }
                    }
                  >
                    <div
                      className={`w-11 h-11 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center font-mono font-black text-xs sm:text-sm border-2 transition-all duration-300 ${
                        devActive
                          ? "bg-[#FF8500] text-white border-[#FFF2E5] shadow-[0_6px_0_#C96500,0_0_28px_rgba(255,133,0,0.65)]"
                          : "bg-[#171717] text-[#FF8500] border-[#333338] shadow-[0_6px_0_#0A0A0C,0_10px_18px_rgba(23,23,23,0.22)]"
                      }`}
                    >
                      &lt;/&gt;
                    </div>
                    <span className="mt-2 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider text-[#171717]/75 bg-white/80 px-1.5 py-0.5 rounded">
                      Dev
                    </span>
                  </motion.div>

                  {/* Milestone 2: Rounded QA Shield / Orb */}
                  <motion.div
                    className="absolute left-[42%] sm:left-[44%] bottom-[62px] sm:bottom-[54px] -translate-x-1/2 flex flex-col items-center"
                    animate={
                      qaActive
                        ? { y: [0, -14, -8], scale: [1, 1.18, 1.08] }
                        : { y: [0, -5, 0], scale: 1 }
                    }
                    transition={
                      qaActive
                        ? { duration: 0.45, ease: EDITORIAL_EASE }
                        : { duration: 2.9, repeat: Infinity, ease: "easeInOut", delay: 0.3 }
                    }
                  >
                    <div
                      className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-full flex flex-col items-center justify-center border-2 transition-all duration-300 ${
                        qaActive
                          ? "bg-emerald-600 text-white border-emerald-100 shadow-[0_6px_0_#047857,0_0_28px_rgba(16,185,129,0.55)]"
                          : "bg-white text-[#171717] border-[#DDD5CC] shadow-[0_6px_0_#C9BEB2,0_10px_18px_rgba(23,23,23,0.16)]"
                      }`}
                    >
                      <span className="text-[11px] sm:text-xs font-black leading-none">
                        QA
                      </span>
                      <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[3]" />
                    </div>
                    <span className="mt-2 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider text-[#171717]/75 bg-white/80 px-1.5 py-0.5 rounded">
                      Quality
                    </span>
                  </motion.div>

                  {/* Milestone 3: Dearly Miniature Diary Notebook */}
                  <motion.div
                    className="absolute left-[64%] sm:left-[66%] bottom-[52px] sm:bottom-[42px] -translate-x-1/2 flex flex-col items-center"
                    animate={
                      dearlyActive
                        ? { y: [0, -14, -8], scale: [1, 1.18, 1.08], rotate: [-4, 3, 0] }
                        : { y: [0, -4, 0], scale: 1, rotate: -3 }
                    }
                    transition={
                      dearlyActive
                        ? { duration: 0.45, ease: EDITORIAL_EASE }
                        : { duration: 2.7, repeat: Infinity, ease: "easeInOut", delay: 0.6 }
                    }
                  >
                    <div
                      className={`relative w-12 h-14 sm:w-14 sm:h-16 rounded-r-xl rounded-l-md flex flex-col items-center justify-center border-2 transition-all duration-300 ${
                        dearlyActive
                          ? "bg-[#FFF9F2] border-[#FF8500] shadow-[0_6px_0_#D96B00,0_0_30px_rgba(255,133,0,0.55)]"
                          : "bg-[#FFFDF9] border-[#E0D5C8] shadow-[0_6px_0_#CFC2B4,0_10px_18px_rgba(23,23,23,0.16)]"
                      }`}
                    >
                      {/* Orange book spine */}
                      <span className="absolute left-0 top-0 bottom-0 w-2 rounded-l-sm bg-[#FF8500]" />
                      {/* Bookmark ribbon */}
                      <span className="absolute -bottom-2 right-2 w-2 h-4 bg-[#FF8500] rounded-b-sm" />
                      <span className="text-[9px] sm:text-[10px] font-black text-[#171717] pl-1 tracking-tight">
                        Dearly
                      </span>
                      <span className="mt-1 w-6 h-0.5 rounded-full bg-[#FF8500]/60 ml-1" />
                    </div>
                  </motion.div>

                  {/* Final Destination: Glowing Orange Arch */}
                  <motion.div
                    className="absolute right-[2%] sm:right-[4%] bottom-0 flex flex-col items-center"
                    animate={archActive ? { scale: [1, 1.06, 1.02] } : { scale: 1 }}
                    transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
                  >
                    {/* Arch glow & sparkles/confetti burst */}
                    {archActive && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <motion.div
                          initial={{ scale: 0.5, opacity: 0 }}
                          animate={{ scale: 1.8, opacity: 0.55 }}
                          transition={{ duration: 0.6 }}
                          className="w-16 h-16 rounded-full bg-[#FF8500] blur-xl"
                        />
                        {CONFETTI.map((p, idx) => (
                          <motion.span
                            key={idx}
                            initial={{ x: 0, y: 0, opacity: 0, scale: 0 }}
                            animate={{
                              x: p.x,
                              y: p.y,
                              opacity: [0, 1, 0],
                              scale: [0.4, 1.2, 0.7],
                              rotate: p.rotate,
                            }}
                            transition={{ duration: 0.95, delay: idx * 0.04, ease: "easeOut" }}
                            style={{
                              width: p.size,
                              height: p.size,
                              backgroundColor: p.color,
                            }}
                            className="absolute rounded-sm"
                          />
                        ))}
                      </div>
                    )}

                    <div
                      className={`w-16 h-24 sm:w-20 sm:h-28 rounded-t-full border-[8px] sm:border-[10px] border-b-0 transition-all duration-500 ${
                        archActive
                          ? "border-[#FF8500] bg-[#FF8500]/18 shadow-[0_0_40px_rgba(255,133,0,0.65),inset_0_0_24px_rgba(255,133,0,0.3)]"
                          : "border-[#FF8500]/80 bg-[#FF8500]/8 shadow-[0_6px_18px_rgba(255,133,0,0.22)]"
                      }`}
                    />
                  </motion.div>

                  {/* Walking Chibi Developer Character */}
                  <motion.div
                    className="absolute bottom-[-8px] sm:bottom-[-10px] z-20"
                    initial={{ left: "-6%", opacity: 0, scale: 0.85 }}
                    animate={{
                      left: `${PATH_X[phase]}%`,
                      opacity: 1,
                      scale: phase >= 4 ? 1.04 : 1,
                    }}
                    transition={{
                      left: { duration: phase === 0 ? 0.45 : 0.88, ease: EDITORIAL_EASE },
                      opacity: { duration: 0.35 },
                      scale: { duration: 0.3 },
                    }}
                  >
                    <ChibiDeveloper phase={phase} reducedMotion={prefersReduced} />
                  </motion.div>
                </div>
              </motion.div>
            </div>

            {/* Progress dots */}
            <div className="relative z-20 mt-4 flex items-center gap-2" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((dot) => (
                <span
                  key={dot}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    phase >= dot ? "w-6 bg-[#FF8500]" : "w-1.5 bg-[#D4CBBF]"
                  }`}
                />
              ))}
            </div>

            {/* Accessible Skip Intro pill */}
            <button
              type="button"
              onClick={finishIntro}
              className="fixed bottom-5 right-5 z-[110] inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#171717] hover:bg-[#FF8500] text-white text-xs font-extrabold uppercase tracking-wider shadow-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8500] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F3EEEA]"
              aria-label="Skip intro animation"
            >
              <span>Skip Intro</span>
              <FastForward className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
