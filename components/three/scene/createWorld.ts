import * as THREE from "three";

/**
 * Deterministic rolling meadow height function so terrain, trail, trees,
 * flowerbeds, landmarks, and the cyclist all sit flush on the ground.
 */
export function getTerrainHeight(x: number, z: number): number {
  const gentleRoll =
    Math.sin(x * 0.045) * Math.cos(z * 0.04) * 1.5 +
    Math.sin(z * 0.024 + 0.8) * 1.15 +
    Math.cos(x * 0.09 - z * 0.05) * 0.38 +
    Math.sin(x * 0.14 + z * 0.11) * 0.14;
  const trailCenterX = Math.sin(z * 0.055) * 7.5 + Math.cos(z * 0.028) * 3.0;
  const distFromSpine = Math.abs(x - trailCenterX);
  const valleyFlatten = THREE.MathUtils.smoothstep(distFromSpine, 2.2, 11.5);
  const hillRise = Math.max(0, (-z - 15) * 0.044);
  return gentleRoll * (0.28 + 0.72 * valleyFlatten) + hillRise;
}

/**
 * Winding CatmullRomCurve3 garden path running from foreground (z = 38)
 * gracefully into the sunlit distance (z = -86).
 */
export function createTrailCurve(): THREE.CatmullRomCurve3 {
  const zStops = [38, 22, 6, -10, -26, -42, -58, -74, -86];
  const points = zStops.map((z) => {
    const x = Math.sin(z * 0.055) * 7.5 + Math.cos(z * 0.028) * 3.0;
    const y = getTerrainHeight(x, z) + 0.08;
    return new THREE.Vector3(x, y, z);
  });
  return new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.5);
}

export interface BreezeState {
  time: number;
  strength: number;
  gust: number;
}

export interface WorldHandles {
  clouds: THREE.Group[];
  wildflowers: THREE.InstancedMesh;
  grass: THREE.InstancedMesh;
  pollen: THREE.Points;
  update: (time: number, breeze?: BreezeState) => void;
  dispose: () => void;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0.0, "rgba(18, 28, 14, 0.44)");
  grad.addColorStop(0.55, "rgba(18, 28, 14, 0.2)");
  grad.addColorStop(1.0, "rgba(18, 28, 14, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createSkyDome(): THREE.Mesh {
  const geo = new THREE.SphereGeometry(250, 36, 24);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color("#4A90D9") },
      midColor: { value: new THREE.Color("#A6D6F5") },
      horizonColor: { value: new THREE.Color("#FCEAD8") },
      sunGlowColor: { value: new THREE.Color("#FFF4D4") },
      sunDir: { value: new THREE.Vector3(-48, 34, -135).normalize() },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 midColor;
      uniform vec3 horizonColor;
      uniform vec3 sunGlowColor;
      uniform vec3 sunDir;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = dir.y;
        float t1 = smoothstep(-0.08, 0.24, h);
        float t2 = smoothstep(0.20, 0.72, h);
        vec3 col = mix(horizonColor, midColor, t1);
        col = mix(col, topColor, t2);
        float sunAmt = max(dot(dir, sunDir), 0.0);
        col += sunGlowColor * pow(sunAmt, 10.0) * 0.22;
        col += vec3(1.0, 0.96, 0.88) * pow(sunAmt, 84.0) * 0.36;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return new THREE.Mesh(geo, mat);
}

function createTerrainPBRMaps() {
  const size = 256;
  const albedoC = document.createElement("canvas");
  const roughC = document.createElement("canvas");
  const bumpC = document.createElement("canvas");
  albedoC.width = roughC.width = bumpC.width = size;
  albedoC.height = roughC.height = bumpC.height = size;

  const aCtx = albedoC.getContext("2d")!;
  const rCtx = roughC.getContext("2d")!;
  const bCtx = bumpC.getContext("2d")!;

  aCtx.fillStyle = "#E9F2E1";
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = "rgb(232,232,232)";
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "rgb(128,128,128)";
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 3200; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const len = 2 + Math.random() * 5;
    const ang = -Math.PI / 2 + (Math.random() - 0.5) * 0.9;
    aCtx.strokeStyle =
      i % 4 === 0
        ? "rgba(255, 250, 224, 0.24)"
        : i % 4 === 1
        ? "rgba(86, 134, 58, 0.2)"
        : i % 4 === 2
        ? "rgba(126, 174, 82, 0.2)"
        : "rgba(248, 210, 220, 0.14)";
    aCtx.lineWidth = 1;
    aCtx.beginPath();
    aCtx.moveTo(x, y);
    aCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    aCtx.stroke();

    const rv = 216 + Math.floor(Math.random() * 30);
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.fillRect(x, y, 2, 2);

    const bv = 104 + Math.floor(Math.random() * 48);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(x, y, 2, 3);
  }

  const setup = (c: HTMLCanvasElement, isColor: boolean) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(24, 24);
    if (isColor) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  return {
    map: setup(albedoC, true),
    roughnessMap: setup(roughC, false),
    bumpMap: setup(bumpC, false),
  };
}

