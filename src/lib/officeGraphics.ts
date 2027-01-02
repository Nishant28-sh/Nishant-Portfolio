import * as THREE from 'three';

export interface PBRTextureSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  displacementMap: THREE.CanvasTexture;
  dispose: () => void;
}

/** Deterministic pseudo-random helper for repeatable procedural scenes. */
export const mulberry32 = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Computes a tangent-space normal map from a grayscale height array via Sobel gradients. */
const heightToNormalCanvas = (height: Float32Array, size: number, strength = 2.6) => {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const sample = (x: number, y: number) => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return height[wy * size + wx];
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1;
      const len = Math.hypot(dx, dy, dz) || 1;
      const idx = (y * size + x) * 4;
      img.data[idx] = Math.round(((-dx / len) * 0.5 + 0.5) * 255);
      img.data[idx + 1] = Math.round(((-dy / len) * 0.5 + 0.5) * 255);
      img.data[idx + 2] = Math.round(((dz / len) * 0.5 + 0.5) * 255);
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
};

/** Generates a full coherent PBR texture set (Albedo, Normal, Roughness, Displacement). */
export const createPBRTextureSet = (
  kind: 'oak' | 'terrazzo' | 'asphalt' | 'meadow',
  repeatX = 1,
  repeatY = 1
): PBRTextureSet => {
  const size = 256;
  const height = new Float32Array(size * size);
  const rng = mulberry32(
    kind === 'oak' ? 101 : kind === 'terrazzo' ? 202 : kind === 'asphalt' ? 303 : 404
  );

  const albedoC = document.createElement('canvas');
  albedoC.width = size;
  albedoC.height = size;
  const aCtx = albedoC.getContext('2d')!;

  const roughC = document.createElement('canvas');
  roughC.width = size;
  roughC.height = size;
  const rCtx = roughC.getContext('2d')!;

  const dispC = document.createElement('canvas');
  dispC.width = size;
  dispC.height = size;
  const dCtx = dispC.getContext('2d')!;

  const aImg = aCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);
  const dImg = dCtx.createImageData(size, size);

  if (kind === 'oak') {
    for (let y = 0; y < size; y++) {
      const plankRow = Math.floor(y / 32);
      const isRowSeam = y % 32 <= 1;
      for (let x = 0; x < size; x++) {
        const idx = y * size + x;
        const p = idx * 4;
        const offsetX = (x + plankRow * 96) % size;
        const isColSeam = offsetX % 128 <= 1;
        const seam = isRowSeam || isColSeam;
        const grain = Math.sin(x * 0.06 + Math.sin(y * 0.28 + plankRow) * 2.2) * 0.5 + 0.5;
        const fine = (Math.sin(y * 1.15 + x * 0.04) * 0.5 + 0.5) * 0.25;
        const h = seam ? 0.12 : 0.62 + grain * 0.26 + fine * 0.12;
        height[idx] = h;
        const tint = ((plankRow * 17) % 14) - 7;
        aImg.data[p] = Math.min(255, Math.max(0, 214 + tint - (1 - grain) * 24 - (seam ? 58 : 0)));
        aImg.data[p + 1] = Math.min(255, Math.max(0, 184 + tint * 0.8 - (1 - grain) * 20 - (seam ? 50 : 0)));
        aImg.data[p + 2] = Math.min(255, Math.max(0, 146 + tint * 0.6 - (1 - grain) * 18 - (seam ? 42 : 0)));
        aImg.data[p + 3] = 255;

        const rVal = seam ? 235 : Math.round(135 + (1 - grain) * 55);
        rImg.data[p] = rVal;
        rImg.data[p + 1] = rVal;
        rImg.data[p + 2] = rVal;
        rImg.data[p + 3] = 255;

        const dVal = Math.round(h * 255);
        dImg.data[p] = dVal;
        dImg.data[p + 1] = dVal;
        dImg.data[p + 2] = dVal;
        dImg.data[p + 3] = 255;
      }
    }
  } else if (kind === 'terrazzo') {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = y * size + x;
        const p = idx * 4;
        const grout = x % 64 === 0 || y % 64 === 0;
        const micro = Math.sin(x * 0.21) * Math.cos(y * 0.19) * 0.08;
        const h = grout ? 0.18 : 0.78 + micro;
        height[idx] = h;
        const base = grout ? 204 : 240 + Math.round(micro * 35);
        aImg.data[p] = base;
        aImg.data[p + 1] = base - 2;
        aImg.data[p + 2] = base - 6;
        aImg.data[p + 3] = 255;

        const rVal = grout ? 220 : 88;
        rImg.data[p] = rVal;
        rImg.data[p + 1] = rVal;
        rImg.data[p + 2] = rVal;
        rImg.data[p + 3] = 255;

        const dVal = Math.round(h * 255);
        dImg.data[p] = dVal;
        dImg.data[p + 1] = dVal;
        dImg.data[p + 2] = dVal;
        dImg.data[p + 3] = 255;
      }
    }
    aCtx.putImageData(aImg, 0, 0);
    rCtx.putImageData(rImg, 0, 0);
    // Crisp terrazzo stone flecks with glossy lower roughness
    const flecks = ['#c8bfb0', '#96aba1', '#d8b48e', '#b9c0c4', '#7f998e'];
    for (let i = 0; i < 240; i++) {
      const fx = rng() * size;
      const fy = rng() * size;
      const fr = 1.2 + rng() * 3.0;
      aCtx.fillStyle = flecks[i % flecks.length];
      aCtx.beginPath();
      aCtx.arc(fx, fy, fr, 0, Math.PI * 2);
      aCtx.fill();
      rCtx.fillStyle = 'rgb(42,42,42)';
      rCtx.beginPath();
      rCtx.arc(fx, fy, fr, 0, Math.PI * 2);
      rCtx.fill();
    }
  } else if (kind === 'asphalt') {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = y * size + x;
        const p = idx * 4;
        const n = rng();
        const agg = n * 0.55 + Math.sin(x * 0.35 + y * 0.12) * 0.15 + 0.25;
        height[idx] = agg;
        const base = Math.round(52 + n * 24);
        aImg.data[p] = base;
        aImg.data[p + 1] = base + 2;
        aImg.data[p + 2] = base + 5;
        aImg.data[p + 3] = 255;

        const tireTrack = Math.exp(-Math.pow((x - size * 0.32) / 26, 2)) + Math.exp(-Math.pow((x - size * 0.68) / 26, 2));
        const rVal = Math.max(115, Math.round(235 - tireTrack * 70 - n * 25));
        rImg.data[p] = rVal;
        rImg.data[p + 1] = rVal;
        rImg.data[p + 2] = rVal;
        rImg.data[p + 3] = 255;

        const dVal = Math.round(agg * 255);
        dImg.data[p] = dVal;
        dImg.data[p + 1] = dVal;
        dImg.data[p + 2] = dVal;
        dImg.data[p + 3] = 255;
      }
    }
  } else {
    // Organic meadow / lawn relief heightfield
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = y * size + x;
        const p = idx * 4;
        const wave =
          Math.sin((x / size) * Math.PI * 6) * Math.cos((y / size) * Math.PI * 6) * 0.25 +
          Math.sin(((x + y) / size) * Math.PI * 10) * 0.15 +
          (rng() - 0.5) * 0.18;
        const h = Math.min(1, Math.max(0, 0.52 + wave));
        height[idx] = h;
        aImg.data[p] = Math.round(160 + h * 45);
        aImg.data[p + 1] = Math.round(182 + h * 44);
        aImg.data[p + 2] = Math.round(148 + h * 36);
        aImg.data[p + 3] = 255;

        const rVal = Math.round(215 + (1 - h) * 32);
        rImg.data[p] = rVal;
        rImg.data[p + 1] = rVal;
        rImg.data[p + 2] = rVal;
        rImg.data[p + 3] = 255;

        const dVal = Math.round(h * 255);
        dImg.data[p] = dVal;
        dImg.data[p + 1] = dVal;
        dImg.data[p + 2] = dVal;
        dImg.data[p + 3] = 255;
      }
    }
  }

  if (kind !== 'terrazzo') {
    aCtx.putImageData(aImg, 0, 0);
    rCtx.putImageData(rImg, 0, 0);
  }
  dCtx.putImageData(dImg, 0, 0);
  const normalC = heightToNormalCanvas(height, size, kind === 'asphalt' ? 3.4 : kind === 'meadow' ? 2.4 : 2.1);

  const prep = (canvas: HTMLCanvasElement, isColor: boolean) => {
    const t = new THREE.CanvasTexture(canvas);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
    if (isColor) t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  };

  const map = prep(albedoC, true);
  const normalMap = prep(normalC, false);
  const roughnessMap = prep(roughC, false);
  const displacementMap = prep(dispC, false);

  return {
    map,
    normalMap,
    roughnessMap,
    displacementMap,
    dispose: () => {
      map.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
      displacementMap.dispose();
    },
  };
};

