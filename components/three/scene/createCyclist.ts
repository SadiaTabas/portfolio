import * as THREE from "three";
import { createContactShadowTexture } from "@/components/three/scene/createWorld";

export interface CyclistRig {
  root: THREE.Group;
  update: (time: number, speed: number, turnLean: number, breezeGust?: number) => void;
}

export interface CyclistOptions {
  /**
   * Optional path to a custom .glb character/bike model (e.g. "/models/cyclist.glb").
   * When provided, GLTFLoader swaps out the default procedural girl cyclist automatically.
   */
  glbUrl?: string;
}

/**
 * Stylized 3D girl cyclist riding a pastel candy-pink floral bicycle:
 * - Pastel pink frame, fork, chain guard, crank, grips, and snug front/rear fenders
 *   (with red rear reflector) + woven front basket overflowing with daisies, roses,
 *   buttercups, lavender, and trailing green vines.
 * - Clean back silhouette (no backpack!): smooth warm brunette hair with side-swept
 *   bangs, face-framing side locks, and a flowing multi-strand ponytail tied with a
 *   prominent pastel pink ribbon bow (knot, dual loops, fluttering tails).
 * - Cream/ivory sleeveless dress bodice, pink waist sash, and pleated A-line skirt
 *   with delicate double pink hem stripes sitting cleanly above the saddle & rear fender.
 * - Soft peach/coral knitted scarf trailing gently behind in the breeze.
 */
