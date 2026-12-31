import * as THREE from "three";

/**
 * Deterministic rolling meadow height function so terrain, trail, trees,
 * turf clusters, wildflowers, landmarks, and the cyclist all sit flush on the ground.
 */
export function getTerrainHeight(x: number, z: number): number {
  const gentleRoll =
    Math.sin(x * 0.045) * Math.cos(z * 0.04) * 1.55 +
    Math.sin(z * 0.024 + 0.8) * 1.2 +
    Math.cos(x * 0.09 - z * 0.05) * 0.42 +
    Math.sin(x * 0.14 + z * 0.11) * 0.16;
  const trailCenterX = Math.sin(z * 0.055) * 7.5 + Math.cos(z * 0.028) * 3.0;
  const distFromSpine = Math.abs(x - trailCenterX);
  const valleyFlatten = THREE.MathUtils.smoothstep(distFromSpine, 2.2, 11.5);
  const hillRise = Math.max(0, (-z - 15) * 0.045);
  return gentleRoll * (0.28 + 0.72 * valleyFlatten) + hillRise;
}

/**
 * Winding CatmullRomCurve3 dirt trail running from the foreground (z = 38)
 * gracefully into the late-afternoon distance (z = -86).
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

export interface WorldHandles {
  clouds: THREE.Group[];
  wildflowers: THREE.InstancedMesh;
  grass: THREE.InstancedMesh;
  pollen: THREE.Points;
  update: (time: number) => void;
  dispose: () => void;
}

/**
 * Soft radial ambient-occlusion / contact shadow disc texture so objects
 * feel grounded directly onto the soil and grass.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0.0, "rgba(18, 24, 14, 0.48)");
  grad.addColorStop(0.55, "rgba(18, 24, 14, 0.22)");
  grad.addColorStop(1.0, "rgba(18, 24, 14, 0.0)");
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
      topColor: { value: new THREE.Color("#2D6CC4") },
      midColor: { value: new THREE.Color("#8BC7E8") },
      horizonColor: { value: new THREE.Color("#F5E7CE") },
      sunGlowColor: { value: new THREE.Color("#FFF2CE") },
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
        col += sunGlowColor * pow(sunAmt, 10.0) * 0.24;
        col += vec3(1.0, 0.96, 0.86) * pow(sunAmt, 84.0) * 0.42;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return new THREE.Mesh(geo, mat);
}

/** Paired procedural PBR maps for the terrain meadow (albedo, roughness, bump) */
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

  aCtx.fillStyle = "#E4EBDC";
  aCtx.fillRect(0, 0, size, size);
  // Roughness values kept high (0.82 - 0.96 -> 210..245 grayscale) for matte turf
  rCtx.fillStyle = "rgb(232,232,232)";
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "rgb(128,128,128)";
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 3200; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const len = 2 + Math.random() * 5.5;
    const ang = -Math.PI / 2 + (Math.random() - 0.5) * 0.95;

    aCtx.strokeStyle =
      i % 4 === 0
        ? "rgba(255, 248, 214, 0.2)"
        : i % 4 === 1
        ? "rgba(74, 108, 48, 0.22)"
        : i % 4 === 2
        ? "rgba(112, 146, 68, 0.18)"
        : "rgba(104, 88, 62, 0.12)";
    aCtx.lineWidth = 1;
    aCtx.beginPath();
    aCtx.moveTo(x, y);
    aCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    aCtx.stroke();

    const rv = 212 + Math.floor(Math.random() * 34);
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.fillRect(x, y, 2, 2);

    const bv = 100 + Math.floor(Math.random() * 58);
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

/** Procedural bark PBR maps (albedo + bump + roughness) */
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

  aCtx.fillStyle = "#684B36";
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "rgb(128,128,128)";
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = "rgb(236,236,236)";
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 220; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const w = 1.5 + Math.random() * 2.5;
    const h = 14 + Math.random() * 44;
    aCtx.fillStyle = i % 2 === 0 ? "rgba(50,32,20,0.48)" : "rgba(138,108,82,0.28)";
    aCtx.fillRect(x, y, w, h);
    const bv = i % 2 === 0 ? 78 : 178;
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
  const cShadow = new THREE.Color("#4C6E3B");
  const cMid = new THREE.Color("#688D48");
  const cLush = new THREE.Color("#7EA14E");
  const cSun = new THREE.Color("#A2B862");
  const temp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i) - 26;
    pos.setZ(i, z);
    const y = getTerrainHeight(x, z);
    pos.setY(i, y);

    const n = THREE.MathUtils.clamp((y + 1.6) / 6.8, 0, 1);
    const patch = (Math.sin(x * 0.12) * Math.cos(z * 0.12) + 1) * 0.5;
    const mixVal = THREE.MathUtils.clamp(n * 0.72 + patch * 0.28, 0, 1);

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
    bumpScale: 0.04,
    roughness: 1.0, // Multiplied by roughnessMap (0.82-0.96 matte turf)
    metalness: 0.0,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  return mesh;
}

