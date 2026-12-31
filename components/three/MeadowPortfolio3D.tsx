"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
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
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Menu,
  Volume2,
  VolumeX,
} from "lucide-react";
import { createWorld, createTrailCurve, getTerrainHeight, type BreezeState } from "@/components/three/scene/createWorld";
import { createCyclist } from "@/components/three/scene/createCyclist";
import { createLandmarks, type PedestalHit } from "@/components/three/scene/createLandmarks";
import { createAmbientAudio, type AmbientAudioController } from "@/components/three/scene/ambientAudio";
import { projectsData, type Project } from "@/data/projects";
import { profileData } from "@/data/profile";
import { socialsData } from "@/data/socials";
import ContactForm from "@/components/contact/ContactForm";

const WAYPOINTS = [
  { id: "hero", label: "Home", t: 0.0 },
  { id: "about", label: "About", t: 0.25 },
  { id: "projects", label: "Projects", t: 0.5 },
  { id: "skills", label: "Skills", t: 0.74 },
  { id: "contact", label: "Contact", t: 0.96 },
] as const;

type InputKey = "forward" | "backward" | "left" | "right";

export default function MeadowPortfolio3D() {
  const containerRef = useRef<HTMLDivElement>(null);

  const [webglError, setWebglError] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeStop, setActiveStop] = useState(0);
  const [isTouring, setIsTouring] = useState(false);
  const [freeExplore, setFreeExplore] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [modalProject, setModalProject] = useState<Project | null>(null);
  const audioRef = useRef<AmbientAudioController | null>(null);
  const musicEnabledRef = useRef(true);

  // Shared animation-loop refs (avoid React re-renders per frame)
  const targetTRef = useRef(0);
  const currentTRef = useRef(0);
  const isTouringRef = useRef(false);
  const freeExploreRef = useRef(false);
  const jumpAnimRef = useRef<{
    active: boolean;
    startT: number;
    endT: number;
    elapsed: number;
    duration: number;
    destStop: number;
  }>({ active: false, startT: 0, endT: 0, elapsed: 0, duration: 1, destStop: 0 });
  const explorePosRef = useRef(new THREE.Vector3(0, 0, 34));
  const exploreYawRef = useRef(0);
  const exploreSpeedRef = useRef(0);
  const inputsRef = useRef<Record<InputKey, boolean>>({
    forward: false,
    backward: false,
    left: false,
    right: false,
  });

  const resetInputs = useCallback(() => {
    inputsRef.current = { forward: false, backward: false, left: false, right: false };
    exploreSpeedRef.current = 0;
  }, []);

  useEffect(() => {
    isTouringRef.current = isTouring;
  }, [isTouring]);

  // Initialize ambient music controller (ON by default, safe autoplay unlock + tab visibility)
  useEffect(() => {
    const ctrl = createAmbientAudio("/audio/meadow-breeze.mp3");
    audioRef.current = ctrl;

    let shouldPlay = true;
    try {
      const saved = window.localStorage.getItem("portfolio_music_enabled");
      if (saved === "false") shouldPlay = false;
    } catch {}

    musicEnabledRef.current = shouldPlay;
    setMusicEnabled(shouldPlay);

    const removeUnlockListeners = () => {
      window.removeEventListener("pointerdown", unlockOnFirstGesture);
      window.removeEventListener("keydown", unlockOnFirstGesture);
      window.removeEventListener("touchstart", unlockOnFirstGesture);
      window.removeEventListener("click", unlockOnFirstGesture);
    };

    const unlockOnFirstGesture = (ev: Event) => {
      // Do not auto-start if user just clicked the mute toggle button itself
      const target = ev.target as HTMLElement | null;
      if (target?.closest?.('button[aria-label*="background music"]')) {
        removeUnlockListeners();
        return;
      }
      removeUnlockListeners();
      if (musicEnabledRef.current && !document.hidden) {
        void ctrl.play().catch(() => {});
      }
    };

    if (shouldPlay) {
      // Attempt immediately (silently falls back to first gesture if blocked by autoplay policy)
      void ctrl.play().catch(() => {});
      window.addEventListener("pointerdown", unlockOnFirstGesture, { passive: true, once: true });
      window.addEventListener("keydown", unlockOnFirstGesture, { passive: true, once: true });
      window.addEventListener("touchstart", unlockOnFirstGesture, { passive: true, once: true });
      window.addEventListener("click", unlockOnFirstGesture, { passive: true, once: true });
    }

    const onVisibilityChange = () => {
      if (document.hidden) {
        ctrl.pause();
      } else if (musicEnabledRef.current) {
        void ctrl.play().catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      removeUnlockListeners();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      ctrl.dispose();
      audioRef.current = null;
    };
  }, []);

  const toggleMusic = useCallback(async () => {
    const ctrl = audioRef.current;
    if (!ctrl) return;
    if (musicEnabledRef.current) {
      musicEnabledRef.current = false;
      ctrl.pause();
      setMusicEnabled(false);
      try { window.localStorage.setItem("portfolio_music_enabled", "false"); } catch {}
    } else {
      musicEnabledRef.current = true;
      setMusicEnabled(true);
      try { window.localStorage.setItem("portfolio_music_enabled", "true"); } catch {}
      await ctrl.play().catch(() => {});
    }
  }, []);

  useEffect(() => {
    freeExploreRef.current = freeExplore;
    if (!freeExplore) resetInputs();
  }, [freeExplore, resetInputs]);

  // Close mobile drawer on Escape and prevent background scroll while open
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

  // Single continuous eased quick-jump (power2.inOut, zero scroll conflict!)
  const jumpTo = useCallback(
    (t: number) => {
      setIsTouring(false);
      isTouringRef.current = false;
      setFreeExplore(false);
      freeExploreRef.current = false;
      resetInputs();
      const clamped = THREE.MathUtils.clamp(t, 0, 1);
      const startT = currentTRef.current;
      const dist = Math.abs(clamped - startT);
      const destStop =
        clamped < 0.14 ? 0 : clamped < 0.37 ? 1 : clamped < 0.62 ? 2 : clamped < 0.85 ? 3 : 4;

      if (dist < 0.004) {
        jumpAnimRef.current.active = false;
        currentTRef.current = clamped;
        targetTRef.current = clamped;
        setActiveStop(destStop);
        setProgress(clamped);
        return;
      }

      const duration = THREE.MathUtils.clamp(dist * 2.4, 0.85, 1.8);
      jumpAnimRef.current = {
        active: true,
        startT,
        endT: clamped,
        elapsed: 0,
        duration,
        destStop,
      };
      targetTRef.current = clamped;
    },
    [resetInputs]
  );

  const toggleFreeExplore = useCallback(() => {
    jumpAnimRef.current.active = false;
    setIsTouring(false);
    setFreeExplore((prev) => {
      if (prev) resetInputs();
      return !prev;
    });
  }, [resetInputs]);

  const setPadInput = useCallback((key: InputKey, pressed: boolean) => {
    inputsRef.current[key] = pressed;
  }, []);

  const brakeAndCenter = useCallback(() => {
    resetInputs();
    // Gently re-center behind cyclist
    exploreSpeedRef.current = 0;
  }, [resetInputs]);

  // Scroll + user interruption listeners (cancels auto-tour & quick-jump immediately!)
  useEffect(() => {
    const cancelTour = () => {
      if (isTouringRef.current) setIsTouring(false);
      if (jumpAnimRef.current.active) {
        jumpAnimRef.current.active = false;
        targetTRef.current = currentTRef.current;
      }
    };

    const onScroll = () => {
      if (isTouringRef.current || freeExploreRef.current || jumpAnimRef.current.active) return;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const t = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
      targetTRef.current = t;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (freeExploreRef.current) {
        const gameKeys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "];
        if (gameKeys.includes(e.key)) e.preventDefault();
        const k = e.key.toLowerCase();
        if (k === "w" || e.key === "ArrowUp") inputsRef.current.forward = true;
        if (k === "s" || e.key === "ArrowDown") inputsRef.current.backward = true;
        if (k === "a" || e.key === "ArrowLeft") inputsRef.current.left = true;
        if (k === "d" || e.key === "ArrowRight") inputsRef.current.right = true;
        if (e.key === " ") resetInputs();
        return;
      }
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", " "].includes(e.key)) {
        cancelTour();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === "w" || e.key === "ArrowUp") inputsRef.current.forward = false;
      if (k === "s" || e.key === "ArrowDown") inputsRef.current.backward = false;
      if (k === "a" || e.key === "ArrowLeft") inputsRef.current.left = false;
      if (k === "d" || e.key === "ArrowRight") inputsRef.current.right = false;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", cancelTour, { passive: true });
    window.addEventListener("touchstart", cancelTour, { passive: true });
    window.addEventListener("keydown", onKeyDown, { passive: false });
    window.addEventListener("keyup", onKeyUp);
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", cancelTour);
      window.removeEventListener("touchstart", cancelTour);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [resetInputs]);

  // Escape closes project modal
  useEffect(() => {
    if (!modalProject) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalProject(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalProject]);

  // Main Three.js Scene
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
    const isMobile = width < 768;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.98;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(isMobile ? 62 : 50, width / height, 0.2, 420);

    // Lightweight procedural PMREM environment map for realistic metallic/glass reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color("#C9E0F2");
    const envGround = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 40),
      new THREE.MeshBasicMaterial({ color: "#68824B" })
    );
    envGround.rotation.x = -Math.PI / 2;
    envGround.position.y = -4;
    envScene.add(envGround);
    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.42;

    // Very subtle Bloom post-processing (desktop & motion-enabled only — zero blowout)
    let composer: EffectComposer | null = null;
    if (!isMobile && !prefersReducedMotion) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      composer.addPass(
        new UnrealBloomPass(new THREE.Vector2(width, height), 0.06, 0.3, 0.98)
      );
      composer.addPass(new OutputPass());
    }

    const curve = createTrailCurve();
    const world = createWorld(scene, curve);
    const cyclist = createCyclist();
    scene.add(cyclist.root);

    // Initialize free-explore position from trail start
    const startPt = curve.getPoint(0);
    const startTan = curve.getTangent(0);
    explorePosRef.current.set(startPt.x, getTerrainHeight(startPt.x, startPt.z) + 0.1, startPt.z);
    exploreYawRef.current = Math.atan2(startTan.x, startTan.z);

    // Set initial camera behind cyclist cleanly (no pillar blocking on first frame!)
    const initRight = new THREE.Vector3(-startTan.z, 0, startTan.x).normalize();
    camera.position
      .copy(startPt)
      .addScaledVector(startTan, -7.8)
      .addScaledVector(initRight, 2.2);
    camera.position.y = Math.max(getTerrainHeight(camera.position.x, camera.position.z) + 2.8, startPt.y + 3.4);

    const featured = projectsData.slice(0, 3);
    const landmarks = createLandmarks(scene, curve, featured);

    // Raycast clickable 3D project pedestals
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const hitMeshes = landmarks.pedestalHits.flatMap((h: PedestalHit) => {
      const list: { obj: THREE.Object3D; id: string }[] = [];
      h.mesh.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) list.push({ obj: child, id: h.projectId });
      });
      return list;
    });

    const onPointerDown = (ev: PointerEvent) => {
      if (isTouringRef.current) setIsTouring(false);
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
      renderer.domElement.style.cursor = hits.length > 0 ? "pointer" : "default";
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.fov = w < 768 ? 62 : 50;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (composer) composer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let animId = 0;
    let lastStop = -1;
    let lastUiUpdate = 0;
    const clock = new THREE.Clock();
    const desiredCamPos = new THREE.Vector3();
    const desiredLook = new THREE.Vector3();
    const camLook = new THREE.Vector3(startPt.x, startPt.y + 1.6, startPt.z - 5);

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const delta = Math.min(0.05, clock.getDelta());
      const elapsed = clock.elapsedTime;

      let speedFactor = 0;
      let turnLean = 0;

      if (freeExploreRef.current) {
        // Real Free Explore game controls (WASD / Arrows / on-screen pad)
        const inp = inputsRef.current;
        const accel = (inp.forward ? 1 : 0) - (inp.backward ? 1 : 0);
        const steer = (inp.left ? 1 : 0) - (inp.right ? 1 : 0);

        const maxSpeed = 12.5;
        if (accel !== 0) {
          exploreSpeedRef.current = THREE.MathUtils.clamp(
            exploreSpeedRef.current + accel * 24 * delta,
            -maxSpeed * 0.55,
            maxSpeed
          );
        } else {
          exploreSpeedRef.current *= Math.pow(0.04, delta);
          if (Math.abs(exploreSpeedRef.current) < 0.04) exploreSpeedRef.current = 0;
        }

        if (steer !== 0) {
          exploreYawRef.current += steer * 1.9 * delta;
          turnLean = -steer * 1.1;
        }

        const forwardX = Math.sin(exploreYawRef.current);
        const forwardZ = Math.cos(exploreYawRef.current);
        const nextX = THREE.MathUtils.clamp(explorePosRef.current.x + forwardX * exploreSpeedRef.current * delta, -68, 68);
        const nextZ = THREE.MathUtils.clamp(explorePosRef.current.z + forwardZ * exploreSpeedRef.current * delta, -94, 46);
        const groundY = getTerrainHeight(nextX, nextZ) + 0.1;

        explorePosRef.current.set(nextX, groundY, nextZ);
        cyclist.root.position.copy(explorePosRef.current);
        cyclist.root.rotation.set(0, exploreYawRef.current + Math.PI, 0);

        speedFactor = exploreSpeedRef.current * 0.28;

        // Smooth chase camera behind cyclist in Free Explore
        const mobileScale = window.innerWidth < 768 ? 1.3 : 1.0;
        desiredCamPos.set(
          nextX - forwardX * 7.6 * mobileScale,
          groundY + 3.5 * mobileScale,
          nextZ - forwardZ * 7.6 * mobileScale
        );
        desiredLook.set(nextX + forwardX * 4.2, groundY + 1.5, nextZ + forwardZ * 4.2);

        if (camera.position.distanceTo(desiredCamPos) > 0.005) {
          camera.position.lerp(desiredCamPos, 0.09);
        } else {
          camera.position.copy(desiredCamPos);
        }
        camLook.lerp(desiredLook, 0.11);
        camera.lookAt(camLook);
      } else {
        // Guided Auto-Tour, Single-Tween Quick-Jump, or Scroll-driven spline mode ([0, 1])
        const prevT = currentTRef.current;
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

        if (jumpAnimRef.current.active) {
          const j = jumpAnimRef.current;
          j.elapsed += delta;
          const u = THREE.MathUtils.clamp(j.elapsed / j.duration, 0, 1);
          // Smooth power2.inOut ease
          const eased = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
          const nextT = THREE.MathUtils.clamp(THREE.MathUtils.lerp(j.startT, j.endT, eased), 0, 1);
          currentTRef.current = nextT;
          targetTRef.current = j.endT;
          window.scrollTo({ top: nextT * maxScroll, behavior: "instant" });

          if (u >= 1 || Math.abs(nextT - j.endT) < 0.004) {
            currentTRef.current = j.endT;
            j.active = false;
            window.scrollTo({ top: j.endT * maxScroll, behavior: "instant" });
            setActiveStop(j.destStop);
            setProgress(j.endT);
          }
        } else {
          if (isTouringRef.current) {
            targetTRef.current = THREE.MathUtils.clamp(targetTRef.current + delta * 0.055, 0, 1);
            if (targetTRef.current >= 0.995) {
              targetTRef.current = 1;
              isTouringRef.current = false;
              setIsTouring(false);
            }
            window.scrollTo({ top: targetTRef.current * maxScroll, behavior: "instant" });
          }

          const diffT = targetTRef.current - prevT;
          if (Math.abs(diffT) < 0.0005) {
            currentTRef.current = targetTRef.current;
          } else {
            currentTRef.current = THREE.MathUtils.clamp(
              THREE.MathUtils.lerp(prevT, targetTRef.current, 0.075),
              0,
              1
            );
          }
        }

        const t = currentTRef.current;
        // Actual smoothed spline velocity drives wheel spin, pedaling & scarf/hair sway
        const splineVelocity = Math.abs(t - prevT) / Math.max(delta, 0.001);
        const pos = curve.getPoint(t);
        const tan = curve.getTangent(t);
        const aheadTan = curve.getTangent(Math.min(1, t + 0.03));
        turnLean = (aheadTan.x - tan.x) * 4.5;

        const groundY = getTerrainHeight(pos.x, pos.z) + 0.1;
        cyclist.root.position.set(pos.x, groundY, pos.z);
        cyclist.root.lookAt(pos.x + tan.x * 4, pos.y + tan.y * 4, pos.z + tan.z * 4);
        cyclist.root.rotateY(Math.PI);

        // Sync Free Explore starting pose so switching feels seamless
        explorePosRef.current.set(pos.x, groundY, pos.z);
        exploreYawRef.current = Math.atan2(tan.x, tan.z);

        speedFactor = t >= 0.995 && splineVelocity < 0.01 ? 0.0 : THREE.MathUtils.clamp(splineVelocity * 5.2, 0.0, 3.6);

        const right = new THREE.Vector3(-tan.z, 0, tan.x).normalize();
        const isPortrait = window.innerWidth / Math.max(1, window.innerHeight) < 1;
        const mobileScale = isPortrait ? 1.48 : 1.0;
        desiredCamPos
          .copy(pos)
          .addScaledVector(tan, -7.8 * mobileScale)
          .addScaledVector(right, isPortrait ? 0.5 : 2.2);
        desiredCamPos.y = Math.max(
          getTerrainHeight(desiredCamPos.x, desiredCamPos.z) + 2.6,
          pos.y + (isPortrait ? 3.2 : 3.4)
        );

        desiredLook.copy(pos).addScaledVector(tan, isPortrait ? 5.2 : 4.5);
        desiredLook.y = pos.y + (isPortrait ? 3.35 : 1.5);

        // Deadband threshold prevents micro-jitter / bounce at Contact 100%
        if (camera.position.distanceTo(desiredCamPos) < 0.005) {
          camera.position.copy(desiredCamPos);
        } else {
          camera.position.lerp(desiredCamPos, 0.08);
        }
        if (camLook.distanceTo(desiredLook) < 0.005) {
          camLook.copy(desiredLook);
        } else {
          camLook.lerp(desiredLook, 0.09);
        }
        camera.lookAt(camLook);
      }

      // Shared slow breeze (bataas) gust cycle every ~9s breathing across flowers & cyclist
      const gust = prefersReducedMotion ? 0 : Math.pow(Math.max(0, Math.sin(elapsed * 0.68)), 2);
      const breeze: BreezeState = {
        time: elapsed,
        strength: prefersReducedMotion ? 0 : 1.0,
        gust,
      };
      cyclist.update(elapsed, speedFactor, turnLean, gust);
      world.update(elapsed, breeze);
      landmarks.update(elapsed);
      if (composer) composer.render();
      else renderer.render(scene, camera);

      if (elapsed - lastUiUpdate > 0.1) {
        lastUiUpdate = elapsed;
        const t = THREE.MathUtils.clamp(currentTRef.current, 0, 1);
        setProgress(t);
        // Suppress intermediate stop card pop-ups while a quick-jump tween is in flight
        if (!jumpAnimRef.current.active) {
          const stopIdx = t < 0.14 ? 0 : t < 0.37 ? 1 : t < 0.62 ? 2 : t < 0.85 ? 3 : 4;
          if (stopIdx !== lastStop) {
            lastStop = stopIdx;
            setActiveStop(stopIdx);
          }
        }
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      if (composer) composer.dispose();
      envRT.dispose();
      pmrem.dispose();
      world.dispose();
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
            WebGL is unavailable on this device. Explore the portfolio sections below.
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
    <div className="relative w-full" style={{ height: "520vh" }}>
      {/* Fixed WebGL Meadow Canvas */}
      <div
        ref={containerRef}
        className="fixed inset-0 w-full h-full z-0"
        aria-label="Interactive 3D sunlit meadow portfolio scene"
      />
      {/* Soft non-blocking Ghibli storybook vignette */}
      <div
        className="fixed inset-0 pointer-events-none z-[1]"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 58%, rgba(23, 23, 23, 0.22) 100%)",
        }}
        aria-hidden="true"
      />

      {/* Minimal Top Quick-Jump Navbar (Desktop >= 1024px shows inline links; Mobile/Tablet < 1024px uses clean Drawer) */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#F3EEEA]/90 backdrop-blur-md border-b border-white/60 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              jumpTo(0);
            }}
            className="flex items-center gap-2 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8500] rounded-full"
            aria-label="Jump to Home"
          >
            <span className="w-9 h-9 rounded-full bg-[#FF8500] text-white font-black text-xs flex items-center justify-center shadow-sm">
              TS
            </span>
            <span className="font-extrabold text-xs sm:text-sm tracking-tight text-[#171717] hidden sm:inline whitespace-nowrap">
              TABASSUM AKTAR SADIA
            </span>
          </button>

          {/* Desktop Quick-Jump Links (>= 1024px) */}
          <nav className="hidden lg:flex items-center gap-1.5" aria-label="3D tour quick jump">
            {WAYPOINTS.map((wp, idx) => (
              <button
                key={wp.id}
                type="button"
                onClick={() => jumpTo(wp.t)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition-colors whitespace-nowrap ${
                  activeStop === idx && !freeExplore
                    ? "bg-[#FF8500] text-white shadow-sm"
                    : "text-[#171717] hover:bg-white/70"
                }`}
              >
                {wp.label}
              </button>
            ))}
          </nav>

          {/* Desktop Right Links (>= 1024px) */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <Link href="/experience" className="text-[11px] font-bold uppercase tracking-wider text-[#171717] hover:text-[#FF8500] px-2 py-1">
              Experience
            </Link>
            <Link href="/education" className="text-[11px] font-bold uppercase tracking-wider text-[#171717] hover:text-[#FF8500] px-2 py-1">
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

          {/* Mobile / Tablet Hamburger Toggle (< 1024px) */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden p-2 rounded-lg bg-[#E8E2DC] text-[#171717] hover:text-[#FF8500] transition-colors shrink-0"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile / Tablet Drawer (< 1024px) */}
        {mobileMenuOpen && (
          <>
            <div
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden fixed inset-0 top-[61px] z-40 bg-black/40 backdrop-blur-[2px]"
              aria-hidden="true"
            />
            <div className="lg:hidden relative z-50 bg-[#F3EEEA] border-b border-[#E3DDD6] shadow-2xl max-h-[calc(100dvh-4.25rem)] overflow-y-auto overscroll-contain">
              <div className="px-4 py-4 space-y-4">
                <nav className="flex flex-col space-y-1" aria-label="Mobile navigation">
                  {WAYPOINTS.map((wp, idx) => (
                    <button
                      key={wp.id}
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        jumpTo(wp.t);
                      }}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold uppercase tracking-wider transition-colors text-left ${
                        activeStop === idx && !freeExplore
                          ? "bg-[#FF8500] text-white"
                          : "text-[#171717] hover:bg-[#EAE4DE]"
                      }`}
                    >
                      <span>{wp.label}</span>
                      <ArrowRight className={`w-4 h-4 ${activeStop === idx && !freeExplore ? "text-white" : "text-[#777777]"}`} />
                    </button>
                  ))}
                  <Link
                    href="/experience"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold uppercase tracking-wider text-[#171717] hover:bg-[#EAE4DE]"
                  >
                    <span>Experience</span>
                    <ArrowRight className="w-4 h-4 text-[#777777]" />
                  </Link>
                  <Link
                    href="/education"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold uppercase tracking-wider text-[#171717] hover:bg-[#EAE4DE]"
                  >
                    <span>Education</span>
                    <ArrowRight className="w-4 h-4 text-[#777777]" />
                  </Link>
                </nav>

                <div className="pt-3 border-t border-[#E3DDD6] flex flex-col gap-2">
                  <a
                    href={primaryCv.path}
                    download={primaryCv.fileName}
                    className="flex items-center justify-between px-4 py-3 rounded-xl bg-white border border-[#E3DDD6] text-xs font-bold uppercase tracking-wider text-[#171717] hover:border-[#FF8500]"
                  >
                    <span className="flex items-center gap-2">
                      <Download className="w-4 h-4 text-[#FF8500]" />
                      <span>Download CV</span>
                    </span>
                    <span className="text-[10px] text-[#FF8500]">PDF</span>
                  </a>
                </div>
              </div>
            </div>
          </>
        )}
      </header>

      {/* FREE EXPLORE ACTIVE Badge */}
      {freeExplore && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#171717]/90 text-white text-[11px] font-extrabold uppercase tracking-widest shadow-xl border border-[#FF8500]/60">
            <span className="w-2 h-2 rounded-full bg-[#FF8500] animate-pulse" />
            <span>FREE EXPLORE ACTIVE · WASD / Arrows</span>
          </div>
        </div>
      )}

      {/* On-Screen Game Controller Pad (shown ONLY in Free Explore mode) */}
      {freeExplore && (
        <div
          className="fixed bottom-20 right-4 z-30 bg-[#FFFDF9]/90 backdrop-blur-md border border-white rounded-2xl p-3 shadow-2xl select-none"
          aria-label="Free Explore game controls"
        >
          <div className="grid grid-cols-3 gap-1.5 w-[132px]">
            <div />
            <button
              type="button"
              aria-label="Move Forward"
              onPointerDown={() => setPadInput("forward", true)}
              onPointerUp={() => setPadInput("forward", false)}
              onPointerLeave={() => setPadInput("forward", false)}
              className="h-10 rounded-xl bg-[#171717] active:bg-[#FF8500] text-white flex items-center justify-center shadow"
            >
              <ChevronUp className="w-5 h-5" />
            </button>
            <div />
            <button
              type="button"
              aria-label="Turn Left"
              onPointerDown={() => setPadInput("left", true)}
              onPointerUp={() => setPadInput("left", false)}
              onPointerLeave={() => setPadInput("left", false)}
              className="h-10 rounded-xl bg-[#171717] active:bg-[#FF8500] text-white flex items-center justify-center shadow"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label="Brake and Center"
              onClick={brakeAndCenter}
              title="Brake / Reset"
              className="h-10 rounded-xl bg-[#FF8500] active:bg-[#D96B00] text-white flex items-center justify-center shadow"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Turn Right"
              onPointerDown={() => setPadInput("right", true)}
              onPointerUp={() => setPadInput("right", false)}
              onPointerLeave={() => setPadInput("right", false)}
              className="h-10 rounded-xl bg-[#171717] active:bg-[#FF8500] text-white flex items-center justify-center shadow"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <div />
            <button
              type="button"
              aria-label="Move Backward"
              onPointerDown={() => setPadInput("backward", true)}
              onPointerUp={() => setPadInput("backward", false)}
              onPointerLeave={() => setPadInput("backward", false)}
              className="h-10 rounded-xl bg-[#171717] active:bg-[#FF8500] text-white flex items-center justify-center shadow"
            >
              <ChevronDown className="w-5 h-5" />
            </button>
            <div />
          </div>
        </div>
      )}

      {/* Bottom Controls & Trail Progress (bottom-left pill hidden unless touring or exploring) */}
      <div className={`fixed bottom-4 pb-[env(safe-area-inset-bottom)] left-4 right-4 z-30 flex items-center gap-3 pointer-events-none ${freeExplore || isTouring ? "justify-center sm:justify-between" : "justify-end"}`}>
        {(freeExplore || isTouring) && (
          <div className="pointer-events-auto flex items-center gap-2 bg-[#FFFDF9]/90 backdrop-blur-md border border-white rounded-full px-3 py-2 shadow-lg">
            <button
              type="button"
              onClick={() => {
                setFreeExplore(false);
                resetInputs();
                if (targetTRef.current >= 0.995) {
                  targetTRef.current = 0;
                  window.scrollTo({ top: 0 });
                }
                setIsTouring((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF8500] hover:bg-[#E67700] text-white text-[11px] font-extrabold uppercase tracking-wider transition-colors"
            >
              {isTouring ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span>{isTouring ? "Pause" : "Tour"}</span>
            </button>

            <button
              type="button"
              onClick={toggleFreeExplore}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider transition-colors ${
                freeExplore
                  ? "bg-[#171717] text-white hover:bg-[#FF8500]"
                  : "bg-white text-[#171717] hover:bg-[#F3EEEA]"
              }`}
            >
              <Compass className="w-3 h-3" />
              <span>{freeExplore ? "Exit Explore / Tour" : "Free Explore"}</span>
            </button>

            <button
              type="button"
              onClick={toggleMusic}
              aria-label={musicEnabled ? "Mute background music" : "Play background music"}
              aria-pressed={musicEnabled}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider transition-colors ${
                musicEnabled
                  ? "bg-[#FF8500]/15 text-[#D96B00] border border-[#FF8500]/40"
                  : "bg-white text-[#555555] hover:text-[#171717] hover:bg-[#F3EEEA]"
              }`}
            >
              {musicEnabled ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
              <span className="hidden sm:inline">{musicEnabled ? "Music" : "Muted"}</span>
            </button>
          </div>
        )}

        <div className="hidden sm:flex items-center gap-2.5 bg-[#FFFDF9]/90 backdrop-blur-md border border-white rounded-full px-4 py-2 shadow-lg">
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#171717]">
            {freeExplore ? "FREE EXPLORE" : WAYPOINTS[activeStop].label}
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

      {/* Stop-Synchronized Frosted Glass Cards */}
      {!freeExplore && (
        <div className="fixed inset-x-0 top-[4.5rem] sm:top-20 bottom-[5rem] sm:bottom-16 z-20 pointer-events-none flex items-start sm:items-center justify-start px-4 sm:px-8 lg:px-12 pt-2 sm:pt-0">
          {activeStop === 0 && (
            <div className="pointer-events-auto w-full max-w-[calc(100vw-2rem)] sm:max-w-md max-h-[calc(100dvh-10.5rem)] overflow-y-auto overscroll-contain bg-white/90 sm:bg-[#FFFDF9]/90 backdrop-blur-md border border-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 shadow-2xl break-words">
              <span className="inline-flex items-center gap-1.5 sm:gap-2 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-widest text-[#FF8500] mb-1.5 sm:mb-2">
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#FF8500]" />
                Full-Stack Developer · AIUB Graduate
              </span>
              <h1 className="editorial-heading text-2xl sm:text-4xl leading-tight text-[#171717] mb-1.5 sm:mb-3">
                TABASSUM AKTAR <span className="text-[#FF8500]">SADIA.</span>
              </h1>
              <p className="text-[11px] sm:text-sm text-[#333333] leading-snug sm:leading-relaxed mb-2.5 sm:mb-5">
                Computer Science and Engineering graduate from AIUB with hands-on experience building full-stack web apps, backend APIs, and quality-tested software.
              </p>
              <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-2 sm:mb-4">
                <button
                  type="button"
                  onClick={() => {
                    setFreeExplore(false);
                    setIsTouring(true);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 sm:px-4 sm:py-2.5 rounded-full bg-[#FF8500] hover:bg-[#E67700] text-white text-[10px] sm:text-xs font-extrabold uppercase tracking-wider shadow-md transition-colors"
                >
                  <Play className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  <span>Start Guided Tour</span>
                </button>
                <button
                  type="button"
                  onClick={toggleFreeExplore}
                  className="inline-flex items-center gap-1 px-3 py-1.5 sm:px-4 sm:py-2.5 rounded-full bg-[#171717] hover:bg-[#333333] text-white text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  <Compass className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  <span>Free Explore</span>
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-2 sm:mb-4">
                <Link
                  href="/portfolio"
                  className="inline-flex flex-1 sm:flex-none items-center justify-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-white hover:bg-[#FFF6ED] text-[#171717] hover:text-[#FF8500] border border-[#DDD5CC] hover:border-[#FF8500] text-[10px] sm:text-xs font-extrabold uppercase tracking-wider transition-colors shadow-sm"
                >
                  <span>View Full Portfolio</span>
                  <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#FF8500]" />
                </Link>
                <button
                  type="button"
                  onClick={toggleMusic}
                  aria-label={musicEnabled ? "Mute background music" : "Play background music"}
                  aria-pressed={musicEnabled}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-colors shadow-sm border ${
                    musicEnabled
                      ? "bg-[#FF8500]/15 text-[#D96B00] border-[#FF8500]/40 hover:bg-[#FF8500]/25"
                      : "bg-white text-[#555555] border-[#DDD5CC] hover:text-[#171717] hover:border-[#FF8500]"
                  }`}
                >
                  {musicEnabled ? <Volume2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> : <VolumeX className="w-3 h-3 sm:w-3.5 sm:h-3.5" />}
                  <span>{musicEnabled ? "Music" : "Muted"}</span>
                </button>
              </div>
              <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 sm:gap-2 pt-2 sm:pt-3 border-t border-[#171717]/10 overflow-x-auto">
                <a href={socialsData.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-full bg-white text-[10px] sm:text-[11px] font-bold text-[#171717] hover:bg-[#171717] hover:text-white transition-colors shrink-0">
                  <Github className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> GitHub
                </a>
                <a href={socialsData.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-full bg-white text-[10px] sm:text-[11px] font-bold text-[#171717] hover:bg-[#0A66C2] hover:text-white transition-colors shrink-0">
                  <Linkedin className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> LinkedIn
                </a>
                <a href={`mailto:${socialsData.email}`} aria-label="Email" className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-full bg-white text-[10px] sm:text-[11px] font-bold text-[#171717] hover:bg-[#FF8500] hover:text-white transition-colors shrink-0">
                  <Mail className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> Email
                </a>
              </div>
              <p className="hidden sm:flex mt-3 text-[10px] font-bold uppercase tracking-wider text-[#666666] items-center gap-1">
                <ChevronDown className="w-3.5 h-3.5 text-[#FF8500]" />
                Scroll to ride the trail
              </p>
            </div>
          )}

          {activeStop === 1 && (
            <div className="pointer-events-auto w-full max-w-md max-h-[calc(100dvh-10.5rem)] overflow-y-auto overscroll-contain bg-[#FFFDF9]/90 backdrop-blur-md border border-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-2xl break-words">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#FF8500] block mb-1.5">
                02 · HILLTOP OVERLOOK
              </span>
              <h2 className="editorial-heading text-2xl sm:text-3xl text-[#171717] mb-3">
                ABOUT <span className="text-[#FF8500]">ME.</span>
              </h2>
              <p className="text-xs sm:text-sm text-[#333333] leading-relaxed mb-4">
                Computer Science and Engineering graduate from AIUB (CGPA 3.97 / 4.00). During my completed internship at Dcastalia Limited (September – December 2026), I contributed to 5+ production client projects across Next.js, Laravel, APIs, SEO, and QA testing.
              </p>
              <div className="grid grid-cols-3 gap-2 mb-4 text-center">
                <div className="bg-white rounded-xl p-2">
                  <span className="text-lg font-black text-[#171717] block">5+</span>
                  <span className="text-[9px] font-bold uppercase text-[#666666]">Client Projects</span>
                </div>
                <div className="bg-white rounded-xl p-2">
                  <span className="text-lg font-black text-[#171717] block">3.97</span>
                  <span className="text-[9px] font-bold uppercase text-[#666666]">AIUB CGPA</span>
                </div>
                <div className="bg-white rounded-xl p-2">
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

          {activeStop === 2 && (
            <div className="pointer-events-auto w-full max-w-md max-h-[calc(100dvh-10.5rem)] overflow-y-auto overscroll-contain bg-[#FFFDF9]/90 backdrop-blur-md border border-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-2xl break-words">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#FF8500] block mb-1.5">
                03 · GALLERY MEADOW
              </span>
              <h2 className="editorial-heading text-2xl sm:text-3xl text-[#171717] mb-2">
                FEATURED <span className="text-[#FF8500]">PROJECTS.</span>
              </h2>
              <p className="text-xs text-[#444444] mb-4">
                Click any floating 3D pedestal in the meadow — or choose a project below — to inspect details.
              </p>
              <div className="space-y-2 mb-4">
                {featuredProjects.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setModalProject(p)}
                    className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white hover:bg-[#171717] text-[#171717] hover:text-white border border-[#E3DDD6] transition-colors text-left"
                  >
                    <span className="text-xs font-bold truncate">{p.title}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#FF8500] shrink-0" />
                  </button>
                ))}
              </div>
              <Link href="/projects" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FF8500] hover:bg-[#E67700] text-white text-[11px] font-extrabold uppercase tracking-wider transition-colors">
                Browse All {projectsData.length} Projects <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          {activeStop === 3 && (
            <div className="pointer-events-auto w-full max-w-md max-h-[calc(100dvh-10.5rem)] overflow-y-auto overscroll-contain bg-[#FFFDF9]/90 backdrop-blur-md border border-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-2xl break-words">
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
                  <span key={s} className="px-2.5 py-1 rounded-full bg-white border border-[#DDD5CC] text-[11px] font-bold text-[#171717]">
                    {s}
                  </span>
                ))}
              </div>
              <Link href="/skills" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#171717] hover:bg-[#FF8500] text-white text-[11px] font-bold uppercase tracking-wider transition-colors">
                Explore Full Skills <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          {activeStop === 4 && (
            <div className="pointer-events-auto max-w-lg w-full max-h-[calc(100dvh-10.5rem)] sm:max-h-[76vh] overflow-y-auto overscroll-contain rounded-2xl sm:rounded-3xl shadow-2xl break-words">
              <ContactForm />
            </div>
          )}
        </div>
      )}

      {/* Project Detail Modal */}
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
                <img src={modalProject.image} alt={modalProject.title} className="w-full h-full object-cover object-top" />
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
