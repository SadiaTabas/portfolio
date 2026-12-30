"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  Play,
  Pause,
  Compass,
  ArrowRight,
  Download,
  Github,
  Linkedin,
  Mail,
  X,
  ExternalLink,
  Globe,
  CheckCircle2,
  ChevronDown,
} from "lucide-react";
import { createWorld, createTrailCurve, getTerrainHeight } from "@/components/three/scene/createWorld";
import { createCyclist } from "@/components/three/scene/createCyclist";
import { createLandmarks, type PedestalHit } from "@/components/three/scene/createLandmarks";
import { projectsData, type Project } from "@/data/projects";
import { profileData } from "@/data/profile";
import { socialsData } from "@/data/socials";
import ContactForm from "@/components/contact/ContactForm";

const WAYPOINTS = [
  { id: "hero", label: "Home", t: 0.0 },
  { id: "about", label: "About", t: 0.25 },
  { id: "projects", label: "Projects", t: 0.50 },
  { id: "skills", label: "Skills", t: 0.74 },
  { id: "contact", label: "Contact", t: 0.96 },
] as const;

export default function MeadowPortfolio3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const [webglError, setWebglError] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeStop, setActiveStop] = useState(0);
  const [isTouring, setIsTouring] = useState(false);
  const [freeExplore, setFreeExplore] = useState(false);
  const [modalProject, setModalProject] = useState<Project | null>(null);

  // Shared refs read inside the animation loop without causing React re-renders
  const targetTRef = useRef(0);
  const currentTRef = useRef(0);
  const isTouringRef = useRef(false);
  const freeExploreRef = useRef(false);
  const controlsRef = useRef<OrbitControls | null>(null);

  useEffect(() => {
    isTouringRef.current = isTouring;
  }, [isTouring]);

  useEffect(() => {
    freeExploreRef.current = freeExplore;
    if (controlsRef.current) {
      controlsRef.current.enabled = freeExplore;
    }
  }, [freeExplore]);

  // Smooth jump to any trail waypoint
  const jumpTo = useCallback((t: number) => {
    setIsTouring(false);
    setFreeExplore(false);
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (maxScroll > 0) {
      window.scrollTo({ top: t * maxScroll, behavior: "smooth" });
    }
    targetTRef.current = t;
  }, []);

  // Scroll listener -> updates targetT
  useEffect(() => {
    const onScroll = () => {
      if (isTouringRef.current) return;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const t = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
      targetTRef.current = t;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Escape closes project modal
  useEffect(() => {
    if (!modalProject) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalProject(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalProject]);

  // Main Three.js Scene Setup
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const isMobile = width < 768;
    const camera = new THREE.PerspectiveCamera(isMobile ? 62 : 52, width / height, 0.2, 420);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2.08;
    controls.minDistance = 4;
    controls.maxDistance = 48;
    controls.enabled = false;
    controlsRef.current = controls;

    // Build sunlit world, winding trail, cyclist & 5 interactive landmarks
    const curve = createTrailCurve();
    const world = createWorld(scene, curve);
    const cyclist = createCyclist();
    scene.add(cyclist.root);

    const featured = projectsData.slice(0, 3);
    const landmarks = createLandmarks(scene, curve, featured);

    // Raycasting for clickable 3D project pedestals
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const hitMeshes = landmarks.pedestalHits.flatMap((h: PedestalHit) => {
      const list: { obj: THREE.Object3D; id: string }[] = [];
      h.mesh.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          list.push({ obj: child, id: h.projectId });
        }
      });
      return list;
    });

    const onPointerDown = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const intersects = raycaster.intersectObjects(hitMeshes.map((m) => m.obj), false);
      if (intersects.length > 0) {
        const hit = hitMeshes.find((m) => m.obj === intersects[0].object);
        if (hit) {
          const found = projectsData.find((p) => p.id === hit.id);
          if (found) setModalProject(found);
        }
      }
    };

    const onPointerMove = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitMeshes.map((m) => m.obj), false);
      renderer.domElement.style.cursor = hits.length > 0 ? "pointer" : freeExploreRef.current ? "grab" : "default";
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.fov = w < 768 ? 62 : 52;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    // Animation loop
    let animId = 0;
    let lastStop = -1;
    let lastUiUpdate = 0;
    const clock = new THREE.Clock();
    const desiredCamPos = new THREE.Vector3();
    const desiredLook = new THREE.Vector3();
    const camLook = new THREE.Vector3(0, 2, 20);

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Guided Auto-Tour gently drives scroll & cyclist forward
      if (isTouringRef.current && !freeExploreRef.current) {
        targetTRef.current += 0.00085;
        if (targetTRef.current >= 1) {
          targetTRef.current = 1;
          setIsTouring(false);
        }
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        window.scrollTo({ top: targetTRef.current * maxScroll });
      }

      const prevT = currentTRef.current;
      currentTRef.current = THREE.MathUtils.lerp(currentTRef.current, targetTRef.current, 0.065);
      const t = THREE.MathUtils.clamp(currentTRef.current, 0, 1);
      const velocity = (t - prevT) * 180;

      // Place cyclist on the winding trail
      const pos = curve.getPoint(t);
      const tan = curve.getTangent(t);
      const aheadTan = curve.getTangent(Math.min(1, t + 0.03));
      const turnLean = (aheadTan.x - tan.x) * 4.5;

      cyclist.root.position.set(pos.x, getTerrainHeight(pos.x, pos.z) + 0.1, pos.z);
      cyclist.root.lookAt(pos.x + tan.x * 4, pos.y + tan.y * 4, pos.z + tan.z * 4);
      // Note: procedural bike faces -Z, rotate 180° around Y to align forward along trail
      cyclist.root.rotateY(Math.PI);

      // Slow to a gentle idle stop at Sunset Pavilion (t > 0.94)
      const speedFactor = t > 0.94 ? 0.15 : Math.max(0.55, Math.abs(velocity));
      cyclist.update(elapsed, speedFactor, turnLean);

      world.update(elapsed);
      landmarks.update(elapsed);

      // Camera follows behind and slightly beside cyclist unless Free Explore is active
      if (!freeExploreRef.current) {
        const right = new THREE.Vector3(-tan.z, 0, tan.x).normalize();
        const mobileScale = window.innerWidth < 768 ? 1.32 : 1.0;
        desiredCamPos
          .copy(pos)
          .addScaledVector(tan, -7.8 * mobileScale)
          .addScaledVector(right, 2.3 * mobileScale);
        desiredCamPos.y = Math.max(getTerrainHeight(desiredCamPos.x, desiredCamPos.z) + 2.8, pos.y + 3.4 * mobileScale);

        desiredLook.copy(pos).addScaledVector(tan, 4.5);
        desiredLook.y = pos.y + 1.6;

        camera.position.lerp(desiredCamPos, 0.07);
        camLook.lerp(desiredLook, 0.08);
        camera.lookAt(camLook);
        controls.target.copy(camLook);
      } else {
        controls.update();
      }

      renderer.render(scene, camera);

      // Throttle React state updates (~10 fps) for silky performance
      if (elapsed - lastUiUpdate > 0.1) {
        lastUiUpdate = elapsed;
        setProgress(t);
        const stopIdx =
          t < 0.14 ? 0 : t < 0.37 ? 1 : t < 0.62 ? 2 : t < 0.85 ? 3 : 4;
        if (stopIdx !== lastStop) {
          lastStop = stopIdx;
          setActiveStop(stopIdx);
        }
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      controls.dispose();
      renderer.dispose();
    };
  }, []);

  const featuredProjects = projectsData.slice(0, 3);
  const primaryCv = profileData.cvDownloads[0];

  if (webglError) {
    return (
      <div className="min-h-screen bg-[#F3EEEA] flex items-center justify-center p-6 text-center">
        <div className="max-w-lg bg-white rounded-3xl p-8 border border-[#DDD5CC] shadow-lg">
          <h1 className="editorial-heading text-3xl text-[#171717] mb-3">
            TABASSUM AKTAR <span className="text-[#FF8500]">SADIA</span>
          </h1>
          <p className="text-sm text-[#555555] mb-6">
            WebGL is unavailable on this device, so the 3D meadow tour is disabled. Browse all sections below.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/projects" className="px-5 py-2.5 rounded-full bg-[#171717] text-white text-xs font-bold uppercase">
              Projects
            </Link>
            <Link href="/about" className="px-5 py-2.5 rounded-full bg-[#FF8500] text-white text-xs font-bold uppercase">
              About
            </Link>
            <Link href="/contact" className="px-5 py-2.5 rounded-full bg-[#E8E2DC] text-[#171717] text-xs font-bold uppercase">
              Contact
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={trackRef} className="relative w-full" style={{ height: "520vh" }}>
      {/* Fixed Full-Viewport 3D Meadow Canvas */}
      <div
        ref={containerRef}
        className="fixed inset-0 w-full h-full z-0"
        aria-label="Interactive 3D sunlit meadow portfolio scene"
      />

      {/* Minimal Quick-Jump Top Navbar */}
      <header className="fixed top-0 left-0 right-0 z-30 bg-[#F3EEEA]/75 backdrop-blur-md border-b border-white/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => jumpTo(0)}
            className="flex items-center gap-2.5 group shrink-0"
            aria-label="Jump to Home"
          >
            <span className="w-8 h-8 rounded-full bg-[#FF8500] text-white font-black text-xs flex items-center justify-center shadow-sm">
              TS
            </span>
            <span className="font-extrabold text-xs sm:text-sm tracking-tight text-[#171717] hidden sm:inline">
              TABASSUM AKTAR SADIA
            </span>
          </button>

          <nav className="flex items-center gap-0.5 sm:gap-2" aria-label="3D tour quick jump">
            {WAYPOINTS.map((wp, idx) => (
              <button
                key={wp.id}
                type="button"
                onClick={() => jumpTo(wp.t)}
                className={`px-2 sm:px-3 py-1.5 rounded-full text-[10px] sm:text-[11px] font-bold uppercase tracking-wide sm:tracking-wider transition-colors whitespace-nowrap ${
                  activeStop === idx
                    ? "bg-[#FF8500] text-white shadow-sm"
                    : "text-[#171717] hover:bg-white/60"
                }`}
              >
                {wp.label}
              </button>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2 shrink-0">
            <Link
              href="/experience"
              className="text-[11px] font-bold uppercase tracking-wider text-[#171717] hover:text-[#FF8500] px-2 py-1"
            >
              Experience
            </Link>
            <Link
              href="/education"
              className="text-[11px] font-bold uppercase tracking-wider text-[#171717] hover:text-[#FF8500] px-2 py-1"
            >
              Education
            </Link>
            <a
              href={primaryCv.path}
              download={primaryCv.fileName}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#171717] hover:bg-[#FF8500] text-white text-[11px] font-bold uppercase tracking-wider transition-colors"
            >
              <Download className="w-3 h-3" />
              <span>CV</span>
            </a>
          </div>
        </div>
      </header>

      {/* Bottom Trail Progress & Free Explore Toggle */}
      <div className="fixed bottom-4 left-4 right-4 z-30 flex items-center justify-between gap-3 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2 bg-white/75 backdrop-blur-md border border-white/60 rounded-full px-3 py-2 shadow-lg">
          <button
            type="button"
            onClick={() => {
              setFreeExplore(false);
              setIsTouring((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF8500] hover:bg-[#E67700] text-white text-[11px] font-extrabold uppercase tracking-wider transition-colors"
          >
            {isTouring ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>{isTouring ? "Pause" : "Tour"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsTouring(false);
              setFreeExplore((v) => !v);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider transition-colors ${
              freeExplore
                ? "bg-[#171717] text-white"
                : "bg-white/80 text-[#171717] hover:bg-white"
            }`}
          >
            <Compass className="w-3 h-3" />
            <span>{freeExplore ? "Exit Explore" : "Free Explore"}</span>
          </button>
        </div>

        <div className="hidden sm:flex items-center gap-2.5 bg-white/75 backdrop-blur-md border border-white/60 rounded-full px-4 py-2 shadow-lg">
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#171717]">
            {WAYPOINTS[activeStop].label}
          </span>
          <div className="w-28 h-1.5 rounded-full bg-[#171717]/15 overflow-hidden">
            <div
              className="h-full bg-[#FF8500] rounded-full transition-all duration-150"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>
          <span className="text-[10px] font-mono font-bold text-[#FF8500] w-8 text-right">
            {Math.round(progress * 100)}%
          </span>
        </div>
      </div>

      {/* Stop-Synchronized Glassmorphism Overlays */}
      <div className="fixed inset-x-0 top-16 sm:top-20 bottom-16 z-20 pointer-events-none flex items-start sm:items-center justify-start px-4 sm:px-8 lg:px-12 pt-4 sm:pt-0">
        {/* STOP 0: HERO */}
        {activeStop === 0 && !freeExplore && (
          <div className="pointer-events-auto max-w-md bg-[#FFFDF9]/90 backdrop-blur-md border border-white rounded-3xl p-6 sm:p-7 shadow-2xl">
            <span className="inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-widest text-[#FF8500] mb-2">
              <span className="w-2 h-2 rounded-full bg-[#FF8500]" />
              Full-Stack Developer · AIUB Graduate
            </span>
            <h1 className="editorial-heading text-3xl sm:text-4xl text-[#171717] mb-3">
              TABASSUM AKTAR <span className="text-[#FF8500]">SADIA.</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#333333] leading-relaxed mb-5">
              I&apos;m a Computer Science and Engineering graduate from AIUB with hands-on experience building full-stack web apps, backend APIs, and quality-tested software.
            </p>
            <div className="flex flex-wrap gap-2 mb-4">
              <button
                type="button"
                onClick={() => {
                  setFreeExplore(false);
                  setIsTouring(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#FF8500] hover:bg-[#E67700] text-white text-xs font-extrabold uppercase tracking-wider shadow-md transition-colors"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Start Guided Tour</span>
              </button>
              <button
                type="button"
                onClick={() => setFreeExplore(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#171717] hover:bg-[#333333] text-white text-xs font-bold uppercase tracking-wider transition-colors"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Free Explore</span>
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#171717]/10">
              <a
                href={socialsData.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/85 text-[11px] font-bold text-[#171717] hover:bg-[#171717] hover:text-white transition-colors"
              >
                <Github className="w-3.5 h-3.5" /> GitHub
              </a>
              <a
                href={socialsData.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/85 text-[11px] font-bold text-[#171717] hover:bg-[#0A66C2] hover:text-white transition-colors"
              >
                <Linkedin className="w-3.5 h-3.5" /> LinkedIn
              </a>
              <a
                href={`mailto:${socialsData.email}`}
                aria-label="Email"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/85 text-[11px] font-bold text-[#171717] hover:bg-[#FF8500] hover:text-white transition-colors"
              >
                <Mail className="w-3.5 h-3.5" /> Email
              </a>
            </div>
            <p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-[#666666] flex items-center gap-1">
              <ChevronDown className="w-3.5 h-3.5 text-[#FF8500]" />
              Scroll to ride the trail
            </p>
          </div>
        )}

        {/* STOP 1: ABOUT */}
        {activeStop === 1 && !freeExplore && (
          <div className="pointer-events-auto max-w-md bg-[#FFFDF9]/90 backdrop-blur-md border border-white rounded-3xl p-6 sm:p-7 shadow-2xl">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#FF8500] block mb-1.5">
              02 · HILLTOP OVERLOOK
            </span>
            <h2 className="editorial-heading text-2xl sm:text-3xl text-[#171717] mb-3">
              ABOUT <span className="text-[#FF8500]">ME.</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#333333] leading-relaxed mb-4">
              Computer Science and Engineering graduate from American International University-Bangladesh (AIUB, CGPA 3.97 / 4.00). During my completed internship at Dcastalia Limited (September – December 2026), I contributed to 5+ production client projects across Next.js, Laravel, APIs, SEO, and QA testing.
            </p>
            <div className="grid grid-cols-3 gap-2 mb-4 text-center">
              <div className="bg-white/85 rounded-xl p-2">
                <span className="text-lg font-black text-[#171717] block">5+</span>
                <span className="text-[9px] font-bold uppercase text-[#666666]">Client Projects</span>
              </div>
              <div className="bg-white/85 rounded-xl p-2">
                <span className="text-lg font-black text-[#171717] block">3.97</span>
                <span className="text-[9px] font-bold uppercase text-[#666666]">AIUB CGPA</span>
              </div>
              <div className="bg-white/85 rounded-xl p-2">
                <span className="text-lg font-black text-[#FF8500] block">{projectsData.length}</span>
                <span className="text-[9px] font-bold uppercase text-[#666666]">Total Work</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/about" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#171717] hover:bg-[#FF8500] text-white text-[11px] font-bold uppercase tracking-wider transition-colors">
                Full Bio <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link href="/experience" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#171717] border border-[#DDD5CC] hover:border-[#FF8500] text-[11px] font-bold uppercase tracking-wider transition-colors">
                Experience
              </Link>
            </div>
          </div>
        )}

        {/* STOP 2: PROJECTS */}
        {activeStop === 2 && !freeExplore && (
          <div className="pointer-events-auto max-w-md bg-[#FFFDF9]/90 backdrop-blur-md border border-white rounded-3xl p-6 sm:p-7 shadow-2xl">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#FF8500] block mb-1.5">
              03 · GALLERY MEADOW
            </span>
            <h2 className="editorial-heading text-2xl sm:text-3xl text-[#171717] mb-2">
              FEATURED <span className="text-[#FF8500]">PROJECTS.</span>
            </h2>
            <p className="text-xs text-[#444444] mb-4">
              Click any floating 3D pedestal in the meadow — or pick a project below — to inspect details and live links.
            </p>
            <div className="space-y-2 mb-4">
              {featuredProjects.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setModalProject(p)}
                  className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white/90 hover:bg-[#171717] text-[#171717] hover:text-white border border-[#E3DDD6] transition-colors text-left group"
                >
                  <span className="text-xs font-bold truncate">{p.title}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#FF8500] shrink-0" />
                </button>
              ))}
            </div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FF8500] hover:bg-[#E67700] text-white text-[11px] font-extrabold uppercase tracking-wider transition-colors"
            >
              Browse All {projectsData.length} Projects <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* STOP 3: SKILLS */}
        {activeStop === 3 && !freeExplore && (
          <div className="pointer-events-auto max-w-md bg-[#FFFDF9]/90 backdrop-blur-md border border-white rounded-3xl p-6 sm:p-7 shadow-2xl">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#FF8500] block mb-1.5">
              04 · SKILLS WINDMILL
            </span>
            <h2 className="editorial-heading text-2xl sm:text-3xl text-[#171717] mb-3">
              TECHNICAL <span className="text-[#FF8500]">TOOLKIT.</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#333333] leading-relaxed mb-4">
              Full-stack engineering across modern frontends, RESTful backend APIs, relational databases, technical SEO, and automated software testing.
            </p>
            <div className="flex flex-wrap gap-1.5 mb-5">
              {["Next.js", "React", "TypeScript", "Laravel", "NestJS", "ASP.NET Core", "PostgreSQL", "MySQL", "Selenium IDE", "OWASP ZAP"].map((s) => (
                <span key={s} className="px-2.5 py-1 rounded-full bg-white/90 border border-[#DDD5CC] text-[11px] font-bold text-[#171717]">
                  {s}
                </span>
              ))}
            </div>
            <Link
              href="/skills"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#171717] hover:bg-[#FF8500] text-white text-[11px] font-bold uppercase tracking-wider transition-colors"
            >
              Explore Full Skills <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* STOP 4: CONTACT */}
        {activeStop === 4 && !freeExplore && (
          <div className="pointer-events-auto max-w-lg w-full max-h-[76vh] overflow-y-auto rounded-3xl shadow-2xl">
            <ContactForm />
          </div>
        )}
      </div>

      {/* Project Detail Modal (opened by clicking 3D pedestals or project buttons) */}
      {modalProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setModalProject(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-white rounded-3xl max-w-xl w-full max-h-[86vh] overflow-y-auto shadow-2xl border border-[#E3DDD6]"
            onClick={(e) => e.stopPropagation()}
          >
            {modalProject.image && (
              <div className="relative aspect-[16/9] w-full bg-[#171717] overflow-hidden">
                <img
                  src={modalProject.image}
                  alt={modalProject.title}
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#171717]/90 via-transparent to-[#171717]/30" />
                <button
                  type="button"
                  onClick={() => setModalProject(null)}
                  className="absolute top-3 right-3 p-2 rounded-full bg-black/50 hover:bg-[#FF8500] text-white transition-colors"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="absolute bottom-4 left-5 right-5">
                  <h3 className="text-xl font-extrabold text-white">{modalProject.title}</h3>
                  <p className="text-xs text-[#FF8500]">{modalProject.subtitle}</p>
                </div>
              </div>
            )}
            <div className="p-6 space-y-4">
              <p className="text-sm text-[#444444] leading-relaxed">{modalProject.longDescription}</p>
              <div className="flex flex-wrap gap-1.5">
                {modalProject.technologies.map((t) => (
                  <span key={t} className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#F3EEEA] text-[#171717]">
                    {t}
                  </span>
                ))}
              </div>
              <ul className="space-y-1.5">
                {modalProject.features.slice(0, 5).map((f) => (
                  <li key={f} className="flex items-start gap-2 text-xs text-[#444444]">
                    <CheckCircle2 className="w-4 h-4 text-[#FF8500] shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-4 border-t border-[#F0EBE5] flex flex-wrap gap-2.5">
                {modalProject.liveUrl && modalProject.liveVerified && (
                  <a
                    href={modalProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FF8500] hover:bg-[#E67700] text-white text-xs font-bold uppercase tracking-wider"
                  >
                    <Globe className="w-3.5 h-3.5" /> Live Site <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {modalProject.githubUrl?.trim() && (
                  <a
                    href={modalProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#171717] hover:bg-[#FF8500] text-white text-xs font-bold uppercase tracking-wider"
                  >
                    <Github className="w-3.5 h-3.5" /> GitHub
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