function createTrailRibbon(curve: THREE.CatmullRomCurve3): { mesh: THREE.Mesh; textures: THREE.CanvasTexture[] } {
  const divisions = 220;
  const halfWidth = 1.72;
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
  const bC = document.createElement("canvas");
  aC.width = rC.width = bC.width = 256;
  aC.height = rC.height = bC.height = 256;

  const ctx = aC.getContext("2d")!;
  const rCtx = rC.getContext("2d")!;
  const bCtx = bC.getContext("2d")!;

  ctx.clearRect(0, 0, 256, 256);
  rCtx.fillStyle = "rgb(232,232,232)";
  rCtx.fillRect(0, 0, 256, 256);
  bCtx.fillStyle = "rgb(128,128,128)";
  bCtx.fillRect(0, 0, 256, 256);

  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0.0, "rgba(122, 96, 68, 0.0)");
  grad.addColorStop(0.14, "rgba(128, 102, 72, 0.88)");
  grad.addColorStop(0.32, "rgba(176, 146, 110, 1.0)");
  grad.addColorStop(0.5, "rgba(192, 162, 124, 1.0)");
  grad.addColorStop(0.68, "rgba(176, 146, 110, 1.0)");
  grad.addColorStop(0.86, "rgba(128, 102, 72, 0.88)");
  grad.addColorStop(1.0, "rgba(122, 96, 68, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 850; i++) {
    const x = 18 + Math.random() * 220;
    const y = Math.random() * 256;
    const r = 0.7 + Math.random() * 2.2;
    ctx.fillStyle =
      i % 3 === 0
        ? "rgba(232, 218, 192, 0.36)"
        : i % 3 === 1
        ? "rgba(104, 78, 52, 0.34)"
        : "rgba(148, 118, 84, 0.25)";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    const bv = i % 2 === 0 ? 170 : 90;
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(x, y, r * 1.4, r * 1.4);

    const rv = 208 + Math.floor(Math.random() * 38);
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.fillRect(x, y, 2, 2);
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
  const bumpMap = setup(bC, false);

  const mat = new THREE.MeshStandardMaterial({
    map,
    roughnessMap,
    bumpMap,
    bumpScale: 0.08,
    transparent: true,
    roughness: 1.0,
    metalness: 0,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  return { mesh, textures: [map, roughnessMap, bumpMap] };
}

/** Vertex-displaced organic leaf cluster */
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
  clusterGeos: THREE.BufferGeometry[]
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

  // Natural grounded foliage palette: darker interior depth -> warm sunlit crown
  const leafPalette = ["#2F592E", "#427038", "#5E8B45", "#86A856"];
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
      roughness: 0.92,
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

/** Billowing cumulus cloud with warm cream tops & soft lavender-blue undersides */
function createCloud(scale = 1): THREE.Group {
  const group = new THREE.Group();
  const topMat = new THREE.MeshStandardMaterial({
    color: "#FAF8F2",
    emissive: "#EEDEC4",
    emissiveIntensity: 0.16,
    roughness: 1,
    metalness: 0,
  });
  const baseMat = new THREE.MeshStandardMaterial({
    color: "#D3DEEE",
    emissive: "#BCCAE0",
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

/**
 * Dense, low multi-blade turf cluster (4 curved blades per instance, ~0.12-0.22 units tall)
 * so the meadow reads as soft natural grass carpet rather than tall spiky thorns.
 */
function createTurfClusterGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];

  const rootCol = new THREE.Color("#456534");
  const tipCol = new THREE.Color("#8DA854");

  const blades = [
    { ox: -0.05, oz: -0.02, h: 0.17, w: 0.032, tiltX: -0.04, tiltZ: 0.05 },
    { ox: 0.05, oz: 0.03, h: 0.15, w: 0.03, tiltX: 0.05, tiltZ: -0.03 },
    { ox: -0.01, oz: 0.05, h: 0.2, w: 0.028, tiltX: 0.02, tiltZ: 0.06 },
    { ox: 0.02, oz: -0.05, h: 0.13, w: 0.028, tiltX: -0.05, tiltZ: -0.04 },
  ];

  let vOffset = 0;
  for (const b of blades) {
    const midY = b.h * 0.55;
    // Left root, right root, mid-left, mid-right, tip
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
  // Subtle natural horizon haze (clean clarity on mid-ground & windmill)
  scene.fog = new THREE.FogExp2("#E6EFF5", 0.0052);
  scene.add(createSkyDome());

  // Soft warm late-afternoon sun disc
  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(10.5, 24, 24),
    new THREE.MeshBasicMaterial({ color: "#FFF2C8" })
  );
  sun.position.set(-48, 34, -135);
  scene.add(sun);

  // Balanced realistic lighting rig
  const hemi = new THREE.HemisphereLight("#B5DCFA", "#3F5B2C", 0.72);
  scene.add(hemi);

  const sunLight = new THREE.DirectionalLight("#FFF0D2", 2.15);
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

  const rimLight = new THREE.DirectionalLight("#F5C48E", 0.45);
  rimLight.position.set(28, 18, -72);
  scene.add(rimLight);

  // Terrain & gravel trail with paired procedural PBR maps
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

  // Organic layered trees framing the meadow
  const treeCount = 48;
  const aoTex = createContactShadowTexture();
  const aoMat = new THREE.MeshBasicMaterial({
    map: aoTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.72,
  });

  for (let i = 0; i < treeCount; i++) {
    const z = 44 - (i / treeCount) * 145 + Math.sin(i * 12.9) * 3.5;
    const side = i % 2 === 0 ? -1 : 1;
    const trailX = Math.sin(z * 0.055) * 7.5 + Math.cos(z * 0.028) * 3.0;
    const offset = 8.6 + Math.abs(Math.sin(i * 7.3)) * 22;
    const x = trailX + side * offset;
    const y = getTerrainHeight(x, z);
    const scale = 0.85 + Math.abs(Math.cos(i * 4.7)) * 0.92;
    const hueShift = Math.sin(i * 3.1) * 0.02;
    const tree = createOrganicTree(scale, hueShift, barkPbr, clusterGeos);
    tree.position.set(x, y - 0.16, z);
    tree.rotation.y = i * 1.15;
    scene.add(tree);

    // Soft tree-base AO contact shadow disc
    const ao = new THREE.Mesh(new THREE.PlaneGeometry(3.8 * scale, 3.8 * scale), aoMat);
    ao.rotation.x = -Math.PI / 2;
    ao.position.set(x, y + 0.03, z);
    scene.add(ao);
  }

  // Roadside natural pebbles & rocks
  const rockCount = 120;
  const rockGeo = new THREE.DodecahedronGeometry(0.2, 0);
  const rockMat = new THREE.MeshStandardMaterial({
    color: "#8E877D",
    roughness: 0.94,
    metalness: 0.02,
  });
  const rocks = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < rockCount; i++) {
    const t = Math.abs(Math.sin(i * 23.17));
    const p = curve.getPoint(t);
    const side = i % 2 === 0 ? -1 : 1;
    const dist = 1.72 + Math.abs(Math.cos(i * 13.7)) * 2.1;
    const rx = p.x + side * dist;
    const rz = p.z + Math.sin(i * 6.4) * 1.2;
    const ry = getTerrainHeight(rx, rz) + 0.035;
    dummy.position.set(rx, ry, rz);
    dummy.rotation.set(i * 0.7, i * 1.3, 0);
    dummy.scale.set(0.65 + (i % 4) * 0.22, 0.42 + (i % 3) * 0.14, 0.6 + (i % 3) * 0.22);
    dummy.updateMatrix();
    rocks.setMatrixAt(i, dummy.matrix);
  }
  rocks.instanceMatrix.needsUpdate = true;
  rocks.receiveShadow = true;
  scene.add(rocks);

  // Dense, low multi-blade turf clusters carpet (zero tall thorns!)
  const isSmallScreen = typeof window !== "undefined" && window.innerWidth < 768;
  const grassCount = isSmallScreen ? 3200 : 8500;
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
    // Keep strictly outside road centerline & edges
    const dist = 1.98 + Math.pow(Math.abs(Math.cos(i * 31.17)), 1.05) * 16.5;
    const gx = p.x + side * dist + Math.sin(i * 9.7) * 0.85;
    const gz = p.z + Math.cos(i * 7.13) * 2.8;
    const gy = getTerrainHeight(gx, gz);
    dummy.position.set(gx, gy - 0.015, gz);
    dummy.rotation.set(Math.sin(i * 2.1) * 0.08, i * 2.399, Math.cos(i * 1.7) * 0.08);
    const s = 0.72 + Math.abs(Math.sin(i * 4.3)) * 0.65;
    dummy.scale.set(s * 1.15, s * 0.85, s * 1.15);
    dummy.updateMatrix();
    grass.setMatrixAt(i, dummy.matrix);
    gColor.setHSL(0.24 + Math.sin(i * 0.7) * 0.025, 0.36, 0.44 + Math.cos(i * 1.3) * 0.06);
    grass.setColorAt(i, gColor);
  }
  grass.instanceMatrix.needsUpdate = true;
  if (grass.instanceColor) grass.instanceColor.needsUpdate = true;
  grass.receiveShadow = true;
  scene.add(grass);

  // Delicate scattered low wildflowers
  const flowerCount = isSmallScreen ? 240 : 480;
  const flowerGeo = new THREE.CylinderGeometry(0.11, 0.035, 0.055, 6);
  const flowerMat = new THREE.MeshStandardMaterial({ roughness: 0.78 });
  const wildflowers = new THREE.InstancedMesh(flowerGeo, flowerMat, flowerCount);
  const palette = [
    new THREE.Color("#FBF8EE"), // White daisy
    new THREE.Color("#F4CE65"), // Soft buttercup
    new THREE.Color("#F2BAC8"), // Muted pastel pink
    new THREE.Color("#CCC0EC"), // Soft lavender
    new THREE.Color("#EE9B4A"), // Warm marigold
  ];
  for (let i = 0; i < flowerCount; i++) {
    const t = Math.abs(Math.sin(i * 19.31));
    const p = curve.getPoint(t);
    const side = i % 2 === 0 ? -1 : 1;
    const dist = 2.05 + Math.abs(Math.cos(i * 11.73)) * 9.2;
    const fx = p.x + side * dist;
    const fz = p.z + Math.sin(i * 5.2) * 1.8;
    const fy = getTerrainHeight(fx, fz) + 0.16 + Math.abs(Math.sin(i * 2.7)) * 0.08;
    dummy.position.set(fx, fy, fz);
    dummy.rotation.set(Math.sin(i) * 0.2, i * 1.9, Math.cos(i) * 0.2);
    const s = 0.7 + Math.abs(Math.sin(i * 3.3)) * 0.65;
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    wildflowers.setMatrixAt(i, dummy.matrix);
    wildflowers.setColorAt(i, palette[i % palette.length]);
  }
  wildflowers.instanceMatrix.needsUpdate = true;
  if (wildflowers.instanceColor) wildflowers.instanceColor.needsUpdate = true;
  scene.add(wildflowers);

  // Subtle golden pollen particles
  const pollenCount = isSmallScreen ? 80 : 180;
  const pollenPositions = new Float32Array(pollenCount * 3);
  for (let i = 0; i < pollenCount; i++) {
    const px = Math.sin(i * 12.9898) * 30;
    const pz = 34 - (i / pollenCount) * 120;
    const py = getTerrainHeight(px, pz) + 0.9 + Math.abs(Math.cos(i * 7.13)) * 5.5;
    pollenPositions[i * 3] = px;
    pollenPositions[i * 3 + 1] = py;
    pollenPositions[i * 3 + 2] = pz;
  }
  const pollenGeo = new THREE.BufferGeometry();
  pollenGeo.setAttribute("position", new THREE.BufferAttribute(pollenPositions, 3));
  const pollenMat = new THREE.PointsMaterial({
    color: "#FFF4CC",
    size: 0.17,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });
  const pollen = new THREE.Points(pollenGeo, pollenMat);
  scene.add(pollen);

  // Soft drifting clouds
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
    update(time: number) {
      for (let i = 0; i < clouds.length; i++) {
        const c = clouds[i];
        c.position.x = c.userData.baseX + Math.sin(time * 0.08 * c.userData.speed + i) * 6;
      }
      grass.rotation.z = Math.sin(time * 0.95) * 0.0028;
      wildflowers.rotation.z = Math.sin(time * 0.95 + 0.4) * 0.0035;
      pollen.position.x = Math.sin(time * 0.35) * 1.2;
      pollen.position.y = Math.cos(time * 0.28) * 0.45;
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
      pollenGeo.dispose();
      pollenMat.dispose();
    },
  };
}