function createBarkPBRMaps() {
  const size = 128;
  const aC = document.createElement("canvas");
  const bC = document.createElement("canvas");
  const rC = document.createElement("canvas");
  aC.width = bC.width = rC.width = size;
  aC.height = bC.height = rC.height = size;

  const aCtx = aC.getContext("2d")!;
  const bCtx = bC.getContext("2d")!;
  const rCtx = rC.getContext("2d")!;

  aCtx.fillStyle = "#6F503B";
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "rgb(128,128,128)";
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = "rgb(236,236,236)";
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 200; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const w = 1.5 + Math.random() * 2.5;
    const h = 14 + Math.random() * 44;
    aCtx.fillStyle = i % 2 === 0 ? "rgba(54,34,22,0.42)" : "rgba(148,116,88,0.28)";
    aCtx.fillRect(x, y, w, h);
    const bv = i % 2 === 0 ? 82 : 174;
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(x, y, w, h);
  }

  const wrap = (c: HTMLCanvasElement, color: boolean) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    if (color) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  return {
    map: wrap(aC, true),
    bumpMap: wrap(bC, false),
    roughnessMap: wrap(rC, false),
  };
}

function createTerrainMesh(pbr: ReturnType<typeof createTerrainPBRMaps>): THREE.Mesh {
  const size = 250;
  const segs = 136;
  const geo = new THREE.PlaneGeometry(size, size, segs, segs);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cShadow = new THREE.Color("#52803E");
  const cMid = new THREE.Color("#6DA04C");
  const cLush = new THREE.Color("#86B858");
  const cSun = new THREE.Color("#ACCC68");
  const temp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i) - 26;
    pos.setZ(i, z);
    const y = getTerrainHeight(x, z);
    pos.setY(i, y);

    const n = THREE.MathUtils.clamp((y + 1.5) / 6.6, 0, 1);
    const patch = (Math.sin(x * 0.12) * Math.cos(z * 0.12) + 1) * 0.5;
    const mixVal = THREE.MathUtils.clamp(n * 0.7 + patch * 0.3, 0, 1);

    if (mixVal < 0.35) temp.lerpColors(cShadow, cMid, mixVal / 0.35);
    else if (mixVal < 0.72) temp.lerpColors(cMid, cLush, (mixVal - 0.35) / 0.37);
    else temp.lerpColors(cLush, cSun, (mixVal - 0.72) / 0.28);

    colors[i * 3] = temp.r;
    colors[i * 3 + 1] = temp.g;
    colors[i * 3 + 2] = temp.b;
  }

  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    map: pbr.map,
    roughnessMap: pbr.roughnessMap,
    bumpMap: pbr.bumpMap,
    bumpScale: 0.03,
    roughness: 1.0,
    metalness: 0.0,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  return mesh;
}