export function createCyclist(options: CyclistOptions = {}): CyclistRig {
  const root = new THREE.Group();
  const bikeGroup = new THREE.Group();
  root.add(bikeGroup);

  if (options.glbUrl) {
    import("three/examples/jsm/loaders/GLTFLoader.js").then(({ GLTFLoader }) => {
      const loader = new GLTFLoader();
      loader.load(options.glbUrl!, (gltf) => {
        bikeGroup.clear();
        gltf.scene.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });
        bikeGroup.add(gltf.scene);
      });
    });
  }

  // Materials — Pastel candy-pink bike, cream pleated dress, peach scarf, brunette hair
  const matPinkFrame = new THREE.MeshStandardMaterial({ color: "#FFB6C1", roughness: 0.35, metalness: 0.25 });
  const matPinkFender = new THREE.MeshStandardMaterial({ color: "#FFC0CB", roughness: 0.32, metalness: 0.22, side: THREE.DoubleSide });
  const matPinkAccent = new THREE.MeshStandardMaterial({ color: "#FF9AA2", roughness: 0.42, metalness: 0.14, side: THREE.DoubleSide });
  const matBow = new THREE.MeshStandardMaterial({ color: "#FF9EB0", roughness: 0.56, side: THREE.DoubleSide });
  const matBowDark = new THREE.MeshStandardMaterial({ color: "#F28499", roughness: 0.6, side: THREE.DoubleSide });
  const matMetal = new THREE.MeshStandardMaterial({ color: "#F2EFEA", roughness: 0.18, metalness: 0.88 });
  const matTire = new THREE.MeshStandardMaterial({ color: "#262529", roughness: 0.9, metalness: 0.04 });
  const matReflector = new THREE.MeshStandardMaterial({ color: "#E63946", emissive: "#C1121F", emissiveIntensity: 0.35, roughness: 0.25 });
  const matSeat = new THREE.MeshStandardMaterial({ color: "#F5C6CE", roughness: 0.68 });
  const matSkin = new THREE.MeshStandardMaterial({ color: "#FAD8C2", roughness: 0.64 });
  const matBlush = new THREE.MeshStandardMaterial({ color: "#F5989D", roughness: 0.85, transparent: true, opacity: 0.42 });
  const matHair = new THREE.MeshStandardMaterial({ color: "#4A2E1B", roughness: 0.58, metalness: 0.06 });
  const matHairMid = new THREE.MeshStandardMaterial({ color: "#623D24", roughness: 0.52, metalness: 0.08 });
  const matHairDark = new THREE.MeshStandardMaterial({ color: "#362012", roughness: 0.62 });
  const matDress = new THREE.MeshStandardMaterial({ color: "#FFFDF0", roughness: 0.84, side: THREE.DoubleSide });
  const matScarf = new THREE.MeshStandardMaterial({ color: "#FFA07A", roughness: 0.78, side: THREE.DoubleSide });
  const matScarfEdge = new THREE.MeshStandardMaterial({ color: "#FF8B78", roughness: 0.8, side: THREE.DoubleSide });
  const matShoe = new THREE.MeshStandardMaterial({ color: "#5C3A2E", roughness: 0.52 });
  const matSole = new THREE.MeshStandardMaterial({ color: "#FFF8F0", roughness: 0.8 });
  const matSock = new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.84 });
  const matBasket = new THREE.MeshStandardMaterial({ color: "#D2B48C", roughness: 0.88 });
  const matBasketRim = new THREE.MeshStandardMaterial({ color: "#C19A6B", roughness: 0.86 });
  const matLeaf = new THREE.MeshStandardMaterial({ color: "#5FA052", roughness: 0.78, side: THREE.DoubleSide });
  const matLeafLight = new THREE.MeshStandardMaterial({ color: "#7CB964", roughness: 0.76, side: THREE.DoubleSide });

  // Soft grounded AO contact shadow beneath tires
  const bikeAoMat = new THREE.MeshBasicMaterial({
    map: createContactShadowTexture(),
    transparent: true,
    depthWrite: false,
    opacity: 0.58,
  });
  const bikeAo = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 2.35), bikeAoMat);
  bikeAo.rotation.x = -Math.PI / 2;
  bikeAo.position.set(0, 0.03, 0);
  bikeGroup.add(bikeAo);

  // ---------------- BICYCLE WHEELS & FENDERS ----------------
  function createWheel(): THREE.Group {
    const wheel = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.056, 14, 32), matTire);
    tire.castShadow = true;
    wheel.add(tire);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.405, 0.02, 10, 32), matMetal);
    wheel.add(rim);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.09, 14), matMetal);
    hub.rotation.x = Math.PI / 2;
    wheel.add(hub);
    for (let i = 0; i < 12; i++) {
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.8, 5), matMetal);
      spoke.rotation.z = (i * Math.PI) / 12;
      wheel.add(spoke);
    }
    wheel.rotation.y = Math.PI / 2;
    return wheel;
  }

  const frontWheel = createWheel();
  frontWheel.position.set(0, 0.5, -0.78);
  bikeGroup.add(frontWheel);

  const rearWheel = createWheel();
  rearWheel.position.set(0, 0.5, 0.72);
  bikeGroup.add(rearWheel);

  // Snug pastel pink rear & front mudguards / fenders
  const rearFender = new THREE.Mesh(new THREE.TorusGeometry(0.515, 0.048, 10, 22, Math.PI * 0.85), matPinkFender);
  rearFender.rotation.y = Math.PI / 2;
  rearFender.rotation.z = Math.PI * 0.08;
  rearFender.position.set(0, 0.5, 0.72);
  rearFender.castShadow = true;
  bikeGroup.add(rearFender);

  // Classic red reflector mounted on rear fender
  const reflector = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.095, 0.03), matReflector);
  reflector.position.set(0, 0.62, 1.24);
  reflector.rotation.x = -0.22;
  bikeGroup.add(reflector);

  const frontFender = new THREE.Mesh(new THREE.TorusGeometry(0.515, 0.045, 10, 20, Math.PI * 0.7), matPinkFender);
  frontFender.rotation.y = Math.PI / 2;
  frontFender.rotation.z = Math.PI * 0.25;
  frontFender.position.set(0, 0.5, -0.78);
  bikeGroup.add(frontFender);

  // ---------------- PASTEL PINK FRAME & CHAIN GUARD ----------------
  function addTube(a: THREE.Vector3, b: THREE.Vector3, radius = 0.036, mat = matPinkFrame) {
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 10), mat);
    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    mesh.castShadow = true;
    bikeGroup.add(mesh);
  }

  const bb = new THREE.Vector3(0, 0.5, 0.05);
  const seatTop = new THREE.Vector3(0, 1.04, 0.25);
  const headTop = new THREE.Vector3(0, 1.15, -0.58);
  const headBottom = new THREE.Vector3(0, 0.96, -0.62);
  const rearAxle = new THREE.Vector3(0, 0.5, 0.72);
  const frontAxle = new THREE.Vector3(0, 0.5, -0.78);

  addTube(bb, seatTop);
  addTube(bb, headBottom, 0.034);
  addTube(seatTop, headTop, 0.026);
  addTube(headBottom, headTop, 0.04, matPinkAccent);
  addTube(bb, rearAxle, 0.028);
  addTube(seatTop, rearAxle, 0.024);
  addTube(headBottom, frontAxle, 0.032);

  // Pink chain guard & silver chainring
  const chainGuard = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.48, 6, 12), matPinkAccent);
  chainGuard.rotation.x = Math.PI / 2;
  chainGuard.scale.set(0.32, 1.0, 1.12);
  chainGuard.position.set(0.075, 0.52, 0.28);
  chainGuard.castShadow = true;
  bikeGroup.add(chainGuard);

  const saddle = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.16, 6, 12), matSeat);
  saddle.rotation.x = Math.PI / 2;
  saddle.scale.set(1.2, 1.0, 0.48);
  saddle.position.set(0, 1.1, 0.27);
  saddle.castShadow = true;
  bikeGroup.add(saddle);

  // Handlebars (silver stem + pink cruiser grips)
  const handlebarGroup = new THREE.Group();
  handlebarGroup.position.set(0, 1.24, -0.61);
  bikeGroup.add(handlebarGroup);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.24, 8), matMetal);
  handlebarGroup.add(stem);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.68, 8), matMetal);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 0.1, -0.01);
  handlebarGroup.add(bar);
  [-0.31, 0.31].forEach((gx) => {
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.14, 10), matPinkAccent);
    grip.rotation.z = Math.PI / 2;
    grip.position.set(gx, 0.1, 0.02);
    handlebarGroup.add(grip);
  });

  // ---------------- WOVEN BASKET OVERFLOWING WITH FLOWERS ----------------
  const basketGroup = new THREE.Group();
  basketGroup.position.set(0, 1.19, -0.84);
  bikeGroup.add(basketGroup);

  const basketBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.27, 0.3), matBasket);
  basketBody.castShadow = true;
  basketGroup.add(basketBody);

  const basketRim = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.042, 0.33), matBasketRim);
  basketRim.position.y = 0.135;
  basketGroup.add(basketRim);

  // Lush foliage cushion + trailing green leaves spilling over the rim
  for (let i = 0; i < 11; i++) {
    const ang = (i / 11) * Math.PI * 2;
    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 8, 6),
      i % 2 === 0 ? matLeaf : matLeafLight
    );
    leaf.scale.set(1.3, 0.55, 0.9);
    leaf.position.set(
      Math.cos(ang) * 0.15,
      0.165 + (i % 3) * 0.025,
      Math.sin(ang) * 0.1
    );
    leaf.rotation.set(Math.sin(ang) * 0.4, ang, Math.cos(ang) * 0.3);
    basketGroup.add(leaf);
  }
  // Trailing vine leaves near the handlebars
  [
    { x: 0.2, y: 0.08, z: 0.13, rz: -0.6 },
    { x: 0.24, y: 0.0, z: 0.12, rz: -0.8 },
    { x: -0.2, y: 0.07, z: 0.13, rz: 0.55 },
  ].forEach((v, i) => {
    const vine = new THREE.Mesh(new THREE.SphereGeometry(0.048, 7, 5), i % 2 === 0 ? matLeaf : matLeafLight);
    vine.scale.set(1.35, 0.4, 0.7);
    vine.position.set(v.x, v.y, v.z);
    vine.rotation.z = v.rz;
    basketGroup.add(vine);
  });

  // Colorful 3D blossoms: daisies, roses, buttercups, lavender
  const blossomSpecs = [
    { x: -0.14, y: 0.22, z: 0.05, c: "#FFFFFF", r: 0.068, center: "#FFD700" },
    { x: 0.02, y: 0.26, z: 0.03, c: "#FFFFFF", r: 0.078, center: "#FFD700" },
    { x: 0.15, y: 0.21, z: 0.04, c: "#FF8093", r: 0.065, center: "#FFB6C1" },
    { x: -0.07, y: 0.25, z: -0.06, c: "#C39BD3", r: 0.062, center: "#E8DAEF" },
    { x: 0.11, y: 0.27, z: -0.05, c: "#FFD700", r: 0.055, center: "#F39C12" },
    { x: -0.17, y: 0.19, z: -0.03, c: "#FF8093", r: 0.058, center: "#FFF0F3" },
    { x: 0.05, y: 0.21, z: 0.1, c: "#FFD700", r: 0.052, center: "#FFF2B2" },
    { x: -0.03, y: 0.29, z: -0.02, c: "#C39BD3", r: 0.056, center: "#FFFFFF" },
    { x: 0.19, y: 0.18, z: -0.01, c: "#FFFFFF", r: 0.054, center: "#FFD700" },
  ];
  for (const b of blossomSpecs) {
    const f = new THREE.Mesh(
      new THREE.CylinderGeometry(b.r, b.r * 0.45, 0.042, 7),
      new THREE.MeshStandardMaterial({ color: b.c, roughness: 0.65 })
    );
    f.position.set(b.x, b.y, b.z);
    f.rotation.set(0.28 + b.z * 2, b.x * 5, -b.x * 1.6);
    basketGroup.add(f);
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(b.r * 0.34, 6, 6),
      new THREE.MeshStandardMaterial({ color: b.center, roughness: 0.6 })
    );
    dot.position.set(b.x, b.y + 0.022, b.z);
    basketGroup.add(dot);
  }

  // Pink crank arms & silver pedals
  const pedalGroup = new THREE.Group();
  pedalGroup.position.copy(bb);
  bikeGroup.add(pedalGroup);
  const crank = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.036, 0.036), matPinkFrame);
  pedalGroup.add(crank);
  [-0.2, 0.2].forEach((px, idx) => {
    const pedal = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.032, 0.14), matMetal);
    pedal.position.set(px, idx === 0 ? 0.05 : -0.05, 0);
    pedalGroup.add(pedal);
  });

  // ---------------- STYLIZED GIRL RIDER (NO BACKPACK!) ----------------
  const rider = new THREE.Group();
  rider.position.set(0, 1.18, 0.24);
  bikeGroup.add(rider);

  // Cream/ivory fitted dress bodice (clean silhouette from behind!)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.155, 0.28, 10, 16), matDress);
  torso.position.set(0, 0.35, -0.08);
  torso.rotation.x = -0.26;
  torso.castShadow = true;
  rider.add(torso);

  // Soft slender neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.14, 12), matSkin);
  neck.position.set(0, 0.6, -0.15);
  rider.add(neck);

  // Cute pink waist sash belt
  const waistBelt = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 8, 22), matPinkAccent);
  waistBelt.rotation.x = Math.PI / 2 - 0.18;
  waistBelt.position.set(0, 0.25, -0.03);
  rider.add(waistBelt);

  // Shorter, softly flared pleated A-line skirt strictly ABOVE saddle & rear fender!
  // Rear fender top ≈ 1.06, saddle top ≈ 1.14 -> skirt hem world y ≈ 1.19+ (zero clipping)
  const dressGroup = new THREE.Group();
  dressGroup.position.set(0, 0.25, -0.03);
  rider.add(dressGroup);

  const skirtGeo = new THREE.CylinderGeometry(0.15, 0.305, 0.26, 36, 2, true);
  const sPos = skirtGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    const vx = sPos.getX(i);
    const vy = sPos.getY(i);
    const vz = sPos.getZ(i);
    if (vy < 0.06) {
      const a = Math.atan2(vz, vx);
      const t = (0.06 - vy) / 0.19;
      const pleat = 1 + Math.sin(a * 10) * 0.065 * t;
      sPos.setX(i, vx * pleat);
      sPos.setZ(i, vz * pleat);
    }
  }
  skirtGeo.computeVertexNormals();

  const skirt = new THREE.Mesh(skirtGeo, matDress);
  skirt.position.set(0, -0.095, -0.01);
  skirt.rotation.x = -0.12;
  skirt.castShadow = true;
  skirt.receiveShadow = true;
  dressGroup.add(skirt);

  // Delicate double pastel-pink hem stripe trim
  const trimUpper = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.011, 8, 32), matPinkAccent);
  trimUpper.rotation.x = Math.PI / 2 - 0.12;
  trimUpper.position.set(0, -0.185, 0.002);
  dressGroup.add(trimUpper);

  const trimLower = new THREE.Mesh(new THREE.TorusGeometry(0.302, 0.012, 8, 32), matPinkAccent);
  trimLower.rotation.x = Math.PI / 2 - 0.12;
  trimLower.position.set(0, -0.215, 0.006);
  dressGroup.add(trimLower);

  // Slender arms reaching handlebars
  const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.36, 8, 10), matSkin);
  leftArm.position.set(-0.19, 0.39, -0.4);
  leftArm.rotation.set(Math.PI / 2.25, 0, -0.14);
  leftArm.castShadow = true;
  rider.add(leftArm);

  const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.36, 8, 10), matSkin);
  rightArm.position.set(0.19, 0.39, -0.4);
  rightArm.rotation.set(Math.PI / 2.25, 0, 0.14);
  rightArm.castShadow = true;
  rider.add(rightArm);

  [-0.27, 0.27].forEach((hx) => {
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), matSkin);
    hand.position.set(hx, 0.17, -0.82);
    rider.add(hand);
  });

  // Soft peach/coral knitted scarf wrapped around neck + trailing end to the left
  const scarfWrap = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.052, 10, 22), matScarf);
  scarfWrap.rotation.x = Math.PI / 2;
  scarfWrap.position.set(0, 0.57, -0.15);
  rider.add(scarfWrap);

  const scarfInner = new THREE.Mesh(new THREE.TorusGeometry(0.148, 0.036, 8, 20), matScarfEdge);
  scarfInner.rotation.x = Math.PI / 2;
  scarfInner.position.set(0, 0.525, -0.14);
  rider.add(scarfInner);

  const scarfTail1 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.026, 0.38), matScarf);
  scarfTail1.position.set(-0.12, 0.54, 0.08);
  scarfTail1.rotation.set(0.18, -0.35, 0.15);
  scarfTail1.castShadow = true;
  rider.add(scarfTail1);

  const scarfTail2 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.022, 0.3), matScarfEdge);
  scarfTail2.position.set(-0.16, 0.5, 0.06);
  scarfTail2.rotation.set(0.24, -0.45, 0.22);
  scarfTail2.castShadow = true;
  rider.add(scarfTail2);

  // ---------------- HEAD, FLOWING PONYTAIL & PASTEL PINK BOW ----------------
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.85, -0.18);
  rider.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.235, 24, 20), matSkin);
  head.scale.set(0.96, 1.03, 0.98);
  head.castShadow = true;
  headGroup.add(head);

  // Subtle blush & expressive eyes on front (-Z)
  const eyeMat = new THREE.MeshBasicMaterial({ color: "#221814" });
  const glintMat = new THREE.MeshBasicMaterial({ color: "#FFFFFF" });
  [-0.08, 0.08].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), eyeMat);
    eye.position.set(ex, 0.015, -0.215);
    eye.scale.set(1, 1.25, 0.5);
    headGroup.add(eye);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 6), glintMat);
    glint.position.set(ex + 0.008, 0.026, -0.228);
    headGroup.add(glint);
    const cheek = new THREE.Mesh(new THREE.CircleGeometry(0.036, 12), matBlush);
    cheek.position.set(ex * 1.35, -0.045, -0.205);
    cheek.rotation.y = Math.PI + (ex > 0 ? -0.25 : 0.25);
    headGroup.add(cheek);
  });

  // Sculpted smooth brunette upper crown (no rigid sphere cap!)
  const hairCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.252, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.68),
    matHair
  );
  hairCrown.position.set(0, 0.028, 0.025);
  hairCrown.scale.set(1.03, 1.0, 1.06);
  hairCrown.castShadow = true;
  headGroup.add(hairCrown);

  // Side-swept bangs
  [-0.18, -0.05, 0.08, 0.19].forEach((bx, i) => {
    const bang = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.1, 6, 10), i % 2 === 0 ? matHair : matHairMid);
    bang.position.set(bx, 0.12, -0.18);
    bang.rotation.set(0.32, bx * 0.5, 0.16 + bx * 0.4);
    bang.scale.set(1.0, 1.0, 0.6);
    headGroup.add(bang);
  });

  // Face-framing side hair locks
  [-0.205, 0.205].forEach((sx, idx) => {
    const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.22, 6, 10), idx === 0 ? matHair : matHairMid);
    lock.position.set(sx, -0.045, -0.06);
    lock.rotation.set(0.14, 0, idx === 0 ? 0.18 : -0.18);
    lock.scale.set(0.75, 1.0, 1.0);
    lock.castShadow = true;
    headGroup.add(lock);
  });

  // Prominent PASTEL PINK RIBBON BOW at the nape/back of the head
  const hairFlow = new THREE.Group();
  hairFlow.position.set(0, 0.02, 0.22);
  headGroup.add(hairFlow);

  const bowGroup = new THREE.Group();
  bowGroup.position.set(0, 0.02, 0.04);
  hairFlow.add(bowGroup);

  const bowKnot = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), matBowDark);
  bowKnot.scale.set(1.1, 0.9, 0.85);
  bowGroup.add(bowKnot);

  // Dual plump ribbon loops
  [-1, 1].forEach((dir) => {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.026, 8, 18), matBow);
    loop.position.set(dir * 0.09, 0.015, 0.01);
    loop.scale.set(1.2, 0.72, 0.55);
    loop.rotation.z = dir * 0.22;
    loop.castShadow = true;
    bowGroup.add(loop);

    // Fluttering notched ribbon tails
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.15, 0.016), matBowDark);
    tail.position.set(dir * 0.065, -0.085, 0.018);
    tail.rotation.z = dir * -0.28;
    tail.rotation.x = 0.22;
    bowGroup.add(tail);
  });

  // Flowing, naturally curved downward-tapering ponytail locks
  const ponyMain = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.36, 10, 14), matHair);
  ponyMain.position.set(0, -0.22, 0.06);
  ponyMain.rotation.x = 0.22;
  ponyMain.scale.set(1.08, 1.0, 0.72);
  ponyMain.castShadow = true;
  hairFlow.add(ponyMain);

  const ponyLeft = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.3, 8, 10), matHairMid);
  ponyLeft.position.set(-0.085, -0.27, 0.09);
  ponyLeft.rotation.set(0.28, -0.08, 0.16);
  ponyLeft.scale.set(0.88, 1.0, 0.62);
  hairFlow.add(ponyLeft);

  const ponyRight = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.3, 8, 10), matHairDark);
  ponyRight.position.set(0.085, -0.27, 0.09);
  ponyRight.rotation.set(0.26, 0.08, -0.16);
  ponyRight.scale.set(0.88, 1.0, 0.62);
  hairFlow.add(ponyRight);

  const ponyTip = new THREE.Mesh(new THREE.ConeGeometry(0.105, 0.26, 12), matHairMid);
  ponyTip.position.set(0, -0.49, 0.13);
  ponyTip.rotation.x = Math.PI + 0.32;
  hairFlow.add(ponyTip);

  // ---------------- LEGS & MARY-JANE SHOES ----------------
  function createMaryJaneLeg(side: number): THREE.Group {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.15, 0.04, -0.02);

    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.054, 0.3, 6, 10), matSkin);
    leg.position.set(0, -0.18, -0.11);
    leg.rotation.x = 0.42;
    leg.castShadow = true;
    pivot.add(leg);

    const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.046, 0.12, 10), matSock);
    sock.position.set(0, -0.35, -0.2);
    pivot.add(sock);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.068, 0.2), matShoe);
    shoe.position.set(0, -0.43, -0.24);
    shoe.castShadow = true;
    pivot.add(shoe);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.108, 0.022, 0.21), matSole);
    sole.position.set(0, -0.468, -0.24);
    pivot.add(sole);

    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.106, 0.02, 0.036), matPinkAccent);
    strap.position.set(0, -0.392, -0.22);
    pivot.add(strap);

    return pivot;
  }

  const leftLegPivot = createMaryJaneLeg(-1);
  rider.add(leftLegPivot);
  const rightLegPivot = createMaryJaneLeg(1);
  rider.add(rightLegPivot);

  let wheelAngle = 0;

  return {
    root,
    update(time: number, speed: number, turnLean: number, breezeGust = 0) {
      const moving = Math.abs(speed) > 0.05;
      const clampedSpeed = moving ? speed : 0;
      wheelAngle += 0.048 * clampedSpeed;

      frontWheel.rotation.x = -wheelAngle;
      rearWheel.rotation.x = -wheelAngle;
      pedalGroup.rotation.x = -wheelAngle * 0.65;

      leftLegPivot.rotation.x = moving ? Math.sin(wheelAngle * 0.65) * 0.44 : 0.08;
      rightLegPivot.rotation.x = moving ? -Math.sin(wheelAngle * 0.65) * 0.44 : -0.08;

      handlebarGroup.rotation.y = THREE.MathUtils.lerp(handlebarGroup.rotation.y, -turnLean * 0.14, 0.1);
      bikeGroup.rotation.z = THREE.MathUtils.lerp(
        bikeGroup.rotation.z,
        turnLean * 0.15 + (moving ? Math.sin(time * 2.4) * 0.014 : 0),
        0.09
      );
      rider.rotation.z = Math.sin(time * 2.2) * (moving ? 0.028 : 0.01);
      rider.position.y = 1.18 + (moving ? Math.abs(Math.sin(wheelAngle * 0.65)) * 0.02 : 0);

      // Keep pleated A-line skirt strictly above saddle & rear fender
      dressGroup.rotation.x = (moving ? -0.02 : 0.0) + Math.sin(time * 4.0) * (moving ? 0.022 : 0.008);
      dressGroup.rotation.z = Math.cos(time * 2.8) * (moving ? 0.02 : 0.008);

      // Breeze (bataas) synced flutter on peach scarf, pink bow ribbons & ponytail
      const windAmp =
        (moving ? 0.16 + Math.min(0.16, Math.abs(clampedSpeed) * 0.07) : 0.07) +
        breezeGust * 0.18;
      scarfTail1.rotation.x = 0.14 - Math.abs(clampedSpeed) * 0.06 - breezeGust * 0.16 + Math.sin(time * 6.5) * windAmp;
      scarfTail2.rotation.x = 0.2 - Math.abs(clampedSpeed) * 0.05 - breezeGust * 0.12 + Math.cos(time * 5.8) * windAmp;
      bowGroup.rotation.z = Math.sin(time * 4.2) * (0.04 + breezeGust * 0.08);
      hairFlow.rotation.x = 0.05 + Math.abs(clampedSpeed) * 0.08 + breezeGust * 0.14 + Math.sin(time * 4.8) * (windAmp * 0.55);
      hairFlow.rotation.z = Math.cos(time * 3.6) * (windAmp * 0.24);
    },
  };
}