/** Image-Based Lighting (IBL) via procedural equirectangular studio/sky map + PMREMGenerator. */
export const createProceduralEnvMap = (
  renderer: THREE.WebGLRenderer,
  dark: boolean
): THREE.WebGLRenderTarget => {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  if (dark) {
    grad.addColorStop(0.0, '#0f172a');
    grad.addColorStop(0.38, '#1e293b');
    grad.addColorStop(0.52, '#3b2f24');
    grad.addColorStop(0.62, '#1f2326');
    grad.addColorStop(1.0, '#0b0d0f');
  } else {
    grad.addColorStop(0.0, '#7cb4e8');
    grad.addColorStop(0.32, '#cce3f6');
    grad.addColorStop(0.5, '#fff6e8');
    grad.addColorStop(0.58, '#e3dcd0');
    grad.addColorStop(1.0, '#9c9689');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Soft overhead studio sun / softbox lobes for crisp metallic & glass specular reflections
  const sunX = dark ? 140 : 340;
  const sunY = dark ? 78 : 66;
  const sun = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 64);
  if (dark) {
    sun.addColorStop(0, 'rgba(255, 224, 150, 0.95)');
    sun.addColorStop(0.35, 'rgba(245, 158, 11, 0.35)');
    sun.addColorStop(1, 'rgba(245, 158, 11, 0)');
  } else {
    sun.addColorStop(0, 'rgba(255, 252, 240, 1)');
    sun.addColorStop(0.4, 'rgba(255, 244, 214, 0.55)');
    sun.addColorStop(1, 'rgba(255, 244, 214, 0)');
  }
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 64, 0, Math.PI * 2);
  ctx.fill();

  // Secondary cool fill softbox
  const fill = ctx.createRadialGradient(110, 88, 4, 110, 88, 54);
  fill.addColorStop(0, dark ? 'rgba(96, 165, 250, 0.5)' : 'rgba(224, 242, 254, 0.72)');
  fill.addColorStop(1, 'rgba(186, 230, 253, 0)');
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(110, 88, 54, 0, Math.PI * 2);
  ctx.fill();

  const equirect = new THREE.CanvasTexture(c);
  equirect.mapping = THREE.EquirectangularReflectionMapping;
  equirect.colorSpace = THREE.SRGBColorSpace;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromEquirectangular(equirect);
  equirect.dispose();
  pmrem.dispose();
  return envRT;
};