function createTrailRibbon(curve: THREE.CatmullRomCurve3): { mesh: THREE.Mesh; textures: THREE.CanvasTexture[] } {
  const divisions = 220;
  const halfWidth = 1.68;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= divisions; i++) {
    const t = i / divisions;
    const p = curve.getPoint(t);
    const tan = curve.getTangent(t);
    const right = new THREE.Vector3(-tan.z, 0, tan.x).normalize();

    const wobble = Math.sin(t * 42) * 0.14;
    const leftPt = p.clone().addScaledVector(right, -(halfWidth + wobble));
    const rightPt = p.clone().addScaledVector(right, halfWidth - wobble * 0.5);
    leftPt.y = getTerrainHeight(leftPt.x, leftPt.z) + 0.12;
    rightPt.y = getTerrainHeight(rightPt.x, rightPt.z) + 0.12;

    positions.push(leftPt.x, leftPt.y, leftPt.z);
    positions.push(rightPt.x, rightPt.y, rightPt.z);
    uvs.push(0, t * 26, 1, t * 26);

    if (i < divisions) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2);
      indices.push(a + 1, a + 3, a + 2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const aC = document.createElement("canvas");
  const rC = document.createElement("canvas");
  aC.width = rC.width = 256;
  aC.height = rC.height = 256;

  const ctx = aC.getContext("2d")!;
  const rCtx = rC.getContext("2d")!;
  ctx.clearRect(0, 0, 256, 256);
  rCtx.fillStyle = "rgb(236,236,236)";
  rCtx.fillRect(0, 0, 256, 256);

  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0.0, "rgba(182, 152, 118, 0.0)");
  grad.addColorStop(0.14, "rgba(196, 168, 134, 0.85)");
  grad.addColorStop(0.32, "rgba(228, 206, 174, 1.0)");
  grad.addColorStop(0.5, "rgba(238, 218, 188, 1.0)");
  grad.addColorStop(0.68, "rgba(228, 206, 174, 1.0)");
  grad.addColorStop(0.86, "rgba(196, 168, 134, 0.85)");
  grad.addColorStop(1.0, "rgba(182, 152, 118, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 420; i++) {
    const x = 22 + Math.random() * 212;
    const y = Math.random() * 256;
    const r = 1.0 + Math.random() * 2.2;
    if (i < 120 && (x < 68 || x > 188)) {
      ctx.fillStyle = i % 2 === 0 ? "rgba(255, 184, 202, 0.52)" : "rgba(255, 250, 236, 0.48)";
    } else {
      ctx.fillStyle = i % 2 === 0 ? "rgba(250, 240, 222, 0.25)" : "rgba(176, 146, 112, 0.18)";
    }
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const setup = (c: HTMLCanvasElement, color: boolean) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.ClampToEdgeWrapping;
    t.wrapT = THREE.RepeatWrapping;
    if (color) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  const map = setup(aC, true);
  const roughnessMap = setup(rC, false);

  const mat = new THREE.MeshStandardMaterial({
    map,
    roughnessMap,
    transparent: true,
    roughness: 1.0,
    metalness: 0,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  return { mesh, textures: [map, roughnessMap] };
}

function createLeafClusterGeometry(radius: number, seed: number): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(radius, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const bump =
      1 +
      Math.sin(vx * 3.1 + seed) * 0.14 +
      Math.cos(vy * 3.7 - seed * 0.7) * 0.12 +
      Math.sin(vz * 2.9 + seed * 1.3) * 0.14;
    pos.setXYZ(i, vx * bump, vy * bump * 0.88, vz * bump);
  }
  geo.computeVertexNormals();
  return geo;
}

function createOrganicTree(
  scale: number,
  hueShift: number,
  barkPbr: ReturnType<typeof createBarkPBRMaps>,
  clusterGeos: THREE.BufferGeometry[],
  isBlossomTree: boolean
): THREE.Group {
  const group = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({
    map: barkPbr.map,
    bumpMap: barkPbr.bumpMap,
    bumpScale: 0.05,
    roughnessMap: barkPbr.roughnessMap,
    roughness: 1.0,
  });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.36, 2.7, 9), trunkMat);
  trunk.position.y = 1.3;
  trunk.rotation.z = hueShift * 1.2;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  group.add(trunk);

  const branchL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.15, 1.35, 7), trunkMat);
  branchL.position.set(-0.42, 2.25, 0.12);
  branchL.rotation.z = 0.58;
  branchL.rotation.x = 0.15;
  branchL.castShadow = true;
  group.add(branchL);

  const branchR = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 1.25, 7), trunkMat);
  branchR.position.set(0.38, 2.35, -0.15);
  branchR.rotation.z = -0.52;
  branchR.rotation.x = -0.18;
  branchR.castShadow = true;
  group.add(branchR);

  const leafPalette = isBlossomTree
    ? ["#F8BBD0", "#F48FB1", "#FCE4EC", "#FFB6C1"]
    : ["#386C34", "#4F8940", "#69A54D", "#90BE62"];

  const layout = [
    { x: 0.0, y: 3.15, z: 0.0, sx: 1.15, sy: 0.9, sz: 1.08, gi: 0, ci: 0 },
    { x: -1.15, y: 2.75, z: 0.45, sx: 0.92, sy: 0.78, sz: 0.9, gi: 1, ci: 1 },
    { x: 1.1, y: 2.85, z: -0.35, sx: 0.95, sy: 0.8, sz: 0.92, gi: 2, ci: 1 },
    { x: -0.35, y: 2.85, z: -0.95, sx: 0.88, sy: 0.76, sz: 0.85, gi: 1, ci: 0 },
    { x: 0.45, y: 3.75, z: 0.42, sx: 0.86, sy: 0.74, sz: 0.86, gi: 0, ci: 2 },
    { x: -0.38, y: 3.95, z: -0.22, sx: 0.76, sy: 0.68, sz: 0.78, gi: 2, ci: 3 },
  ];

  for (const p of layout) {
    const col = new THREE.Color(leafPalette[p.ci]);
    col.offsetHSL(hueShift, 0.0, 0);
    const mat = new THREE.MeshStandardMaterial({
      color: col,
      roughness: 0.9,
      metalness: 0.0,
    });
    const mesh = new THREE.Mesh(clusterGeos[p.gi], mat);
    mesh.position.set(p.x, p.y, p.z);
    mesh.scale.set(p.sx, p.sy, p.sz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  group.scale.setScalar(scale);
  return group;
}

function createCloud(scale = 1): THREE.Group {
  const group = new THREE.Group();
  const topMat = new THREE.MeshStandardMaterial({
    color: "#FFFDF9",
    emissive: "#F2E2CC",
    emissiveIntensity: 0.18,
    roughness: 1,
    metalness: 0,
  });
  const baseMat = new THREE.MeshStandardMaterial({
    color: "#DCE6F4",
    emissive: "#C8D5EC",
    emissiveIntensity: 0.1,
    roughness: 1,
    metalness: 0,
  });
  const puffs = [
    { x: 0, y: 0.15, z: 0, r: 2.9, top: true },
    { x: -2.5, y: -0.42, z: 0.25, r: 2.1, top: false },
    { x: 2.6, y: -0.4, z: -0.2, r: 2.2, top: false },
    { x: 1.15, y: 1.0, z: 0.28, r: 1.9, top: true },
    { x: -1.15, y: 0.78, z: -0.25, r: 1.78, top: true },
    { x: 3.9, y: -0.72, z: 0.1, r: 1.35, top: false },
  ];
  for (const p of puffs) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(p.r, 14, 10), p.top ? topMat : baseMat);
    m.position.set(p.x, p.y, p.z);
    m.scale.y = 0.64;
    group.add(m);
  }
  group.scale.setScalar(scale);
  return group;
}

function createTurfClusterGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];

  const rootCol = new THREE.Color("#497536");
  const tipCol = new THREE.Color("#96BA5C");

  const blades = [
    { ox: -0.05, oz: -0.02, h: 0.16, w: 0.032, tiltX: -0.04, tiltZ: 0.05 },
    { ox: 0.05, oz: 0.03, h: 0.14, w: 0.03, tiltX: 0.05, tiltZ: -0.03 },
    { ox: -0.01, oz: 0.05, h: 0.19, w: 0.028, tiltX: 0.02, tiltZ: 0.06 },
    { ox: 0.02, oz: -0.05, h: 0.12, w: 0.028, tiltX: -0.05, tiltZ: -0.04 },
  ];

  let vOffset = 0;
  for (const b of blades) {
    const midY = b.h * 0.55;
    positions.push(
      b.ox - b.w * 0.5, 0, b.oz,
      b.ox + b.w * 0.5, 0, b.oz,
      b.ox - b.w * 0.35 + b.tiltX * 0.4, midY, b.oz + b.tiltZ * 0.4,
      b.ox + b.w * 0.35 + b.tiltX * 0.4, midY, b.oz + b.tiltZ * 0.4,
      b.ox + b.tiltX, b.h, b.oz + b.tiltZ
    );
    const midCol = new THREE.Color().lerpColors(rootCol, tipCol, 0.55);
    const pts = [rootCol, rootCol, midCol, midCol, tipCol];
    for (const c of pts) {
      colors.push(c.r, c.g, c.b);
      normals.push(0, 1, 0);
    }
    indices.push(
      vOffset, vOffset + 1, vOffset + 2,
      vOffset + 1, vOffset + 3, vOffset + 2,
      vOffset + 2, vOffset + 3, vOffset + 4
    );
    vOffset += 5;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geo.setIndex(indices);
  return geo;
}

