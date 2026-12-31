import * as THREE from "three";

export interface CyclistRig {
  root: THREE.Group;
  update: (time: number, speed: number, turnLean: number) => void;
}

export interface CyclistOptions {
  /**
   * Optional path to a custom .glb character/bike model (e.g. "/models/cyclist.glb").
   * When provided, GLTFLoader swaps out the default procedural girl cyclist automatically.
   */
  glbUrl?: string;
}

/**
 * Stylized procedural 3D GIRL cyclist riding a pastel mint bicycle with a
 * woven front flower basket, warm flowing hair, layered scarf, flared dress/gown
 * (`DoubleSide` over the saddle), and detailed Mary-Jane strap shoes on the pedals.
 *
 * CUSTOM .GLB MODEL SWAP:
 * Pass `{ glbUrl: "/models/cyclist.glb" }` to `createCyclist()` — or import
 * `GLTFLoader` from "three/examples/jsm/loaders/GLTFLoader.js" and replace `root`.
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

  // Materials — soft Pixar/Ghibli pastel & portfolio brand accents
  const matFrame = new THREE.MeshStandardMaterial({ color: "#9CD9C8", roughness: 0.38, metalness: 0.16 });
  const matMetal = new THREE.MeshStandardMaterial({ color: "#ECE6DE", roughness: 0.32, metalness: 0.65 });
  const matTire = new THREE.MeshStandardMaterial({ color: "#2D2B2F", roughness: 0.85 });
  const matSeat = new THREE.MeshStandardMaterial({ color: "#9B6240", roughness: 0.72 });
  const matSkin = new THREE.MeshStandardMaterial({ color: "#FAD4BC", roughness: 0.68 });
  const matHair = new THREE.MeshStandardMaterial({ color: "#4A2E21", roughness: 0.58 }); // Warm chestnut hair
  const matHairHighlight = new THREE.MeshStandardMaterial({ color: "#684130", roughness: 0.52 });
  const matDress = new THREE.MeshStandardMaterial({
    color: "#FFF4E8", // Warm cream flared gown/dress
    roughness: 0.75,
    side: THREE.DoubleSide,
  });
  const matDressTrim = new THREE.MeshStandardMaterial({
    color: "#FF8500",
    roughness: 0.65,
    side: THREE.DoubleSide,
  });
  const matCardigan = new THREE.MeshStandardMaterial({ color: "#2A2A31", roughness: 0.76 });
  const matScarf = new THREE.MeshStandardMaterial({ color: "#FF8500", roughness: 0.7 });
  const matScarfDark = new THREE.MeshStandardMaterial({ color: "#E06D00", roughness: 0.72 });
  const matShoe = new THREE.MeshStandardMaterial({ color: "#3A2722", roughness: 0.55 });
  const matSole = new THREE.MeshStandardMaterial({ color: "#F3EEEA", roughness: 0.75 });
  const matSock = new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.8 });
  const matBasket = new THREE.MeshStandardMaterial({ color: "#C8955B", roughness: 0.86 });

  function createWheel(): THREE.Group {
    const wheel = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.06, 12, 26), matTire);
    tire.castShadow = true;
    wheel.add(tire);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.02, 8, 26), matMetal);
    wheel.add(rim);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 12), matMetal);
    hub.rotation.x = Math.PI / 2;
    wheel.add(hub);
    for (let i = 0; i < 8; i++) {
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.78, 6), matMetal);
      spoke.rotation.z = (i * Math.PI) / 8;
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
  const seatTop = new THREE.Vector3(0, 1.04, 0.25);
  const headTop = new THREE.Vector3(0, 1.15, -0.58);
  const rearAxle = new THREE.Vector3(0, 0.5, 0.72);
  const frontAxle = new THREE.Vector3(0, 0.5, -0.78);

  addTube(bb, seatTop);
  addTube(bb, headTop, 0.035);
  addTube(seatTop, headTop, 0.028);
  addTube(bb, rearAxle, 0.03);
  addTube(seatTop, rearAxle, 0.025);
  addTube(headTop, frontAxle, 0.035);

  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.3), matSeat);
  saddle.position.set(0, 1.11, 0.27);
  saddle.castShadow = true;
  bikeGroup.add(saddle);

  // Handlebars
  const handlebarGroup = new THREE.Group();
  handlebarGroup.position.set(0, 1.24, -0.61);
  bikeGroup.add(handlebarGroup);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.24, 8), matMetal);
  handlebarGroup.add(stem);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.66, 8), matMetal);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 0.1, -0.01);
  handlebarGroup.add(bar);

  // Front flower basket
  const basket = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.27, 0.29), matBasket);
  basket.position.set(0, 1.18, -0.84);
  basket.castShadow = true;
  bikeGroup.add(basket);
  const flowerColors = ["#FF8500", "#FFD166", "#FF99AC", "#FFF4DE", "#C9B6FF"];
  flowerColors.forEach((col, i) => {
    const f = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.075, 0),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.7 })
    );
    f.position.set(-0.11 + (i % 3) * 0.11, 1.35 + (i > 2 ? 0.04 : 0), -0.82 + (i > 2 ? -0.05 : 0.04));
    bikeGroup.add(f);
  });

  // Pedal crank group + pedals
  const pedalGroup = new THREE.Group();
  pedalGroup.position.copy(bb);
  bikeGroup.add(pedalGroup);
  const crank = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 0.04), matMetal);
  pedalGroup.add(crank);
  [-0.2, 0.2].forEach((px, idx) => {
    const pedal = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.035, 0.14), matTire);
    pedal.position.set(px, idx === 0 ? 0.05 : -0.05, 0);
    pedalGroup.add(pedal);
  });

  // Stylized Girl Rider
  const rider = new THREE.Group();
  rider.position.set(0, 1.18, 0.24);
  bikeGroup.add(rider);

  // Upper Torso (cropped dark cardigan over cream dress bodice)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.3, 8, 16), matCardigan);
  torso.position.set(0, 0.34, -0.08);
  torso.rotation.x = -0.3;
  torso.castShadow = true;
  rider.add(torso);

  // Cute Flared Dress / Gown sitting cleanly ABOVE saddle (zero clipping)
  const dressGroup = new THREE.Group();
  dressGroup.position.set(0, 0.19, 0.01);
  rider.add(dressGroup);

  const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.56, 20, 1, true), matDress);
  skirt.position.set(0, -0.15, 0.06);
  skirt.rotation.x = 0.22;
  skirt.castShadow = true;
  skirt.receiveShadow = true;
  dressGroup.add(skirt);

  // Orange decorative hem trim on the flared dress
  const skirtTrim = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.025, 8, 22), matDressTrim);
  skirtTrim.rotation.x = Math.PI / 2 + 0.22;
  skirtTrim.position.set(0, -0.41, 0.12);
  dressGroup.add(skirtTrim);

  // Compact Developer Backpack
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.15), matCardigan);
  pack.position.set(0, 0.38, 0.16);
  pack.rotation.x = -0.28;
  pack.castShadow = true;
  rider.add(pack);
  const packPocket = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.12, 0.05), matScarf);
  packPocket.position.set(0, 0.32, 0.24);
  packPocket.rotation.x = -0.28;
  rider.add(packPocket);

  // Arms reaching handlebars
  const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.38, 6, 10), matCardigan);
  leftArm.position.set(-0.21, 0.38, -0.42);
  leftArm.rotation.set(Math.PI / 2.25, 0, -0.14);
  leftArm.castShadow = true;
  rider.add(leftArm);

  const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.38, 6, 10), matCardigan);
  rightArm.position.set(0.21, 0.38, -0.42);
  rightArm.rotation.set(Math.PI / 2.25, 0, 0.14);
  rightArm.castShadow = true;
  rider.add(rightArm);

  // Hands
  [-0.27, 0.27].forEach((hx) => {
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), matSkin);
    hand.position.set(hx, 0.17, -0.82);
    rider.add(hand);
  });

  // Layered Orange Scarf (neck wrap + fluttering dual tail)
  const scarfWrap = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.058, 10, 20), matScarf);
  scarfWrap.rotation.x = Math.PI / 2;
  scarfWrap.position.set(0, 0.6, -0.16);
  rider.add(scarfWrap);

  const scarfInner = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.04, 8, 18), matScarfDark);
  scarfInner.rotation.x = Math.PI / 2;
  scarfInner.position.set(0, 0.54, -0.15);
  rider.add(scarfInner);

  const scarfTail1 = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.036, 0.52), matScarf);
  scarfTail1.position.set(0.06, 0.58, 0.15);
  scarfTail1.castShadow = true;
  rider.add(scarfTail1);

  const scarfTail2 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.032, 0.42), matScarfDark);
  scarfTail2.position.set(-0.07, 0.55, 0.12);
  scarfTail2.castShadow = true;
  rider.add(scarfTail2);

  // Head with Warm Chestnut Crown Hair & Flowing Back Hair
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.87, -0.2);
  rider.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 22, 18), matSkin);
  head.castShadow = true;
  headGroup.add(head);

  // Soft crown volume hair
  const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.275, 20, 16), matHair);
  hairCrown.position.set(0, 0.075, 0.04);
  hairCrown.scale.set(1.06, 0.96, 1.08);
  hairCrown.castShadow = true;
  headGroup.add(hairCrown);

  // Soft hair ribbon highlight band
  const hairBand = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.022, 8, 20, Math.PI), matScarf);
  hairBand.position.set(0, 0.09, -0.02);
  hairBand.rotation.x = -0.35;
  headGroup.add(hairBand);

  // Flowing back hair layers (swaying gently in breeze)
  const hairFlow = new THREE.Group();
  hairFlow.position.set(0, 0.02, 0.19);
  headGroup.add(hairFlow);

  const flowMain = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.34, 8, 14), matHair);
  flowMain.position.set(0, -0.22, 0.06);
  flowMain.rotation.x = 0.28;
  flowMain.scale.set(1.15, 1.0, 0.65);
  flowMain.castShadow = true;
  hairFlow.add(flowMain);

  const flowTip = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.22, 6, 12), matHairHighlight);
  flowTip.position.set(0, -0.42, 0.13);
  flowTip.rotation.x = 0.42;
  flowTip.scale.set(1.1, 1.0, 0.6);
  hairFlow.add(flowTip);

  // Round orange-tinted glasses on front (-Z)
  const lensMat = new THREE.MeshStandardMaterial({
    color: "#FFB86B",
    roughness: 0.2,
    metalness: 0.25,
    transparent: true,
    opacity: 0.6,
  });
  [-0.09, 0.09].forEach((lx) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.012, 8, 16), matCardigan);
    rim.position.set(lx, 0.015, -0.238);
    headGroup.add(rim);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.065, 14), lensMat);
    lens.position.set(lx, 0.015, -0.239);
    lens.rotation.y = Math.PI;
    headGroup.add(lens);
  });

  // Helper to build detailed leg + white sock + Mary-Jane strap shoe
  function createMaryJaneLeg(side: number): THREE.Group {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.16, 0.04, -0.02);

    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.3, 6, 10), matSkin);
    leg.position.set(0, -0.18, -0.11);
    leg.rotation.x = 0.42;
    leg.castShadow = true;
    pivot.add(leg);

    const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.052, 0.12, 10), matSock);
    sock.position.set(0, -0.35, -0.2);
    pivot.add(sock);

    // Mary-Jane shoe body
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.075, 0.21), matShoe);
    shoe.position.set(0, -0.43, -0.24);
    shoe.castShadow = true;
    pivot.add(shoe);

    // Contrasting cream sole
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.025, 0.22), matSole);
    sole.position.set(0, -0.47, -0.24);
    pivot.add(sole);

    // Mary-Jane strap across instep
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.116, 0.022, 0.036), matScarf);
    strap.position.set(0, -0.39, -0.22);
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
    update(time: number, speed: number, turnLean: number) {
      const moving = Math.abs(speed) > 0.05;
      const clampedSpeed = moving ? speed : 0;
      wheelAngle += 0.048 * clampedSpeed;

      frontWheel.rotation.x = -wheelAngle;
      rearWheel.rotation.x = -wheelAngle;
      pedalGroup.rotation.x = -wheelAngle * 0.65;

      // Pedaling legs synced directly to crank angle
      leftLegPivot.rotation.x = moving ? Math.sin(wheelAngle * 0.65) * 0.44 : 0.08;
      rightLegPivot.rotation.x = moving ? -Math.sin(wheelAngle * 0.65) * 0.44 : -0.08;

      // Handlebar slight sway & curve lean
      handlebarGroup.rotation.y = THREE.MathUtils.lerp(handlebarGroup.rotation.y, -turnLean * 0.14, 0.1);
      bikeGroup.rotation.z = THREE.MathUtils.lerp(
        bikeGroup.rotation.z,
        turnLean * 0.15 + (moving ? Math.sin(time * 2.4) * 0.014 : 0),
        0.09
      );
      rider.rotation.z = Math.sin(time * 2.2) * (moving ? 0.032 : 0.012);
      rider.position.y = 1.18 + (moving ? Math.abs(Math.sin(wheelAngle * 0.65)) * 0.02 : 0);

      // Gentle dress fabric sway
      dressGroup.rotation.x = (moving ? 0.08 : 0.02) + Math.sin(time * 4.0) * (moving ? 0.04 : 0.015);
      dressGroup.rotation.z = Math.cos(time * 2.8) * (moving ? 0.035 : 0.01);

      // Scarf dual tail & flowing hair flutter synced to breeze + speed
      const windAmp = moving ? 0.18 + Math.min(0.18, Math.abs(clampedSpeed) * 0.08) : 0.07;
      scarfTail1.rotation.x = -0.22 - Math.abs(clampedSpeed) * 0.08 + Math.sin(time * 7.0) * windAmp;
      scarfTail1.rotation.y = Math.cos(time * 4.8) * 0.14;
      scarfTail2.rotation.x = -0.18 - Math.abs(clampedSpeed) * 0.07 + Math.cos(time * 6.2) * windAmp;
      scarfTail2.rotation.y = Math.sin(time * 4.3) * 0.12;
      hairFlow.rotation.x = 0.08 + Math.abs(clampedSpeed) * 0.09 + Math.sin(time * 5.0) * (windAmp * 0.65);
    },
  };
}
