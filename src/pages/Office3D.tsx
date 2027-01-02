import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Cpu,
  FileText,
  LayoutTemplate,
  Mail,
  Rocket,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trophy,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import OfficeDetailDrawer, { type OfficePanel } from '@/components/OfficeDetailDrawer';
import {
  addDriftingClouds,
  buildProceduralPlanter,
  buildProceduralSculpture,
  createBuildingFacadeTex,
  createDisplacedTerrain,
  createGlowSprite,
  createPBRTextureSet,
  createProceduralEnvMap,
  createRaymarchedOrbMaterial,
  createSkyDome,
  createVolumetricConeMaterial,
  populateInstancedEnvironment,
} from '@/lib/officeGraphics';

type RoomId = 'reception' | 'about' | 'projects' | 'skills' | 'experience' | 'contact';

interface RoomSpec {
  id: RoomId;
  num: string;
  name: string;
  subtitle: string;
  blurb: string;
  stat: string;
  accent: string;
  accentHex: number;
  // Room center in world space
  cx: number;
  cz: number;
  width: number;
  depth: number;
  // Camera fly-to target (elevated isometric cutaway framing!)
  camPos: [number, number, number];
  lookAt: [number, number, number];
  // Where Receptionist & Player stand during guided tour
  guidePos: [number, number];
  playerPos: [number, number];
  greeting: string;
  arrival: string;
  panel: OfficePanel;
}

const ROOMS: RoomSpec[] = [
  {
    id: 'reception',
    num: '01',
    name: 'Reception',
    subtitle: 'Main Lobby & Front Desk',
    blurb: 'Welcome! Tell the receptionist what brings you here and she will escort you straight to the right cabin.',
    stat: 'Start Here',
    accent: '#d97706',
    accentHex: 0xd97706,
    cx: 0,
    cz: -2.2,
    width: 10,
    depth: 7,
    camPos: [0, 9.2, 9.8],
    lookAt: [0, 1.0, -2.5],
    guidePos: [0, -3.55],
    playerPos: [0, -0.3],
    greeting: 'Returning to the Reception Desk.',
    arrival: 'Welcome! How can I help you today? Select any room and I will walk you there.',
    panel: null,
  },
  {
    id: 'about',
    num: '02',
    name: 'About Studio',
    subtitle: 'Background & Engineering Ethos',
    blurb: 'Final-year B.Tech CSE engineer at K.R. Mangalam University building clean, scalable full-stack software.',
    stat: "B.Tech CSE '27",
    accent: '#b45309',
    accentHex: 0xb45309,
    cx: -9.5,
    cz: -2.2,
    width: 8.5,
    depth: 7,
    camPos: [-5.6, 9.4, 6.8],
    lookAt: [-9.6, 1.0, -2.2],
    guidePos: [-6.8, -1.8],
    playerPos: [-5.6, -2.4],
    greeting: 'Of course! Follow me to the About Studio.',
    arrival: "Welcome to the About Studio — Nishant's story and background are right here.",
    panel: 'about',
  },
  {
    id: 'projects',
    num: '03',
    name: 'Projects Lab',
    subtitle: 'IDEAS 4.0 & Shipped Work',
    blurb: 'Flagship university exhibition platform serving 4,000+ users, Enclave Portal, TradeTogether & Intellithon 26.',
    stat: '4,000+ Users',
    accent: '#e59f3e',
    accentHex: 0xe59f3e,
    cx: 9.5,
    cz: -2.2,
    width: 8.5,
    depth: 7,
    camPos: [5.6, 9.4, 6.8],
    lookAt: [9.6, 1.0, -2.2],
    guidePos: [6.8, -1.8],
    playerPos: [5.6, -2.4],
    greeting: 'Great choice! Let me walk you to the Projects Lab — the IDEAS 4.0 showcase is right inside.',
    arrival: 'Here is the Projects Lab with IDEAS 4.0 & all shipped builds.',
    panel: 'projects',
  },
  {
    id: 'skills',
    num: '04',
    name: 'Skills Deck',
    subtitle: 'Workstations & Tech Stack',
    blurb: '10 complete engineering domains: Languages, Frontend, Backend, Databases, Auth, DevOps, Cloud & Architecture.',
    stat: '10 Domains',
    accent: '#0284c7',
    accentHex: 0x0284c7,
    cx: -9.5,
    cz: -10.5,
    width: 8.5,
    depth: 8.2,
    camPos: [-5.0, 10.2, -1.2],
    lookAt: [-9.6, 1.0, -10.5],
    guidePos: [-6.8, -10.1],
    playerPos: [-5.6, -10.8],
    greeting: 'Sure! Let us head over to the Skills Deck.',
    arrival: 'Welcome to the Skills Deck — the full production tech stack is showcased here.',
    panel: 'skills',
  },
  {
    id: 'experience',
    num: '05',
    name: 'Experience Hall',
    subtitle: 'Roles, Wins & Leadership',
    blurb: 'SK Termite Solutions, Corizo, IBM (NASSCOM), Geekathon Winner, Top 10 Hack O’Clock & INTELLITHON’26 Lead.',
    stat: 'Geekathon 1st',
    accent: '#059669',
    accentHex: 0x059669,
    cx: 9.5,
    cz: -10.5,
    width: 8.5,
    depth: 8.2,
    camPos: [5.0, 10.2, -1.2],
    lookAt: [9.6, 1.0, -10.5],
    guidePos: [6.8, -10.1],
    playerPos: [5.6, -10.8],
    greeting: 'Of course! Experience & Trophy Hall is right this way.',
    arrival: 'Here is the Experience Hall — internships, hackathons & leadership.',
    panel: 'experience',
  },
  {
    id: 'contact',
    num: '06',
    name: "Nishant's Cabin",
    subtitle: 'Executive Suite · Contact',
    blurb: 'Direct line to Nishant Sharma for entry-level SDE roles, full-stack engineering, and collaborations.',
    stat: 'Open · 2027',
    accent: '#b45309',
    accentHex: 0xb45309,
    cx: 0,
    cz: -10.5,
    width: 9.2,
    depth: 8.2,
    camPos: [2.4, 7.6, -1.6],
    lookAt: [0, 1.25, -11.4],
    guidePos: [-1.45, -7.8],
    playerPos: [0.35, -7.4],
    greeting: 'Perfect! Let me walk you straight to Nishant’s Cabin.',
    arrival: 'You are at Nishant’s Executive Cabin — he is waving right ahead!',
    panel: 'contact',
  },
];

type ViewPresetId = 'city' | 'campus' | 'interior';

const VIEW_PRESETS: Record<
  ViewPresetId,
  { label: string; pos: [number, number, number]; look: [number, number, number] }
> = {
  city: {
    label: 'City',
    pos: [1.0, 32.5, 48.0],
    look: [-0.8, 0.2, -3.0],
  },
  campus: {
    label: 'Campus',
    pos: [1.2, 22.0, 30.0],
    look: [-0.8, 0.4, -1.6],
  },
  interior: {
    label: 'Interior',
    pos: [0.0, 17.5, 11.2],
    look: [0.0, 0.8, -6.4],
  },
};

const OVERVIEW_CAM = VIEW_PRESETS.city;

const getAdaptiveFov = (aspect: number) =>
  aspect < 0.72 ? 62 : aspect < 0.95 ? 52 : aspect < 1.15 ? 46 : 40;

const SHORT_ROOM_LABELS: Record<RoomId, string> = {
  reception: 'Lobby',
  about: 'About',
  projects: 'Work',
  skills: 'Skills',
  experience: 'Exp',
  contact: 'Cabin',
};

const ROOM_ICONS = {
  reception: Building2,
  about: User,
  projects: Rocket,
  skills: Cpu,
  experience: Trophy,
  contact: Mail,
} as const;

/** Generates a crisp miniature dark VS Code-style monitor texture. */
const makeCodeScreenTex = (accent = '#38bdf8') => {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 256, 160);
  // Window top dots
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(10, 10, 6, 6);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(20, 10, 6, 6);
  ctx.fillStyle = '#10b981';
  ctx.fillRect(30, 10, 6, 6);
  // Sidebar
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 24, 42, 136);
  // Syntax lines
  const palette = [accent, '#fbbf24', '#34d399', '#e2e8f0', '#94a3b8'];
  for (let row = 0; row < 8; row++) {
    const y = 34 + row * 15;
    const indent = (row % 3) * 14;
    ctx.fillStyle = palette[row % palette.length];
    ctx.fillRect(54 + indent, y, 48 + ((row * 37) % 90), 5);
    if (row % 2 === 0) {
      ctx.fillStyle = '#475569';
      ctx.fillRect(115 + indent, y, 32 + ((row * 19) % 45), 5);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

interface CharRig {
  group: THREE.Group;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  head: THREE.Object3D;
  baseY: number;
}

const playTone = (freq: number, dur = 0.14, gainVal = 0.035, delay = 0) => {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const start = ctx.currentTime + delay;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainVal, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.02);
    osc.onended = () => ctx.close().catch(() => {});
  } catch {
    // ignore autoplay restriction
  }
};

/** Warm two-note Westminster "Ding-Dong" doorbell chime using Web Audio API. */
const playDoorbell = () => {
  playTone(659.25, 0.48, 0.055, 0);
  playTone(1318.5, 0.34, 0.018, 0);
  playTone(523.25, 0.72, 0.055, 0.36);
  playTone(1046.5, 0.42, 0.016, 0.36);
};

const lerpAngle = (current: number, target: number, alpha: number) => {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * alpha;
};