export function createWorld(scene: THREE.Scene, curve: THREE.CatmullRomCurve3): WorldHandles {
  // Crisp sunlit clarity so distant windmill and flowerbeds stay vibrant
  scene.fog = new THREE.FogExp2("#ECF3F7", 0.0036);
  scene.add(createSkyDome());

  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(10.5, 24, 24),
    new THREE.MeshBasicMaterial({ color: "#FFF4CC" })
  );
  sun.position.set(-48, 34, -135);
  scene.add(sun);

  const hemi = new THREE.HemisphereLight("#C6E4FF", "#4E7834", 0.8);
  scene.add(hemi);

  const sunLight = new THREE.DirectionalLight("#FFF3D6", 2.2);
  sunLight.position.set(-34, 46, 22);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 5;
  sunLight.shadow.camera.far = 165;
  sunLight.shadow.camera.left = -58;
  sunLight.shadow.camera.right = 58;
  sunLight.shadow.camera.top = 58;
  sunLight.shadow.camera.bottom = -58;
  sunLight.shadow.bias = -0.0004;
  sunLight.shadow.normalBias = 0.03;
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight("#FFC8A0", 0.42);
  rimLight.position.set(28, 18, -72);
  scene.add(rimLight);

  const terrainPbr = createTerrainPBRMaps();
  scene.add(createTerrainMesh(terrainPbr));
  const trail = createTrailRibbon(curve);
  scene.add(trail.mesh);

  const barkPbr = createBarkPBRMaps();
  const clusterGeos = [
    createLeafClusterGeometry(1.38, 1.1),
    createLeafClusterGeometry(1.12, 3.7),
    createLeafClusterGeometry(1.02, 7.2),
  ];

  const treeCount = 46;
  const aoTex = createContactShadowTexture();
  const aoMat = new THREE.MeshBasicMaterial({
    map: aoTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.65,
  });

  for (let i = 0; i < treeCount; i++) {
    const z = 44 - (i / treeCount) * 145 + Math.sin(i * 12.9) * 3.5;
    const side = i % 2 === 0 ? -1 : 1;
    const trailX = Math.sin(z * 0.055) * 7.5 + Math.cos(z * 0.028) * 3.0;
    const offset = 9.0 + Math.abs(Math.sin(i * 7.3)) * 22;
    const x = trailX + side * offset;
    const y = getTerrainHeight(x, z);
    const scale = 0.85 + Math.abs(Math.cos(i * 4.7)) * 0.92;
    const hueShift = Math.sin(i * 3.1) * 0.018;
    const isBlossom = i % 4 === 0;
    const tree = createOrganicTree(scale, hueShift, barkPbr, clusterGeos, isBlossom);
    tree.position.set(x, y - 0.16, z);
    tree.rotation.y = i * 1.15;
    scene.add(tree);

    const ao = new THREE.Mesh(new THREE.PlaneGeometry(3.6 * scale, 3.6 * scale), aoMat);
    ao.rotation.x = -Math.PI / 2;
    ao.position.set(x, y + 0.03, z);
    scene.add(ao);
  }

  // ---------------- ALPHA-TESTED MULTI-PETAL FLOWER GARDEN ----------------
  const isSmallScreen = typeof window !== "undefined" && window.innerWidth < 768;
  const dummy = new THREE.Object3D();

  // Procedural alpha-tested 7-petal blossom texture (white petals tinted by instanceColor + warm yellow center)
  const makeBlossomTexture = (petalCount: number): THREE.CanvasTexture => {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d")!;
    ctx.clearRect(0, 0, 128, 128);
    ctx.save();
    ctx.translate(64, 64);
    for (let p = 0; p < petalCount; p++) {
      ctx.save();
      ctx.rotate((p / petalCount) * Math.PI * 2);
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.ellipse(0, -34, 15, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Warm golden stamen center
    const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, 18);
    grad.addColorStop(0, "#F59E0B");
    grad.addColorStop(0.7, "#FDE047");
    grad.addColorStop(1, "#FEF08A");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  // Procedural alpha-tested lavender/lupine sprig card (slender green stem + clustered florets)
  const makeLavenderSprigTexture = (): THREE.CanvasTexture => {
    const c = document.createElement("canvas");
    c.width = 96;
    c.height = 160;
    const ctx = c.getContext("2d")!;
    ctx.clearRect(0, 0, 96, 160);
    // Slender stem + basal leaves
    ctx.strokeStyle = "#3F7035";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(48, 156);
    ctx.quadraticCurveTo(46, 100, 48, 28);
    ctx.stroke();
    ctx.fillStyle = "#4D8240";
    ctx.beginPath();
    ctx.ellipse(34, 134, 6, 22, -0.5, 0, Math.PI * 2);
    ctx.ellipse(62, 132, 6, 22, 0.5, 0, Math.PI * 2);
    ctx.fill();
    // Soft clustered florets tapering upward
    const floretRows = [
      { y: 92, spread: 16, n: 4, r: 8 },
      { y: 74, spread: 15, n: 4, r: 8 },
      { y: 56, spread: 12, n: 3, r: 7.5 },
      { y: 38, spread: 9, n: 3, r: 7 },
      { y: 22, spread: 4, n: 2, r: 6 },
    ];
    for (const row of floretRows) {
      for (let k = 0; k < row.n; k++) {
        const fx = 48 + (row.n === 1 ? 0 : ((k / (row.n - 1)) - 0.5) * 2 * row.spread);
        const fy = row.y + (k % 2 === 0 ? -3 : 3);
        ctx.fillStyle = k % 2 === 0 ? "#E9D5FF" : "#FFFFFF";
        ctx.beginPath();
        ctx.arc(fx, fy, row.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  // Crossed quad geometry helper so alpha-tested flower sprites look 3D from every angle
  const createCrossedQuad = (w: number, h: number, yOffset: number): THREE.BufferGeometry => {
    const positions: number[] = [];
    const uvs: number[] = [];
    const normals: number[] = [];
    const indices: number[] = [];
    const hw = w * 0.5;
    for (let k = 0; k < 2; k++) {
      const ang = (k * Math.PI) / 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const base = k * 4;
      positions.push(
        -hw * ca, yOffset, -hw * sa,
        hw * ca, yOffset, hw * sa,
        hw * ca, yOffset + h, hw * sa,
        -hw * ca, yOffset + h, -hw * sa
      );
      uvs.push(0, 0, 1, 0, 1, 1, 0, 1);
      for (let n = 0; n < 4; n++) normals.push(0, 1, 0);
      indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
    g.setIndex(indices);
    return g;
  };

  const daisyTex = makeBlossomTexture(8);
  const roseTex = makeBlossomTexture(6);
  const lavenderTex = makeLavenderSprigTexture();

  // 1. Soft green low garden turf
  const grassCount = isSmallScreen ? 2000 : 4800;
  const grassGeo = createTurfClusterGeometry();
  const grassMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.92,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  const grass = new THREE.InstancedMesh(grassGeo, grassMat, grassCount);
  const gColor = new THREE.Color();
  for (let i = 0; i < grassCount; i++) {
    const t = Math.abs(Math.sin(i * 17.89 + 0.3));
    const p = curve.getPoint(t);
    const side = i % 2 === 0 ? -1 : 1;
    const dist = 1.85 + Math.pow(Math.abs(Math.cos(i * 31.17)), 1.05) * 16.5;
    const gx = p.x + side * dist + Math.sin(i * 9.7) * 0.85;
    const gz = p.z + Math.cos(i * 7.13) * 2.8;
    const gy = getTerrainHeight(gx, gz);
    dummy.position.set(gx, gy - 0.015, gz);
    dummy.rotation.set(Math.sin(i * 2.1) * 0.08, i * 2.399, Math.cos(i * 1.7) * 0.08);
    const s = 0.72 + Math.abs(Math.sin(i * 4.3)) * 0.65;
    dummy.scale.set(s * 1.15, s * 0.85, s * 1.15);
    dummy.updateMatrix();
    grass.setMatrixAt(i, dummy.matrix);
    gColor.setHSL(0.24 + Math.sin(i * 0.7) * 0.025, 0.42, 0.46 + Math.cos(i * 1.3) * 0.06);
    grass.setColorAt(i, gColor);
  }
  grass.instanceMatrix.needsUpdate = true;
  if (grass.instanceColor) grass.instanceColor.needsUpdate = true;
  grass.receiveShadow = true;
  scene.add(grass);

  // 2. Compact Darker-Emerald Leafy Bush Mounds anchoring flowerbeds naturally
  const shrubCount = isSmallScreen ? 450 : 1150;
  const shrubGeo = new THREE.SphereGeometry(0.19, 9, 7);
  shrubGeo.scale(1.3, 0.56, 1.25);
  const shrubMat = new THREE.MeshStandardMaterial({ roughness: 0.94, metalness: 0.0 });
  const shrubs = new THREE.InstancedMesh(shrubGeo, shrubMat, shrubCount);
  const shrubPalette = [new THREE.Color("#2D5A27"), new THREE.Color("#3D6E34"), new THREE.Color("#4F8240")];
  for (let i = 0; i < shrubCount; i++) {
    const bedIndex = i % 10;
    const bedT = 0.04 + bedIndex * 0.095 + Math.cos(i * 1.7) * 0.032;
    const p = curve.getPoint(THREE.MathUtils.clamp(bedT, 0.02, 0.96));
    const side = bedIndex % 2 === 0 ? -1 : 1;
    const dist = 2.15 + Math.abs(Math.cos(i * 13.19)) * 4.8;
    const fx = p.x + side * dist + Math.sin(i * 3.1) * 0.6;
    const fz = p.z + Math.cos(i * 6.9) * 0.95;
    const fy = getTerrainHeight(fx, fz) + 0.03;
    dummy.position.set(fx, fy, fz);
    dummy.rotation.set(0, i * 2.1, 0);
    const s = 0.78 + Math.abs(Math.sin(i * 2.9)) * 0.72;
    dummy.scale.set(s, s * 0.75, s);
    dummy.updateMatrix();
    shrubs.setMatrixAt(i, dummy.matrix);
    shrubs.setColorAt(i, shrubPalette[i % shrubPalette.length]);
  }
  shrubs.instanceMatrix.needsUpdate = true;
  if (shrubs.instanceColor) shrubs.instanceColor.needsUpdate = true;
  shrubs.receiveShadow = true;
  scene.add(shrubs);

  // 3. Alpha-Tested Crossed Lavender/Lupine Sprig Clusters tucked inside leafy mounds
  const lavCount = isSmallScreen ? 650 : 1550;
  const lavGeo = createCrossedQuad(0.28, 0.5, 0.0);
  const lavMat = new THREE.MeshBasicMaterial({
    map: lavenderTex,
    alphaTest: 0.45,
    side: THREE.DoubleSide,
  });
  const lavender = new THREE.InstancedMesh(lavGeo, lavMat, lavCount);
  const lavPalette = [new THREE.Color("#A882E3"), new THREE.Color("#C09BE8"), new THREE.Color("#8E65C7")];
  for (let i = 0; i < lavCount; i++) {
    const bedIndex = i % 10;
    const bedT = 0.04 + bedIndex * 0.095 + Math.sin(i * 1.9) * 0.028;
    const p = curve.getPoint(THREE.MathUtils.clamp(bedT, 0.02, 0.96));
    const side = bedIndex % 2 === 0 ? -1 : 1;
    const dist = 2.2 + Math.abs(Math.cos(i * 7.31)) * 4.5;
    const fx = p.x + side * dist + Math.sin(i * 3.9) * 0.65;
    const fz = p.z + Math.cos(i * 5.7) * 0.85;
    const fy = getTerrainHeight(fx, fz);
    dummy.position.set(fx, fy - 0.02, fz);
    dummy.rotation.set(Math.sin(i) * 0.08, i * 1.7, Math.cos(i) * 0.08);
    const s = 0.78 + Math.abs(Math.sin(i * 4.1)) * 0.58;
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    lavender.setMatrixAt(i, dummy.matrix);
    lavender.setColorAt(i, lavPalette[i % lavPalette.length]);
  }
  lavender.instanceMatrix.needsUpdate = true;
  if (lavender.instanceColor) lavender.instanceColor.needsUpdate = true;
  scene.add(lavender);

  // 4. Multi-Petal Blush Pink & Rose Blossoms (alpha-tested crossed quads + angled faces)
  const roseCount = isSmallScreen ? 750 : 1850;
  const roseGeo = createCrossedQuad(0.28, 0.28, 0.08);
  const roseMat = new THREE.MeshBasicMaterial({
    map: roseTex,
    alphaTest: 0.45,
    side: THREE.DoubleSide,
  });
  const roses = new THREE.InstancedMesh(roseGeo, roseMat, roseCount);
  const rosePalette = [new THREE.Color("#FF99B0"), new THREE.Color("#FFB8C8"), new THREE.Color("#FFD8E2"), new THREE.Color("#FFF2F5")];
  for (let i = 0; i < roseCount; i++) {
    const bedIndex = i % 10;
    const bedT = 0.06 + bedIndex * 0.092 + Math.cos(i * 2.3) * 0.03;
    const p = curve.getPoint(THREE.MathUtils.clamp(bedT, 0.02, 0.96));
    const side = bedIndex % 2 === 0 ? 1 : -1;
    const dist = 2.0 + Math.abs(Math.cos(i * 9.83)) * 5.0;
    const fx = p.x + side * dist + Math.cos(i * 4.7) * 0.6;
    const fz = p.z + Math.sin(i * 6.3) * 0.9;
    const fy = getTerrainHeight(fx, fz);
    dummy.position.set(fx, fy - 0.01, fz);
    dummy.rotation.set(-0.28 + Math.sin(i) * 0.16, i * 1.3, Math.cos(i) * 0.14);
    const s = 0.72 + Math.abs(Math.sin(i * 3.1)) * 0.56;
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    roses.setMatrixAt(i, dummy.matrix);
    roses.setColorAt(i, rosePalette[i % rosePalette.length]);
  }
  roses.instanceMatrix.needsUpdate = true;
  if (roses.instanceColor) roses.instanceColor.needsUpdate = true;
  scene.add(roses);

  // 5. Delicate White Daisies & Buttercups (alpha-tested 8-petal blossoms)
  const daisyCount = isSmallScreen ? 900 : 2200;
  const daisyGeo = new THREE.PlaneGeometry(0.24, 0.24);
  daisyGeo.rotateX(-Math.PI / 2.6);
  daisyGeo.translate(0, 0.14, 0);
  const daisyMat = new THREE.MeshBasicMaterial({
    map: daisyTex,
    alphaTest: 0.45,
    side: THREE.DoubleSide,
  });
  const wildflowers = new THREE.InstancedMesh(daisyGeo, daisyMat, daisyCount);
  const daisyPalette = [new THREE.Color("#FFFFFF"), new THREE.Color("#FFFBEB"), new THREE.Color("#FFE599")];
  for (let i = 0; i < daisyCount; i++) {
    const bedIndex = i % 12;
    const bedT = 0.02 + bedIndex * 0.08 + Math.sin(i * 3.1) * 0.028;
    const p = curve.getPoint(THREE.MathUtils.clamp(bedT, 0.02, 0.96));
    const side = i % 2 === 0 ? -1 : 1;
    const dist = 1.9 + Math.abs(Math.cos(i * 11.73)) * 6.2;
    const fx = p.x + side * dist + Math.sin(i * 5.2) * 0.65;
    const fz = p.z + Math.cos(i * 4.4) * 1.1;
    const fy = getTerrainHeight(fx, fz);
    dummy.position.set(fx, fy, fz);
    dummy.rotation.set(Math.sin(i) * 0.16, i * 1.9, Math.cos(i) * 0.16);
    const s = 0.72 + Math.abs(Math.sin(i * 3.3)) * 0.52;
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    wildflowers.setMatrixAt(i, dummy.matrix);
    wildflowers.setColorAt(i, daisyPalette[i % daisyPalette.length]);
  }
  wildflowers.instanceMatrix.needsUpdate = true;
  if (wildflowers.instanceColor) wildflowers.instanceColor.needsUpdate = true;
  scene.add(wildflowers);

  // Drifting soft pink & cream garden petals
  const pollenCount = isSmallScreen ? 120 : 240;
  const pollenPositions = new Float32Array(pollenCount * 3);
  const pollenColors = new Float32Array(pollenCount * 3);
  const pPink = new THREE.Color("#FFC2D4");
  const pCream = new THREE.Color("#FFF6DC");
  for (let i = 0; i < pollenCount; i++) {
    const px = Math.sin(i * 12.9898) * 32;
    const pz = 34 - (i / pollenCount) * 120;
    const py = getTerrainHeight(px, pz) + 0.7 + Math.abs(Math.cos(i * 7.13)) * 5.8;
    pollenPositions[i * 3] = px;
    pollenPositions[i * 3 + 1] = py;
    pollenPositions[i * 3 + 2] = pz;
    const c = i % 2 === 0 ? pPink : pCream;
    pollenColors[i * 3] = c.r;
    pollenColors[i * 3 + 1] = c.g;
    pollenColors[i * 3 + 2] = c.b;
  }
  const pollenGeo = new THREE.BufferGeometry();
  pollenGeo.setAttribute("position", new THREE.BufferAttribute(pollenPositions, 3));
  pollenGeo.setAttribute("color", new THREE.BufferAttribute(pollenColors, 3));
  const pollenMat = new THREE.PointsMaterial({
    vertexColors: true,
    size: 0.2,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
  });
  const pollen = new THREE.Points(pollenGeo, pollenMat);
  scene.add(pollen);

  const clouds: THREE.Group[] = [];
  const cloudSpots = [
    [-36, 24, -40, 1.4],
    [32, 27, -25, 1.25],
    [-12, 31, -85, 1.65],
    [36, 23, -72, 1.35],
    [-40, 22, 6, 1.15],
    [22, 29, -108, 1.55],
    [8, 25, 12, 0.98],
  ];
  for (const [cx, cy, cz, cs] of cloudSpots) {
    const cloud = createCloud(cs);
    cloud.position.set(cx, cy, cz);
    cloud.userData = { baseX: cx, speed: 0.35 + Math.random() * 0.3 };
    scene.add(cloud);
    clouds.push(cloud);
  }

  return {
    clouds,
    wildflowers,
    grass,
    pollen,
    update(time: number, breeze?: BreezeState) {
      const gust = breeze?.gust ?? 0;
      const strength = breeze?.strength ?? 1;
      const windT = breeze?.time ?? time;
      const gustMult = 1 + gust * 1.4;

      for (let i = 0; i < clouds.length; i++) {
        const c = clouds[i];
        c.position.x = c.userData.baseX + Math.sin(windT * 0.08 * c.userData.speed + i) * (6 + gust * 2.5);
      }

      // Synchronized directional breeze (bataas) sweeping across meadow & flowerbeds
      grass.rotation.z = Math.sin(windT * 1.15) * 0.004 * strength * gustMult;
      grass.rotation.x = Math.cos(windT * 0.8) * 0.0018 * gustMult;
      lavender.rotation.z = Math.sin(windT * 1.15 + 0.35) * 0.0085 * strength * gustMult;
      roses.rotation.z = Math.sin(windT * 1.05 + 0.65) * 0.0045 * strength * gustMult;
      wildflowers.rotation.z = Math.sin(windT * 1.1 + 0.45) * 0.005 * strength * gustMult;

      // Drifting petals riding the gentle breeze vector with wrap-around bounds
      pollen.position.x = ((windT * (0.42 + gust * 0.38)) % 18) - 9;
      pollen.position.y = Math.cos(windT * 0.42) * (0.55 + gust * 0.35);
      pollen.position.z = Math.sin(windT * 0.25) * 1.8;
    },
    dispose() {
      terrainPbr.map.dispose();
      terrainPbr.roughnessMap.dispose();
      terrainPbr.bumpMap.dispose();
      barkPbr.map.dispose();
      barkPbr.bumpMap.dispose();
      barkPbr.roughnessMap.dispose();
      trail.textures.forEach((t) => t.dispose());
      aoTex.dispose();
      daisyTex.dispose();
      roseTex.dispose();
      lavenderTex.dispose();
      pollenGeo.dispose();
      pollenMat.dispose();
    },
  };
}
