"use client";

import React from "react";
import { motion } from "framer-motion";

interface ChibiDeveloperProps {
  phase: number; // 0: enter, 1: dev, 2: qa, 3: dearly, 4: arch, 5: wave/exit
  reducedMotion: boolean;
}

/**
 * Original soft-clay / vinyl-toy chibi female developer character.
 * Consistent proportions, rounded dark bob hair, orange-tinted round glasses,
 * charcoal hoodie, bright orange scarf, backpack, and cute sneakers.
 */
export default function ChibiDeveloper({ phase, reducedMotion }: ChibiDeveloperProps) {
  const isWalking = phase >= 1 && phase <= 3 && !reducedMotion;
  const isWaving = phase >= 4;

  return (
    <div className="relative w-20 h-28 sm:w-24 sm:h-32 select-none pointer-events-none">
      {/* Grounded contact shadow */}
      <motion.div
        animate={
          isWalking
            ? { scaleX: [1, 0.78, 1], opacity: [0.35, 0.2, 0.35] }
            : { scaleX: 1, opacity: 0.32 }
        }
        transition={
          isWalking
            ? { duration: 0.42, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0.3 }
        }
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-3 rounded-full bg-[#171717] blur-[3px]"
      />

      {/* Squash & stretch body container */}
      <motion.svg
        viewBox="0 0 120 156"
        className="w-full h-full overflow-visible drop-shadow-[0_10px_14px_rgba(23,23,23,0.18)]"
        animate={
          reducedMotion
            ? { y: 0, scaleX: 1, scaleY: 1 }
            : isWalking
            ? {
                y: [0, -10, 0],
                scaleX: [1.03, 0.96, 1.03],
                scaleY: [0.96, 1.05, 0.96],
                rotate: [0, 3, -3, 0],
              }
            : isWaving
            ? { y: [0, -4, 0], scaleX: 1, scaleY: 1, rotate: 0 }
            : { y: 0, scaleX: 1, scaleY: 1 }
        }
        transition={
          isWalking
            ? { duration: 0.44, repeat: Infinity, ease: "easeInOut" }
            : isWaving
            ? { duration: 1.4, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0.35 }
        }
        style={{ transformOrigin: "50% 92%" }}
        aria-hidden="true"
      >
        <defs>
          {/* Soft clay gradients */}
          <radialGradient id="claySkin" cx="40%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#FFE6D4" />
            <stop offset="65%" stopColor="#F5CBB0" />
            <stop offset="100%" stopColor="#E4AD8E" />
          </radialGradient>
          <radialGradient id="clayHair" cx="35%" cy="22%" r="72%">
            <stop offset="0%" stopColor="#3E3A42" />
            <stop offset="55%" stopColor="#232026" />
            <stop offset="100%" stopColor="#141317" />
          </radialGradient>
          <linearGradient id="clayHoodie" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38383D" />
            <stop offset="55%" stopColor="#222226" />
            <stop offset="100%" stopColor="#141416" />
          </linearGradient>
          <linearGradient id="clayOrange" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFA73B" />
            <stop offset="60%" stopColor="#FF8500" />
            <stop offset="100%" stopColor="#D96B00" />
          </linearGradient>
          <linearGradient id="orangeLens" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFD299" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FF8500" stopOpacity="0.22" />
          </linearGradient>
        </defs>

        {/* Tiny developer backpack (peeking behind torso) */}
        <g transform={isWaving ? "translate(18,86)" : "translate(14,85)"}>
          <rect x="0" y="0" width="24" height="34" rx="10" fill="#2A2A2E" />
          <rect x="2" y="18" width="18" height="12" rx="5" fill="url(#clayOrange)" />
          <ellipse cx="9" cy="6" rx="5" ry="2.2" fill="rgba(255,255,255,0.22)" />
        </g>

        {/* Legs & cute sneakers */}
        <motion.g
          animate={
            isWalking
              ? { y: [0, -4, 2, 0], rotate: [-12, 12, -12] }
              : { y: 0, rotate: 0 }
          }
          transition={
            isWalking ? { duration: 0.44, repeat: Infinity, ease: "easeInOut" } : {}
          }
          style={{ transformOrigin: "47px 124px" }}
        >
          <rect x="41" y="122" width="12" height="16" rx="6" fill="#2A2A30" />
          <rect x="36" y="133" width="21" height="12" rx="6" fill="#F3EEEA" />
          <rect x="36" y="140" width="21" height="5" rx="2.5" fill="url(#clayOrange)" />
        </motion.g>

        <motion.g
          animate={
            isWalking
              ? { y: [2, 0, -4, 2], rotate: [12, -12, 12] }
              : { y: 0, rotate: 0 }
          }
          transition={
            isWalking ? { duration: 0.44, repeat: Infinity, ease: "easeInOut" } : {}
          }
          style={{ transformOrigin: "73px 124px" }}
        >
          <rect x="67" y="122" width="12" height="16" rx="6" fill="#2A2A30" />
          <rect x="63" y="133" width="22" height="12" rx="6" fill="#F3EEEA" />
          <rect x="63" y="140" width="22" height="5" rx="2.5" fill="url(#clayOrange)" />
        </motion.g>

        {/* Left arm (gentle swing) */}
        <motion.g
          animate={
            isWalking
              ? { rotate: [16, -16, 16] }
              : isWaving
              ? { rotate: 8 }
              : { rotate: 4 }
          }
          transition={
            isWalking
              ? { duration: 0.44, repeat: Infinity, ease: "easeInOut" }
              : { duration: 0.3 }
          }
          style={{ transformOrigin: "36px 96px" }}
        >
          <rect x="26" y="92" width="14" height="27" rx="7" fill="url(#clayHoodie)" />
          <circle cx="33" cy="120" r="6" fill="url(#claySkin)" />
        </motion.g>

        {/* Charcoal Hoodie Torso */}
        <rect x="32" y="84" width="56" height="44" rx="20" fill="url(#clayHoodie)" />
        {/* Hoodie pocket detail */}
        <rect x="44" y="106" width="32" height="14" rx="7" fill="#17171A" />
        {/* Soft clay specular highlight on hoodie */}
        <ellipse cx="48" cy="94" rx="12" ry="4" fill="rgba(255,255,255,0.14)" />

        {/* Right arm (walks normally, raises & waves cheerfully at arch!) */}
        <motion.g
          animate={
            isWaving
              ? { rotate: [-122, -148, -120, -146, -124] }
              : isWalking
              ? { rotate: [-16, 16, -16] }
              : { rotate: -4 }
          }
          transition={
            isWaving
              ? { duration: 0.9, repeat: Infinity, ease: "easeInOut" }
              : isWalking
              ? { duration: 0.44, repeat: Infinity, ease: "easeInOut" }
              : { duration: 0.3 }
          }
          style={{ transformOrigin: "84px 96px" }}
        >
          <rect x="80" y="92" width="14" height="27" rx="7" fill="url(#clayHoodie)" />
          <circle cx="87" cy="120" r="6.5" fill="url(#claySkin)" />
        </motion.g>

        {/* Bright Orange Scarf */}
        <g>
          {/* Flowing scarf tail */}
          <motion.path
            d="M42 87 C 28 92, 22 104, 24 114 C 31 116, 37 110, 44 96 Z"
            fill="url(#clayOrange)"
            animate={
              isWalking && !reducedMotion
                ? { rotate: [-8, 12, -8] }
                : { rotate: [-3, 4, -3] }
            }
            transition={{
              duration: isWalking ? 0.42 : 1.8,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            style={{ transformOrigin: "42px 88px" }}
          />
          <rect x="33" y="79" width="54" height="16" rx="8" fill="url(#clayOrange)" />
          <ellipse cx="52" cy="83.5" rx="14" ry="2.6" fill="rgba(255,255,255,0.28)" />
        </g>

        {/* Head: Back Bob Hair */}
        <path
          d="M20 56 C 18 22, 40 10, 60 10 C 80 10, 102 22, 100 56 C 101 76, 94 84, 86 84 L 34 84 C 26 84, 19 76, 20 56 Z"
          fill="url(#clayHair)"
        />

        {/* Rounded Face */}
        <ellipse cx="60" cy="56" rx="30" ry="28" fill="url(#claySkin)" />

        {/* Soft rosy cheeks */}
        <ellipse cx="42" cy="64" rx="5.5" ry="3.2" fill="#FF9A76" fillOpacity="0.45" />
        <ellipse cx="78" cy="64" rx="5.5" ry="3.2" fill="#FF9A76" fillOpacity="0.45" />

        {/* Expressive eyes with occasional blink */}
        <motion.g
          animate={
            reducedMotion ? { scaleY: 1 } : { scaleY: [1, 1, 0.1, 1, 1] }
          }
          transition={{
            duration: 3.4,
            repeat: Infinity,
            times: [0, 0.46, 0.5, 0.54, 1],
          }}
          style={{ transformOrigin: "60px 56px" }}
        >
          <ellipse cx="47" cy="55" rx="4.4" ry="5.6" fill="#171717" />
          <circle cx="48.5" cy="53" r="1.8" fill="#FFFFFF" />
          <circle cx="45.8" cy="57.2" r="0.9" fill="#FFFFFF" />

          <ellipse cx="73" cy="55" rx="4.4" ry="5.6" fill="#171717" />
          <circle cx="74.5" cy="53" r="1.8" fill="#FFFFFF" />
          <circle cx="71.8" cy="57.2" r="0.9" fill="#FFFFFF" />
        </motion.g>

        {/* Cheerful smile */}
        <path
          d={isWaving ? "M53 65 Q60 72 67 65" : "M55 66 Q60 70 65 66"}
          fill="none"
          stroke="#9E5640"
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Round Glasses with subtle orange-tinted lenses */}
        <g>
          <circle cx="47" cy="55" r="11.5" fill="url(#orangeLens)" stroke="#171717" strokeWidth="2.8" />
          <circle cx="73" cy="55" r="11.5" fill="url(#orangeLens)" stroke="#171717" strokeWidth="2.8" />
          <path d="M58.5 55 Q60 52.5 61.5 55" fill="none" stroke="#171717" strokeWidth="2.6" strokeLinecap="round" />
          {/* Specular lens glint */}
          <path d="M41 49 L45 46" stroke="rgba(255,255,255,0.65)" strokeWidth="2" strokeLinecap="round" />
          <path d="M67 49 L71 46" stroke="rgba(255,255,255,0.65)" strokeWidth="2" strokeLinecap="round" />
        </g>

        {/* Rounded bob bangs & glossy clay hair highlight */}
        <path
          d="M25 46 C 24 22, 42 12, 60 12 C 78 12, 96 22, 95 46 C 85 35, 76 32, 64 38 C 52 30, 38 34, 25 46 Z"
          fill="url(#clayHair)"
        />
        <path
          d="M41 21 C 50 16, 63 15, 74 19"
          fill="none"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </motion.svg>
    </div>
  );
}