/** Procedural organic terrain with real vertex displacement rising into soft horizon hills. */
export const createDisplacedTerrain = (
  meadowPbr: PBRTextureSet,
  dark: boolean
): { mesh: THREE.Mesh; material: THREE.MeshStandardMaterial } => {
  const geo = new THREE.PlaneGeometry(240, 240, 96, 96);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  // Flatten the city block footprint strictly to y=0, sculpt organic rolling hills outside!
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i); // maps to world -Z after rotation
    const boxDist = Math.max(Math.abs(x) - 43, Math.abs(y) - 44, 0);
    if (boxDist > 0) {
      const ramp = Math.min(1, boxDist / 26);
      const smooth = ramp * ramp * (3 - 2 * ramp);
      const hill =
        (Math.sin(x * 0.055) * Math.cos(y * 0.048) * 3.8 +
          Math.sin((x + y) * 0.085) * 1.9 +
          3.4) *
        smooth;
      pos.setZ(i, hill);
    }
  }
  geo.computeVertexNormals();

  const material = new THREE.MeshStandardMaterial({
    color: dark ? 0x2a3529 : 0xd2e0c7,
    map: meadowPbr.map,
    normalMap: meadowPbr.normalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: meadowPbr.roughnessMap,
    roughness: 0.94,
    displacementMap: meadowPbr.displacementMap,
    displacementScale: 0.22,
    displacementBias: -0.11,
  });

  const mesh = new THREE.Mesh(geo, material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = -0.02;
  mesh.receiveShadow = true;
  return { mesh, material };
};