const makeSignTex = (
  text: string,
  opts: { bg?: string; fg?: string; accent?: string; sub?: string; w?: number; h?: number } = {}
) => {
  const w = opts.w ?? 768;
  const h = opts.h ?? 160;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = opts.bg ?? '#f7f5f0';
  ctx.fillRect(0, 0, w, h);
  if (opts.accent) {
    ctx.fillStyle = opts.accent;
    ctx.fillRect(0, h - 10, w, 10);
  }
  ctx.fillStyle = opts.fg ?? '#181613';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${opts.sub ? 48 : 56}px system-ui, -apple-system, sans-serif`;
  ctx.fillText(text, w / 2, opts.sub ? h * 0.4 : h * 0.5);
  if (opts.sub) {
    ctx.fillStyle = opts.accent ?? '#b45309';
    ctx.font = '600 24px monospace';
    ctx.fillText(opts.sub, w / 2, h * 0.72);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

const makeFloorLabel = (num: string, label: string, accent = '#d97706') => {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 104;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = 'rgba(255,253,248,0.86)';
  ctx.beginPath();
  ctx.roundRect(24, 14, 464, 76, 38);
  ctx.fill();
  ctx.strokeStyle = 'rgba(24,22,19,0.12)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.roundRect(44, 30, 56, 44, 18);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 22px monospace';
  ctx.fillText(num, 72, 53);
  ctx.fillStyle = '#1c1917';
  ctx.textAlign = 'left';
  ctx.font = '700 26px system-ui, -apple-system, sans-serif';
  ctx.fillText(label.toUpperCase(), 118, 53);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 0.9),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
};

/** Procedural wood plank / terrazzo floor canvas texture for rich interior rooms. */
const makeFloorTileTex = (base: string, line: string, cols = 8, rows = 8, repeat = 1) => {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = line;
  ctx.lineWidth = 2;
  const cw = 256 / cols;
  const rh = 256 / rows;
  for (let i = 0; i <= cols; i++) {
    ctx.beginPath();
    ctx.moveTo(i * cw, 0);
    ctx.lineTo(i * cw, 256);
    ctx.stroke();
  }
  for (let j = 0; j <= rows; j++) {
    ctx.beginPath();
    ctx.moveTo(0, j * rh);
    ctx.lineTo(256, j * rh);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  return tex;
};

/** Exact constant-speed sampler around a rounded rectangle loop. */
const sampleRoundedRectLoop = (
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number,
  r: number,
  uRaw: number,
  reverse = false
) => {
  const u0 = ((uRaw % 1) + 1) % 1;
  const u = reverse ? (1 - u0) % 1 : u0;
  const straightX = maxX - minX - 2 * r;
  const straightZ = maxZ - minZ - 2 * r;
  const arc = (Math.PI / 2) * r;
  const perim = 2 * straightX + 2 * straightZ + 4 * arc;
  let s = u * perim;

  let x = 0;
  let z = 0;
  let dx = 1;
  let dz = 0;

  if (s < straightX) {
    // South edge: west -> east (+X)
    x = minX + r + s;
    z = maxZ;
    dx = 1;
    dz = 0;
  } else {
    s -= straightX;
    if (s < arc) {
      // SE corner: angle PI/2 -> 0
      const th = Math.PI / 2 - s / r;
      x = maxX - r + Math.cos(th) * r;
      z = maxZ - r + Math.sin(th) * r;
      dx = Math.sin(th);
      dz = -Math.cos(th);
    } else {
      s -= arc;
      if (s < straightZ) {
        // East edge: south -> north (-Z)
        x = maxX;
        z = maxZ - r - s;
        dx = 0;
        dz = -1;
      } else {
        s -= straightZ;
        if (s < arc) {
          // NE corner: angle 0 -> -PI/2
          const th = -s / r;
          x = maxX - r + Math.cos(th) * r;
          z = minZ + r + Math.sin(th) * r;
          dx = Math.sin(th);
          dz = -Math.cos(th);
        } else {
          s -= arc;
          if (s < straightX) {
            // North edge: east -> west (-X)
            x = maxX - r - s;
            z = minZ;
            dx = -1;
            dz = 0;
          } else {
            s -= straightX;
            if (s < arc) {
              // NW corner: angle -PI/2 -> -PI
              const th = -Math.PI / 2 - s / r;
              x = minX + r + Math.cos(th) * r;
              z = minZ + r + Math.sin(th) * r;
              dx = Math.sin(th);
              dz = -Math.cos(th);
            } else {
              s -= arc;
              if (s < straightZ) {
                // West edge: north -> south (+Z)
                x = minX;
                z = minZ + r + s;
                dx = 0;
                dz = 1;
              } else {
                // SW corner: angle PI -> PI/2
                s -= straightZ;
                const th = Math.PI - s / r;
                x = minX + r + Math.cos(th) * r;
                z = maxZ - r + Math.sin(th) * r;
                dx = Math.sin(th);
                dz = -Math.cos(th);
              }
            }
          }
        }
      }
    }
  }

  if (reverse) {
    dx = -dx;
    dz = -dz;
  }
  return { x, z, rotY: Math.atan2(dx, dz) };
};

interface MovingVehicle {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  inner: boolean;
  offset: number;
  speed: number;
}

/** High-detail clearcoat automotive vehicle with curved body, 5-spoke alloy wheels, grille, plates, rails & LED light bars. */
const buildRoadVehicle = (
  kind: 'sedan' | 'suv' | 'van' | 'hatch',
  color: number,
  headMat: THREE.MeshBasicMaterial,
  tailMat: THREE.MeshBasicMaterial,
  showBeamHalos = true
): { group: THREE.Group; wheels: THREE.Object3D[] } => {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.2,
    metalness: 0.54,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x111a26,
    roughness: 0.05,
    metalness: 0.28,
    clearcoat: 1.0,
    reflectivity: 1.0,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.72, metalness: 0.25 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, metalness: 0.94, roughness: 0.14 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.88 });
  const plateMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });

  const w = kind === 'van' ? 1.74 : kind === 'suv' ? 1.78 : kind === 'hatch' ? 1.58 : 1.68;
  const wy = kind === 'van' ? 0.34 : kind === 'suv' ? 0.37 : kind === 'hatch' ? 0.29 : 0.32;
  const wz = kind === 'van' ? 1.3 : kind === 'suv' ? 1.24 : kind === 'hatch' ? 0.96 : 1.16;
  const frontZ = kind === 'van' ? 2.04 : kind === 'suv' ? 1.98 : kind === 'hatch' ? 1.54 : 1.88;
  const rearZ = -frontZ;

  // Smooth curved side silhouette using quadratic curves (+X forward -> rotated to +Z!)
  const sh = new THREE.Shape();
  if (kind === 'van') {
    sh.moveTo(-2.0, 0.34);
    sh.lineTo(1.98, 0.34);
    sh.quadraticCurveTo(2.08, 0.65, 2.02, 0.96);
    sh.quadraticCurveTo(1.88, 1.44, 1.48, 1.74);
    sh.lineTo(-1.82, 1.78);
    sh.quadraticCurveTo(-2.04, 1.72, -2.02, 1.42);
  } else if (kind === 'suv') {
    sh.moveTo(-1.92, 0.36);
    sh.lineTo(1.92, 0.36);
    sh.quadraticCurveTo(2.02, 0.7, 1.9, 0.96);
    sh.lineTo(1.02, 1.08);
    sh.quadraticCurveTo(0.68, 1.48, 0.38, 1.64);
    sh.lineTo(-1.5, 1.66);
    sh.quadraticCurveTo(-1.82, 1.6, -1.9, 1.02);
  } else if (kind === 'hatch') {
    sh.moveTo(-1.46, 0.3);
    sh.lineTo(1.46, 0.3);
    sh.quadraticCurveTo(1.58, 0.58, 1.46, 0.8);
    sh.lineTo(0.72, 0.9);
    sh.quadraticCurveTo(0.38, 1.26, 0.12, 1.38);
    sh.lineTo(-1.02, 1.4);
    sh.quadraticCurveTo(-1.38, 1.24, -1.48, 0.76);
  } else {
    sh.moveTo(-1.82, 0.32);
    sh.lineTo(1.82, 0.32);
    sh.quadraticCurveTo(1.94, 0.62, 1.8, 0.82);
    sh.lineTo(0.84, 0.94);
    sh.quadraticCurveTo(0.46, 1.34, 0.16, 1.42);
    sh.lineTo(-0.88, 1.42);
    sh.quadraticCurveTo(-1.26, 1.22, -1.42, 0.92);
    sh.lineTo(-1.76, 0.86);
    sh.quadraticCurveTo(-1.88, 0.68, -1.82, 0.32);
  }
  sh.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(sh, {
    depth: w - 0.16,
    bevelEnabled: true,
    bevelThickness: 0.09,
    bevelSize: 0.06,
    bevelSegments: 3,
    curveSegments: 10,
  });
  bodyGeo.translate(0, 0, -(w - 0.16) / 2);
  bodyGeo.rotateY(-Math.PI / 2);
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  g.add(bodyMesh);

  // Dark lower rocker skirt & sculpted front/rear bumpers
  const bumperF = new THREE.Mesh(new THREE.BoxGeometry(w - 0.08, 0.22, 0.14), trimMat);
  bumperF.position.set(0, 0.42, frontZ);
  const bumperR = new THREE.Mesh(new THREE.BoxGeometry(w - 0.08, 0.22, 0.14), trimMat);
  bumperR.position.set(0, 0.42, rearZ);
  const skirt = new THREE.Mesh(new THREE.BoxGeometry(w + 0.01, 0.09, (frontZ - rearZ) * 0.72), trimMat);
  skirt.position.set(0, 0.34, 0);
  g.add(bumperF, bumperR, skirt);

  // Recessed front radiator grille w/ chrome slat bars
  const grilleW = w * 0.52;
  const grille = new THREE.Mesh(new THREE.BoxGeometry(grilleW, 0.2, 0.06), trimMat);
  grille.position.set(0, wy + 0.31, frontZ + 0.05);
  const chromeBar = new THREE.Mesh(new THREE.BoxGeometry(grilleW - 0.06, 0.03, 0.075), chromeMat);
  chromeBar.position.set(0, wy + 0.32, frontZ + 0.06);
  g.add(grille, chromeBar);

  // Crisp front & rear license plates
  const plateF = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.03), plateMat);
  plateF.position.set(0, 0.43, frontZ + 0.075);
  const plateR = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.03), plateMat);
  plateR.position.set(0, 0.5, rearZ - 0.075);
  g.add(plateF, plateR);

  // Flush tinted greenhouse cabin windows + side B-pillars
  const glassW = w - 0.02;
  const glassBox =
    kind === 'van'
      ? new THREE.Mesh(new THREE.BoxGeometry(w - 0.06, 0.48, 0.76), glassMat)
      : new THREE.Mesh(
          new THREE.BoxGeometry(
            glassW,
            kind === 'suv' ? 0.42 : 0.34,
            kind === 'suv' ? 1.88 : kind === 'hatch' ? 1.24 : 1.48
          ),
          glassMat
        );
  glassBox.position.set(
    0,
    kind === 'van' ? 1.36 : kind === 'suv' ? 1.34 : 1.15,
    kind === 'van' ? 1.54 : kind === 'suv' ? -0.44 : -0.2
  );
  g.add(glassBox);

  // Side mirrors & chrome door handles
  [-w / 2 - 0.05, w / 2 + 0.05].forEach((mx) => {
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.085, 0.2), bodyMat);
    mirror.position.set(mx, kind === 'van' ? 1.12 : 0.96, kind === 'van' ? 1.18 : 0.5);
    const hFront = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.035, 0.16), chromeMat);
    hFront.position.set(mx > 0 ? w / 2 + 0.02 : -w / 2 - 0.02, 0.78, 0.08);
    g.add(mirror, hFront);
  });

  // Roof rails on SUVs, shark-fin antenna on sedans & hatchbacks
  if (kind === 'suv') {
    [-0.58, 0.58].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 1.95), chromeMat);
      rail.position.set(rx, 1.74, -0.5);
      g.add(rail);
    });
  } else if (kind === 'sedan' || kind === 'hatch') {
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 4), trimMat);
    fin.position.set(0, kind === 'sedan' ? 1.54 : 1.5, -0.68);
    g.add(fin);
  }

  // Swept LED headlights + full-width sleek rear taillight bar
  [-w * 0.34, w * 0.34].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.095, 0.07), headMat);
    hl.position.set(lx, wy + 0.38, frontZ + 0.045);
    g.add(hl);
    if (showBeamHalos) {
      const beam = createGlowSprite(0xfff6cf, 0.72, 0.34);
      beam.position.set(lx, wy + 0.38, frontZ + 0.18);
      g.add(beam);
    }
  });
  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(w - 0.18, 0.075, 0.06), tailMat);
  tailBar.position.set(0, wy + 0.42, rearZ - 0.045);
  g.add(tailBar);

  // Soft ground AO contact shadow beneath vehicle
  const shMesh = makeContactShadow(w * 0.92);
  shMesh.position.set(0, 0.03, 0);
  shMesh.scale.set(0.76, 1.54, 1);
  g.add(shMesh);

  // Detailed wheel-well arches + 5-spoke spinning alloy rims inside rubber tires!
  const wheels: THREE.Object3D[] = [];
  const archGeo = new THREE.CylinderGeometry(wy + 0.09, wy + 0.09, 0.28, 16, 1, false, 0, Math.PI);
  const tireGeo = new THREE.CylinderGeometry(wy, wy, 0.24, 20);
  const hubGeo = new THREE.CylinderGeometry(wy * 0.62, wy * 0.62, 0.255, 16);
  const spokeGeo = new THREE.BoxGeometry(0.055, wy * 1.12, 0.27);
  [
    [-w / 2 - 0.01, wz],
    [w / 2 + 0.01, wz],
    [-w / 2 - 0.01, -wz],
    [w / 2 + 0.01, -wz],
  ].forEach(([wx, wzPos]) => {
    const arch = new THREE.Mesh(archGeo, trimMat);
    arch.rotation.z = Math.PI / 2;
    arch.position.set(wx > 0 ? wx - 0.04 : wx + 0.04, wy + 0.02, wzPos);
    g.add(arch);

    const wg = new THREE.Group();
    wg.position.set(wx, wy, wzPos);
    const tire = new THREE.Mesh(tireGeo, wheelMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    const innerDisc = new THREE.Mesh(hubGeo, trimMat);
    innerDisc.rotation.z = Math.PI / 2;
    wg.add(tire, innerDisc);
    // 5-spoke brushed alloy star pattern!
    for (let si = 0; si < 3; si++) {
      const spoke = new THREE.Mesh(spokeGeo, chromeMat);
      spoke.rotation.y = Math.PI / 2;
      spoke.rotation.x = (si / 3) * Math.PI;
      wg.add(spoke);
    }
    g.add(wg);
    wheels.push(wg);
  });

  return { group: g, wheels };
};

/** Architectural streetlamp pole with warm glowing luminaire. */
const addStreetLamp = (
  scene: THREE.Scene,
  x: number,
  z: number,
  rotY: number,
  lampMat: THREE.MeshBasicMaterial
) => {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x262421, roughness: 0.45, metalness: 0.4 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 4.2, 8), poleMat);
  pole.position.y = 2.1;
  pole.castShadow = true;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.07, 0.07), poleMat);
  arm.position.set(0.4, 4.16, 0);
  const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.24), lampMat);
  bulb.position.set(0.75, 4.08, 0);
  const halo = createGlowSprite(0xffea99, 2.2, 0.42);
  halo.position.set(0.75, 4.04, 0);
  g.add(pole, arm, bulb, halo);
  scene.add(g);
};

/** Builds a charming low-rise architectural shop / café fronting the outer road. */
const addShopBuilding = (
  scene: THREE.Scene,
  cfg: {
    x: number;
    z: number;
    rotY: number;
    w: number;
    d: number;
    h: number;
    wallColor: number;
    awningColor: number;
    sign: string;
    sub?: string;
    signBg?: string;
    signFg?: string;
    patio?: boolean;
    windowMat: THREE.MeshStandardMaterial;
  }
) => {
  const g = new THREE.Group();
  g.position.set(cfg.x, 0, cfg.z);
  g.rotation.y = cfg.rotY;

  const wallMat = new THREE.MeshStandardMaterial({ color: cfg.wallColor, roughness: 0.8 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x2b2926, roughness: 0.55 });
  const awningMat = new THREE.MeshStandardMaterial({ color: cfg.awningColor, roughness: 0.65 });

  // Main body
  const body = new THREE.Mesh(new THREE.BoxGeometry(cfg.w, cfg.h, cfg.d), wallMat);
  body.position.y = cfg.h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  // Parapet roof cap
  const roof = new THREE.Mesh(new THREE.BoxGeometry(cfg.w + 0.35, 0.36, cfg.d + 0.35), trimMat);
  roof.position.y = cfg.h + 0.18;
  roof.castShadow = true;
  // Small rooftop AC/skylight detail
  const ac = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.55, 1.1),
    new THREE.MeshStandardMaterial({ color: 0xd6d3cd, roughness: 0.7 })
  );
  ac.position.set(-cfg.w * 0.18, cfg.h + 0.62, -cfg.d * 0.15);
  ac.castShadow = true;
  g.add(body, roof, ac);

  // Glowing storefront glass (+Z front face) with crisp steel mullions & brass door handle
  const winW = cfg.w * 0.78;
  const winH = Math.min(2.6, cfg.h * 0.45);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(winW, winH), cfg.windowMat);
  glass.position.set(0, 1.55, cfg.d / 2 + 0.03);
  g.add(glass);
  [-winW * 0.5, -winW * 0.22, winW * 0.22, winW * 0.5].forEach((mx) => {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.08, winH + 0.08, 0.09), trimMat);
    mullion.position.set(mx, 1.55, cfg.d / 2 + 0.04);
    g.add(mullion);
  });
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.25, 0.12), trimMat);
  door.position.set(0, 1.12, cfg.d / 2 + 0.02);
  const handle = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.34, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.2 })
  );
  handle.position.set(0.42, 1.12, cfg.d / 2 + 0.1);
  g.add(door, handle);

  // Angled storefront awning
  const awning = new THREE.Mesh(new THREE.BoxGeometry(cfg.w * 0.88, 0.18, 1.5), awningMat);
  awning.position.set(0, 2.95, cfg.d / 2 + 0.68);
  awning.rotation.x = 0.28;
  awning.castShadow = true;
  g.add(awning);

  // Crisp fascia signboard
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(cfg.w * 0.86, 1.05),
    new THREE.MeshBasicMaterial({
      map: makeSignTex(cfg.sign, {
        sub: cfg.sub,
        bg: cfg.signBg ?? '#1c1917',
        fg: cfg.signFg ?? '#fbbf24',
        w: 640,
        h: 160,
      }),
    })
  );
  sign.position.set(0, 3.85, cfg.d / 2 + 0.05);
  g.add(sign);

  // Optional café outdoor umbrella patio tables
  if (cfg.patio) {
    [-cfg.w * 0.26, cfg.w * 0.26].forEach((tx) => {
      const table = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.55, 0.08, 12),
        new THREE.MeshStandardMaterial({ color: 0xf4f1eb, roughness: 0.5 })
      );
      table.position.set(tx, 0.72, cfg.d / 2 + 1.9);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.22, 0.72, 8), trimMat);
      leg.position.set(tx, 0.36, cfg.d / 2 + 1.9);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.1, 8), trimMat);
      pole.position.set(tx, 1.4, cfg.d / 2 + 1.9);
      const umb = new THREE.Mesh(
        new THREE.ConeGeometry(1.15, 0.42, 8),
        new THREE.MeshStandardMaterial({ color: cfg.awningColor, roughness: 0.7 })
      );
      umb.position.set(tx, 2.48, cfg.d / 2 + 1.9);
      umb.castShadow = true;
      g.add(table, leg, pole, umb);
    });
  }

  scene.add(g);
};

/** Procedural vertical fluted/slatted blonde oak texture for the signature reception desk. */
const makeFlutedOakTex = () => {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#e0c094';
  ctx.fillRect(0, 0, 256, 128);
  for (let x = 0; x < 256; x += 12) {
    ctx.fillStyle = '#ebd0aa';
    ctx.fillRect(x, 0, 6, 128);
    ctx.fillStyle = '#b99364';
    ctx.fillRect(x + 8, 0, 3, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  return tex;
};

/** Translucent glass partition with thin matte-black steel rails & mullions (reference look!). */
const addFramedGlassWall = (
  scene: THREE.Scene,
  x: number,
  z: number,
  w: number,
  d: number,
  h: number,
  glassMat: THREE.Material,
  frameMat: THREE.Material
) => {
  const yBase = 0.14;
  const panel = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), glassMat);
  panel.position.set(x, yBase + h / 2, z);
  scene.add(panel);

  const railT = 0.075;
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, railT, d + 0.04), frameMat);
  topRail.position.set(x, yBase + h, z);
  const botRail = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, railT, d + 0.04), frameMat);
  botRail.position.set(x, yBase + railT / 2, z);
  scene.add(topRail, botRail);

  const isAlongX = w >= d;
  const span = isAlongX ? w : d;
  const mullions = Math.max(2, Math.round(span / 1.8));
  const postW = isAlongX ? 0.065 : w + 0.04;
  const postD = isAlongX ? d + 0.04 : 0.065;
  for (let i = 0; i <= mullions; i++) {
    const offset = -span / 2 + (i / mullions) * span;
    const post = new THREE.Mesh(new THREE.BoxGeometry(postW, h + 0.04, postD), frameMat);
    post.position.set(isAlongX ? x + offset : x, yBase + h / 2, isAlongX ? z : z + offset);
    scene.add(post);
  }
};

/** Signature oak doorway frame + hinged glass/walnut executive door + illuminated doorbell panel! */
const addOakPortalDoor = (scene: THREE.Scene, x: number, z: number, label: string) => {
  const oakMat = new THREE.MeshStandardMaterial({ color: 0xc9a372, roughness: 0.52 });
  const walnutMat = new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.42 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd9a84e, metalness: 0.9, roughness: 0.18 });
  const frostGlass = new THREE.MeshPhysicalMaterial({
    color: 0xe2efe9,
    transparent: true,
    opacity: 0.52,
    roughness: 0.24,
    clearcoat: 0.9,
  });

  const doorW = 2.6;
  const doorH = 2.25;
  const postL = new THREE.Mesh(new THREE.BoxGeometry(0.18, doorH, 0.28), oakMat);
  postL.position.set(x - doorW / 2, 0.14 + doorH / 2, z);
  postL.castShadow = true;
  const postR = new THREE.Mesh(new THREE.BoxGeometry(0.18, doorH, 0.28), oakMat);
  postR.position.set(x + doorW / 2, 0.14 + doorH / 2, z);
  postR.castShadow = true;
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.28, 0.22, 0.32), oakMat);
  lintel.position.set(x, 0.14 + doorH, z);
  lintel.castShadow = true;

  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(2.15, 0.52),
    new THREE.MeshBasicMaterial({
      map: makeSignTex(label, { bg: '#7fa397', fg: '#f8faf9', w: 560, h: 132 }),
    })
  );
  plaque.position.set(x, 0.14 + doorH + 0.44, z + 0.16);
  const plaqueBack = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.58, 0.08), oakMat);
  plaqueBack.position.set(x, 0.14 + doorH + 0.44, z + 0.1);
  scene.add(postL, postR, lintel, plaqueBack, plaque);

  // Hinged Executive Walnut & Frosted-Glass Door Leaf (pivots inward from left jamb!)
  const leafW = doorW - 0.18;
  const leafH = doorH - 0.08;
  const doorPivot = new THREE.Group();
  doorPivot.position.set(x - leafW / 2, 0.14, z);

  const stileL = new THREE.Mesh(new THREE.BoxGeometry(0.16, leafH, 0.09), walnutMat);
  stileL.position.set(0.08, leafH / 2, 0);
  stileL.castShadow = true;
  const stileR = new THREE.Mesh(new THREE.BoxGeometry(0.16, leafH, 0.09), walnutMat);
  stileR.position.set(leafW - 0.08, leafH / 2, 0);
  stileR.castShadow = true;
  const railBot = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.48, 0.09), walnutMat);
  railBot.position.set(leafW / 2, 0.24, 0);
  railBot.castShadow = true;
  const railTop = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.16, 0.09), walnutMat);
  railTop.position.set(leafW / 2, leafH - 0.08, 0);
  const midRail = new THREE.Mesh(new THREE.BoxGeometry(leafW - 0.24, 0.1, 0.08), walnutMat);
  midRail.position.set(leafW / 2, leafH * 0.52, 0);
  const glassPane = new THREE.Mesh(new THREE.BoxGeometry(leafW - 0.3, leafH - 0.68, 0.03), frostGlass);
  glassPane.position.set(leafW / 2, 0.48 + (leafH - 0.64) / 2, 0);
  // Subtle `FOUNDER` plate on door
  const doorSign = new THREE.Mesh(
    new THREE.PlaneGeometry(0.86, 0.2),
    new THREE.MeshBasicMaterial({
      map: makeSignTex('FOUNDER', { bg: '#163327', fg: '#f8e6b8', w: 280, h: 64 }),
    })
  );
  doorSign.position.set(leafW / 2, leafH * 0.52, 0.048);
  // Tall brushed-brass pull handles on both sides of the door
  [-0.085, 0.085].forEach((hz) => {
    const pull = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.58, 8), brassMat);
    pull.position.set(leafW - 0.26, 1.08, hz);
    doorPivot.add(pull);
  });
  doorPivot.add(stileL, stileR, railBot, railTop, midRail, glassPane, doorSign);
  scene.add(doorPivot);

  // Illuminated Doorbell Intercom Panel on the right oak jamb (+Z outer face)
  const bellBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.44, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x1e2220, roughness: 0.38, metalness: 0.6 })
  );
  bellBox.position.set(x + doorW / 2 + 0.02, 1.24, z + 0.16);
  const bellLedMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.85,
    roughness: 0.2,
  });
  const bellBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 16), bellLedMat);
  bellBtn.rotation.x = Math.PI / 2;
  bellBtn.position.set(x + doorW / 2 + 0.02, 1.18, z + 0.2);
  const bellPulse = new THREE.Mesh(
    new THREE.RingGeometry(0.075, 0.11, 20),
    new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0, side: THREE.DoubleSide })
  );
  bellPulse.position.set(x + doorW / 2 + 0.02, 1.18, z + 0.215);
  scene.add(bellBox, bellBtn, bellPulse);

  return { doorPivot, bellLedMat, bellPulse };
};

const makeLabelSprite = (
  text: string,
  bg = 'rgba(255,255,255,0.96)',
  dotColor = '#d97706',
  fg = '#181613',
  noDot = false
) => {
  const c = document.createElement('canvas');
  c.width = 340;
  c.height = 76;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(14, 10, 312, 56, 28);
  ctx.fill();
  ctx.strokeStyle = fg === '#ffffff' ? 'rgba(255,255,255,0.18)' : 'rgba(20,19,17,0.14)';
  ctx.lineWidth = 3;
  ctx.stroke();
  if (!noDot) {
    ctx.fillStyle = dotColor;
    ctx.beginPath();
    ctx.arc(46, 38, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = fg;
  ctx.font = '700 22px system-ui, -apple-system, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = noDot ? 'center' : 'left';
  ctx.fillText(text, noDot ? 170 : 68, 39);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false })
  );
  sprite.scale.set(noDot ? 1.85 : 2.1, 0.42, 1);
  return sprite;
};

const makeContactShadow = (rx = 0.48) => {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, 'rgba(20,18,14,0.34)');
  g.addColorStop(1, 'rgba(20,18,14,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(rx * 2, rx * 2),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(c),
      transparent: true,
      depthWrite: false,
    })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.08;
  return m;
};

/** Realistic stylized architectural human figure with natural proportions, facial features, collar, belt, cuffs & sculpted shoes. */
const buildChar = (
  torso: number,
  pants: number,
  opts: {
    hair?: number;
    skin?: number;
    cap?: boolean;
    backpack?: boolean;
    bun?: boolean;
    blazer?: boolean;
    glasses?: boolean;
    seated?: boolean;
    baseY?: number;
    label?: string;
    labelDot?: string;
    labelBg?: string;
    labelFg?: string;
    labelNoDot?: boolean;
  } = {}
): CharRig => {
  const group = new THREE.Group();
  const baseY = opts.baseY ?? 0;
  const skinMat = new THREE.MeshStandardMaterial({
    color: opts.skin ?? 0xe4b58f,
    roughness: 0.58,
    metalness: 0.02,
  });
  const torsoMat = new THREE.MeshStandardMaterial({
    color: torso,
    roughness: opts.blazer ? 0.48 : 0.62,
    metalness: opts.blazer ? 0.05 : 0.0,
  });
  const shirtInnerMat = new THREE.MeshStandardMaterial({ color: 0xf4f2ed, roughness: 0.68 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pants, roughness: 0.72 });
  const beltMat = new THREE.MeshStandardMaterial({ color: 0x1e1916, roughness: 0.48 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd9a84e, metalness: 0.9, roughness: 0.2 });
  const hairMat = new THREE.MeshStandardMaterial({ color: opts.hair ?? 0x221812, roughness: 0.78 });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: opts.cap || opts.blazer ? 0x1c1917 : 0x334155,
    roughness: opts.cap || opts.blazer ? 0.36 : 0.55,
  });
  const soleMat = new THREE.MeshStandardMaterial({ color: 0xf4f1eb, roughness: 0.68 });

  if (!opts.seated) {
    group.add(makeContactShadow(0.45));
  }

  // Articulated legs with tapered trousers + rounded sneaker/loafer + sole
  const mkLeg = (x: number) => {
    const g = new THREE.Group();
    g.position.set(x, 0.74, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.082, 0.28, 6, 12), pantsMat);
    thigh.position.y = -0.17;
    thigh.castShadow = true;
    const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.28, 6, 12), pantsMat);
    calf.position.y = -0.44;
    calf.castShadow = true;
    // Rounded shoe body + light sole
    const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.13, 6, 10), shoeMat);
    shoe.rotation.x = Math.PI / 2;
    shoe.scale.set(1.05, 1.0, 0.82);
    shoe.position.set(0, -0.64, 0.055);
    shoe.castShadow = true;
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.028, 0.24), soleMat);
    sole.position.set(0, -0.685, 0.05);
    g.add(thigh, calf, shoe, sole);
    return g;
  };
  const leftLeg = mkLeg(-0.108);
  const rightLeg = mkLeg(0.108);

  // Pelvis / Hip block + leather belt + brass buckle
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.19, 0.17, 16), pantsMat);
  pelvis.scale.set(1.08, 1, 0.76);
  pelvis.position.y = 0.79;
  pelvis.castShadow = true;
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.192, 0.192, 0.055, 16), beltMat);
  belt.scale.set(1.08, 1, 0.78);
  belt.position.y = 0.865;
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.052, 0.03), brassMat);
  buckle.position.set(0, 0.865, 0.155);
  group.add(pelvis, belt, buckle);

  // Sculpted elliptical torso + natural rounded shoulders
  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.228, 0.186, 0.5, 18), torsoMat);
  chest.scale.set(1.08, 1, 0.72);
  chest.position.y = 1.11;
  chest.castShadow = true;
  const shoulders = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.36, 8, 12), torsoMat);
  shoulders.rotation.z = Math.PI / 2;
  shoulders.scale.set(1, 1, 0.82);
  shoulders.position.y = 1.32;
  shoulders.castShadow = true;
  group.add(chest, shoulders);

  // Shirt collar / blazer lapels & tie detail
  if (opts.blazer) {
    const shirtV = new THREE.Mesh(new THREE.ConeGeometry(0.088, 0.24, 4), shirtInnerMat);
    shirtV.rotation.x = Math.PI;
    shirtV.rotation.y = Math.PI / 4;
    shirtV.scale.set(1, 1, 0.45);
    shirtV.position.set(0, 1.28, 0.155);
    const lapelL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 0.03), torsoMat);
    lapelL.position.set(-0.075, 1.26, 0.16);
    lapelL.rotation.z = 0.24;
    const lapelR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 0.03), torsoMat);
    lapelR.position.set(0.075, 1.26, 0.16);
    lapelR.rotation.z = -0.24;
    group.add(shirtV, lapelL, lapelR);
  } else {
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.086, 0.022, 8, 16), torsoMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 1.385, 0);
    group.add(collar);
  }

  // Uniform epaulettes for security guard
  if (opts.cap) {
    [-0.19, 0.19].forEach((ex) => {
      const ep = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.026, 0.075), brassMat);
      ep.position.set(ex, 1.41, 0);
      group.add(ep);
    });
  }

  if (opts.backpack) {
    const bp = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.4, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x2b2926, roughness: 0.65 })
    );
    bp.position.set(0, 1.12, -0.2);
    bp.castShadow = true;
    group.add(bp);
  }

  // Visible natural neck joining shoulders to head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.076, 0.14, 12), skinMat);
  neck.position.set(0, 1.44, 0);
  group.add(neck);

  // Articulated arms with sleeve cuff, exposed wrist/hand & wristwatch
  const mkArm = (x: number, isLeft: boolean) => {
    const g = new THREE.Group();
    g.position.set(x, 1.3, 0);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.19, 6, 12), torsoMat);
    upper.position.y = -0.11;
    upper.castShadow = true;
    const fore = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.052, 0.17, 6, 12),
      opts.blazer || opts.cap ? torsoMat : skinMat
    );
    fore.position.y = -0.29;
    fore.castShadow = true;
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.032, 12), shirtInnerMat);
    cuff.position.y = opts.blazer ? -0.37 : -0.2;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 10), skinMat);
    hand.scale.set(0.88, 1.15, 0.72);
    hand.position.y = -0.43;
    g.add(upper, fore, cuff, hand);
    if (isLeft) {
      const watch = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.054, 0.025, 12), brassMat);
      watch.position.y = -0.36;
      g.add(watch);
    }
    return g;
  };
  const leftArm = mkArm(-0.285, true);
  const rightArm = mkArm(0.285, false);

  // Sculpted slightly-oval head with ears, nose, expressive eyes, eyebrows, smile & layered hair
  const head = new THREE.Group();
  head.position.set(0, 1.63, 0);
  const hm = new THREE.Mesh(new THREE.SphereGeometry(0.186, 20, 18), skinMat);
  hm.scale.set(0.94, 1.06, 0.96);
  hm.castShadow = true;
  head.add(hm);

  // Side ears
  [-0.172, 0.172].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), skinMat);
    ear.scale.set(0.55, 1.05, 0.85);
    ear.position.set(ex, 0.0, -0.01);
    head.add(ear);
  });

  // Subtle sculpted nose bridge
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), skinMat);
  nose.scale.set(0.85, 1.15, 1.15);
  nose.position.set(0, -0.015, 0.175);
  head.add(nose);

  // Expressive eyes (white sclera + dark iris) + subtle eyebrows
  const scleraMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const irisMat = new THREE.MeshBasicMaterial({ color: 0x161412 });
  const browMat = new THREE.MeshBasicMaterial({ color: opts.hair ?? 0x221812 });
  [-0.062, 0.062].forEach((ex) => {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), scleraMat);
    sclera.scale.set(1.0, 0.85, 0.6);
    sclera.position.set(ex, 0.022, 0.165);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), irisMat);
    iris.position.set(ex, 0.022, 0.178);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.014, 0.012), browMat);
    brow.position.set(ex, 0.066, 0.166);
    brow.rotation.z = ex < 0 ? 0.08 : -0.08;
    head.add(sclera, iris, brow);
  });

  // Subtle friendly smile line
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.036, 0.007, 6, 12, Math.PI),
    new THREE.MeshBasicMaterial({ color: 0x9c5a4a })
  );
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.068, 0.16);
  head.add(smile);

  // Sleek modern glasses for Founder & select developers
  if (opts.glasses) {
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x18181b, metalness: 0.6, roughness: 0.3 });
    [-0.062, 0.062].forEach((gx) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.039, 0.007, 6, 16), frameMat);
      ring.position.set(gx, 0.022, 0.184);
      head.add(ring);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.008, 0.008), frameMat);
    bridge.position.set(0, 0.026, 0.186);
    head.add(bridge);
  }

  // Multi-layered hair volume (cap + sculpted front fringe/quiff)
  const hairBase = new THREE.Mesh(
    new THREE.SphereGeometry(0.194, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hairBase.scale.set(0.95, 1.05, 0.98);
  hairBase.position.y = 0.025;
  hairBase.rotation.x = -0.26;
  head.add(hairBase);

  const fringe = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.18, 6, 10), hairMat);
  fringe.rotation.z = Math.PI / 2;
  fringe.rotation.y = 0.14;
  fringe.position.set(0.01, 0.145, 0.115);
  head.add(fringe);

  if (opts.bun) {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 12), hairMat);
    bun.position.set(0, 0.065, -0.205);
    head.add(bun);
  }
  if (opts.cap) {
    const cm = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.42 });
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.198, 0.21, 0.115, 18), cm);
    top.position.y = 0.16;
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.024, 0.19), cm);
    visor.position.set(0, 0.105, 0.18);
    visor.rotation.x = 0.08;
    const badge = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), brassMat);
    badge.position.set(0, 0.175, 0.195);
    head.add(top, visor, badge);
  }

  group.add(leftLeg, rightLeg, leftArm, rightArm, head);
  if (opts.label) {
    const sp = makeLabelSprite(
      opts.label,
      opts.labelBg ?? 'rgba(255,255,255,0.96)',
      opts.labelDot ?? '#d97706',
      opts.labelFg ?? '#181613',
      opts.labelNoDot ?? false
    );
    sp.position.set(0, 2.28, 0);
    group.add(sp);
  }
  group.position.y = baseY;

  return { group, leftLeg, rightLeg, leftArm, rightArm, head, baseY };
};

/** Stylish parked car for the campus parking lot (exact reference vibe!). */
const buildParkedCar = (color: number, x: number, z: number, rotY = 0) => {
  const car = new THREE.Group();
  car.position.set(x, 0, z);
  car.rotation.y = rotY;
  const bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.34, metalness: 0.35 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.15, metalness: 0.6 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.8 });

  const lower = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.62, 3.6), bodyMat);
  lower.position.y = 0.52;
  lower.castShadow = true;
  lower.receiveShadow = true;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.56, 1.95), bodyMat);
  cabin.position.set(0, 1.05, -0.18);
  cabin.castShadow = true;
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.4, 1.75), glassMat);
  windshield.position.set(0, 1.04, -0.18);
  car.add(lower, cabin, windshield);

  const wGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 12);
  [
    [-0.86, 0.32, 1.08],
    [0.86, 0.32, 1.08],
    [-0.86, 0.32, -1.08],
    [0.86, 0.32, -1.08],
  ].forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(wGeo, wheelMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(wx, wy, wz);
    w.castShadow = true;
    car.add(w);
  });

  // Subtle shadow plane under car
  const sh = makeContactShadow(2.1);
  sh.position.y = 0.04;
  sh.scale.set(0.65, 1.05, 1);
  car.add(sh);
  return car;
};

const addPalmOrTree = (scene: THREE.Scene, x: number, z: number, tall = false) => {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  if (tall) {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.16, 4.4, 8),
      new THREE.MeshStandardMaterial({ color: 0x826c52, roughness: 0.9 })
    );
    trunk.position.y = 2.2;
    trunk.castShadow = true;
    g.add(trunk);
    const lMat = new THREE.MeshStandardMaterial({ color: 0x67885a, roughness: 0.8 });
    for (let i = 0; i < 6; i++) {
      const frond = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 2.2), lMat);
      const a = (i / 6) * Math.PI * 2;
      frond.position.set(Math.sin(a) * 0.8, 4.35, Math.cos(a) * 0.8);
      frond.rotation.y = a;
      frond.rotation.x = 0.35;
      frond.castShadow = true;
      g.add(frond);
    }
  } else {
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.28, 0.55, 12),
      new THREE.MeshStandardMaterial({ color: 0xd9d3c6, roughness: 0.8 })
    );
    pot.position.y = 0.275;
    pot.castShadow = true;
    const bush = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.48, 1),
      new THREE.MeshStandardMaterial({ color: 0x62835a, roughness: 0.8 })
    );
    bush.position.y = 0.88;
    bush.castShadow = true;
    g.add(pot, bush);
  }
  scene.add(g);
};

const addOfficeDeskCluster = (
  scene: THREE.Scene,
  cx: number,
  cz: number,
  chairColor = 0x6f8f72,
  w = 3.2,
  d = 1.3,
  screenAccent = '#38bdf8'
): CharRig[] => {
  const deskMat = new THREE.MeshStandardMaterial({ color: 0xd8bd98, roughness: 0.52 });
  const legMat = new THREE.MeshStandardMaterial({ color: 0x2c2926, roughness: 0.5 });
  const frameScrMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.25, metalness: 0.45 });
  const screenFaceMat = new THREE.MeshBasicMaterial({ map: makeCodeScreenTex(screenAccent) });
  const chairMat = new THREE.MeshStandardMaterial({ color: chairColor, roughness: 0.7 });

  const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), deskMat);
  top.position.set(cx, 0.82, cz);
  top.castShadow = true;
  top.receiveShadow = true;
  scene.add(top);

  [
    [-w / 2 + 0.12, -d / 2 + 0.12],
    [w / 2 - 0.12, -d / 2 + 0.12],
    [-w / 2 + 0.12, d / 2 - 0.12],
    [w / 2 - 0.12, d / 2 - 0.12],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.8, 0.08), legMat);
    leg.position.set(cx + lx, 0.4, cz + lz);
    scene.add(leg);
  });

  // Twin back-to-back monitors with real glowing VS Code syntax screens + mini desk plant!
  [-w * 0.25, w * 0.25].forEach((mx) => {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.46, 0.05), frameScrMat);
    body.position.set(cx + mx, 1.18, cz);
    body.castShadow = true;
    const faceFront = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.4), screenFaceMat);
    faceFront.position.set(cx + mx, 1.18, cz + 0.028);
    const faceBack = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.4), screenFaceMat);
    faceBack.position.set(cx + mx, 1.18, cz - 0.028);
    faceBack.rotation.y = Math.PI;
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.08), legMat);
    stand.position.set(cx + mx, 0.92, cz);
    scene.add(body, faceFront, faceBack, stand);
  });
  const miniPot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.09, 0.16, 10),
    new THREE.MeshStandardMaterial({ color: 0xf4f1eb, roughness: 0.7 })
  );
  miniPot.position.set(cx, 0.95, cz);
  const miniLeaf = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.15, 0),
    new THREE.MeshStandardMaterial({ color: 0x4f775d, roughness: 0.75 })
  );
  miniLeaf.position.set(cx, 1.1, cz);
  scene.add(miniPot, miniLeaf);

  // Populate ergonomic chairs (sage green + terracotta peach!) + keyboards + seated developers!
  const kbMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 });
  const altChairMat = new THREE.MeshStandardMaterial({ color: 0xc88b6d, roughness: 0.72 });
  const shirtPalette = [0x334155, 0x4f775d, 0x1e3a5f, 0x6b7280, 0x9a3412, 0x0f766e, 0x3b82f6];
  const hairPalette = [0x1c1917, 0x29201a, 0x3b2a1e, 0x111827];
  const workers: CharRig[] = [];
  let idx = 0;

  [-w * 0.25, w * 0.25].forEach((sx) => {
    [-(d / 2 + 0.56), d / 2 + 0.56].forEach((sz) => {
      const kb = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.02, 0.16), kbMat);
      kb.position.set(cx + sx, 0.88, cz + (sz > 0 ? d * 0.28 : -d * 0.28));
      scene.add(kb);

      const thisChairMat = idx % 2 === 0 ? chairMat : altChairMat;
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.09, 0.52), thisChairMat);
      seat.position.set(cx + sx, 0.48, cz + sz);
      seat.castShadow = true;
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.56, 0.08), thisChairMat);
      back.position.set(cx + sx, 0.78, cz + sz + (sz > 0 ? 0.24 : -0.24));
      back.castShadow = true;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.22, 0.46, 8), legMat);
      base.position.set(cx + sx, 0.23, cz + sz);
      scene.add(seat, back, base);

      const dev = buildChar(
        shirtPalette[(idx + Math.abs(Math.round(cx + cz))) % shirtPalette.length],
        0x1f2937,
        {
          hair: hairPalette[idx % hairPalette.length],
          bun: idx % 3 === 1,
          seated: true,
          baseY: -0.14,
        }
      );
      dev.group.position.set(cx + sx, -0.14, cz + sz);
      // Face straight toward monitor!
      dev.group.rotation.y = sz > 0 ? Math.PI : 0;
      dev.leftLeg.rotation.x = -Math.PI / 2.15;
      dev.rightLeg.rotation.x = -Math.PI / 2.15;
      dev.leftArm.rotation.x = -0.85;
      dev.rightArm.rotation.x = -0.85;
      scene.add(dev.group);
      workers.push(dev);
      idx += 1;
    });
  });

  return workers;
};

const Office3D = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const isDarkRef = useRef(theme === 'dark');

  const [selectedRoom, setSelectedRoom] = useState<RoomId>('reception');
  const [viewPreset, setViewPreset] = useState<ViewPresetId>('city');
  const [drawerPanel, setDrawerPanel] = useState<OfficePanel>(null);
  const [showReceptionMenu, setShowReceptionMenu] = useState(false);
  const [isWalking, setIsWalking] = useState(false);
  const [visitBanner, setVisitBanner] = useState<{
    kicker: string;
    title: string;
    sub: string;
  }>({
    kicker: 'WELCOME',
    title: 'Welcome to the office',
    sub: 'Walk forward or pick a room to begin.',
  });
  const [toastMsg, setToastMsg] = useState<{ who: string; text: string; tone?: 'green' | 'amber' } | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [showFxPanel, setShowFxPanel] = useState(false);
  const [volumetricOn, setVolumetricOn] = useState(true);
  const [reflectOn, setReflectOn] = useState(true);

  const soundOnRef = useRef(true);
  const keysRef = useRef<Record<string, boolean>>({});
  const playerPosRef = useRef(new THREE.Vector3(0, 0, 12.2));
  const targetPointRef = useRef<THREE.Vector3 | null>(null);
  const camGoalRef = useRef<{ pos: THREE.Vector3; look: THREE.Vector3; active: boolean }>({
    pos: new THREE.Vector3(...OVERVIEW_CAM.pos),
    look: new THREE.Vector3(...OVERVIEW_CAM.look),
    active: false,
  });
  const escortRef = useRef<{
    active: boolean;
    room: RoomSpec | null;
    guidePath: THREE.Vector3[];
    playerPath: THREE.Vector3[];
    returnPath: THREE.Vector3[];
  }>({ active: false, room: null, guidePath: [], playerPath: [], returnPath: [] });
  const recReturnRef = useRef<{
    active: boolean;
    waitTimer: number;
    path: THREE.Vector3[];
  }>({ active: false, waitTimer: 0, path: [] });
  const founderDoorRef = useRef<{
    stage: 'idle' | 'ringing' | 'open';
    timer: number;
    bellAge: number;
    pendingRoom: RoomSpec | null;
    pendingReturn: THREE.Vector3[];
  }>({ stage: 'idle', timer: 0, bellAge: 99, pendingRoom: null, pendingReturn: [] });
  const playerSeatedRef = useRef<{
    seated: boolean;
    walkingToSeat: boolean;
    seatTimer: number;
    pendingPanel: OfficePanel;
  }>({ seated: false, walkingToSeat: false, seatTimer: 0, pendingPanel: null });
  const drawerTimerRef = useRef<number | null>(null);
  const sceneThemeRefs = useRef<{
    scene: THREE.Scene;
    renderer: THREE.WebGLRenderer;
    hemi: THREE.HemisphereLight;
    dir: THREE.DirectionalLight;
    lobbyLight: THREE.PointLight;
    groundMat: THREE.MeshStandardMaterial;
    islandMat: THREE.MeshStandardMaterial;
    lampMat: THREE.MeshBasicMaterial;
    headMat: THREE.MeshBasicMaterial;
    shopWinMat: THREE.MeshStandardMaterial;
    bollardGlowMat: THREE.MeshStandardMaterial;
    raymarchMat: THREE.ShaderMaterial;
    sunShaftMat: THREE.ShaderMaterial;
    lampConeMat: THREE.ShaderMaterial;
    sunShaftGroup: THREE.Group;
    lampConeGroup: THREE.Group;
    fountainReflector: Reflector;
    lobbyReflector: Reflector;
    envRT: THREE.WebGLRenderTarget;
    skyMat: THREE.ShaderMaterial;
    towerMats: THREE.MeshStandardMaterial[];
    cloudMat: THREE.MeshStandardMaterial;
    cabinLight: THREE.PointLight;
  } | null>(null);

  useEffect(() => {
    const refs = sceneThemeRefs.current;
    if (!refs) return;
    refs.sunShaftGroup.visible = volumetricOn;
    refs.lampConeGroup.visible = volumetricOn;
  }, [volumetricOn]);

  useEffect(() => {
    const refs = sceneThemeRefs.current;
    if (!refs) return;
    refs.fountainReflector.visible = reflectOn;
    refs.lobbyReflector.visible = reflectOn;
  }, [reflectOn]);

  useEffect(() => {
    soundOnRef.current = soundOn;
  }, [soundOn]);

  useEffect(() => {
    const dark = theme === 'dark';
    isDarkRef.current = dark;
    const refs = sceneThemeRefs.current;
    if (!refs) return;
    const bgHex = dark ? 0x141517 : 0xe4e7ea;
    refs.scene.background = new THREE.Color(bgHex);
    if (refs.scene.fog instanceof THREE.Fog) refs.scene.fog.color.setHex(bgHex);
    refs.hemi.intensity = dark ? 0.45 : 1.08;
    refs.dir.intensity = dark ? 0.52 : 1.38;
    refs.lobbyLight.intensity = dark ? 28 : 8;
    refs.groundMat.color.setHex(dark ? 0x243023 : 0xd2e0c7);
    refs.islandMat.color.setHex(dark ? 0x2c2926 : 0xe2dfd7);
    refs.lampMat.color.setHex(dark ? 0xfef08a : 0xfff3c4);
    refs.headMat.color.setHex(dark ? 0xfef9c3 : 0xfaf7e8);
    refs.shopWinMat.emissiveIntensity = dark ? 1.15 : 0.28;
    refs.bollardGlowMat.emissiveIntensity = dark ? 2.1 : 0.6;
    refs.raymarchMat.uniforms.uDark.value = dark ? 1.0 : 0.0;
    refs.raymarchMat.uniforms.uAccent.value.setHex(dark ? 0xfbbf24 : 0x1e4235);
    refs.raymarchMat.uniforms.uRim.value.setHex(dark ? 0x38bdf8 : 0x7fa397);
    refs.sunShaftMat.uniforms.uOpacity.value = dark ? 0.04 : 0.14;
    refs.lampConeMat.uniforms.uOpacity.value = dark ? 0.24 : 0.05;
    refs.skyMat.uniforms.uTop.value.setHex(dark ? 0x0b1020 : 0x5c9ce0);
    refs.skyMat.uniforms.uMid.value.setHex(dark ? 0x1a2238 : 0xbcd8f2);
    refs.skyMat.uniforms.uHorizon.value.setHex(dark ? 0x2f2622 : 0xede7dc);
    refs.skyMat.uniforms.uSunColor.value.setHex(dark ? 0xf59e0b : 0xfff7e0);
    refs.skyMat.uniforms.uDark.value = dark ? 1.0 : 0.0;
    refs.cloudMat.opacity = dark ? 0.2 : 0.66;
    refs.towerMats.forEach((tm) => {
      tm.emissiveIntensity = dark ? 0.95 : 0.12;
    });
    refs.cabinLight.intensity = dark ? 18 : 6;

    // Regenerate Image-Based Lighting (IBL) PMREM environment for dynamic sky reflections
    const nextEnv = createProceduralEnvMap(refs.renderer, dark);
    refs.envRT.dispose();
    refs.envRT = nextEnv;
    refs.scene.environment = nextEnv.texture;
  }, [theme]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const dark = isDarkRef.current;
    const bgHex = dark ? 0x141517 : 0xe4e7ea;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.Fog(bgHex, 62, 145);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const aspect = width / height;
    const isMobileInit = width < 768;
    const camera = new THREE.PerspectiveCamera(getAdaptiveFov(aspect), aspect, 0.1, 200);
    const startLook: [number, number, number] = isMobileInit
      ? [0, 0.2, -3.0]
      : OVERVIEW_CAM.look;
    camera.position.set(...OVERVIEW_CAM.pos);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileInit ? 1.35 : 1.75));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    container.appendChild(renderer.domElement);

    // Smooth interactive OrbitControls (drag to orbit, pinch/scroll to zoom!)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI / 2.22;
    controls.minPolarAngle = 0.3;
    controls.minDistance = 7.5;
    controls.maxDistance = 82;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    controls.target.set(...startLook);
    controls.addEventListener('start', () => {
      camGoalRef.current.active = false;
    });

    // ===== IMAGE-BASED LIGHTING (PMREM) + TUNED SOFT SHADOW MAPPING =====
    const envRT = createProceduralEnvMap(renderer, dark);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.85;

    const hemi = new THREE.HemisphereLight(0xfffdf8, 0xc8c0b0, dark ? 0.45 : 1.08);
    scene.add(hemi);
    const dir = new THREE.DirectionalLight(0xfff6e8, dark ? 0.52 : 1.38);
    dir.position.set(28, 42, 34);
    dir.castShadow = true;
    const shadowSize = isMobileInit ? 1024 : 2048;
    dir.shadow.mapSize.width = shadowSize;
    dir.shadow.mapSize.height = shadowSize;
    dir.shadow.camera.near = 4;
    dir.shadow.camera.far = 140;
    dir.shadow.camera.left = -46;
    dir.shadow.camera.right = 46;
    dir.shadow.camera.top = 46;
    dir.shadow.camera.bottom = -46;
    dir.shadow.bias = -0.00035;
    dir.shadow.normalBias = 0.035;
    dir.shadow.radius = 2.6;
    scene.add(dir);

    const lobbyLight = new THREE.PointLight(0xffcb82, dark ? 28 : 8, 36);
    lobbyLight.position.set(0, 5.5, -6.5);
    const cabinLight = new THREE.PointLight(0xffd29d, dark ? 18 : 6, 22);
    cabinLight.position.set(0, 4.2, -11.2);
    scene.add(lobbyLight, cabinLight);

    // Atmospheric Rayleigh Sky Dome + soft drifting clouds
    const sky = createSkyDome(dark);
    scene.add(sky.mesh);
    const cloudSystem = addDriftingClouds(scene);
    cloudSystem.material.opacity = dark ? 0.2 : 0.66;

    // ===== PROCEDURAL PBR TEXTURE SETS (Albedo + Normal + Roughness + Displacement) =====
    const meadowPbr = createPBRTextureSet('meadow', 14, 14);
    const asphaltPbr = createPBRTextureSet('asphalt', 4, 4);
    const oakPbr = createPBRTextureSet('oak', 3, 2);
    const terrazzoPbr = createPBRTextureSet('terrazzo', 4, 3);

    // Dynamic theme-aware PBR & Emissive materials
    const { mesh: plaza, material: groundMat } = createDisplacedTerrain(meadowPbr, dark);
    scene.add(plaza);
    const islandMat = new THREE.MeshStandardMaterial({
      color: dark ? 0x2c2926 : 0xe2dfd7,
      normalMap: terrazzoPbr.normalMap,
      normalScale: new THREE.Vector2(0.18, 0.18),
      roughness: 0.88,
    });
    const lampMat = new THREE.MeshBasicMaterial({ color: dark ? 0xfef08a : 0xfff3c4 });
    const headMat = new THREE.MeshBasicMaterial({ color: dark ? 0xfef9c3 : 0xfaf7e8 });
    const tailMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const shopWinMat = new THREE.MeshStandardMaterial({
      color: 0xffedd5,
      emissive: 0xf59e0b,
      emissiveIntensity: dark ? 1.15 : 0.28,
      roughness: 0.14,
      metalness: 0.2,
    });
    const bollardGlowMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfbbf24,
      emissiveIntensity: dark ? 2.1 : 0.6,
      roughness: 0.2,
    });

    // Shared architectural PBR materials
    const wallWhite = new THREE.MeshStandardMaterial({ color: 0xf5f2ec, roughness: 0.84 });
    const wallCap = new THREE.MeshStandardMaterial({ color: 0xd6cfc2, roughness: 0.78 });
    const darkMetal = new THREE.MeshStandardMaterial({
      color: 0x262421,
      roughness: 0.36,
      metalness: 0.68,
    });
    const woodMat = new THREE.MeshStandardMaterial({
      color: 0xc29e74,
      map: oakPbr.map,
      normalMap: oakPbr.normalMap,
      roughnessMap: oakPbr.roughnessMap,
      roughness: 0.56,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      transparent: true,
      opacity: 0.3,
      roughness: 0.06,
      metalness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      reflectivity: 0.9,
      ior: 1.45,
    });
    const roadMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: asphaltPbr.map,
      normalMap: asphaltPbr.normalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: asphaltPbr.roughnessMap,
      roughness: 0.92,
    });
    const curbMat = new THREE.MeshStandardMaterial({ color: 0xc8c3b8, roughness: 0.85 });

    // Inner campus concrete island sitting cleanly inside the ring road
    const campusIsland = new THREE.Mesh(new THREE.BoxGeometry(38.4, 0.08, 33.0), islandMat);
    campusIsland.position.set(0, 0.04, -2.0);
    campusIsland.receiveShadow = true;
    scene.add(campusIsland);

    // Campus perimeter asphalt parking bay (symmetrical inside south courtyard)
    const asphalt = new THREE.Mesh(
      new THREE.BoxGeometry(29.0, 0.06, 5.4),
      new THREE.MeshStandardMaterial({ color: 0x454341, roughness: 0.9 })
    );
    asphalt.position.set(0, 0.06, 10.3);
    asphalt.receiveShadow = true;
    scene.add(asphalt);

    // Driveway apron connecting south courtyard parking smoothly into south ring road
    const apron = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.05, 3.0), roadMat);
    apron.position.set(0, 0.062, 13.8);
    scene.add(apron);

    // Crisp white parking bay lines
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xf5f2eb });
    [4.8, 7.6, 10.4, 13.2, -4.8, -7.6, -10.4].forEach((lx) => {
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.07, 4.0), lineMat);
      l.position.set(lx, 0.066, 10.3);
      scene.add(l);
    });

    // High-detail parked cars inside campus parking bay (shared realistic automotive builder!)
    [
      { kind: 'sedan' as const, color: 0x9b2c2c, x: 6.2 },
      { kind: 'suv' as const, color: 0x2d3748, x: 9.0 },
      { kind: 'hatch' as const, color: 0xe6e1d6, x: 11.8 },
      { kind: 'sedan' as const, color: 0x1e293b, x: -6.2 },
      { kind: 'suv' as const, color: 0x355c3e, x: -9.0 },
    ].forEach((pc) => {
      const built = buildRoadVehicle(pc.kind, pc.color, headMat, tailMat, false);
      built.group.position.set(pc.x, 0.06, 10.2);
      built.group.rotation.y = Math.PI;
      scene.add(built.group);
    });

    // Sage green lawns flanking office inside campus
    const lawnMat = new THREE.MeshStandardMaterial({ color: 0x8ea77f, roughness: 0.92 });
    const lawnL = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.06, 16.4), lawnMat);
    lawnL.position.set(-16.6, 0.06, -5.8);
    const lawnR = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.06, 16.4), lawnMat);
    lawnR.position.set(16.6, 0.06, -5.8);
    scene.add(lawnL, lawnR);

    // ===== 2. 4-SIDED PERIMETER RING ROAD + DASHES + ZEBRA CROSSINGS =====
    const addRoadRect = (x: number, z: number, w: number, d: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), roadMat);
      m.position.set(x, 0.025, z);
      m.receiveShadow = true;
      scene.add(m);
    };
    // North, South, West, East strips meeting tightly at corners
    addRoadRect(0, -22.2, 52.8, 6.8);
    addRoadRect(0, 18.2, 52.8, 6.8);
    addRoadRect(-23.0, -2.0, 6.8, 40.4);
    addRoadRect(23.0, -2.0, 6.8, 40.4);

    // Dashed amber-cream center lane markings around all 4 sides
    const dashMat = new THREE.MeshBasicMaterial({ color: 0xf5c869 });
    for (let x = -18.5; x <= 18.5; x += 3.6) {
      const dn = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.06, 0.16), dashMat);
      dn.position.set(x, 0.032, -22.2);
      const ds = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.06, 0.16), dashMat);
      ds.position.set(x, 0.032, 18.2);
      scene.add(dn, ds);
    }
    for (let z = -17.5; z <= 13.5; z += 3.6) {
      const dw = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 1.8), dashMat);
      dw.position.set(-23.0, 0.032, z);
      const de = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 1.8), dashMat);
      de.position.set(23.0, 0.032, z);
      scene.add(dw, de);
    }

    // Zebra crossings at main south entrance & side midpoints
    for (let s = -2.0; s <= 2.0; s += 0.8) {
      const zs = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 5.4), lineMat);
      zs.position.set(s, 0.033, 18.2);
      scene.add(zs);
    }
    for (let s = -2.0; s <= 2.0; s += 0.8) {
      const zw = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.06, 0.42), lineMat);
      zw.position.set(-23.0, 0.033, -2.0 + s);
      const ze = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.06, 0.42), lineMat);
      ze.position.set(23.0, 0.033, -2.0 + s);
      scene.add(zw, ze);
    }

    // Outer raised sidewalks framing shops & park
    const addSidewalk = (x: number, z: number, w: number, d: number) => {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(w, 0.09, d), curbMat);
      sw.position.set(x, 0.045, z);
      sw.receiveShadow = true;
      scene.add(sw);
    };
    addSidewalk(0, -26.9, 58.0, 2.6); // North sidewalk
    addSidewalk(0, 22.9, 58.0, 2.6); // South sidewalk
    addSidewalk(-27.7, -2.0, 2.6, 47.2); // West sidewalk
    addSidewalk(27.7, -2.0, 2.6, 47.2); // East sidewalk

    // Streetlamps ringing the campus & road corners
    [
      [-18.8, 13.8, -Math.PI / 2],
      [18.8, 13.8, Math.PI / 2],
      [-18.8, -17.8, -Math.PI / 2],
      [18.8, -17.8, Math.PI / 2],
      [-26.8, -10.5, 0],
      [-26.8, 6.5, 0],
      [26.8, -10.5, Math.PI],
      [26.8, 6.5, Math.PI],
      [-8.0, 22.4, -Math.PI / 2],
      [8.0, 22.4, -Math.PI / 2],
    ].forEach(([lx, lz, rot]) => addStreetLamp(scene, lx, lz, rot, lampMat));

    // ===== 3. CONTINUOUS MOVING VEHICLES (10 CARS ON TWO-WAY LOOPS!) =====
    const movingVehicles: MovingVehicle[] = [];
    const fleet: Array<{ kind: 'sedan' | 'suv' | 'van' | 'hatch'; color: number; inner: boolean; offset: number; speed: number }> = [
      // Inner lane (counter-clockwise)
      { kind: 'sedan', color: 0xe59f3e, inner: true, offset: 0.04, speed: 0.046 },
      { kind: 'suv', color: 0x1e3a5f, inner: true, offset: 0.24, speed: 0.046 },
      { kind: 'hatch', color: 0xf4f1eb, inner: true, offset: 0.44, speed: 0.046 },
      { kind: 'van', color: 0xe2e8f0, inner: true, offset: 0.64, speed: 0.046 },
      { kind: 'sedan', color: 0x991b1b, inner: true, offset: 0.84, speed: 0.046 },
      // Outer lane (clockwise)
      { kind: 'suv', color: 0x2f4f4f, inner: false, offset: 0.09, speed: 0.041 },
      { kind: 'sedan', color: 0x374151, inner: false, offset: 0.29, speed: 0.041 },
      { kind: 'hatch', color: 0xd97706, inner: false, offset: 0.49, speed: 0.041 },
      { kind: 'van', color: 0x0f766e, inner: false, offset: 0.69, speed: 0.041 },
      { kind: 'sedan', color: 0xf8fafc, inner: false, offset: 0.89, speed: 0.041 },
    ];
    fleet.forEach((f) => {
      const built = buildRoadVehicle(f.kind, f.color, headMat, tailMat);
      scene.add(built.group);
      movingVehicles.push({
        group: built.group,
        wheels: built.wheels,
        inner: f.inner,
        offset: f.offset,
        speed: f.speed,
      });
    });

    // ===== 4. SURROUNDING SHOPS, CAFÉS, NORTH PARK & SKYLINE =====
    // West Commercial Strip (facing East toward the road!)
    addShopBuilding(scene, {
      x: -34.2,
      z: 9.0,
      rotY: Math.PI / 2,
      w: 11.2,
      d: 7.4,
      h: 6.4,
      wallColor: 0xf4ece0,
      awningColor: 0x7c2d12,
      sign: 'BREW & CODE',
      sub: 'ARTISAN COFFEE · WI-FI',
      signBg: '#271a12',
      signFg: '#fbbf24',
      patio: true,
      windowMat: shopWinMat,
    });
    addShopBuilding(scene, {
      x: -34.2,
      z: -3.5,
      rotY: Math.PI / 2,
      w: 9.6,
      d: 7.4,
      h: 7.8,
      wallColor: 0xe6d5c3,
      awningColor: 0x065f46,
      sign: 'DEV BOOKS',
      sub: 'SYSTEMS · DESIGN · AI',
      signBg: '#0f2922',
      signFg: '#d1fae5',
      windowMat: shopWinMat,
    });
    addShopBuilding(scene, {
      x: -34.2,
      z: -15.2,
      rotY: Math.PI / 2,
      w: 10.2,
      d: 7.4,
      h: 6.8,
      wallColor: 0xf0e9df,
      awningColor: 0xb45309,
      sign: 'BISTRO 27',
      sub: 'BAKERY & LUNCH',
      signBg: '#1c1917',
      signFg: '#fde68a',
      patio: true,
      windowMat: shopWinMat,
    });

    // East Commercial Strip (facing West toward the road!)
    addShopBuilding(scene, {
      x: 34.2,
      z: 9.0,
      rotY: -Math.PI / 2,
      w: 11.0,
      d: 7.4,
      h: 6.6,
      wallColor: 0xf3f4f6,
      awningColor: 0x1d4ed8,
      sign: 'TECH MART',
      sub: 'ESSENTIALS · SNACKS',
      signBg: '#172554',
      signFg: '#93c5fd',
      windowMat: shopWinMat,
    });
    addShopBuilding(scene, {
      x: 34.2,
      z: -3.5,
      rotY: -Math.PI / 2,
      w: 9.6,
      d: 7.4,
      h: 8.2,
      wallColor: 0xe5e0d6,
      awningColor: 0xd97706,
      sign: 'PIXEL PRINT',
      sub: 'BRANDING & PROTOTYPES',
      signBg: '#18181b',
      signFg: '#fbbf24',
      windowMat: shopWinMat,
    });
    addShopBuilding(scene, {
      x: 34.2,
      z: -15.2,
      rotY: -Math.PI / 2,
      w: 10.2,
      d: 7.4,
      h: 6.5,
      wallColor: 0xdfe8df,
      awningColor: 0xc2410c,
      sign: 'BEAN BAR',
      sub: 'ESPRESSO & JUICES',
      signBg: '#271710',
      signFg: '#fed7aa',
      patio: true,
      windowMat: shopWinMat,
    });

    // North Central Public Park + Fountain + Benches + Walking Paths
    const parkLawn = new THREE.Mesh(
      new THREE.BoxGeometry(44, 0.08, 16),
      new THREE.MeshStandardMaterial({ color: 0x86a374, roughness: 0.94 })
    );
    parkLawn.position.set(0, 0.04, -36.5);
    parkLawn.receiveShadow = true;
    scene.add(parkLawn);
    const parkPathX = new THREE.Mesh(new THREE.BoxGeometry(42, 0.09, 2.2), curbMat);
    parkPathX.position.set(0, 0.048, -36.5);
    const parkPathZ = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.09, 15.6), curbMat);
    parkPathZ.position.set(0, 0.048, -36.5);
    scene.add(parkPathX, parkPathZ);

    // Circular Fountain in North Park w/ REAL-TIME PLANAR REFLECTION + PROCEDURAL HELIX SCULPTURE!
    const reflectRes = isMobileInit ? 256 : 512;
    const fBase = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 3.4, 0.65, 28),
      new THREE.MeshStandardMaterial({ color: 0xe7e2d8, roughness: 0.68 })
    );
    fBase.position.set(0, 0.36, -36.5);
    fBase.castShadow = true;
    const fountainReflector = new Reflector(new THREE.CircleGeometry(2.74, 32), {
      clipBias: 0.003,
      textureWidth: reflectRes,
      textureHeight: reflectRes,
      color: 0x8ecae6,
      multisample: 0,
    });
    fountainReflector.rotation.x = -Math.PI / 2;
    fountainReflector.position.set(0, 0.68, -36.5);
    const fWaterFallback = new THREE.Mesh(
      new THREE.CircleGeometry(2.74, 28),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.1, metalness: 0.3 })
    );
    fWaterFallback.rotation.x = -Math.PI / 2;
    fWaterFallback.position.set(0, 0.66, -36.5);
    const procSculpture = buildProceduralSculpture();
    procSculpture.position.set(0, 0.68, -36.5);
    scene.add(fBase, fWaterFallback, fountainReflector, procSculpture);
    const fountainRipple = new THREE.Mesh(
      new THREE.RingGeometry(0.6, 0.82, 24),
      new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.7, side: THREE.DoubleSide })
    );
    fountainRipple.rotation.x = -Math.PI / 2;
    fountainRipple.position.set(0, 0.71, -36.5);
    scene.add(fountainRipple);

    // ===== GPU INSTANCING (68 Trees + 26 Emissive Bollards + 120 Meadow Tufts = 5 Draw Calls!) =====
    populateInstancedEnvironment(scene, bollardGlowMat, isMobileInit);

    // ===== REAL-TIME GLSL SDF RAYMARCHING SCULPTURE PLINTH (South-West Entry Plaza!) =====
    const rayPlinth = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.25, 0.9, 24),
      new THREE.MeshPhysicalMaterial({ color: 0xf4f1eb, roughness: 0.3, clearcoat: 0.6 })
    );
    rayPlinth.position.set(-10.5, 0.48, 4.1);
    rayPlinth.castShadow = true;
    const raymarchMat = createRaymarchedOrbMaterial(dark, isMobileInit);
    const raymarchOrb = new THREE.Mesh(new THREE.SphereGeometry(1.15, 28, 22), raymarchMat);
    raymarchOrb.position.set(-10.5, 2.05, 4.1);
    scene.add(rayPlinth, raymarchOrb);

    // Procedural Sculpted Ceramic Planters flanking the front entrance steps
    const epL = buildProceduralPlanter(0xf4f1eb, 0x3f6b58);
    epL.position.set(-3.1, 0.08, 2.8);
    const epR = buildProceduralPlanter(0xf4f1eb, 0x3f6b58);
    epR.position.set(3.1, 0.08, 2.8);
    scene.add(epL, epR);

    // ===== VOLUMETRIC LIGHTING (God Rays in Lobby + Atmospheric Streetlamp Cones!) =====
    const sunShaftMat = createVolumetricConeMaterial(0xfff4d4, dark ? 0.04 : 0.14);
    const sunShaftGroup = new THREE.Group();
    [
      [-2.2, 5.2, -1.6],
      [2.1, 5.2, -2.0],
      [0.0, 5.6, -10.8],
    ].forEach(([sx, sy, sz]) => {
      const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 2.55, 8.8, 20, 1, true), sunShaftMat);
      cone.position.set(sx, sy - 0.8, sz);
      cone.rotation.z = 0.24;
      cone.rotation.x = -0.14;
      sunShaftGroup.add(cone);
    });
    scene.add(sunShaftGroup);

    const lampConeMat = createVolumetricConeMaterial(0xfef08a, dark ? 0.24 : 0.05);
    const lampConeGroup = new THREE.Group();
    [
      [-18.0, 13.8],
      [18.0, 13.8],
      [-18.0, -17.8],
      [18.0, -17.8],
    ].forEach(([cx, cz]) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(2.6, 4.1, 18, 1, true), lampConeMat);
      cone.position.set(cx, 2.05, cz);
      lampConeGroup.add(cone);
    });
    scene.add(lampConeGroup);

    // Background skyline towers with realistic curtain-wall glass facades & lit night windows!
    const glassFacade = createBuildingFacadeTex(701, 'glass');
    const stoneFacade = createBuildingFacadeTex(702, 'stone');
    const towerMat = new THREE.MeshStandardMaterial({
      map: glassFacade.map,
      roughnessMap: glassFacade.roughnessMap,
      emissive: 0xffffff,
      emissiveMap: glassFacade.emissiveMap,
      emissiveIntensity: dark ? 0.95 : 0.12,
      metalness: 0.45,
      roughness: 0.38,
    });
    const towerSide = new THREE.MeshStandardMaterial({
      map: stoneFacade.map,
      roughnessMap: stoneFacade.roughnessMap,
      emissive: 0xffffff,
      emissiveMap: stoneFacade.emissiveMap,
      emissiveIntensity: dark ? 0.9 : 0.1,
      metalness: 0.15,
      roughness: 0.68,
    });
    [
      { x: -34, z: -48, w: 12, h: 20, d: 10, m: towerMat },
      { x: -16, z: -54, w: 14, h: 15, d: 9, m: towerSide },
      { x: 18, z: -54, w: 15, h: 18, d: 9, m: towerMat },
      { x: 35, z: -48, w: 12, h: 22, d: 10, m: towerSide },
    ].forEach((b) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), b.m);
      m.position.set(b.x, b.h / 2, b.z);
      m.castShadow = true;
      m.receiveShadow = true;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.5, 0.55, b.d + 0.5), darkMetal);
      cap.position.set(b.x, b.h + 0.28, b.z);
      scene.add(m, cap);
    });

    // Open landscaped foreground park strip (low height keeps camera sightline completely clear!)
    const southBenchMat = new THREE.MeshStandardMaterial({ color: 0x9c6e45, roughness: 0.7 });
    [-12, -5.5, 5.5, 12].forEach((bx) => {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.35, 0.68), southBenchMat);
      bench.position.set(bx, 0.34, 24.4);
      bench.castShadow = true;
      scene.add(bench);
    });
    // Minimal bus stop shelter on far south-west corner (outside sightline cone)
    const bsGroup = new THREE.Group();
    bsGroup.position.set(-22.0, 0, 26.2);
    const bsRoof = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.14, 1.8), darkMetal);
    bsRoof.position.y = 2.6;
    const bsBack = new THREE.Mesh(new THREE.BoxGeometry(4.1, 2.2, 0.1), glassMat);
    bsBack.position.set(0, 1.2, 0.8);
    [-1.95, 1.95].forEach((px) => {
      const pole = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.6, 0.12), darkMetal);
      pole.position.set(px, 1.3, 0.8);
      bsGroup.add(pole);
    });
    bsGroup.add(bsRoof, bsBack);
    scene.add(bsGroup);

    // Palm trees & park landscaping around campus, park & road flanks
    [
      [-16.4, 12.2, true],
      [16.4, 12.2, true],
      [16.4, -4.0, true],
      [-16.4, -4.0, true],
      [-16.4, -13.0, true],
      [16.4, -13.0, true],
      [-14.5, -32.0, true],
      [14.5, -32.0, true],
      [-18.0, -40.5, true],
      [18.0, -40.5, true],
      [-31.2, 24.8, true],
      [31.2, 24.8, true],
      [-3.4, 6.8, false],
      [3.4, 6.8, false],
      [-8.5, -31.8, false],
      [8.5, -31.8, false],
      [-8.5, -40.8, false],
      [8.5, -40.8, false],
    ].forEach(([tx, tz, tall]) => addPalmOrTree(scene, tx as number, tz as number, tall as boolean));

    // ===== LOW PERIMETER FENCE + FOREST-GREEN SECURITY BOOTH (REFERENCE LOOK!) =====
    const oakRailMat = new THREE.MeshStandardMaterial({ color: 0xc9a372, roughness: 0.56 });
    const forestGreenMat = new THREE.MeshStandardMaterial({ color: 0x1e4235, roughness: 0.62 });

    const lowWallL = new THREE.Mesh(new THREE.BoxGeometry(12.2, 1.15, 0.32), wallWhite);
    lowWallL.position.set(-8.6, 0.57, 6.2);
    lowWallL.castShadow = true;
    const lowCapL = new THREE.Mesh(new THREE.BoxGeometry(12.24, 0.09, 0.38), oakRailMat);
    lowCapL.position.set(-8.6, 1.18, 6.2);
    const lowWallR = new THREE.Mesh(new THREE.BoxGeometry(12.2, 1.15, 0.32), wallWhite);
    lowWallR.position.set(8.6, 0.57, 6.2);
    lowWallR.castShadow = true;
    const lowCapR = new THREE.Mesh(new THREE.BoxGeometry(12.24, 0.09, 0.38), oakRailMat);
    lowCapR.position.set(8.6, 1.18, 6.2);
    scene.add(lowWallL, lowCapL, lowWallR, lowCapR);

    // Sage-green front gate brand plaque (`NISHANT OFFICE`)
    const gateBrandSign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 0.72),
      new THREE.MeshBasicMaterial({
        map: makeSignTex('NISHANT OFFICE', { bg: '#d7ebe2', fg: '#1e4235', w: 640, h: 144 }),
      })
    );
    gateBrandSign.position.set(-5.2, 1.0, 6.38);
    scene.add(gateBrandSign);

    // Double dark-slate & glass sliding security gate
    const gateGreenGlass = new THREE.MeshStandardMaterial({
      color: 0x2e4a3f,
      roughness: 0.35,
      metalness: 0.25,
    });
    const leftGatePivot = new THREE.Group();
    leftGatePivot.position.set(-2.3, 0, 6.2);
    const lg = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.5, 0.09), gateGreenGlass);
    lg.position.set(1.1, 0.85, 0);
    const lgBar = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.09, 0.14), darkMetal);
    lgBar.position.set(1.1, 1.62, 0);
    leftGatePivot.add(lg, lgBar);

    const rightGatePivot = new THREE.Group();
    rightGatePivot.position.set(2.3, 0, 6.2);
    const rg = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.5, 0.09), gateGreenGlass);
    rg.position.set(-1.1, 0.85, 0);
    const rgBar = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.09, 0.14), darkMetal);
    rgBar.position.set(-1.1, 1.62, 0);
    rightGatePivot.add(rg, rgBar);
    scene.add(leftGatePivot, rightGatePivot);

    // Gate pillar status beacons (amber → emerald when open!)
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    [-2.4, 2.4].forEach((px) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.9, 0.36), wallWhite);
      p.position.set(px, 0.95, 6.2);
      p.castShadow = true;
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), beaconMat);
      b.position.set(px, 2.0, 6.2);
      scene.add(p, b);
    });

    // Security Guard Booth (White concrete + signature deep forest-green roof!)
    const booth = new THREE.Group();
    booth.position.set(4.1, 0, 5.2);
    const bb = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.95, 1.95), wallWhite);
    bb.position.y = 0.475;
    bb.castShadow = true;
    const bg = new THREE.Mesh(new THREE.BoxGeometry(1.96, 1.25, 1.8), glassMat);
    bg.position.y = 1.52;
    const br = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.24, 2.3), forestGreenMat);
    br.position.y = 2.26;
    br.castShadow = true;
    const bs = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 0.34),
      new THREE.MeshBasicMaterial({
        map: makeSignTex('SECURITY', { bg: '#1e4235', fg: '#f8faf9', w: 512, h: 112 }),
      })
    );
    bs.position.set(0, 1.95, 0.98);
    booth.add(bb, bg, br, bs);
    scene.add(booth);

    // Wide crisp entrance steps leading into the open lobby!
    [0, 1, 2].forEach((si) => {
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(5.2, 0.06, 0.42),
        new THREE.MeshStandardMaterial({ color: 0xf4f2ee, roughness: 0.72 })
      );
      step.position.set(0, 0.04 + si * 0.04, 2.95 - si * 0.38);
      step.receiveShadow = true;
      scene.add(step);
    });
    const welcomeMat = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.02, 1.1),
      new THREE.MeshStandardMaterial({ color: 0x3f6b58, roughness: 0.95 })
    );
    welcomeMat.position.set(0, 0.16, 1.1);
    scene.add(welcomeMat);

    // ===== OPEN-TOP CUTAWAY OFFICE BUILDING (PBR OAK, TERRAZZO & PLANAR REFLECTION!) =====
    const floorBase = new THREE.Mesh(
      new THREE.BoxGeometry(28.2, 0.14, 16.8),
      new THREE.MeshStandardMaterial({
        map: terrazzoPbr.map,
        normalMap: terrazzoPbr.normalMap,
        normalScale: new THREE.Vector2(0.32, 0.32),
        roughnessMap: terrazzoPbr.roughnessMap,
        roughness: 0.45,
      })
    );
    floorBase.position.set(0, 0.07, -6.4);
    floorBase.receiveShadow = true;
    scene.add(floorBase);

    // Pale honey-oak PBR plank floor inside Nishant's Executive Cabin!
    const execFloor = new THREE.Mesh(
      new THREE.BoxGeometry(10.0, 0.02, 8.2),
      new THREE.MeshStandardMaterial({
        map: oakPbr.map,
        normalMap: oakPbr.normalMap,
        normalScale: new THREE.Vector2(0.42, 0.42),
        roughnessMap: oakPbr.roughnessMap,
        roughness: 0.5,
      })
    );
    execFloor.position.set(0, 0.142, -10.5);
    execFloor.receiveShadow = true;
    scene.add(execFloor);

    // Reception Lobby POLISHED MARBLE FLOOR w/ REAL-TIME PLANAR REFLECTION!
    const lobbyReflector = new Reflector(new THREE.PlaneGeometry(9.8, 7.6), {
      clipBias: 0.004,
      textureWidth: reflectRes,
      textureHeight: reflectRes,
      color: 0xe6e4de,
      multisample: 0,
    });
    lobbyReflector.rotation.x = -Math.PI / 2;
    lobbyReflector.position.set(0, 0.144, -1.8);
    scene.add(lobbyReflector);

    // Subtle translucent terrazzo glaze layered over reflector so tile seams remain crisp
    const recFloor = new THREE.Mesh(
      new THREE.BoxGeometry(10.0, 0.012, 7.6),
      new THREE.MeshPhysicalMaterial({
        color: 0xf8f6f2,
        map: terrazzoPbr.map,
        normalMap: terrazzoPbr.normalMap,
        normalScale: new THREE.Vector2(0.18, 0.18),
        roughness: 0.18,
        clearcoat: 0.85,
        clearcoatRoughness: 0.12,
        transparent: true,
        opacity: 0.72,
      })
    );
    recFloor.position.set(0, 0.151, -1.8);
    recFloor.receiveShadow = true;
    scene.add(recFloor);

    sceneThemeRefs.current = {
      scene,
      renderer,
      hemi,
      dir,
      lobbyLight,
      groundMat,
      islandMat,
      lampMat,
      headMat,
      shopWinMat,
      bollardGlowMat,
      raymarchMat,
      sunShaftMat,
      lampConeMat,
      sunShaftGroup,
      lampConeGroup,
      fountainReflector,
      lobbyReflector,
      envRT,
      skyMat: sky.material,
      towerMats: [towerMat, towerSide],
      cloudMat: cloudSystem.material,
      cabinLight,
    };

    // Low cutaway perimeter walls with warm blonde-oak top caps (signature reference style!)
    const addWall = (x: number, z: number, w: number, d: number, h = 2.0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallWhite);
      m.position.set(x, h / 2 + 0.12, z);
      m.castShadow = true;
      m.receiveShadow = true;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.1, d + 0.06), oakRailMat);
      cap.position.set(x, h + 0.16, z);
      scene.add(m, cap);
    };

    // Outer cutaway shell with wide front entrance gap
    addWall(0, -14.7, 28.2, 0.32, 2.35); // back wall
    addWall(-14.0, -6.4, 0.32, 16.8, 2.15); // left wall
    addWall(14.0, -6.4, 0.32, 16.8, 2.15); // right wall
    addWall(-8.6, 1.9, 11.0, 0.3, 1.85); // front left wall
    addWall(8.6, 1.9, 11.0, 0.3, 1.85); // front right wall

    // Large sage-green `NISHANT OFFICE` fascia sign on the interior right-front wall (exact video detail!)
    const interiorBrandSign = new THREE.Mesh(
      new THREE.PlaneGeometry(4.6, 1.15),
      new THREE.MeshBasicMaterial({
        map: makeSignTex('NISHANT OFFICE', { bg: '#7fa397', fg: '#f8faf9', w: 680, h: 170 }),
      })
    );
    interiorBrandSign.position.set(6.8, 1.25, 2.08);
    scene.add(interiorBrandSign);

    // Signature thin black-steel-framed glass partitions between ALL 6 open-top cabins!
    addFramedGlassWall(scene, -5.1, -1.0, 0.09, 5.2, 1.85, glassMat, darkMetal); // Reception | About
    addFramedGlassWall(scene, 5.1, -1.0, 0.09, 5.2, 1.85, glassMat, darkMetal); // Reception | Projects
    addFramedGlassWall(scene, -5.1, -11.4, 0.09, 5.8, 1.95, glassMat, darkMetal); // Executive | Skills
    addFramedGlassWall(scene, 5.1, -11.4, 0.09, 5.8, 1.95, glassMat, darkMetal); // Executive | Experience
    addFramedGlassWall(scene, -9.6, -6.3, 8.6, 0.09, 1.85, glassMat, darkMetal); // About | Skills
    addFramedGlassWall(scene, 9.6, -6.3, 8.6, 0.09, 1.85, glassMat, darkMetal); // Projects | Experience
    // Glass front wall flanking the Executive Cabin oak doorway portal + hinged door + doorbell!
    addFramedGlassWall(scene, -3.1, -6.6, 3.6, 0.09, 2.0, glassMat, darkMetal);
    addFramedGlassWall(scene, 3.1, -6.6, 3.6, 0.09, 2.0, glassMat, darkMetal);
    const founderDoor = addOakPortalDoor(scene, 0, -6.6, 'NISHANT CABIN');

    // Crisp rounded-pill floor labels + subtle accent rugs inside every room!
    ROOMS.forEach((r) => {
      const fl = makeFloorLabel(r.num, r.name, r.id === 'contact' ? '#1e4235' : r.accent);
      fl.position.set(r.cx, 0.185, r.cz + r.depth * 0.34);
      scene.add(fl);

      const rug = new THREE.Mesh(
        new THREE.BoxGeometry(r.width * 0.66, 0.018, r.depth * 0.56),
        new THREE.MeshStandardMaterial({
          color:
            r.id === 'reception'
              ? 0xe8e4dc
              : r.id === 'contact'
                ? 0x4f775d
                : r.id === 'skills'
                  ? 0xe0e8ee
                  : r.id === 'experience'
                    ? 0xdfe8df
                    : 0xebe6dc,
          roughness: 0.92,
        })
      );
      rug.position.set(r.cx, 0.15, r.cz);
      rug.receiveShadow = true;
      scene.add(rug);
    });

    // ===== FURNISH EACH ROOM (EXACT SCANDINAVIAN OAK + SAGE REFERENCE!) =====
    // 1. RECEPTION: Fluted blonde-oak desk + overhanging white top + sage `RECEPTION` plaque!
    const flutedMat = new THREE.MeshStandardMaterial({
      map: makeFlutedOakTex(),
      roughness: 0.55,
    });
    const recDesk = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.96, 1.15), flutedMat);
    recDesk.position.set(0, 0.62, -2.5);
    recDesk.castShadow = true;
    const recTop = new THREE.Mesh(new THREE.BoxGeometry(4.42, 0.12, 1.38), oakRailMat);
    recTop.position.set(0, 1.14, -2.5);
    recTop.castShadow = true;
    const recSign = new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 0.44),
      new THREE.MeshBasicMaterial({
        map: makeSignTex('RECEPTION', { bg: '#7fa397', fg: '#f8faf9', w: 512, h: 120 }),
      })
    );
    recSign.position.set(0, 0.68, -1.91);
    const recMonBody = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.46, 0.05), darkMetal);
    recMonBody.position.set(0.95, 1.49, -2.55);
    recMonBody.castShadow = true;
    const recMonFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.7, 0.4),
      new THREE.MeshBasicMaterial({ map: makeCodeScreenTex('#34d399') })
    );
    recMonFace.position.set(0.95, 1.49, -2.58);
    recMonFace.rotation.y = Math.PI;
    const recMonStand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.08), darkMetal);
    recMonStand.position.set(0.95, 1.25, -2.55);
    // Tiny potted plant on reception counter
    const rPot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.18, 10), wallWhite);
    rPot.position.set(-1.55, 1.29, -2.42);
    const rLeaf = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.16, 0),
      new THREE.MeshStandardMaterial({ color: 0x4f775d, roughness: 0.72 })
    );
    rLeaf.position.set(-1.55, 1.48, -2.42);
    // Guest lounge sofa + round sage coffee table inside lobby
    const sofaMat = new THREE.MeshStandardMaterial({ color: 0x4f775d, roughness: 0.82 });
    const sofaSeat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.4, 0.82), sofaMat);
    sofaSeat.position.set(-3.1, 0.36, -0.5);
    sofaSeat.castShadow = true;
    const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.72, 0.22), sofaMat);
    sofaBack.position.set(-3.1, 0.62, -0.82);
    const coffeeTbl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.72, 0.72, 0.08, 20),
      oakRailMat
    );
    coffeeTbl.position.set(3.0, 0.52, -0.45);
    coffeeTbl.castShadow = true;
    const coffeeLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.24, 0.48, 10), darkMetal);
    coffeeLeg.position.set(3.0, 0.28, -0.45);
    scene.add(
      recDesk,
      recTop,
      recSign,
      recMonBody,
      recMonFace,
      recMonStand,
      rPot,
      rLeaf,
      sofaSeat,
      sofaBack,
      coffeeTbl,
      coffeeLeg
    );
    addPalmOrTree(scene, -3.7, 0.8, false);
    addPalmOrTree(scene, 3.7, 0.8, false);
    addPalmOrTree(scene, -3.9, -4.4, false);
    addPalmOrTree(scene, 3.9, -4.4, false);

    // 2. ABOUT STUDIO: 4 seated engineers working + bookshelf + clean frosted board
    const cabinWorkers: CharRig[] = [];
    cabinWorkers.push(...addOfficeDeskCluster(scene, -9.6, -2.1, 0x4f775d, 3.2, 1.3, '#34d399'));
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.75, 0.48), oakRailMat);
    shelf.position.set(-10.0, 1.02, -5.8);
    shelf.castShadow = true;
    [0x4f775d, 0xc88b6d, 0x1e4235, 0xe5c9a1, 0x334155].forEach((bc, bi) => {
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.42, 0.36),
        new THREE.MeshStandardMaterial({ color: bc, roughness: 0.7 })
      );
      book.position.set(-10.8 + bi * 0.4, 1.48, -5.75);
      scene.add(book);
    });
    const aboutBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 1.15),
      new THREE.MeshBasicMaterial({
        map: makeSignTex('ABOUT STUDIO', {
          sub: 'B.TECH CSE · FULL-STACK SDE',
          bg: '#faf9f6',
          fg: '#1e4235',
          accent: '#7fa397',
        }),
      })
    );
    aboutBoard.position.set(-13.8, 1.45, -2.2);
    aboutBoard.rotation.y = Math.PI / 2;
    scene.add(shelf, aboutBoard);
    addPalmOrTree(scene, -12.6, 0.5, false);

    // 3. PROJECTS LAB: 4 seated devs + server rack w/ blinking LED + sage IDEAS 4.0 board
    cabinWorkers.push(...addOfficeDeskCluster(scene, 9.6, -2.1, 0x4f775d, 3.8, 1.5, '#fbbf24'));
    const ideasBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 1.25),
      new THREE.MeshBasicMaterial({
        map: makeSignTex('IDEAS 4.0', {
          sub: '4,000+ USERS · BAYESIAN RANKING',
          bg: '#1e4235',
          fg: '#f8faf9',
          accent: '#7fa397',
        }),
      })
    );
    ideasBoard.position.set(13.8, 1.45, -2.2);
    ideasBoard.rotation.y = -Math.PI / 2;
    const rack = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.85, 0.9), darkMetal);
    rack.position.set(12.8, 1.06, 0.6);
    rack.castShadow = true;
    const serverLedMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
    for (let li = 0; li < 4; li++) {
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.06, 0.04), serverLedMat);
      led.position.set(12.8, 0.7 + li * 0.34, 0.13);
      scene.add(led);
    }
    scene.add(ideasBoard, rack);
    addPalmOrTree(scene, 12.6, -4.9, false);

    // 4. SKILLS DECK: 4 seated engineers coding at dual monitors!
    cabinWorkers.push(...addOfficeDeskCluster(scene, -9.6, -10.5, 0x4f775d, 4.0, 1.4, '#38bdf8'));
    const skillsBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(4.0, 1.15),
      new THREE.MeshBasicMaterial({
        map: makeSignTex('TECH STACK', {
          sub: '10 ENGINEERING DOMAINS',
          bg: '#faf9f6',
          fg: '#1e4235',
          accent: '#0284c7',
        }),
      })
    );
    skillsBoard.position.set(-13.8, 1.45, -10.5);
    skillsBoard.rotation.y = Math.PI / 2;
    scene.add(skillsBoard);
    addPalmOrTree(scene, -12.6, -13.2, false);

    // 5. EXPERIENCE HALL: 4 seated team members + 3-trophy display cabinet
    cabinWorkers.push(...addOfficeDeskCluster(scene, 9.6, -10.5, 0x4f775d, 3.6, 1.4, '#34d399'));
    const trophyStand = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.96, 0.8), oakRailMat);
    trophyStand.position.set(11.6, 0.62, -13.6);
    trophyStand.castShadow = true;
    scene.add(trophyStand);
    [-0.65, 0, 0.65].forEach((tx, ti) => {
      const h = ti === 1 ? 0.62 : 0.46;
      const tr = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.12, h, 10),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.18 })
      );
      tr.position.set(11.6 + tx, 1.1 + h / 2, -13.6);
      tr.castShadow = true;
      scene.add(tr);
    });
    addPalmOrTree(scene, 6.2, -13.2, false);

    // 6. NISHANT'S CABIN (Luxury Executive Founder's Suite!)
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd9a84e,
      metalness: 0.92,
      roughness: 0.18,
    });
    const walnutMat = new THREE.MeshStandardMaterial({
      color: 0x3f2d21,
      roughness: 0.44,
      metalness: 0.08,
    });
    const marbleMat = new THREE.MeshPhysicalMaterial({
      color: 0xf6f3ee,
      roughness: 0.14,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
    });
    const emeraldLeather = new THREE.MeshPhysicalMaterial({
      color: 0x1b3d30,
      roughness: 0.36,
      clearcoat: 0.25,
    });

    // Bordered forest-green executive carpet
    const execRugBorder = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.016, 4.9), new THREE.MeshStandardMaterial({ color: 0xe6dac5, roughness: 0.92 }));
    execRugBorder.position.set(0, 0.148, -10.8);
    const execRugInner = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.02, 4.5), new THREE.MeshStandardMaterial({ color: 0x264638, roughness: 0.94 }));
    execRugInner.position.set(0, 0.151, -10.8);
    scene.add(execRugBorder, execRugInner);

    // Fluted Acoustic Wood Feature Wall + Backlit Halo behind Founder Sign
    const slatWall = new THREE.Mesh(new THREE.BoxGeometry(8.8, 2.25, 0.14), flutedMat);
    slatWall.position.set(0, 1.25, -14.48);
    slatWall.receiveShadow = true;
    const ledStrip = new THREE.Mesh(
      new THREE.BoxGeometry(5.85, 1.52, 0.04),
      new THREE.MeshBasicMaterial({ color: 0xfcd34d })
    );
    ledStrip.position.set(0, 1.52, -14.4);
    const founderWall = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 1.32),
      new THREE.MeshBasicMaterial({
        map: makeSignTex('NISHANT SHARMA', {
          sub: 'FOUNDER · SOFTWARE DEVELOPMENT ENGINEER',
          bg: '#163327',
          fg: '#f8f3e8',
          accent: '#d9a84e',
        }),
      })
    );
    founderWall.position.set(0, 1.52, -14.37);
    scene.add(slatWall, ledStrip, founderWall);

    // Framed brass-border achievement plaques flanking the main sign
    [-3.55, 3.55].forEach((px, pi) => {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.84, 0.06), brassMat);
      frame.position.set(px, 1.5, -14.38);
      const art = new THREE.Mesh(
        new THREE.PlaneGeometry(0.98, 0.7),
        new THREE.MeshBasicMaterial({
          map: makeSignTex(pi === 0 ? 'IDEAS 4.0' : 'GEEKATHON', {
            sub: pi === 0 ? '4,000+ USERS' : '1ST PLACE',
            bg: '#faf8f4',
            fg: '#163327',
            accent: '#b45309',
            w: 384,
            h: 240,
          }),
        })
      );
      art.position.set(px, 1.5, -14.345);
      scene.add(frame, art);
    });

    // Executive L-Shaped Fluted Desk + Marble Top + Brass Inlay + Nameplate
    const execDesk = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.9, 1.25), flutedMat);
    execDesk.position.set(0, 0.56, -10.8);
    execDesk.castShadow = true;
    execDesk.receiveShadow = true;
    const execDeskTop = new THREE.Mesh(new THREE.BoxGeometry(3.82, 0.09, 1.42), walnutMat);
    execDeskTop.position.set(0, 1.03, -10.8);
    execDeskTop.castShadow = true;
    const execBrassTrim = new THREE.Mesh(new THREE.BoxGeometry(3.84, 0.035, 0.04), brassMat);
    execBrassTrim.position.set(0, 1.03, -10.08);
    // Side L-return wing for laptop/workspace
    const execWing = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.86, 1.65), flutedMat);
    execWing.position.set(-1.38, 0.54, -12.0);
    execWing.castShadow = true;
    const execWingTop = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.08, 1.72), walnutMat);
    execWingTop.position.set(-1.38, 0.99, -12.0);
    // Brass executive nameplate facing visitors
    const namePlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 0.22, 0.08),
      brassMat
    );
    namePlate.position.set(1.15, 1.18, -10.22);
    namePlate.rotation.x = -0.25;
    const nameFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.8, 0.17),
      new THREE.MeshBasicMaterial({
        map: makeSignTex('N. SHARMA', { bg: '#163327', fg: '#f8e6b8', w: 320, h: 68 }),
      })
    );
    nameFace.position.set(1.15, 1.185, -10.17);
    nameFace.rotation.x = -0.25;

    // Dual Monitors (Ultrawide main + angled vertical code monitor) + Mechanical KB + Desk Mat + Laptop + Lamp
    const deskMat = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.015, 0.56), new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.88 }));
    deskMat.position.set(0.08, 1.082, -11.02);
    const execMon = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.52, 0.055), darkMetal);
    execMon.position.set(-0.08, 1.44, -10.64);
    execMon.castShadow = true;
    const execScr = new THREE.Mesh(
      new THREE.PlaneGeometry(1.28, 0.45),
      new THREE.MeshBasicMaterial({ map: makeCodeScreenTex('#fbbf24') })
    );
    execScr.position.set(-0.08, 1.44, -10.675);
    execScr.rotation.y = Math.PI;
    const execStand = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.26, 0.09), darkMetal);
    execStand.position.set(-0.08, 1.18, -10.64);
    // Vertical secondary coding monitor angled toward Nishant
    const vMon = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.72, 0.05), darkMetal);
    vMon.position.set(0.86, 1.48, -10.74);
    vMon.rotation.y = -0.42;
    const vScr = new THREE.Mesh(
      new THREE.PlaneGeometry(0.4, 0.65),
      new THREE.MeshBasicMaterial({ map: makeCodeScreenTex('#34d399') })
    );
    vScr.position.set(0.84, 1.48, -10.77);
    vScr.rotation.y = Math.PI - 0.42;
    const execKb = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.024, 0.17), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45 }));
    execKb.position.set(0.05, 1.095, -11.05);
    // Open aluminum laptop on side return wing
    const lapBase = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.025, 0.42), new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.85, roughness: 0.24 }));
    lapBase.position.set(-1.38, 1.045, -11.95);
    const lapLid = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 0.025), new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.85, roughness: 0.24 }));
    lapLid.position.set(-1.38, 1.21, -12.16);
    lapLid.rotation.x = -0.22;
    // Steaming ceramic coffee mug + brass desk lamp
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.12, 12), marbleMat);
    mug.position.set(0.58, 1.135, -11.1);
    const dLampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.48, 8), brassMat);
    dLampPole.position.set(-1.38, 1.31, -10.65);
    const dLampShade = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.16, 12), brassMat);
    dLampShade.position.set(-1.38, 1.56, -10.65);
    const dLampGlow = createGlowSprite(0xffea99, 0.9, 0.45);
    dLampGlow.position.set(-1.38, 1.48, -10.65);

    // High-back executive leather chair w/ headrest & armrests
    const execSeat = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.66), emeraldLeather);
    execSeat.position.set(0, 0.5, -12.1);
    execSeat.castShadow = true;
    const execBack = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.88, 0.13), emeraldLeather);
    execBack.position.set(0, 0.96, -12.42);
    execBack.castShadow = true;
    const execHeadrest = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.14), emeraldLeather);
    execHeadrest.position.set(0, 1.48, -12.42);
    [-0.4, 0.4].forEach((ax) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.48), walnutMat);
      arm.position.set(ax, 0.78, -12.1);
      scene.add(arm);
    });
    const execBase = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.3, 0.46, 12), brassMat);
    execBase.position.set(0, 0.23, -12.1);

    // Two sleek emerald visitor chairs w/ brass legs facing desk
    [-0.95, 0.95].forEach((vx) => {
      const vs = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.1, 0.56), emeraldLeather);
      vs.position.set(vx, 0.48, -9.45);
      vs.castShadow = true;
      const vb = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.5, 0.09), emeraldLeather);
      vb.position.set(vx, 0.74, -9.18);
      const vl = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.22, 0.44, 10), brassMat);
      vl.position.set(vx, 0.22, -9.45);
      scene.add(vs, vb, vl);
    });

    // Left-flank Executive Credenza Sideboard w/ Trophy & Books
    const credenza = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.82, 2.8), walnutMat);
    credenza.position.set(-4.15, 0.54, -10.8);
    credenza.castShadow = true;
    const credTop = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.06, 2.88), marbleMat);
    credTop.position.set(-4.15, 0.96, -10.8);
    const execTrophy = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.09, 0.42, 10), brassMat);
    execTrophy.position.set(-4.15, 1.19, -11.45);
    const credPlant = buildProceduralPlanter(0xf6f3ee, 0x3f6b58);
    credPlant.scale.set(0.65, 0.65, 0.65);
    credPlant.position.set(-4.15, 0.98, -9.9);
    scene.add(credenza, credTop, execTrophy, credPlant);

    // Right-flank Guest Lounge Loveseat + Marble Coffee Table + Designer Arc Floor Lamp
    const execSofa = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.42, 2.2), emeraldLeather);
    execSofa.position.set(4.05, 0.36, -10.1);
    execSofa.castShadow = true;
    const execSofaBack = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.78, 2.2), emeraldLeather);
    execSofaBack.position.set(4.42, 0.62, -10.1);
    const execCoffee = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.06, 20), marbleMat);
    execCoffee.position.set(2.85, 0.46, -10.1);
    execCoffee.castShadow = true;
    const execCoffeeLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.24, 0.42, 10), brassMat);
    execCoffeeLeg.position.set(2.85, 0.25, -10.1);
    // Tall designer brass floor lamp w/ warm halo in back-right corner
    const fLampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 2.3, 10), brassMat);
    fLampPole.position.set(3.9, 1.25, -13.3);
    const fLampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.38, 16), new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfbbf24, emissiveIntensity: 0.75, roughness: 0.4 }));
    fLampShade.position.set(3.9, 2.38, -13.3);
    const fLampHalo = createGlowSprite(0xffe8a3, 1.8, 0.42);
    fLampHalo.position.set(3.9, 2.38, -13.3);
    scene.add(execSofa, execSofaBack, execCoffee, execCoffeeLeg, fLampPole, fLampShade, fLampHalo);

    scene.add(
      execDesk,
      execDeskTop,
      execBrassTrim,
      execWing,
      execWingTop,
      namePlate,
      nameFace,
      deskMat,
      execMon,
      execScr,
      execStand,
      vMon,
      vScr,
      execKb,
      lapBase,
      lapLid,
      mug,
      dLampPole,
      dLampShade,
      dLampGlow,
      execSeat,
      execBack,
      execHeadrest,
      execBase
    );
    const fPlantL = buildProceduralPlanter(0xf4f1eb, 0x3b6350);
    fPlantL.position.set(-3.8, 0.14, -13.5);
    scene.add(fPlantL);

    // ===== CHARACTERS (EXACT REFERENCE PALETTE & BADGES!) =====
    const player = buildChar(0x3b82f6, 0x1e293b, {
      label: 'YOU',
      labelBg: '#1c2420',
      labelFg: '#ffffff',
      labelNoDot: true,
    });
    player.group.position.copy(playerPosRef.current);
    player.group.rotation.y = Math.PI;
    scene.add(player.group);

    const guard = buildChar(0x1e3a5f, 0x0f172a, {
      cap: true,
      label: 'SECURITY',
      labelBg: '#1e4235',
      labelFg: '#ffffff',
      labelNoDot: true,
    });
    guard.group.position.set(2.85, 0, 5.55);
    guard.group.rotation.y = -0.3;
    scene.add(guard.group);

    const recHome = new THREE.Vector3(0, 0, -3.55);
    const receptionist = buildChar(0x1c1917, 0x1f2937, {
      bun: true,
      blazer: true,
      baseY: 0.08,
      label: 'RECEPTIONIST',
      labelBg: 'rgba(255,255,255,0.96)',
      labelFg: '#1c1917',
      labelNoDot: true,
    });
    receptionist.group.position.copy(recHome);
    scene.add(receptionist.group);

    const founder = buildChar(0x1e293b, 0x0f172a, {
      blazer: true,
      glasses: true,
      seated: true,
      baseY: -0.14,
      label: 'NISHANT · SDE',
      labelBg: '#1e4235',
      labelFg: '#fef3c7',
      labelNoDot: true,
    });
    founder.group.position.set(0, -0.14, -12.1);
    founder.leftLeg.rotation.x = -Math.PI / 2.15;
    founder.rightLeg.rotation.x = -Math.PI / 2.15;
    founder.leftArm.rotation.x = -0.82;
    scene.add(founder.group);

    // Subtle ambient colleague walking between courtyard & side entrance
    const ambientWorker = buildChar(0x526b5c, 0x272522);
    ambientWorker.group.position.set(-4.5, 0, 8.2);
    scene.add(ambientWorker.group);

    // Active click ripple ring
    const clickRing = new THREE.Mesh(
      new THREE.RingGeometry(0.28, 0.4, 28),
      new THREE.MeshBasicMaterial({
        color: 0xd97706,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
      })
    );
    clickRing.rotation.x = -Math.PI / 2;
    clickRing.position.y = 0.16;
    scene.add(clickRing);
    let ringAge = 99;

    // Click floor to walk manually
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const onPointerClick = (e: MouseEvent) => {
      if (escortRef.current.active || e.target !== renderer.domElement) return;
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects([plaza, floorBase], false);
      if (hits.length > 0) {
        const pt = hits[0].point;
        const tx = THREE.MathUtils.clamp(pt.x, -12.5, 12.5);
        const tz = THREE.MathUtils.clamp(pt.z, -12.0, 14.0);
        playerSeatedRef.current = { seated: false, walkingToSeat: false, seatTimer: 0, pendingPanel: null };
        targetPointRef.current = new THREE.Vector3(tx, 0, tz);
        clickRing.position.set(tx, 0.16, tz);
        ringAge = 0;
      }
    };
    renderer.domElement.addEventListener('click', onPointerClick);

    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      keysRef.current[k] = true;
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        targetPointRef.current = null;
        camGoalRef.current.active = false;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const a = w / h;
      camera.aspect = a;
      camera.fov = getAdaptiveFov(a);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // ===== LOOP =====
    let raf = 0;
    let clock = 0;
    let last = performance.now();
    let gateAngle = 0;
    let doorAngle = 0;
    let gateChimed = false;
    let recChimed = false;

    const animWalk = (rig: CharRig, moving: boolean, t: number) => {
      if (moving) {
        const s = Math.sin(t * 10.5) * 0.5;
        rig.leftLeg.rotation.x = s;
        rig.rightLeg.rotation.x = -s;
        rig.leftArm.rotation.x = -s * 0.65;
        rig.rightArm.rotation.x = s * 0.65;
        rig.group.position.y = rig.baseY + Math.abs(Math.sin(t * 10.5)) * 0.06;
      } else {
        rig.leftLeg.rotation.x *= 0.85;
        rig.rightLeg.rotation.x *= 0.85;
        rig.leftArm.rotation.x *= 0.85;
        rig.rightArm.rotation.x *= 0.85;
        rig.group.position.y = rig.baseY + Math.sin(t * 2.1) * 0.01;
      }
    };

    setLoaded(true);

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      clock += dt;

      // Continuous two-way moving traffic around the perimeter road!
      movingVehicles.forEach((v) => {
        const u = (v.offset + clock * v.speed) % 1;
        const pt = v.inner
          ? sampleRoundedRectLoop(-21.3, 21.3, -20.5, 16.5, 2.2, u, false)
          : sampleRoundedRectLoop(-24.7, 24.7, -23.9, 19.9, 3.4, u, true);
        v.group.position.set(pt.x, 0.05, pt.z);
        v.group.rotation.y = pt.rotY;
        const spin = clock * 8.5;
        v.wheels.forEach((w) => {
          w.rotation.x = spin;
        });
      });

      // Gentle park fountain ripple, server LED heartbeat, raymarching & volumetric shaders!
      const fp = (clock * 0.55) % 1;
      fountainRipple.scale.set(1 + fp * 2.5, 1 + fp * 2.5, 1);
      (fountainRipple.material as THREE.MeshBasicMaterial).opacity = (1 - fp) * 0.68;
      serverLedMat.color.setHex(Math.sin(clock * 6) > 0 ? 0x10b981 : 0x34d399);
      raymarchMat.uniforms.uTime.value = clock;
      sunShaftMat.uniforms.uTime.value = clock;
      lampConeMat.uniforms.uTime.value = clock;
      procSculpture.rotation.y = clock * 0.16;

      // Drift atmospheric clouds lazily across sky dome
      cloudSystem.clouds.forEach((c) => {
        c.group.position.x = ((c.baseX + clock * c.speed + 95) % 190) - 95;
      });

      // Ambient strolling visitor outside
      const awX = Math.sin(clock * 0.28) * 6.5;
      ambientWorker.group.position.set(awX, 0, 8.2);
      ambientWorker.group.rotation.y = Math.cos(clock * 0.28) >= 0 ? Math.PI / 2 : -Math.PI / 2;
      animWalk(ambientWorker, true, clock * 0.72);

      // Live typing arms & subtle focus head nods for ALL 16 cabin developers!
      cabinWorkers.forEach((dev, i) => {
        const phase = clock * 7.5 + i * 1.37;
        dev.leftArm.rotation.x = -0.82 + Math.sin(phase) * 0.08;
        dev.rightArm.rotation.x = -0.82 + Math.cos(phase * 1.15) * 0.08;
        dev.head.rotation.x = 0.08 + Math.sin(clock * 1.2 + i) * 0.05;
        dev.head.rotation.y = Math.sin(clock * 0.65 + i * 0.9) * 0.14;
      });

      // Click ripple
      if (ringAge < 0.7) {
        ringAge += dt;
        const p = ringAge / 0.7;
        clickRing.scale.set(1 + p * 1.4, 1 + p * 1.4, 1);
        (clickRing.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.75;
      } else {
        (clickRing.material as THREE.MeshBasicMaterial).opacity = 0;
      }

      const pos = playerPosRef.current;
      const escort = escortRef.current;
      let pMove = false;
      let gMove = false;

      if (escort.active) {
        if (escort.guidePath.length > 0) {
          const nxt = escort.guidePath[0];
          const dVec = new THREE.Vector3().subVectors(nxt, receptionist.group.position);
          dVec.y = 0;
          if (dVec.length() > 0.16) {
            dVec.normalize();
            receptionist.group.position.x += dVec.x * 4.6 * dt;
            receptionist.group.position.z += dVec.z * 4.6 * dt;
            receptionist.group.rotation.y = lerpAngle(
              receptionist.group.rotation.y,
              Math.atan2(dVec.x, dVec.z),
              Math.min(1, dt * 8)
            );
            gMove = true;
          } else {
            escort.guidePath.shift();
          }
        }
        if (escort.playerPath.length > 0) {
          const nxtP = escort.playerPath[0];
          const pVec = new THREE.Vector3().subVectors(nxtP, pos);
          pVec.y = 0;
          if (pVec.length() > 0.18) {
            pVec.normalize();
            pos.x += pVec.x * 4.2 * dt;
            pos.z += pVec.z * 4.2 * dt;
            player.group.rotation.y = lerpAngle(
              player.group.rotation.y,
              Math.atan2(pVec.x, pVec.z),
              Math.min(1, dt * 8)
            );
            pMove = true;
          } else {
            escort.playerPath.shift();
          }
        }

        if (escort.guidePath.length === 0 && escort.playerPath.length === 0) {
          escort.active = false;
          if (playerSeatedRef.current.walkingToSeat) {
            // Reached the visitor chair! Sit down comfortably facing Nishant, THEN open Contact drawer!
            playerSeatedRef.current.walkingToSeat = false;
            playerSeatedRef.current.seated = true;
            playerSeatedRef.current.seatTimer = 0.95;
            pos.set(0.95, 0, -9.45);
            setIsWalking(false);
            setVisitBanner({
              kicker: 'YOUR VISIT',
              title: "Nishant's Cabin",
              sub: 'Taking a seat with Nishant…',
            });
          } else if (escort.room?.id === 'contact') {
            // Stop outside closed door & press the illuminated doorbell first!
            const fd = founderDoorRef.current;
            fd.stage = 'ringing';
            fd.timer = 1.25;
            fd.bellAge = 0;
            fd.pendingRoom = escort.room;
            fd.pendingReturn = escort.returnPath.map((pt) => pt.clone());
            receptionist.group.lookAt(1.34, receptionist.group.position.y, -6.44);
            setVisitBanner({
              kicker: 'YOUR VISIT',
              title: "Nishant's Cabin",
              sub: 'Ringing the doorbell…',
            });
            setToastMsg(null);
            if (soundOnRef.current) {
              playDoorbell();
            }
          } else {
            setIsWalking(false);
            if (escort.room) {
              const arrived = escort.room;
              receptionist.group.lookAt(pos.x, receptionist.group.position.y, pos.z);
              player.group.lookAt(
                receptionist.group.position.x,
                player.group.position.y,
                receptionist.group.position.z
              );
              setVisitBanner({
                kicker: arrived.id === 'reception' ? 'WELCOME' : 'YOUR VISIT',
                title: arrived.id === 'reception' ? 'Welcome to the office' : arrived.name,
                sub:
                  arrived.id === 'reception'
                    ? 'How can I help you today?'
                    : 'Please step inside.',
              });
              setToastMsg(null);
              if (soundOnRef.current) {
                playTone(659.25, 0.14, 0.04, 0);
                playTone(880, 0.22, 0.04, 0.11);
              }
              if (arrived.id === 'reception') {
                setShowReceptionMenu(true);
              } else {
                // Pause gracefully at the doorway, then receptionist walks back to her desk!
                if (escort.returnPath.length > 0) {
                  recReturnRef.current = {
                    active: true,
                    waitTimer: 0.95,
                    path: escort.returnPath.map((pt) => pt.clone()),
                  };
                }
                if (arrived.panel) {
                  if (drawerTimerRef.current !== null) window.clearTimeout(drawerTimerRef.current);
                  drawerTimerRef.current = window.setTimeout(() => {
                    setVisitBanner({
                      kicker: 'YOUR VISIT',
                      title: arrived.name,
                      sub: 'Please step inside.',
                    });
                    setDrawerPanel(arrived.panel);
                    drawerTimerRef.current = null;
                  }, 380);
                }
              }
            }
          }
        }
      } else {
        let mx = 0;
        let mz = 0;
        const k = keysRef.current;
        if (k['w'] || k['arrowup']) mz -= 1;
        if (k['s'] || k['arrowdown']) mz += 1;
        if (k['a'] || k['arrowleft']) mx -= 1;
        if (k['d'] || k['arrowright']) mx += 1;

        if (mx !== 0 || mz !== 0) {
          playerSeatedRef.current = { seated: false, walkingToSeat: false, seatTimer: 0, pendingPanel: null };
          const l = Math.hypot(mx, mz);
          const vx = (mx / l) * 5.6 * dt;
          const vz = (mz / l) * 5.6 * dt;
          pos.x = THREE.MathUtils.clamp(pos.x + vx, -12.5, 12.5);
          pos.z = THREE.MathUtils.clamp(pos.z + vz, -12.0, 14.0);
          player.group.rotation.y = lerpAngle(
            player.group.rotation.y,
            Math.atan2(vx, vz),
            Math.min(1, dt * 10)
          );
          pMove = true;
        } else if (targetPointRef.current) {
          const dVec = new THREE.Vector3().subVectors(targetPointRef.current, pos);
          dVec.y = 0;
          if (dVec.length() > 0.15) {
            dVec.normalize();
            pos.x += dVec.x * 5.6 * dt;
            pos.z += dVec.z * 5.6 * dt;
            player.group.rotation.y = lerpAngle(
              player.group.rotation.y,
              Math.atan2(dVec.x, dVec.z),
              Math.min(1, dt * 10)
            );
            pMove = true;
          } else {
            targetPointRef.current = null;
          }
        }
      }

      // Founder Cabin Hinged Door + Doorbell Ring Pulse Animation!
      const fd = founderDoorRef.current;
      if (fd.bellAge < 1.1) {
        fd.bellAge += dt;
        const bp = fd.bellAge / 1.1;
        founderDoor.bellPulse.scale.set(1 + bp * 3.8, 1 + bp * 3.8, 1);
        (founderDoor.bellPulse.material as THREE.MeshBasicMaterial).opacity = (1 - bp) * 0.9;
        founderDoor.bellLedMat.color.setHex(0x34d399);
        founderDoor.bellLedMat.emissive.setHex(0x10b981);
        founderDoor.bellLedMat.emissiveIntensity = 2.2;
      } else {
        (founderDoor.bellPulse.material as THREE.MeshBasicMaterial).opacity = 0;
        founderDoor.bellLedMat.color.setHex(fd.stage === 'open' ? 0x34d399 : 0xfbbf24);
        founderDoor.bellLedMat.emissive.setHex(fd.stage === 'open' ? 0x10b981 : 0xf59e0b);
        founderDoor.bellLedMat.emissiveIntensity = fd.stage === 'open' ? 1.4 : 0.8;
      }

      if (fd.stage === 'ringing') {
        // Receptionist reaches right arm out to press the doorbell button!
        receptionist.rightArm.rotation.x = THREE.MathUtils.lerp(receptionist.rightArm.rotation.x, -1.35, Math.min(1, dt * 10));
        fd.timer -= dt;
        if (fd.timer <= 0) {
          fd.stage = 'open';
          setVisitBanner({
            kicker: 'YOUR VISIT',
            title: "Nishant's Cabin",
            sub: 'Please step inside.',
          });
          // Now step cleanly inside through the freshly opened door straight to the visitor chair!
          const pending = fd.pendingRoom;
          if (pending) {
            playerSeatedRef.current = {
              seated: false,
              walkingToSeat: true,
              seatTimer: 0,
              pendingPanel: pending.panel,
            };
            escortRef.current = {
              active: true,
              room: null,
              guidePath: [new THREE.Vector3(-1.15, 0, -5.8)],
              playerPath: [
                new THREE.Vector3(0, 0, -6.6),
                new THREE.Vector3(0.95, 0, -8.35),
                new THREE.Vector3(0.95, 0, -9.45),
              ],
              returnPath: [],
            };
            recReturnRef.current = {
              active: true,
              waitTimer: 1.5,
              path: fd.pendingReturn.map((pt) => pt.clone()),
            };
          }
          fd.pendingRoom = null;
        }
      }

      // Auto-open hinged door when walking close manually OR during open stage; softly close after!
      const manualNearDoor = Math.abs(pos.x) < 1.9 && pos.z < -5.2 && pos.z > -9.2;
      const shouldDoorOpen = fd.stage === 'open' || manualNearDoor;
      const targetDoor = shouldDoorOpen ? 1.45 : 0;
      doorAngle += (targetDoor - doorAngle) * Math.min(1, dt * 4.2);
      founderDoor.doorPivot.rotation.y = doorAngle;

      // Once receptionist finishes walking back & visitor steps clear of the doorway, close politely
      if (fd.stage === 'open' && !recReturnRef.current.active && !manualNearDoor) {
        fd.stage = 'idle';
      }

      // Independent return-to-desk walk after dropping off the visitor!
      const ret = recReturnRef.current;
      if (!escort.active && ret.active) {
        if (ret.waitTimer > 0) {
          ret.waitTimer -= dt;
        } else if (ret.path.length > 0) {
          const nxt = ret.path[0];
          const rVec = new THREE.Vector3().subVectors(nxt, receptionist.group.position);
          rVec.y = 0;
          if (rVec.length() > 0.16) {
            rVec.normalize();
            receptionist.group.position.x += rVec.x * 4.4 * dt;
            receptionist.group.position.z += rVec.z * 4.4 * dt;
            receptionist.group.rotation.y = lerpAngle(
              receptionist.group.rotation.y,
              Math.atan2(rVec.x, rVec.z),
              Math.min(1, dt * 8)
            );
            gMove = true;
          } else {
            ret.path.shift();
          }
        } else {
          // Arrived back at Reception Desk -> turn smoothly toward front entrance!
          receptionist.group.position.set(recHome.x, receptionist.group.position.y, recHome.z);
          receptionist.group.rotation.y = lerpAngle(
            receptionist.group.rotation.y,
            0,
            Math.min(1, dt * 8)
          );
          if (Math.abs(receptionist.group.rotation.y) < 0.05) {
            receptionist.group.rotation.y = 0;
            ret.active = false;
          }
        }
      }

      // Visitor sits comfortably in Nishant's visitor chair facing him, THEN Contact page opens!
      const seatState = playerSeatedRef.current;
      if (seatState.seated) {
        player.group.position.x = THREE.MathUtils.lerp(player.group.position.x, 0.95, Math.min(1, dt * 8));
        player.group.position.z = THREE.MathUtils.lerp(player.group.position.z, -9.45, Math.min(1, dt * 8));
        player.group.position.y = THREE.MathUtils.lerp(player.group.position.y, -0.14, Math.min(1, dt * 9));
        player.group.rotation.y = lerpAngle(player.group.rotation.y, Math.PI, Math.min(1, dt * 10));
        player.leftLeg.rotation.x = THREE.MathUtils.lerp(player.leftLeg.rotation.x, -Math.PI / 2.15, Math.min(1, dt * 10));
        player.rightLeg.rotation.x = THREE.MathUtils.lerp(player.rightLeg.rotation.x, -Math.PI / 2.15, Math.min(1, dt * 10));
        player.leftArm.rotation.x = THREE.MathUtils.lerp(player.leftArm.rotation.x, -0.58, Math.min(1, dt * 10));
        player.rightArm.rotation.x = THREE.MathUtils.lerp(player.rightArm.rotation.x, -0.58, Math.min(1, dt * 10));
        if (seatState.pendingPanel) {
          seatState.seatTimer -= dt;
          if (seatState.seatTimer <= 0) {
            const p = seatState.pendingPanel;
            seatState.pendingPanel = null;
            setVisitBanner({
              kicker: 'YOUR VISIT',
              title: "Nishant's Cabin",
              sub: 'Seated with Nishant Sharma',
            });
            setDrawerPanel(p);
          }
        }
      } else {
        player.group.position.set(pos.x, player.group.position.y, pos.z);
        animWalk(player, pMove, clock);
      }
      animWalk(receptionist, gMove, clock);

      // Security Gate Proximity
      const nearGate = pos.z < 9.8 && pos.z > 1.8;
      gateAngle += ((nearGate ? 1.42 : 0) - gateAngle) * Math.min(1, dt * 4.5);
      leftGatePivot.rotation.y = -gateAngle;
      rightGatePivot.rotation.y = gateAngle;
      beaconMat.color.setHex(nearGate ? 0x10b981 : 0xf59e0b);
      guard.group.lookAt(pos.x, 0, pos.z);
      guard.rightArm.rotation.z = nearGate ? 2.3 + Math.sin(clock * 8) * 0.22 : guard.rightArm.rotation.z * 0.9;

      if (nearGate && !gateChimed) {
        gateChimed = true;
        setToastMsg({
          who: 'Security Guard',
          text: 'Welcome! The gate is open — please head straight to Reception.',
          tone: 'green',
        });
        if (soundOnRef.current) {
          playTone(523.25, 0.13, 0.035, 0);
          playTone(659.25, 0.18, 0.035, 0.1);
        }
      }

      // Receptionist Greeting Proximity -> Opens signature "How can I help you?" card!
      const nearRec = pos.z < 1.0 && pos.z > -4.6 && Math.abs(pos.x) < 4.5 && !escort.active;
      if (nearRec && !recChimed) {
        recChimed = true;
        setShowReceptionMenu(true);
        setVisitBanner({
          kicker: 'WELCOME',
          title: 'Welcome to the office',
          sub: 'At the reception desk',
        });
        setToastMsg(null);
        if (soundOnRef.current) {
          playTone(784, 0.15, 0.04, 0);
          playTone(1046.5, 0.24, 0.04, 0.12);
        }
      }

      // Founder types calmly, then waves warmly when visitor approaches Nishant's Cabin
      const nearFounder = pos.z < -6.5 && Math.abs(pos.x) < 5;
      if (nearFounder) {
        founder.rightArm.rotation.z = 2.25 + Math.sin(clock * 6.5) * 0.2;
        founder.rightArm.rotation.x *= 0.85;
      } else {
        founder.rightArm.rotation.z *= 0.9;
        founder.rightArm.rotation.x = -0.82 + Math.cos(clock * 6.4) * 0.06;
      }
      founder.leftArm.rotation.x = -0.82 + Math.sin(clock * 6.4) * 0.06;

      // Smooth OrbitControls fly-to camera when selecting a room!
      if (camGoalRef.current.active) {
        camera.position.lerp(camGoalRef.current.pos, Math.min(1, dt * 3.0));
        controls.target.lerp(camGoalRef.current.look, Math.min(1, dt * 3.4));
        if (
          camera.position.distanceTo(camGoalRef.current.pos) < 0.08 &&
          controls.target.distanceTo(camGoalRef.current.look) < 0.08
        ) {
          camGoalRef.current.active = false;
        }
      }
      controls.update();

      renderer.render(scene, camera);
    };

    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      if (drawerTimerRef.current !== null) {
        window.clearTimeout(drawerTimerRef.current);
        drawerTimerRef.current = null;
      }
      controls.dispose();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('click', onPointerClick);
      scene.traverse((obj) => {
        if (obj instanceof Reflector) {
          obj.dispose();
          obj.geometry.dispose();
        } else if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if ('map' in m && m.map instanceof THREE.Texture) m.map.dispose();
            m.dispose();
          });
        } else if (obj instanceof THREE.Sprite) {
          if (obj.material.map) obj.material.map.dispose();
          obj.material.dispose();
        }
      });
      meadowPbr.dispose();
      asphaltPbr.dispose();
      oakPbr.dispose();
      terrazzoPbr.dispose();
      glassFacade.dispose();
      stoneFacade.dispose();
      sceneThemeRefs.current?.envRT.dispose();
      sceneThemeRefs.current = null;
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  /** Selects a room: flies camera smoothly + Receptionist escorts player right there! */
  const visitRoom = (roomId: RoomId, openDrawerAfter = true) => {
    const room = ROOMS.find((r) => r.id === roomId);
    if (!room) return;
    setSelectedRoom(roomId);
    setShowReceptionMenu(false);
    setDrawerPanel(null);
    setIsWalking(true);
    setToastMsg(null);
    setVisitBanner({
      kicker: roomId === 'reception' ? 'WELCOME' : 'YOUR VISIT',
      title: roomId === 'reception' ? 'Welcome to the office' : room.name,
      sub:
        roomId === 'reception'
          ? 'Walking to reception…'
          : `Follow your receptionist to ${room.name}`,
    });

    // Smooth camera fly-to
    camGoalRef.current = {
      pos: new THREE.Vector3(...room.camPos),
      look: new THREE.Vector3(...room.lookAt),
      active: true,
    };

    // Route through open hallway; for Founder's Cabin stop OUTSIDE the closed door to ring the bell!
    const isSideRoom = room.id === 'about' || room.id === 'projects' || room.id === 'skills' || room.id === 'experience';
    const guidePath =
      room.id === 'reception'
        ? [new THREE.Vector3(0, 0, -5.6), new THREE.Vector3(room.guidePos[0], 0, room.guidePos[1])]
        : room.id === 'contact'
          ? [new THREE.Vector3(0, 0, -5.3), new THREE.Vector3(0.88, 0, -5.68)]
          : isSideRoom
            ? [
                new THREE.Vector3(0, 0, -6.0),
                new THREE.Vector3(room.guidePos[0] * 0.92, 0, -6.0),
                new THREE.Vector3(room.guidePos[0], 0, room.guidePos[1]),
              ]
            : [
                new THREE.Vector3(0, 0, -6.0),
                new THREE.Vector3(room.guidePos[0], 0, room.guidePos[1]),
              ];
    const playerPath =
      room.id === 'reception'
        ? [new THREE.Vector3(0, 0, -4.8), new THREE.Vector3(room.playerPos[0], 0, room.playerPos[1])]
        : room.id === 'contact'
          ? [new THREE.Vector3(0, 0, -4.75), new THREE.Vector3(0.0, 0, -5.2)]
          : isSideRoom
            ? [
                new THREE.Vector3(0, 0, -5.2),
                new THREE.Vector3(room.playerPos[0] * 0.92, 0, -5.2),
                new THREE.Vector3(room.playerPos[0], 0, room.playerPos[1]),
              ]
            : [
                new THREE.Vector3(0, 0, -5.2),
                new THREE.Vector3(room.playerPos[0], 0, room.playerPos[1]),
              ];

    // Reverse corridor path so receptionist walks smoothly back to her desk without clipping glass!
    const returnPath =
      room.id === 'reception'
        ? []
        : room.id === 'contact'
          ? [new THREE.Vector3(0, 0, -5.2), new THREE.Vector3(0, 0, -3.55)]
          : [
              new THREE.Vector3(room.guidePos[0] * 0.92, 0, -6.0),
              new THREE.Vector3(0, 0, -6.0),
              new THREE.Vector3(0, 0, -3.55),
            ];

    founderDoorRef.current = { stage: 'idle', timer: 0, bellAge: 99, pendingRoom: null, pendingReturn: [] };
    playerSeatedRef.current = { seated: false, walkingToSeat: false, seatTimer: 0, pendingPanel: null };
    recReturnRef.current = { active: false, waitTimer: 0, path: [] };
    escortRef.current = {
      active: true,
      room: openDrawerAfter ? room : null,
      guidePath,
      playerPath,
      returnPath,
    };

    if (soundOnRef.current) {
      playTone(587.33, 0.12, 0.035, 0);
      playTone(783.99, 0.18, 0.035, 0.09);
    }
  };

  const skipWalk = () => {
    const active = escortRef.current.room ?? founderDoorRef.current.pendingRoom;
    const isContactSkip = active?.id === 'contact' || playerSeatedRef.current.walkingToSeat;
    const retPath =
      escortRef.current.returnPath.length > 0
        ? escortRef.current.returnPath.map((pt) => pt.clone())
        : founderDoorRef.current.pendingReturn.map((pt) => pt.clone());
    escortRef.current = { active: false, room: null, guidePath: [], playerPath: [], returnPath: [] };
    founderDoorRef.current = {
      stage: isContactSkip ? 'open' : 'idle',
      timer: 0,
      bellAge: 99,
      pendingRoom: null,
      pendingReturn: [],
    };
    setIsWalking(false);
    if (isContactSkip) {
      playerPosRef.current.set(0.95, 0, -9.45);
      playerSeatedRef.current = { seated: true, walkingToSeat: false, seatTimer: 0.35, pendingPanel: 'contact' };
      setVisitBanner({
        kicker: 'YOUR VISIT',
        title: "Nishant's Cabin",
        sub: 'Taking a seat with Nishant…',
      });
      if (retPath.length > 0) {
        recReturnRef.current = { active: true, waitTimer: 0.4, path: retPath };
      }
      return;
    }
    if (active) {
      playerPosRef.current.set(active.playerPos[0], 0, active.playerPos[1]);
      setVisitBanner({
        kicker: active.id === 'reception' ? 'WELCOME' : 'YOUR VISIT',
        title: active.id === 'reception' ? 'Welcome to the office' : active.name,
        sub: active.id === 'reception' ? 'How can I help you today?' : 'Please step inside.',
      });
      if (active.id === 'reception') {
        recReturnRef.current = { active: false, waitTimer: 0, path: [] };
        setShowReceptionMenu(true);
      } else {
        if (retPath.length > 0) {
          recReturnRef.current = { active: true, waitTimer: 0.4, path: retPath };
        }
        if (active.panel) setDrawerPanel(active.panel);
      }
    }
  };

  const goToPreset = (preset: ViewPresetId) => {
    const spec = VIEW_PRESETS[preset];
    setViewPreset(preset);
    setDrawerPanel(null);
    // Center cleanly on portrait phones (no desktop left sidebar offset)
    const isMob = window.innerWidth < 768;
    camGoalRef.current = {
      pos: new THREE.Vector3(...spec.pos),
      look: new THREE.Vector3(isMob ? 0 : spec.look[0], spec.look[1], spec.look[2]),
      active: true,
    };
  };

  const resetOverview = () => {
    escortRef.current = { active: false, room: null, guidePath: [], playerPath: [], returnPath: [] };
    playerSeatedRef.current = { seated: false, walkingToSeat: false, seatTimer: 0, pendingPanel: null };
    recReturnRef.current = { active: true, waitTimer: 0, path: [new THREE.Vector3(0, 0, -6.0), new THREE.Vector3(0, 0, -3.55)] };
    setIsWalking(false);
    setShowReceptionMenu(false);
    playerPosRef.current.set(0, 0, 12.2);
    const isMob = window.innerWidth < 768;
    camGoalRef.current = {
      pos: new THREE.Vector3(...OVERVIEW_CAM.pos),
      look: new THREE.Vector3(isMob ? 0 : OVERVIEW_CAM.look[0], OVERVIEW_CAM.look[1], OVERVIEW_CAM.look[2]),
      active: true,
    };
    setViewPreset('city');
    setSelectedRoom('reception');
    setDrawerPanel(null);
    setToastMsg(null);
    setVisitBanner({
      kicker: 'WELCOME',
      title: 'Welcome to the office',
      sub: 'Walk forward or pick a room to begin.',
    });
  };

  // Keyboard shortcuts: 1-6 visit rooms, 0 resets overview, Esc closes drawer
  useEffect(() => {
    const onShortcut = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Escape') {
        if (drawerPanel) setDrawerPanel(null);
        else resetOverview();
        return;
      }
      if (e.key === '0') {
        resetOverview();
        return;
      }
      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= ROOMS.length) {
        visitRoom(ROOMS[num - 1].id);
      }
    };
    window.addEventListener('keydown', onShortcut);
    return () => window.removeEventListener('keydown', onShortcut);
  }, [drawerPanel]);

  const activeRoomSpec = ROOMS.find((r) => r.id === selectedRoom) ?? ROOMS[0];

  return (
    <div className="relative w-full h-[100svh] overflow-hidden bg-canvas select-none">
      {/* Interactive 3D Architectural Diorama Canvas */}
      <div
        ref={mountRef}
        className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing touch-none"
      />

      {!loaded && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-canvas gap-3">
          <div className="w-9 h-9 rounded-full border-2 border-brand/25 border-t-brand animate-spin" />
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-ink-muted">
            Loading The Office…
          </p>
        </div>
      )}

      {/* ===== COMPACT MOBILE BRAND CHIP (< sm) ===== */}
      <div className="sm:hidden fixed top-3 left-3 z-30 pointer-events-auto rounded-full border border-[var(--surface-border-strong)] bg-[var(--surface-card-solid)]/92 backdrop-blur-lg px-3.5 py-1.5 shadow-lg flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse flex-shrink-0" />
        <span className="font-display text-xs font-semibold text-ink tracking-tight whitespace-nowrap">
          Nishant Office
        </span>
        <span className="font-mono text-[9px] text-ink-faint">3D</span>
      </div>

      {/* ===== DESKTOP LEFT ARCHITECTURAL SIDEBAR (sm+) ===== */}
      <aside className="hidden sm:flex fixed top-4 left-4 z-30 w-[252px] flex-col gap-3 pointer-events-none">
        {/* Title Card */}
        <div className="pointer-events-auto rounded-2xl border border-[var(--surface-border-strong)] bg-[var(--surface-card-solid)]/92 backdrop-blur-xl p-5 shadow-xl">
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-faint mb-2">
            The Office
          </p>
          <h1 className="font-display text-[1.7rem] font-medium leading-[1.08] tracking-[-0.03em] text-ink">
            Explore
            <br />
            <span className="font-serif italic font-normal" style={{ color: 'var(--brand-text)' }}>
              the studio.
            </span>
          </h1>
          <p className="text-xs text-ink-muted mt-2 leading-relaxed">
            Pick a room — the receptionist will walk you straight there.
          </p>
          <div className="mt-3 pt-3 border-t border-[var(--surface-border)] flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[10px] text-ink-faint">
            <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              21 Team
            </span>
            <span>·</span>
            <span>10 Cars</span>
            <span>·</span>
            <span>6 Shops</span>
          </div>
        </div>

        {/* Clean Room Navigation List */}
        <nav
          aria-label="Office rooms"
          className="pointer-events-auto flex flex-col rounded-2xl border border-[var(--surface-border-strong)] bg-[var(--surface-card-solid)]/92 backdrop-blur-xl p-2 shadow-xl"
        >
          {ROOMS.map((r) => {
            const active = selectedRoom === r.id;
            const Icon = ROOM_ICONS[r.id];
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => visitRoom(r.id)}
                className={`group flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left text-xs transition-all ${
                  active ? 'font-semibold text-ink' : 'text-ink-muted hover:text-ink hover:bg-[var(--surface-chip)]'
                }`}
                style={active ? { backgroundColor: 'var(--brand-soft)' } : undefined}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className="w-3.5 h-3.5 flex-shrink-0 transition-transform group-hover:scale-110"
                    style={{ color: active ? r.accent : 'var(--ink-faint)' }}
                  />
                  <span className="font-mono text-[10px] text-ink-faint">{r.num}</span>
                  <span className="truncate">{r.name}</span>
                </span>
                <ArrowRight
                  className={`w-3 h-3 flex-shrink-0 transition-opacity ${
                    active ? 'opacity-100' : 'opacity-0 group-hover:opacity-60'
                  }`}
                  style={active ? { color: 'var(--brand-text)' } : undefined}
                />
              </button>
            );
          })}
        </nav>
      </aside>

      {/* ===== TOP RIGHT UTILITY CONTROLS ===== */}
      <div className="fixed top-3 right-12 sm:top-4 sm:right-20 z-30 flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={() => setShowFxPanel((s) => !s)}
          aria-label="Graphics pipeline inspector"
          title="WebGL2 Graphics Pipeline"
          className={`theme-pill w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center shadow-md transition-colors ${
            showFxPanel ? 'text-amber-600 dark:text-amber-400' : 'text-ink-secondary hover:text-ink'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </button>
        <button
          type="button"
          onClick={() => setSoundOn((s) => !s)}
          aria-label={soundOn ? 'Mute sound' : 'Unmute sound'}
          className="theme-pill w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-ink-secondary hover:text-ink shadow-md"
        >
          {soundOn ? <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
        </button>
        <button
          type="button"
          onClick={resetOverview}
          aria-label="Reset camera & walk"
          title="Reset Overview"
          className="theme-pill w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-ink-secondary hover:text-ink shadow-md"
        >
          <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </button>
        <Link
          to="/resume"
          aria-label="Open Resume"
          className="theme-pill w-8 h-8 md:w-auto md:h-auto inline-flex items-center justify-center gap-1.5 md:px-3.5 md:py-2 rounded-full text-xs font-medium text-ink shadow-md"
        >
          <FileText className="w-3.5 h-3.5" style={{ color: 'var(--brand-text)' }} />
          <span className="hidden md:inline">Resume</span>
        </Link>
        <Link
          to="/classic"
          aria-label="Classic Portfolio"
          className="theme-pill w-8 h-8 sm:w-auto sm:h-auto inline-flex items-center justify-center gap-1.5 sm:px-3.5 sm:py-2 rounded-full text-xs font-medium text-ink hover:text-[var(--brand-text)] shadow-md"
        >
          <LayoutTemplate className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Classic</span>
        </Link>
      </div>

      {/* Minimal Collapsible WebGL2 Graphics Pipeline Inspector */}
      <AnimatePresence>
        {showFxPanel && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="fixed top-14 right-3 sm:top-16 sm:right-20 z-30 w-64 rounded-2xl border border-[var(--surface-border-strong)] bg-[var(--surface-card-solid)]/95 backdrop-blur-xl p-4 shadow-2xl space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">
                Render Pipeline
              </p>
              <span className="font-mono text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                WebGL2 · Live
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                'Procedural',
                'Displacement',
                'PBR Maps',
                'Soft Shadows',
                'IBL PMREM',
                'Raymarch SDF',
                'Instancing',
                'Emissive',
              ].map((tag) => (
                <span
                  key={tag}
                  className="theme-chip px-2 py-0.5 rounded-full font-mono text-[9px]"
                >
                  {tag}
                </span>
              ))}
            </div>
            <div className="pt-2 border-t border-[var(--surface-border)] space-y-1.5 text-[11px]">
              <button
                type="button"
                onClick={() => setVolumetricOn((v) => !v)}
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-[var(--surface-chip)] text-ink"
              >
                <span>Volumetric Light Shafts</span>
                <span className={`font-mono text-[10px] ${volumetricOn ? 'text-emerald-600' : 'text-ink-faint'}`}>
                  {volumetricOn ? 'ON' : 'OFF'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setReflectOn((v) => !v)}
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-[var(--surface-chip)] text-ink"
              >
                <span>Planar Reflections</span>
                <span className={`font-mono text-[10px] ${reflectOn ? 'text-emerald-600' : 'text-ink-faint'}`}>
                  {reflectOn ? 'ON' : 'OFF'}
                </span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== COMPACT BOTTOM-RIGHT CONTEXTUAL ROOM CARD (KEEPS VIEW OPEN!) ===== */}
      <AnimatePresence mode="wait">
        {!drawerPanel && (
          <motion.div
            key={activeRoomSpec.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.22 }}
            className="hidden lg:block fixed bottom-16 right-5 z-20 w-64 rounded-2xl border border-[var(--surface-border-strong)] bg-[var(--surface-card-solid)]/92 backdrop-blur-xl p-4 shadow-xl space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <span
                className="font-mono text-[10px] uppercase tracking-[0.2em] font-semibold"
                style={{ color: activeRoomSpec.accent }}
              >
                Room {activeRoomSpec.num}
              </span>
              <span className="theme-chip px-2 py-0.5 rounded-full font-mono text-[10px]">
                {activeRoomSpec.stat}
              </span>
            </div>
            <div>
              <h2 className="font-display text-xl font-semibold text-ink">
                {activeRoomSpec.name}
              </h2>
              <p className="text-xs font-mono text-ink-faint mt-0.5">
                {activeRoomSpec.subtitle}
              </p>
            </div>
            <p className="text-xs text-ink-muted leading-relaxed">
              {activeRoomSpec.blurb}
            </p>
            {activeRoomSpec.panel ? (
              <button
                type="button"
                onClick={() => setDrawerPanel(activeRoomSpec.panel)}
                className="btn-brand w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold"
              >
                Open {activeRoomSpec.name}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => visitRoom('projects')}
                className="btn-brand w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold"
              >
                Tour Projects Lab
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== TOP-CENTER EDITORIAL VISIT BANNER (EXACT VIDEO STYLE!) ===== */}
      <AnimatePresence mode="wait">
        {!drawerPanel && !showReceptionMenu && (
          <motion.div
            key={`${visitBanner.title}-${visitBanner.sub}`}
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-20 hidden md:flex flex-col items-center pointer-events-none"
          >
            <div className="rounded-2xl border border-[var(--surface-border-strong)] bg-white/95 dark:bg-[var(--surface-card-solid)]/95 backdrop-blur-xl px-7 py-3.5 shadow-xl text-center">
              <p className="font-mono text-[9px] uppercase tracking-[0.26em] text-ink-faint">
                {visitBanner.kicker}
              </p>
              <h2 className="font-serif text-xl font-medium text-ink leading-tight mt-0.5">
                {visitBanner.title}
              </h2>
              <p className="text-[11px] text-ink-muted mt-0.5">{visitBanner.sub}</p>
            </div>
            <div className="w-2.5 h-2.5 rotate-45 -mt-1.5 bg-white/95 dark:bg-[var(--surface-card-solid)]/95 border-r border-b border-[var(--surface-border-strong)]" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== RECEPTIONIST "How can I help you?" SPEECH CARD (BOTTOM SHEET ON MOBILE!) ===== */}
      <AnimatePresence>
        {showReceptionMenu && !drawerPanel && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="fixed bottom-[6.75rem] left-3 right-3 md:bottom-auto md:left-auto md:top-16 md:right-8 z-30 md:w-[390px] rounded-2xl border border-[var(--surface-border-strong)] bg-white/97 dark:bg-[var(--surface-card-solid)]/97 backdrop-blur-xl p-4 sm:p-5 shadow-2xl"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-faint">
              Receptionist
            </p>
            <h2 className="font-serif text-xl sm:text-[1.65rem] font-medium text-ink leading-tight mt-0.5 sm:mt-1">
              How can I help you?
            </h2>
            <p className="text-[11px] sm:text-xs text-ink-muted mt-0.5 sm:mt-1">
              Welcome! Make yourself at home.
            </p>
            <div className="grid grid-cols-2 gap-1.5 sm:gap-2 mt-3 sm:mt-4">
              {ROOMS.filter((r) => r.id !== 'reception' && r.id !== 'contact').map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => visitRoom(r.id)}
                  className="rounded-xl border border-[var(--surface-border-strong)] px-3 py-2 sm:px-3.5 sm:py-2.5 text-left text-xs font-medium text-ink hover:bg-[#1e4235] hover:text-white hover:border-[#1e4235] transition-colors"
                >
                  {r.name}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => visitRoom('contact')}
              className="w-full mt-2 sm:mt-2.5 rounded-xl border border-[#1e4235]/30 bg-[#1e4235]/8 hover:bg-[#1e4235] text-ink hover:text-white px-3 py-2.5 sm:px-3.5 text-left text-xs font-semibold flex items-center justify-between transition-colors"
            >
              <span>Meet the Founder — Nishant</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setShowReceptionMenu(false)}
              className="mt-2.5 text-[11px] font-medium text-ink-faint hover:text-ink underline underline-offset-2"
            >
              Just exploring
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Skip Walk Pill when Receptionist is escorting */}
      <AnimatePresence>
        {isWalking && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            onClick={skipWalk}
            className="fixed bottom-[7.25rem] sm:bottom-16 left-1/2 -translate-x-1/2 z-30 rounded-full border border-[var(--surface-border-strong)] bg-white/95 dark:bg-[var(--surface-card-solid)]/95 px-4 py-1.5 text-[11px] font-medium text-ink shadow-lg hover:bg-[#1e4235] hover:text-white transition-colors"
          >
            Skip walk ↗
          </motion.button>
        )}
      </AnimatePresence>

      {/* Live Security Guard Dialogue Toast */}
      <AnimatePresence>
        {toastMsg && !drawerPanel && !showReceptionMenu && (
          <motion.div
            key={toastMsg.text}
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            className="fixed top-14 sm:top-28 left-1/2 -translate-x-1/2 z-30 max-w-md w-[90%] rounded-2xl border border-[var(--surface-border-strong)] bg-[var(--surface-card-solid)]/95 backdrop-blur-lg p-3 sm:p-3.5 shadow-2xl pointer-events-none"
          >
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] font-semibold text-emerald-600">
                  {toastMsg.who}
                </p>
                <p className="text-xs sm:text-sm text-ink mt-0.5 leading-snug">
                  &ldquo;{toastMsg.text}&rdquo;
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== MOBILE TWO-TIER THUMB DOCK (< sm) ===== */}
      <div className="sm:hidden fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-3 right-3 z-30 flex flex-col gap-1.5">
        {/* Row 1: Scrollable compact room selector */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide px-0.5">
          {ROOMS.map((r) => {
            const active = selectedRoom === r.id;
            const Icon = ROOM_ICONS[r.id];
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => visitRoom(r.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-medium whitespace-nowrap transition-colors shadow-sm ${
                  active
                    ? 'text-ink border-transparent font-semibold'
                    : 'bg-[var(--surface-card-solid)]/90 border-[var(--surface-border-strong)] text-ink-muted'
                }`}
                style={active ? { backgroundColor: r.accent, color: '#ffffff' } : undefined}
              >
                <Icon className="w-3 h-3 flex-shrink-0" />
                <span>{SHORT_ROOM_LABELS[r.id]}</span>
              </button>
            );
          })}
        </div>

        {/* Row 2: View presets + Next Room CTA */}
        <div className="rounded-full border border-[var(--surface-border-strong)] bg-[var(--surface-card-solid)]/94 backdrop-blur-xl px-1.5 py-1.5 shadow-2xl flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-0.5">
            {(['city', 'campus', 'interior'] as ViewPresetId[]).map((pid) => {
              const active = viewPreset === pid;
              return (
                <button
                  key={pid}
                  type="button"
                  onClick={() => goToPreset(pid)}
                  className={`px-3 py-1.5 rounded-full font-mono text-[10px] uppercase tracking-wider transition-all whitespace-nowrap ${
                    active ? 'font-semibold' : 'text-ink-muted'
                  }`}
                  style={active ? { backgroundColor: 'var(--brand-soft)', color: 'var(--brand-text)' } : undefined}
                >
                  {VIEW_PRESETS[pid].label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              const nextIdx = (ROOMS.findIndex((r) => r.id === selectedRoom) + 1) % ROOMS.length;
              visitRoom(ROOMS[nextIdx].id);
            }}
            className="btn-brand inline-flex items-center gap-1 px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap"
          >
            Next
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* ===== DESKTOP FLOATING CONTROL PILL (sm+) ===== */}
      <div className="hidden sm:block fixed bottom-4 left-1/2 -translate-x-1/2 z-30 max-w-[95vw]">
        <div className="rounded-full border border-[var(--surface-border-strong)] bg-[var(--surface-card-solid)]/94 backdrop-blur-xl px-2 py-1.5 shadow-2xl flex items-center gap-2">
          <div className="flex items-center gap-1 pl-0.5">
            {(['city', 'campus', 'interior'] as ViewPresetId[]).map((pid) => {
              const active = viewPreset === pid;
              return (
                <button
                  key={pid}
                  type="button"
                  onClick={() => goToPreset(pid)}
                  className={`px-3 py-1.5 rounded-full font-mono text-[10px] uppercase tracking-wider transition-all whitespace-nowrap ${
                    active ? 'font-semibold text-ink' : 'text-ink-muted hover:text-ink'
                  }`}
                  style={active ? { backgroundColor: 'var(--brand-soft)', color: 'var(--brand-text)' } : undefined}
                >
                  {VIEW_PRESETS[pid].label}
                </button>
              );
            })}
          </div>

          <span className="hidden md:inline w-px h-3.5 bg-[var(--surface-border-strong)]" />
          <span className="hidden md:inline font-mono text-[10px] uppercase tracking-wider text-ink-muted whitespace-nowrap px-1">
            WASD · Walk
          </span>

          <button
            type="button"
            onClick={() => {
              const nextIdx = (ROOMS.findIndex((r) => r.id === selectedRoom) + 1) % ROOMS.length;
              visitRoom(ROOMS[nextIdx].id);
            }}
            className="btn-brand inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap"
          >
            Next Room
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Slide-Over Portfolio Dossier Drawer */}
      <OfficeDetailDrawer
        panel={drawerPanel}
        onClose={() => setDrawerPanel(null)}
        onSwitchPanel={(next) => {
          setDrawerPanel(next);
          if (next) {
            visitRoom(next, false);
          }
        }}
      />
    </div>
  );
};

export default Office3D;
