import * as THREE from "three";

export interface CyclistRig {
  root: THREE.Group;
  update: (time: number, speed: number, turnLean: number) => void;
}

/**
 * Stylized procedural 3D girl riding a pastel bicycle with a front flower basket.
 *
 * ============================================================================
 * CUSTOM .GLB MODEL SWAP:
 * To replace this procedural cyclist with a custom Blender/GLB model, import
 * GLTFLoader from "three/examples/jsm/loaders/GLTFLoader.js":
 *
 *   const loader = new GLTFLoader();
 *   loader.load("/models/cyclist.glb", (gltf) => {
 *     root.clear();
 *     gltf.scene.traverse((child) => {
 *       if ((child as THREE.Mesh).isMesh) {
 *         child.castShadow = true;
 *         child.receiveShadow = true;
 *       }
 *     });
 *     root.add(gltf.scene);
 *   });
 * ============================================================================
 */
export function createCyclist(): CyclistRig {
  const root = new THREE.Group();
  const bikeGroup = new THREE.Group();
  root.add(bikeGroup);

  // Materials — soft Pixar/Ghibli pastel & portfolio brand accents
  const matFrame = new THREE.MeshStandardMaterial({ color: "#9CD9C8", roughness: 0.42, metalness: 0.15 });
  const matMetal = new THREE.MeshStandardMaterial({ color: "#E5DFD7", roughness: 0.35, metalness: 0.65 });
  const matTire = new THREE.MeshStandardMaterial({ color: "#2D2B2F", roughness: 0.85 });
  const matSeat = new THREE.MeshStandardMaterial({ color: "#9B6240", roughness: 0.72 });
  const matSkin = new THREE.MeshStandardMaterial({ color: "#F7CEB3", roughness: 0.7 });
  const matHair = new THREE.MeshStandardMaterial({ color: "#221E24", roughness: 0.6 });
  const matHoodie = new THREE.MeshStandardMaterial({ color: "#1F1F24", roughness: 0.78 });
  const matScarf = new THREE.MeshStandardMaterial({ color: "#FF8500", roughness: 0.72 });
  const matJeans = new THREE.MeshStandardMaterial({ color: "#4A607A", roughness: 0.85 });
  const matBasket = new THREE.MeshStandardMaterial({ color: "#C8955B", roughness: 0.88 });
  const matCream = new THREE.MeshStandardMaterial({ color: "#F3EEEA", roughness: 0.65 });

  // Helper to build a spoked bicycle wheel
  function createWheel(): THREE.Group {
    const wheel = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.06, 12, 24), matTire);
    tire.castShadow = true;
    wheel.add(tire);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.02, 8, 24), matMetal);
    wheel.add(rim);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 12), matMetal);
    hub.rotation.x = Math.PI / 2;
    wheel.add(hub);
    for (let i = 0; i < 6; i++) {
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.78, 6), matMetal);
      spoke.rotation.z = (i * Math.PI) / 6;
      wheel.add(spoke);
    }
    // Rotate so wheel aligns forward along -Z
    wheel.rotation.y = Math.PI / 2;
    return wheel;
  }

  const frontWheel = createWheel();
  frontWheel.position.set(0, 0.5, -0.78);
  bikeGroup.add(frontWheel);

  const rearWheel = createWheel();
  rearWheel.position.set(0, 0.5, 0.72);
  bikeGroup.add(rearWheel);

  // Frame tubes
  function addTube(a: THREE.Vector3, b: THREE.Vector3, radius = 0.04, mat = matFrame) {
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 10), mat);
    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    mesh.castShadow = true;
    bikeGroup.add(mesh);
  }

  const bb = new THREE.Vector3(0, 0.5, 0.05);
  const seatTop = new THREE.Vector3(0, 1.05, 0.25);
  const headTop = new THREE.Vector3(0, 1.15, -0.58);
  const rearAxle = new THREE.Vector3(0, 0.5, 0.72);
  const frontAxle = new THREE.Vector3(0, 0.5, -0.78);

  addTube(bb, seatTop);
  addTube(bb, headTop);
  addTube(seatTop, headTop, 0.032);
  addTube(bb, rearAxle, 0.03);
  addTube(seatTop, rearAxle, 0.025);
  addTube(headTop, frontAxle, 0.035);

  // Seat
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.09, 0.32), matSeat);
  saddle.position.set(0, 1.14, 0.28);
  saddle.castShadow = true;
  bikeGroup.add(saddle);

  // Handlebars
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.24, 8), matMetal);
  stem.position.set(0, 1.24, -0.61);
  bikeGroup.add(stem);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.66, 8), matMetal);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 1.34, -0.62);
  bikeGroup.add(bar);

  // Front flower basket
  const basket = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.3), matBasket);
  basket.position.set(0, 1.18, -0.84);
  basket.castShadow = true;
  bikeGroup.add(basket);
  const flowerColors = ["#FF8500", "#FFD166", "#FF99AC", "#FFF4DE", "#FF8500"];
  flowerColors.forEach((col, i) => {
    const f = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.075, 0),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.7 })
    );
    f.position.set(-0.11 + (i % 3) * 0.11, 1.35 + (i > 2 ? 0.04 : 0), -0.82 + (i > 2 ? -0.06 : 0.04));
    bikeGroup.add(f);
  });

  // Pedal crank group
  const pedalGroup = new THREE.Group();
  pedalGroup.position.copy(bb);
  bikeGroup.add(pedalGroup);
  const crank = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.04), matMetal);
  pedalGroup.add(crank);

  // Stylized Girl Rider
  const rider = new THREE.Group();
  rider.position.set(0, 1.16, 0.24);
  bikeGroup.add(rider);

  // Torso (charcoal hoodie)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.34, 8, 14), matHoodie);
  torso.position.set(0, 0.32, -0.08);
  torso.rotation.x = -0.35;
  torso.castShadow = true;
  rider.add(torso);

  // Backpack
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.18), matHoodie);
  pack.position.set(0, 0.34, 0.16);
  pack.rotation.x = -0.32;
  pack.castShadow = true;
  rider.add(pack);
  const packPocket = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.05), matScarf);
  packPocket.position.set(0, 0.28, 0.26);
  packPocket.rotation.x = -0.32;
  rider.add(packPocket);

  // Arms reaching handlebars
  const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.38, 6, 10), matHoodie);
  leftArm.position.set(-0.22, 0.36, -0.44);
  leftArm.rotation.set(Math.PI / 2.25, 0, -0.15);
  leftArm.castShadow = true;
  rider.add(leftArm);

  const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.38, 6, 10), matHoodie);
  rightArm.position.set(0.22, 0.36, -0.44);
  rightArm.rotation.set(Math.PI / 2.25, 0, 0.15);
  rightArm.castShadow = true;
  rider.add(rightArm);

  // Bright orange scarf + fluttering tail
  const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.055, 8, 18), matScarf);
  scarfRing.rotation.x = Math.PI / 2;
  scarfRing.position.set(0, 0.59, -0.17);
  rider.add(scarfRing);

  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.04, 0.48), matScarf);
  scarfTail.position.set(0.06, 0.58, 0.12);
  scarfTail.castShadow = true;
  rider.add(scarfTail);

  // Head & dark bob hair
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.86, -0.22);
  rider.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 16), matSkin);
  head.castShadow = true;
  headGroup.add(head);

  const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.285, 18, 14), matHair);
  hairBack.position.set(0, 0.04, 0.05);
  hairBack.scale.set(1.03, 1.0, 1.05);
  hairBack.castShadow = true;
  headGroup.add(hairBack);

  const hairTail = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.18, 6, 10), matHair);
  hairTail.position.set(0, -0.05, 0.28);
  hairTail.rotation.x = 0.7;
  headGroup.add(hairTail);

  // Cute round orange-tinted glasses on front (-Z)
  const lensMat = new THREE.MeshStandardMaterial({
    color: "#FFB86B",
    roughness: 0.2,
    metalness: 0.3,
    transparent: true,
    opacity: 0.65,
  });
  [-0.095, 0.095].forEach((lx) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 8, 16), matHoodie);
    rim.position.set(lx, 0.02, -0.245);
    headGroup.add(rim);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.068, 14), lensMat);
    lens.position.set(lx, 0.02, -0.246);
    lens.rotation.y = Math.PI;
    headGroup.add(lens);
  });

  // Pedaling legs
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.14, 0.06, -0.02);
  rider.add(leftLegPivot);
  const leftLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.36, 6, 10), matJeans);
  leftLeg.position.set(0, -0.22, -0.14);
  leftLeg.rotation.x = 0.45;
  leftLeg.castShadow = true;
  leftLegPivot.add(leftLeg);
  const leftShoe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.2), matCream);
  leftShoe.position.set(0, -0.44, -0.24);
  leftLegPivot.add(leftShoe);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.14, 0.06, -0.02);
  rider.add(rightLegPivot);
  const rightLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.36, 6, 10), matJeans);
  rightLeg.position.set(0, -0.22, -0.14);
  rightLeg.rotation.x = 0.45;
  rightLeg.castShadow = true;
  rightLegPivot.add(rightLeg);
  const rightShoe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.2), matCream);
  rightShoe.position.set(0, -0.44, -0.24);
  rightLegPivot.add(rightShoe);

  let wheelAngle = 0;

  return {
    root,
    update(time: number, speed: number, turnLean: number) {
      const clampedSpeed = Math.max(0.25, Math.abs(speed));
      wheelAngle += 0.045 * clampedSpeed;
      frontWheel.rotation.x = -wheelAngle;
      rearWheel.rotation.x = -wheelAngle;
      pedalGroup.rotation.x = -wheelAngle * 0.65;

      // Pedaling legs alternating motion
      leftLegPivot.rotation.x = Math.sin(wheelAngle * 0.65) * 0.48;
      rightLegPivot.rotation.x = -Math.sin(wheelAngle * 0.65) * 0.48;

      // Gentle body sway & leaning into curves
      bikeGroup.rotation.z = THREE.MathUtils.lerp(
        bikeGroup.rotation.z,
        turnLean * 0.16 + Math.sin(time * 2.2) * 0.018,
        0.08
      );
      rider.rotation.z = Math.sin(time * 2.2) * 0.035;
      rider.position.y = 1.16 + Math.abs(Math.sin(wheelAngle * 0.65)) * 0.025;

      // Scarf & hair flutter in the golden-hour breeze
      scarfTail.rotation.x = -0.22 + Math.sin(time * 6.5) * 0.16;
      scarfTail.rotation.y = Math.cos(time * 4.8) * 0.14;
      hairTail.rotation.x = 0.7 + Math.sin(time * 5.2) * 0.12;
    },
  };
}
