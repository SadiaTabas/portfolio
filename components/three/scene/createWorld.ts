import * as THREE from "three";

/**
 * Deterministic rolling meadow height function so terrain, trail, trees,
 * wildflowers, landmarks, and the cyclist all sit flush on the ground.
 */
export function getTerrainHeight(x: number, z: number): number {
  const gentleRoll =
    Math.sin(x * 0.045) * Math.cos(z * 0.04) * 1.6 +
    Math.sin(z * 0.025 + 0.8) * 1.2 +
    Math.cos(x * 0.09 - z * 0.05) * 0.45;
  // Slightly flatten near the trail spine corridor for smooth cycling
  const trailCenterX = Math.sin(z * 0.055) * 7.5 + Math.cos(z * 0.028) * 3.0;
  const distFromSpine = Math.abs(x - trailCenterX);
  const valleyFlatten = THREE.MathUtils.smoothstep(distFromSpine, 2.2, 11.0);
  // Rise gently toward the distance for scenic hilltop depth
  const hillRise = Math.max(0, (-z - 15) * 0.045);
  return gentleRoll * (0.28 + 0.72 * valleyFlatten) + hillRise;
}

/**
 * Winding CatmullRomCurve3 dirt trail running from the foreground (z = 38)
 * gracefully into the golden-hour distance (z = -84).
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
  update: (time: number) => void;
  dispose: () => void;
}

function createSkyDome(): THREE.Mesh {
  const geo = new THREE.SphereGeometry(240, 32, 20);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color("#6EB4E8") },
      midColor: { value: new THREE.Color("#C9E7F2") },
      horizonColor: { value: new THREE.Color("#FFE4B8") },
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
      varying vec3 vWorldPos;
      void main() {
        float h = normalize(vWorldPos).y;
        float t1 = smoothstep(-0.08, 0.25, h);
        float t2 = smoothstep(0.22, 0.78, h);
        vec3 col = mix(horizonColor, midColor, t1);
        col = mix(col, topColor, t2);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return new THREE.Mesh(geo, mat);
}

function createTerrainMesh(): THREE.Mesh {
  const size = 240;
  const segs = 128;
  const geo = new THREE.PlaneGeometry(size, size, segs, segs);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cLow = new THREE.Color("#73B45A");
  const cMid = new THREE.Color("#8EC965");
  const cHigh = new THREE.Color("#B8DC75");
  const cSun = new THREE.Color("#D4E182");
  const temp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i) - 26;
    pos.setZ(i, z);
    const y = getTerrainHeight(x, z);
    pos.setY(i, y);

    const n = THREE.MathUtils.clamp((y + 1.5) / 6.5, 0, 1);
    if (n < 0.45) temp.lerpColors(cLow, cMid, n / 0.45);
    else if (n < 0.8) temp.lerpColors(cMid, cHigh, (n - 0.45) / 0.35);
    else temp.lerpColors(cHigh, cSun, (n - 0.8) / 0.2);

    colors[i * 3] = temp.r;
    colors[i * 3 + 1] = temp.g;
    colors[i * 3 + 2] = temp.b;
  }

  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.92,
    metalness: 0.0,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  return mesh;
}

function createTrailRibbon(curve: THREE.CatmullRomCurve3): THREE.Mesh {
  const divisions = 200;
  const halfWidth = 1.65;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= divisions; i++) {
    const t = i / divisions;
    const p = curve.getPoint(t);
    const tan = curve.getTangent(t);
    const right = new THREE.Vector3(-tan.z, 0, tan.x).normalize();

    const leftPt = p.clone().addScaledVector(right, -halfWidth);
    const rightPt = p.clone().addScaledVector(right, halfWidth);
    leftPt.y = getTerrainHeight(leftPt.x, leftPt.z) + 0.18;
    rightPt.y = getTerrainHeight(rightPt.x, rightPt.z) + 0.18;

    positions.push(leftPt.x, leftPt.y, leftPt.z);
    positions.push(rightPt.x, rightPt.y, rightPt.z);
    uvs.push(0, t * 24, 1, t * 24);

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

  // Warm textured dirt trail via subtle procedural canvas texture
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#D7B48A";
  ctx.fillRect(0, 0, 128, 128);
  // Soft darker path edges
  const edge = ctx.createLinearGradient(0, 0, 128, 0);
  edge.addColorStop(0, "rgba(130, 96, 62, 0.45)");
  edge.addColorStop(0.18, "rgba(215, 180, 138, 0)");
  edge.addColorStop(0.82, "rgba(215, 180, 138, 0)");
  edge.addColorStop(1, "rgba(130, 96, 62, 0.45)");
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = i % 2 === 0 ? "rgba(255,244,225,0.28)" : "rgba(150,115,78,0.22)";
    ctx.beginPath();
    ctx.arc(Math.random() * 128, Math.random() * 128, 1 + Math.random() * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;

  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.96,
    metalness: 0,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  return mesh;
}

function createStylizedTree(scale = 1, hueShift = 0): THREE.Group {
  const group = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({
    color: "#7E563B",
    roughness: 0.92,
  });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 2.2, 8), trunkMat);
  trunk.position.y = 1.1;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  group.add(trunk);

  const leafColors = ["#4F9A48", "#66B554", "#84C85D"];
  const puffs = [
    { x: 0, y: 2.9, z: 0, r: 1.55, c: 0 },
    { x: -0.95, y: 2.45, z: 0.45, r: 1.05, c: 1 },
    { x: 0.95, y: 2.5, z: -0.35, r: 1.1, c: 1 },
    { x: 0.25, y: 3.65, z: 0.25, r: 1.0, c: 2 },
    { x: -0.4, y: 2.6, z: -0.8, r: 0.95, c: 0 },
  ];

  for (const p of puffs) {
    const col = new THREE.Color(leafColors[p.c]);
    col.offsetHSL(hueShift, 0, 0);
    const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.85 });
    const sphere = new THREE.Mesh(new THREE.IcosahedronGeometry(p.r, 1), mat);
    sphere.position.set(p.x, p.y, p.z);
    sphere.castShadow = true;
    sphere.receiveShadow = true;
    group.add(sphere);
  }

  group.scale.setScalar(scale);
  return group;
}

function createCloud(scale = 1): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: "#FFFBF5",
    emissive: "#FFE7C2",
    emissiveIntensity: 0.22,
    roughness: 1,
    metalness: 0,
  });
  const puffs = [
    { x: 0, y: 0, z: 0, r: 2.8 },
    { x: -2.4, y: -0.45, z: 0.2, r: 2.0 },
    { x: 2.4, y: -0.4, z: -0.2, r: 2.1 },
    { x: 1.1, y: 0.9, z: 0.3, r: 1.8 },
    { x: -1.1, y: 0.7, z: -0.2, r: 1.7 },
  ];
  for (const p of puffs) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(p.r, 14, 10), mat);
    m.position.set(p.x, p.y, p.z);
    m.scale.y = 0.68;
    group.add(m);
  }
  group.scale.setScalar(scale);
  return group;
}

export function createWorld(scene: THREE.Scene, curve: THREE.CatmullRomCurve3): WorldHandles {
  // Golden-hour atmosphere
  scene.fog = new THREE.FogExp2("#F5E2C3", 0.0085);
  scene.add(createSkyDome());

  // Glowing low golden-hour sun disc
  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(10, 24, 24),
    new THREE.MeshBasicMaterial({ color: "#FFE8B0" })
  );
  sun.position.set(-48, 36, -135);
  scene.add(sun);

  // Warm Ghibli-inspired lighting rig
  const hemi = new THREE.HemisphereLight("#D8F0FF", "#7FA653", 0.95);
  scene.add(hemi);

  const sunLight = new THREE.DirectionalLight("#FFE0A6", 1.85);
  sunLight.position.set(-34, 48, 24);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 5;
  sunLight.shadow.camera.far = 180;
  sunLight.shadow.camera.left = -65;
  sunLight.shadow.camera.right = 65;
  sunLight.shadow.camera.top = 65;
  sunLight.shadow.camera.bottom = -65;
  sunLight.shadow.bias = -0.0006;
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight("#FFB46E", 0.5);
  rimLight.position.set(28, 18, -70);
  scene.add(rimLight);

  // Terrain & winding dirt path
  scene.add(createTerrainMesh());
  scene.add(createTrailRibbon(curve));

  // Stylized trees framing the meadow (kept cleanly outside trail corridor)
  const treeCount = 46;
  for (let i = 0; i < treeCount; i++) {
    const z = 44 - (i / treeCount) * 145 + (Math.sin(i * 12.9) * 3.5);
    const side = i % 2 === 0 ? -1 : 1;
    const trailX = Math.sin(z * 0.055) * 7.5 + Math.cos(z * 0.028) * 3.0;
    const offset = 8.5 + (Math.abs(Math.sin(i * 7.3)) * 22);
    const x = trailX + side * offset;
    const y = getTerrainHeight(x, z);
    const scale = 0.85 + Math.abs(Math.cos(i * 4.7)) * 0.9;
    const hueShift = (Math.sin(i * 3.1) * 0.025);
    const tree = createStylizedTree(scale, hueShift);
    tree.position.set(x, y - 0.15, z);
    tree.rotation.y = i * 1.1;
    scene.add(tree);
  }

  // Instanced wildflowers scattered organically beside the trail
  const flowerCount = 260;
  const flowerGeo = new THREE.IcosahedronGeometry(0.16, 0);
  const flowerMat = new THREE.MeshStandardMaterial({ roughness: 0.7 });
  const wildflowers = new THREE.InstancedMesh(flowerGeo, flowerMat, flowerCount);
  const palette = [
    new THREE.Color("#FF8500"),
    new THREE.Color("#FFF4DE"),
    new THREE.Color("#FFD166"),
    new THREE.Color("#FF99AC"),
    new THREE.Color("#C9B6FF"),
  ];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < flowerCount; i++) {
    const t = Math.abs(Math.sin(i * 19.31));
    const p = curve.getPoint(t);
    const side = i % 2 === 0 ? -1 : 1;
    const dist = 2.1 + Math.abs(Math.cos(i * 11.73)) * 7.5;
    const fx = p.x + side * dist;
    const fz = p.z + Math.sin(i * 5.2) * 1.6;
    const fy = getTerrainHeight(fx, fz) + 0.14;
    dummy.position.set(fx, fy, fz);
    const s = 0.7 + Math.abs(Math.sin(i * 3.3)) * 0.9;
    dummy.scale.set(s, s * 0.75, s);
    dummy.updateMatrix();
    wildflowers.setMatrixAt(i, dummy.matrix);
    wildflowers.setColorAt(i, palette[i % palette.length]);
  }
  wildflowers.instanceMatrix.needsUpdate = true;
  if (wildflowers.instanceColor) wildflowers.instanceColor.needsUpdate = true;
  scene.add(wildflowers);

  // Soft drifting clouds
  const clouds: THREE.Group[] = [];
  const cloudSpots = [
    [-34, 24, -40, 1.35],
    [32, 27, -25, 1.2],
    [-12, 31, -85, 1.6],
    [36, 23, -72, 1.3],
    [-40, 22, 6, 1.1],
    [22, 29, -108, 1.5],
    [8, 25, 12, 0.95],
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
    update(time: number) {
      for (let i = 0; i < clouds.length; i++) {
        const c = clouds[i];
        c.position.x = c.userData.baseX + Math.sin(time * 0.08 * c.userData.speed + i) * 6;
      }
      wildflowers.rotation.y = Math.sin(time * 0.45) * 0.002;
    },
    dispose() {
      // Scene disposal handled centrally in MeadowPortfolio3D
    },
  };
}
