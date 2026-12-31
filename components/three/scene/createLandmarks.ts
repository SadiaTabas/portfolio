import * as THREE from "three";
import { getTerrainHeight, createContactShadowTexture } from "@/components/three/scene/createWorld";

export interface PedestalHit {
  mesh: THREE.Object3D;
  projectId: string;
}

export interface LandmarksHandles {
  pedestalHits: PedestalHit[];
  update: (time: number) => void;
}

function makeBadgeTexture(label: string, accent = "#FF8500"): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 280;
  canvas.height = 96;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "rgba(15, 23, 42, 0.56)";
  ctx.beginPath();
  ctx.roundRect(10, 10, 260, 76, 38);
  ctx.fill();
  const sheen = ctx.createLinearGradient(0, 10, 0, 86);
  sheen.addColorStop(0, "rgba(255, 255, 255, 0.22)");
  sheen.addColorStop(0.55, "rgba(255, 255, 255, 0.04)");
  sheen.addColorStop(1, "rgba(255, 255, 255, 0.0)");
  ctx.fillStyle = sheen;
  ctx.beginPath();
  ctx.roundRect(10, 10, 260, 76, 38);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(44, 48, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "700 32px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, 152, 49);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createLandmarks(
  scene: THREE.Scene,
  curve: THREE.CatmullRomCurve3,
  featuredProjects: { id: string; title: string; image?: string }[]
): LandmarksHandles {
  const matWood = new THREE.MeshStandardMaterial({ color: "#7B5237", roughness: 0.92 });
  const matCream = new THREE.MeshStandardMaterial({ color: "#F2ECE2", roughness: 0.88 });
  const matCharcoal = new THREE.MeshStandardMaterial({ color: "#202026", roughness: 0.62 });
  const matOrange = new THREE.MeshStandardMaterial({
    color: "#E87A14",
    emissive: "#FF8500",
    emissiveIntensity: 0.16,
    roughness: 0.5,
  });

  const aoTex = createContactShadowTexture();
  const aoMat = new THREE.MeshBasicMaterial({
    map: aoTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.68,
  });
  const addAo = (parent: THREE.Object3D, x: number, z: number, size: number) => {
    const disc = new THREE.Mesh(new THREE.PlaneGeometry(size, size), aoMat);
    disc.rotation.x = -Math.PI / 2;
    disc.position.set(x, 0.03, z);
    parent.add(disc);
  };

  // Helper to place cleanly beside the trail
  function atTrail(t: number, lateralOffset: number) {
    const p = curve.getPoint(t);
    const tan = curve.getTangent(t);
    const right = new THREE.Vector3(-tan.z, 0, tan.x).normalize();
    const pos = p.clone().addScaledVector(right, lateralOffset);
    pos.y = getTerrainHeight(pos.x, pos.z);
    return { pos, tan, right };
  }

  // ---------------------------------------------------------------------------
  // 1. HERO STOP — Welcome Archway (t = 0.05)
  // ---------------------------------------------------------------------------
  {
    const { pos, tan } = atTrail(0.05, 0);
    const arch = new THREE.Group();
    arch.position.copy(pos);
    arch.lookAt(pos.clone().add(tan));

    const leftPost = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 4.4, 10), matWood);
    leftPost.position.set(-2.6, 2.2, 0);
    leftPost.castShadow = true;
    arch.add(leftPost);

    const rightPost = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 4.4, 10), matWood);
    rightPost.position.set(2.6, 2.2, 0);
    rightPost.castShadow = true;
    arch.add(rightPost);
    addAo(arch, -2.6, 0, 1.8);
    addAo(arch, 2.6, 0, 1.8);

    const beam = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.22, 10, 28, Math.PI), matOrange);
    beam.position.set(0, 4.0, 0);
    beam.castShadow = true;
    arch.add(beam);

    // Sign plaque
    const plaque = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.9, 0.18),
      new THREE.MeshStandardMaterial({ map: makeBadgeTexture("WELCOME") })
    );
    plaque.position.set(0, 5.2, 0);
    arch.add(plaque);

    scene.add(arch);
  }

  // ---------------------------------------------------------------------------
  // 2. ABOUT STOP — Hilltop Overlook Signpost & Studio Desk (t = 0.26)
  // ---------------------------------------------------------------------------
  {
    const { pos } = atTrail(0.26, -4.4);
    const stop = new THREE.Group();
    stop.position.copy(pos);
    stop.rotation.y = 0.35;

    // Wooden deck
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.7, 0.35, 14), matWood);
    deck.position.y = 0.17;
    deck.receiveShadow = true;
    deck.castShadow = true;
    stop.add(deck);

    // Miniature studio desk + glowing laptop
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.12, 0.95), matCream);
    desk.position.set(0, 1.05, 0);
    desk.castShadow = true;
    stop.add(desk);
    [-0.65, 0.65].forEach((lx) => {
      [-0.32, 0.32].forEach((lz) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.85, 8), matCharcoal);
        leg.position.set(lx, 0.62, lz);
        stop.add(leg);
      });
    });

    const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.05, 0.45), matCharcoal);
    laptopBase.position.set(0, 1.14, 0.04);
    stop.add(laptopBase);
    const laptopScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.66, 0.44, 0.04),
      new THREE.MeshStandardMaterial({ color: "#FFF2DF", emissive: "#FF8500", emissiveIntensity: 0.45 })
    );
    laptopScreen.position.set(0, 1.36, -0.17);
    laptopScreen.rotation.x = -0.2;
    stop.add(laptopScreen);

    // Signpost
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.9, 8), matWood);
    post.position.set(-1.5, 1.6, 0.5);
    post.castShadow = true;
    stop.add(post);
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 0.55, 0.12),
      new THREE.MeshStandardMaterial({ map: makeBadgeTexture("ABOUT ME") })
    );
    sign.position.set(-1.5, 2.85, 0.5);
    sign.castShadow = true;
    stop.add(sign);

    scene.add(stop);
  }

  // ---------------------------------------------------------------------------
  // 3. PROJECTS STOP — 3 Interactive Floating 3D Project Pedestals (t = 0.49..0.54)
  // ---------------------------------------------------------------------------
  const pedestalHits: PedestalHit[] = [];
  const floatingFrames: THREE.Object3D[] = [];
  const texLoader = new THREE.TextureLoader();

  const pedestalLayout = [
    { t: 0.47, side: -4.2, proj: featuredProjects[0] },
    { t: 0.51, side: 4.3, proj: featuredProjects[1] },
    { t: 0.55, side: -4.4, proj: featuredProjects[2] },
  ];

  for (const item of pedestalLayout) {
    if (!item.proj) continue;
    const { pos } = atTrail(item.t, item.side);
    const group = new THREE.Group();
    group.position.copy(pos);
    group.lookAt(curve.getPoint(item.t));

    // Rounded stone/cream pedestal base
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 1.35, 16), matCream);
    base.position.y = 0.68;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.06, 8, 24), matOrange);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 1.35;
    group.add(ring);

    // Floating preview frame with real project screenshot texture
    const frameGroup = new THREE.Group();
    frameGroup.position.set(0, 2.55, 0);
    frameGroup.userData = { baseY: 2.55, phase: item.t * 10 };

    const backing = new THREE.Mesh(new THREE.BoxGeometry(2.65, 1.72, 0.16), matCharcoal);
    backing.castShadow = true;
    frameGroup.add(backing);

    const screenMat = new THREE.MeshStandardMaterial({
      color: "#FFFFFF",
      roughness: 0.45,
      emissive: "#221810",
      emissiveIntensity: 0.15,
    });
    if (item.proj.image) {
      texLoader.load(item.proj.image, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        screenMat.map = tex;
        screenMat.needsUpdate = true;
      });
    }
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.42, 1.5), screenMat);
    screen.position.z = 0.09;
    frameGroup.add(screen);

    const screenBack = screen.clone();
    screenBack.position.z = -0.09;
    screenBack.rotation.y = Math.PI;
    frameGroup.add(screenBack);

    group.add(frameGroup);
    floatingFrames.push(frameGroup);
    pedestalHits.push({ mesh: frameGroup, projectId: item.proj.id });
    scene.add(group);
  }

  // ---------------------------------------------------------------------------
  // 4. SKILLS STOP — Rotating Windmill & Orbiting 3D Skill Badges (t = 0.74)
  // ---------------------------------------------------------------------------
  const { pos: millPos } = atTrail(0.74, 5.2);
  const windmill = new THREE.Group();
  windmill.position.copy(millPos);
  windmill.rotation.y = -0.5;

  const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.85, 5.8, 10), matCream);
  tower.position.y = 2.9;
  tower.castShadow = true;
  tower.receiveShadow = true;
  windmill.add(tower);
  addAo(windmill, 0, 0, 5.6);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.45, 1.9, 10), matOrange);
  roof.position.y = 6.65;
  roof.castShadow = true;
  windmill.add(roof);

  const sails = new THREE.Group();
  sails.position.set(0, 5.1, 1.3);
  windmill.add(sails);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.4, 12), matCharcoal);
  hub.rotation.x = Math.PI / 2;
  sails.add(hub);

  for (let i = 0; i < 4; i++) {
    const arm = new THREE.Group();
    arm.rotation.z = (i * Math.PI) / 2;
    const spar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.8, 0.1), matWood);
    spar.position.y = 1.9;
    arm.add(spar);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.7, 0.05), matCream);
    blade.position.set(0.45, 2.15, 0.02);
    blade.castShadow = true;
    arm.add(blade);
    sails.add(arm);
  }
  scene.add(windmill);

  // Orbiting 3D skill badges (always upright, camera-facing Sprites)
  const skillOrbit = new THREE.Group();
  skillOrbit.position.set(millPos.x, millPos.y + 3.2, millPos.z);
  const skillNames = ["Next.js", "React", "Laravel", "NestJS", "PostgreSQL", "MySQL", "ASP.NET", "QA"];
  skillNames.forEach((name, idx) => {
    const angle = (idx / skillNames.length) * Math.PI * 2;
    const spriteMat = new THREE.SpriteMaterial({
      map: makeBadgeTexture(name, idx % 2 === 0 ? "#FF8500" : "#5EC9A7"),
      transparent: true,
    });
    const badge = new THREE.Sprite(spriteMat);
    badge.scale.set(1.9, 0.72, 1);
    badge.position.set(Math.cos(angle) * 4.0, Math.sin(idx * 1.4) * 0.65, Math.sin(angle) * 4.0);
    skillOrbit.add(badge);
  });
  scene.add(skillOrbit);

  // ---------------------------------------------------------------------------
  // 5. CONTACT STOP — Open Sunset Pergola & Mailbox (clear sightline!)
  // Positioned slightly to the right so NO pillar ever blocks camera -> cyclist!
  // ---------------------------------------------------------------------------
  const { pos: pavPos } = atTrail(0.96, 4.6);
  const pavilion = new THREE.Group();
  pavilion.position.copy(pavPos);
  pavilion.rotation.y = -0.35;

  const pavFloor = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.5, 0.35, 10), matWood);
  pavFloor.position.y = 0.18;
  pavFloor.receiveShadow = true;
  pavilion.add(pavFloor);

  // Slimmer timber corner posts offset cleanly off the camera ray
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 3.9, 8), matWood);
    pillar.position.set(Math.cos(a) * 2.55, 2.1, Math.sin(a) * 2.55);
    pillar.castShadow = true;
    pavilion.add(pillar);
  }

  const pavRoof = new THREE.Mesh(new THREE.ConeGeometry(3.75, 1.9, 10), matOrange);
  pavRoof.position.y = 4.95;
  pavRoof.castShadow = true;
  pavilion.add(pavRoof);

  // Warm hanging lantern inside pavilion
  const lantern = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 16, 12),
    new THREE.MeshStandardMaterial({ color: "#FFE8A3", emissive: "#FFB84D", emissiveIntensity: 1.6 })
  );
  lantern.position.set(0, 3.45, 0);
  pavilion.add(lantern);

  const pavLight = new THREE.PointLight("#FFBC66", 3.5, 16);
  pavLight.position.set(0, 3.3, 0);
  pavilion.add(pavLight);

  // Charming mailbox beside the trail
  const mbPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.45, 8), matWood);
  mbPost.position.set(-2.7, 0.85, 1.8);
  pavilion.add(mbPost);
  const mbBox = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.4, 0.92), matOrange);
  mbBox.position.set(-2.7, 1.68, 1.8);
  mbBox.castShadow = true;
  pavilion.add(mbBox);

  scene.add(pavilion);

  return {
    pedestalHits,
    update(time: number) {
      sails.rotation.z = -time * 0.55;
      skillOrbit.rotation.y = time * 0.22;
      for (const f of floatingFrames) {
        f.position.y = f.userData.baseY + Math.sin(time * 1.6 + f.userData.phase) * 0.14;
      }
      lantern.scale.setScalar(1 + Math.sin(time * 3.0) * 0.04);
    },
  };
}