/** Procedural twisted architectural sculpture using LatheGeometry + helical TubeGeometry. */
export const buildProceduralSculpture = () => {
  const g = new THREE.Group();
  const profile: THREE.Vector2[] = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const r = 0.72 + Math.sin(t * Math.PI * 1.5) * 0.24 - t * 0.28;
    profile.push(new THREE.Vector2(Math.max(0.18, r), t * 1.25));
  }
  const plinth = new THREE.Mesh(
    new THREE.LatheGeometry(profile, 28),
    new THREE.MeshPhysicalMaterial({
      color: 0xf4f1eb,
      roughness: 0.34,
      metalness: 0.08,
      clearcoat: 0.5,
      clearcoatRoughness: 0.25,
    })
  );
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  g.add(plinth);

  // Double-helix brushed brass sculptural ribbons
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xe5b45c,
    metalness: 0.9,
    roughness: 0.18,
    emissive: 0xb45309,
    emissiveIntensity: 0.12,
  });
  [0, Math.PI].forEach((phase) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 32; i++) {
      const t = i / 32;
      const angle = t * Math.PI * 2.6 + phase;
      const rad = 0.52 * Math.sin(t * Math.PI * 0.85 + 0.15);
      pts.push(new THREE.Vector3(Math.cos(angle) * rad, 1.3 + t * 2.6, Math.sin(angle) * rad));
    }
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.085, 10, false),
      brassMat
    );
    tube.castShadow = true;
    g.add(tube);
  });

  return g;
};

/** Procedural sculpted ceramic vase planter (LatheGeometry silhouette). */
export const buildProceduralPlanter = (potHex = 0xe8e2d8, leafHex = 0x4f775d) => {
  const g = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.24, 0.02),
    new THREE.Vector2(0.35, 0.22),
    new THREE.Vector2(0.33, 0.44),
    new THREE.Vector2(0.29, 0.56),
    new THREE.Vector2(0.34, 0.6),
  ];
  const pot = new THREE.Mesh(
    new THREE.LatheGeometry(pts, 18),
    new THREE.MeshStandardMaterial({ color: potHex, roughness: 0.48, metalness: 0.05 })
  );
  pot.castShadow = true;
  pot.receiveShadow = true;
  g.add(pot);

  const leafMat = new THREE.MeshStandardMaterial({ color: leafHex, roughness: 0.72 });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 1), leafMat);
    leaf.scale.set(0.85, 1.35, 0.65);
    leaf.position.set(Math.cos(a) * 0.14, 0.88 + (i % 2) * 0.12, Math.sin(a) * 0.14);
    leaf.rotation.set(0.35, a, 0.2);
    leaf.castShadow = true;
    g.add(leaf);
  }
  return g;
};

/** Custom GLSL Volumetric Light-Shaft / God-Ray Cone ShaderMaterial. */
export const createVolumetricConeMaterial = (colorHex: number, baseOpacity = 0.18) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: baseOpacity },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vec3 viewDir = normalize(vViewPos);
        float fresnel = pow(abs(dot(vNormalView, viewDir)), 1.65);
        float vertFade = smoothstep(0.0, 0.55, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
        float shimmer = 0.88 + 0.12 * sin(vUv.y * 14.0 - uTime * 1.4 + vUv.x * 6.2831);
        float alpha = fresnel * vertFade * shimmer * uOpacity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });

/** Real-Time GLSL Signed Distance Field (SDF) Raymarching Shader for morphing metaball centerpiece! */
export const createRaymarchedOrbMaterial = (dark: boolean, isMobile: boolean) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    uniforms: {
      uTime: { value: 0 },
      uDark: { value: dark ? 1.0 : 0.0 },
      uAccent: { value: new THREE.Color(dark ? 0xfbbf24 : 0x1e4235) },
      uRim: { value: new THREE.Color(dark ? 0x38bdf8 : 0x7fa397) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vLocalPos;
      varying vec3 vWorldPos;
      void main() {
        vLocalPos = position;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uDark;
      uniform vec3 uAccent;
      uniform vec3 uRim;
      varying vec3 vLocalPos;
      varying vec3 vWorldPos;

      const int MAX_STEPS = ${isMobile ? 22 : 38};

      float smin(float a, float b, float k) {
        float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
        return mix(b, a, h) - k * h * (1.0 - h);
      }

      float mapSDF(vec3 p) {
        float t = uTime * 0.9;
        float core = length(p) - 0.52;
        vec3 p1 = p - vec3(sin(t) * 0.42, cos(t * 1.2) * 0.28, cos(t * 0.8) * 0.34);
        vec3 p2 = p - vec3(-sin(t * 0.85) * 0.45, sin(t * 1.1) * 0.34, -cos(t) * 0.28);
        vec3 p3 = p - vec3(cos(t * 0.7) * 0.26, -cos(t * 0.95) * 0.42, sin(t * 1.15) * 0.36);
        float d = smin(core, length(p1) - 0.28, 0.34);
        d = smin(d, length(p2) - 0.25, 0.32);
        d = smin(d, length(p3) - 0.22, 0.28);
        return d;
      }

      vec3 calcNormal(vec3 p) {
        vec2 e = vec2(0.008, -0.008);
        return normalize(
          e.xyy * mapSDF(p + e.xyy) +
          e.yyx * mapSDF(p + e.yyx) +
          e.yxy * mapSDF(p + e.yxy) +
          e.xxx * mapSDF(p + e.xxx)
        );
      }

      void main() {
        vec3 ro = cameraPosition;
        vec3 rd = normalize(vWorldPos - ro);
        vec3 pLocal = vLocalPos;
        float t = 0.0;
        bool hit = false;

        for (int i = 0; i < MAX_STEPS; i++) {
          float d = mapSDF(pLocal);
          if (d < 0.012) {
            hit = true;
            break;
          }
          t += d;
          if (t > 2.6) break;
          pLocal = vLocalPos + rd * t;
        }

        if (!hit) discard;

        vec3 n = calcNormal(pLocal);
        vec3 lDir = normalize(vec3(0.65, 0.95, 0.55));
        float diff = max(dot(n, lDir), 0.0);
        vec3 halfV = normalize(lDir - rd);
        float spec = pow(max(dot(n, halfV), 0.0), 42.0);
        float fres = pow(1.0 - max(dot(n, -rd), 0.0), 2.8);
        float ao = clamp(0.45 + 0.55 * (length(pLocal) / 0.85), 0.25, 1.0);

        vec3 base = mix(uAccent, uRim, 0.45 + 0.45 * n.y);
        vec3 col = base * (0.28 + diff * 0.92) * ao + vec3(1.0, 0.96, 0.86) * spec * 1.1 + uRim * fres * (0.85 + 0.55 * uDark);
        gl_FragColor = vec4(col, 0.96);
      }
    `,
  });

/**
 * GPU Instancing batching trees, pathway bollard lights, and meadow tufts
 * into only 5 draw calls total (huge framerate boost!).
 */
export const populateInstancedEnvironment = (
  scene: THREE.Scene,
  bollardGlowMat: THREE.MeshStandardMaterial,
  isMobile: boolean
) => {
  const rng = mulberry32(2027);
  const dummy = new THREE.Object3D();

  // 1. Instanced Stylized Horizon & Park Trees (2 draw calls for 60+ trees!)
  const treeCoords: Array<[number, number, number]> = [];
  for (let i = 0; i < (isMobile ? 42 : 68); i++) {
    const angle = (i / (isMobile ? 42 : 68)) * Math.PI * 2 + (rng() - 0.5) * 0.08;
    const rad = 43 + rng() * 24;
    const x = Math.cos(angle) * rad;
    const z = Math.sin(angle) * rad;
    // Keep front-south camera sightline corridor open!
    if (z > 22 && Math.abs(x) < 26) continue;
    const scale = 0.85 + rng() * 0.7;
    treeCoords.push([x, z, scale]);
  }
  // Extra lush trees framing the North Public Park
  [
    [-19, -32, 1.1],
    [19, -32, 1.05],
    [-12, -41, 0.95],
    [12, -41, 1.0],
    [-21, -39, 1.18],
    [21, -39, 1.12],
  ].forEach(([x, z, s]) => treeCoords.push([x, z, s]));

  const trunkGeo = new THREE.CylinderGeometry(0.14, 0.22, 2.4, 7);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x735c44, roughness: 0.9 });
  const canopyGeo = new THREE.DodecahedronGeometry(1.45, 1);
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x5c7f54, roughness: 0.82 });

  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCoords.length);
  const canopies = new THREE.InstancedMesh(canopyGeo, canopyMat, treeCoords.length);
  trunks.castShadow = !isMobile;
  canopies.castShadow = !isMobile;
  canopies.receiveShadow = true;

  const tint = new THREE.Color();
  const greens = [0x4f775d, 0x628558, 0x739463, 0x456b51];
  treeCoords.forEach(([x, z, s], i) => {
    dummy.position.set(x, 1.2 * s, z);
    dummy.scale.set(s, s, s);
    dummy.rotation.set(0, rng() * Math.PI, 0);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, 3.05 * s, z);
    dummy.scale.set(s * (0.9 + rng() * 0.25), s * (1.05 + rng() * 0.3), s * (0.9 + rng() * 0.25));
    dummy.updateMatrix();
    canopies.setMatrixAt(i, dummy.matrix);
    tint.setHex(greens[i % greens.length]);
    canopies.setColorAt(i, tint);
  });
  trunks.instanceMatrix.needsUpdate = true;
  canopies.instanceMatrix.needsUpdate = true;
  if (canopies.instanceColor) canopies.instanceColor.needsUpdate = true;
  scene.add(trunks, canopies);

  // 2. Instanced Emissive Pathway Bollard Lights (2 draw calls for 26 bollards!)
  const bollardCoords: Array<[number, number]> = [
    [-4.2, 4.2],
    [4.2, 4.2],
    [-4.2, 7.6],
    [4.2, 7.6],
    [-16.2, 13.6],
    [16.2, 13.6],
    [-16.2, 4.2],
    [16.2, 4.2],
    [-16.2, -16.8],
    [16.2, -16.8],
    [-6.0, -28.6],
    [6.0, -28.6],
    [-14.0, -28.6],
    [14.0, -28.6],
    [-3.6, -34.2],
    [3.6, -34.2],
    [-3.6, -38.8],
    [3.6, -38.8],
    [-19.2, 23.0],
    [19.2, 23.0],
    [-28.8, 12.0],
    [-28.8, 0.0],
    [-28.8, -12.0],
    [28.8, 12.0],
    [28.8, 0.0],
    [28.8, -12.0],
  ];
  const postGeo = new THREE.CylinderGeometry(0.08, 0.1, 0.72, 8);
  const postMat = new THREE.MeshStandardMaterial({ color: 0x262421, roughness: 0.45, metalness: 0.55 });
  const ringGeo = new THREE.CylinderGeometry(0.088, 0.088, 0.11, 8);

  const bPosts = new THREE.InstancedMesh(postGeo, postMat, bollardCoords.length);
  const bGlows = new THREE.InstancedMesh(ringGeo, bollardGlowMat, bollardCoords.length);
  bollardCoords.forEach(([bx, bz], i) => {
    dummy.position.set(bx, 0.36, bz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    bPosts.setMatrixAt(i, dummy.matrix);
    dummy.position.set(bx, 0.66, bz);
    dummy.updateMatrix();
    bGlows.setMatrixAt(i, dummy.matrix);
  });
  bPosts.instanceMatrix.needsUpdate = true;
  bGlows.instanceMatrix.needsUpdate = true;
  scene.add(bPosts, bGlows);

  // 3. Instanced Meadow Shrub & Flower Tufts (1 draw call for 120 tufts!)
  const tuftCount = isMobile ? 70 : 120;
  const tuftGeo = new THREE.IcosahedronGeometry(0.28, 0);
  const tuftMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });
  const tufts = new THREE.InstancedMesh(tuftGeo, tuftMat, tuftCount);
  const tuftColors = [0x6f9462, 0x86ab75, 0xf2d08b, 0x9ab88f, 0xd8c79c];
  let placed = 0;
  for (let i = 0; i < tuftCount * 2 && placed < tuftCount; i++) {
    const a = rng() * Math.PI * 2;
    const rad = 28 + rng() * 34;
    const tx = Math.cos(a) * rad;
    const tz = Math.sin(a) * rad;
    // Skip road, sidewalks, shops, and fountain
    if (Math.abs(tx) < 39 && Math.abs(tz) < 29) continue;
    if (Math.abs(tx) < 40 && tz < -19 && tz > -26) continue;
    if (Math.hypot(tx, tz + 36.5) < 5.0) continue;
    const ts = 0.65 + rng() * 0.9;
    dummy.position.set(tx, 0.14 * ts, tz);
    dummy.scale.set(ts * 1.2, ts * 0.65, ts * 1.2);
    dummy.rotation.set(0, rng() * Math.PI, 0);
    dummy.updateMatrix();
    tufts.setMatrixAt(placed, dummy.matrix);
    tint.setHex(tuftColors[placed % tuftColors.length]);
    tufts.setColorAt(placed, tint);
    placed += 1;
  }
  tufts.count = placed;
  tufts.instanceMatrix.needsUpdate = true;
  if (tufts.instanceColor) tufts.instanceColor.needsUpdate = true;
  scene.add(tufts);
};

/** Procedural Rayleigh-style atmospheric sky dome synced with Daylight / Twilight Dark theme. */
export const createSkyDome = (dark: boolean) => {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTop: { value: new THREE.Color(dark ? 0x0b1020 : 0x5c9ce0) },
      uMid: { value: new THREE.Color(dark ? 0x1a2238 : 0xbcd8f2) },
      uHorizon: { value: new THREE.Color(dark ? 0x2f2622 : 0xede7dc) },
      uSunDir: { value: new THREE.Vector3(28, 42, 34).normalize() },
      uSunColor: { value: new THREE.Color(dark ? 0xf59e0b : 0xfff7e0) },
      uDark: { value: dark ? 1.0 : 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uTop;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uDark;
      varying vec3 vWorldDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      void main() {
        vec3 d = normalize(vWorldDir);
        float h = clamp(d.y, 0.0, 1.0);
        vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.24, h));
        col = mix(col, uTop, smoothstep(0.18, 0.85, h));

        // Subtle Rayleigh solar disc & atmospheric Mie forward scatter
        float sunAmt = max(dot(d, uSunDir), 0.0);
        col += uSunColor * pow(sunAmt, 8.0) * (uDark > 0.5 ? 0.14 : 0.28);
        col += uSunColor * pow(sunAmt, 96.0) * (uDark > 0.5 ? 0.35 : 0.85);

        // Subtle twilight stars visible only in Dark Mode above horizon
        if (uDark > 0.5 && h > 0.18) {
          vec2 st = floor(d.xz / (d.y + 0.15) * 110.0);
          float star = step(0.9965, hash(st)) * smoothstep(0.18, 0.45, h);
          col += vec3(0.92, 0.94, 1.0) * star * 0.75;
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(160, 32, 20), mat);
  return { mesh, material: mat };
};

/** Procedural architectural curtain-wall glass facade with lit night office windows (emissiveMap). */
export const createBuildingFacadeTex = (seed: number, tone: 'glass' | 'stone') => {
  const rng = mulberry32(seed);
  const w = 256;
  const h = 384;
  const aC = document.createElement('canvas');
  aC.width = w;
  aC.height = h;
  const aCtx = aC.getContext('2d')!;

  const eC = document.createElement('canvas');
  eC.width = w;
  eC.height = h;
  const eCtx = eC.getContext('2d')!;

  const rC = document.createElement('canvas');
  rC.width = w;
  rC.height = h;
  const rCtx = rC.getContext('2d')!;

  aCtx.fillStyle = tone === 'glass' ? '#6d8294' : '#d8d2c6';
  aCtx.fillRect(0, 0, w, h);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, w, h);
  rCtx.fillStyle = tone === 'glass' ? 'rgb(180,180,180)' : 'rgb(228,228,228)';
  rCtx.fillRect(0, 0, w, h);

  const cols = 6;
  const rows = 10;
  const padX = tone === 'glass' ? 5 : 9;
  const padY = tone === 'glass' ? 6 : 10;
  const cw = w / cols;
  const rh = h / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = c * cw + padX;
      const wy = r * rh + padY;
      const ww = cw - padX * 2;
      const wh = rh - padY * 2;
      const lit = rng() > 0.62;
      const skyTint = 0.85 + rng() * 0.25;

      // Subtle reflective blue-gray glass pane gradient
      const g = aCtx.createLinearGradient(wx, wy, wx, wy + wh);
      g.addColorStop(0, `rgb(${Math.round(135 * skyTint)}, ${Math.round(168 * skyTint)}, ${Math.round(196 * skyTint)})`);
      g.addColorStop(1, `rgb(${Math.round(78 * skyTint)}, ${Math.round(98 * skyTint)}, ${Math.round(118 * skyTint)})`);
      aCtx.fillStyle = g;
      aCtx.fillRect(wx, wy, ww, wh);

      // Glossy glass roughness vs matte mullions
      rCtx.fillStyle = 'rgb(28,28,28)';
      rCtx.fillRect(wx, wy, ww, wh);

      if (lit) {
        eCtx.fillStyle = rng() > 0.35 ? '#ffd485' : '#b8e0ff';
        eCtx.fillRect(wx + 2, wy + 2, ww - 4, wh - 4);
      }
    }
  }

  const prep = (canvas: HTMLCanvasElement, isColor: boolean) => {
    const t = new THREE.CanvasTexture(canvas);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    if (isColor) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const map = prep(aC, true);
  const emissiveMap = prep(eC, true);
  const roughnessMap = prep(rC, false);
  return {
    map,
    emissiveMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      emissiveMap.dispose();
      roughnessMap.dispose();
    },
  };
};

/** Lightweight radial additive halo glow sprite (cinematic bloom feel at zero FBO cost!). */
export const createGlowSprite = (colorHex = 0xffe8a3, size = 2.1, opacity = 0.5) => {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(255,244,210,0.45)');
  grad.addColorStop(1, 'rgba(255,244,210,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.SpriteMaterial({
    map: tex,
    color: colorHex,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(size, size, 1);
  return sprite;
};

/** Soft drifting atmospheric clouds floating high behind the city horizon. */
export const addDriftingClouds = (scene: THREE.Scene) => {
  const rng = mulberry32(909);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 1.0,
    metalness: 0.0,
    transparent: true,
    opacity: 0.68,
  });
  const clouds: Array<{ group: THREE.Group; speed: number; baseX: number }> = [];
  for (let i = 0; i < 8; i++) {
    const cg = new THREE.Group();
    const lobes = 3 + Math.floor(rng() * 3);
    for (let l = 0; l < lobes; l++) {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(3.2 + rng() * 2.4, 1), mat);
      m.position.set((l - lobes / 2) * 3.4, (rng() - 0.5) * 1.1, (rng() - 0.5) * 1.8);
      m.scale.set(1.5, 0.52, 0.9);
      cg.add(m);
    }
    const bx = -75 + i * 22 + (rng() - 0.5) * 10;
    const by = 32 + rng() * 14;
    const bz = -68 - rng() * 30;
    cg.position.set(bx, by, bz);
    scene.add(cg);
    clouds.push({ group: cg, speed: 0.55 + rng() * 0.5, baseX: bx });
  }
  return { clouds, material: mat };
};
