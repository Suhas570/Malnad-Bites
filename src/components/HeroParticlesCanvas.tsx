import React, { Component, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface HeroParticlesCanvasProps {
  activeSlide: number;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollProgressRef: React.MutableRefObject<number>;
  isActive?: boolean;
  isLightweightMobile?: boolean;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')),
    );
  } catch {
    return false;
  }
}

const PARTICLE_VERTEX_SHADER = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  attribute float aMix;
  attribute float aSoftness;
  attribute float aOpacity;
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vAlpha;
  varying float vMix;
  varying float vSoftness;

  void main() {
    vMix = aMix;
    vSoftness = aSoftness;
    vec3 pos = position;
    pos.y += sin(uTime * 0.35 + aPhase) * 0.2;
    pos.x += cos(uTime * 0.24 + aPhase * 1.3) * 0.14;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = aScale * uPixelRatio * (145.0 / max(1.0, -mvPosition.z));

    float twinkle = 0.58 + 0.42 * sin(uTime * 1.05 + aPhase * 2.0);
    vAlpha = twinkle * aOpacity;
  }
`;

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColorGold;
  uniform vec3 uColorAccent;
  varying float vAlpha;
  varying float vMix;
  varying float vSoftness;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    float strength = smoothstep(0.5, 0.04, dist);
    strength = pow(strength, vSoftness);

    vec3 color = mix(uColorGold, uColorAccent, vMix);
    gl_FragColor = vec4(color, strength * vAlpha);
  }
`;

const SLIDE_ACCENTS = [
  new THREE.Color('#B9382C'), // Slide 1: Burgundy / Masala Crimson
  new THREE.Color('#2E8B57'), // Slide 2: Forest Emerald
  new THREE.Color('#2BA84A'), // Slide 3: Fresh Mint-Green
  new THREE.Color('#1F6FEB'), // Slide 4: Royal-Navy Blue & Leaf-Green
  new THREE.Color('#D4A853'), // Slide 5: Animals — Golden Spice
  new THREE.Color('#E8B948'), // Slide 6: Classic Masala Noodles — Golden-Yellow
  new THREE.Color('#1F6FEB'), // Slide 7: Party Mix — Royal-Blue & Crimson
  new THREE.Color('#D43B3B'), // Slide 8: Classic Masala Kareche — Crimson-Red
  new THREE.Color('#E8B948'), // Slide 9: Moong Dal — Golden-Yellow
];

const SLIDE_LIGHT_COLORS = [
  '#B9382C',
  '#2E8B57',
  '#2BA84A',
  '#1F6FEB',
  '#D4A853',
  '#216B2C',
  '#1F6FEB',
  '#D43B3B',
  '#E8B948',
];

const GOLD_COLOR = new THREE.Color('#D4A853');

interface SnackPieceConfig {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: number;
  tint: string;
  geometry: THREE.BufferGeometry;
}

function createKatoriCupGeometry(seed: number): THREE.BufferGeometry {
  const s = seed * 1.37;
  // Closed, rounded-rim shallow cup/bowl profile (radius, y) revolved via LatheGeometry
  const profile = [
    new THREE.Vector2(0.0, -0.2),
    new THREE.Vector2(0.16, -0.195),
    new THREE.Vector2(0.3, -0.145),
    new THREE.Vector2(0.41, -0.045),
    new THREE.Vector2(0.49, 0.095),
    new THREE.Vector2(0.525, 0.195),
    new THREE.Vector2(0.5, 0.255),
    new THREE.Vector2(0.445, 0.262),
    new THREE.Vector2(0.405, 0.21),
    new THREE.Vector2(0.36, 0.095),
    new THREE.Vector2(0.28, -0.015),
    new THREE.Vector2(0.17, -0.085),
    new THREE.Vector2(0.0, -0.105),
  ];

  const geo = new THREE.LatheGeometry(profile, 36);
  const posAttr = geo.getAttribute('position');

  // Subtle organic vertex displacement for a real crispy puffed katori cup silhouette
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vy = posAttr.getY(i);
    const vz = posAttr.getZ(i);
    const r = Math.hypot(vx, vz);

    if (r > 0.001) {
      const angle = Math.atan2(vz, vx);
      const radialMask = Math.min(1, r / 0.18);
      const rimMask = Math.min(1, r / 0.28);

      const radialPuff =
        (0.032 * Math.sin(angle * 4 + vy * 9 + s) +
          0.02 * Math.cos(angle * 7 - vy * 12 + s * 1.7) +
          0.014 * Math.sin(angle * 3 + s * 2.3)) *
        radialMask;

      const rimWave =
        (0.028 * Math.sin(angle * 3 + s * 1.4) +
          0.016 * Math.cos(angle * 5 - s * 2.1)) *
        rimMask;

      const blister = 0.011 * Math.sin(vx * 12 + vz * 10 + s * 2.9) * radialMask;

      const radialFactor = 1 + radialPuff + blister;
      posAttr.setXYZ(i, vx * radialFactor, vy + rimWave + blister * 0.6, vz * radialFactor);
    }
  }

  posAttr.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function seededNoise(seed: number, step: number): number {
  const x = Math.sin(seed * 127.1 + step * 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function createKnobblyCurlGeometry(seed: number): THREE.BufferGeometry {
  const s = seed * 1.43;
  const points = [
    new THREE.Vector3(-0.78, -0.22 * Math.sin(s), 0.14 * Math.cos(s)),
    new THREE.Vector3(-0.34, 0.29 * Math.cos(s + 0.65), -0.21 * Math.sin(s + 0.3)),
    new THREE.Vector3(0.08, -0.18 * Math.sin(s + 1.2), 0.25 * Math.cos(s + 0.85)),
    new THREE.Vector3(0.46, 0.24 * Math.cos(s + 1.85), -0.16 * Math.sin(s + 1.4)),
    new THREE.Vector3(0.8, -0.14 * Math.sin(s + 2.4), 0.12 * Math.cos(s + 2.0)),
  ];
  const curve = new THREE.CatmullRomCurve3(points);

  const tubularSegments = 46;
  const radialSegments = 16;
  const baseRadius = 0.145;
  const frames = curve.computeFrenetFrames(tubularSegments, false);

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  // Start pole vertex (closed, rounded tip)
  const startPoint = curve.getPointAt(0);
  positions.push(startPoint.x, startPoint.y, startPoint.z);
  uvs.push(0, 0.5);

  // Intermediate rings with organic tapering and multi-frequency puffed nodules
  for (let i = 1; i < tubularSegments; i++) {
    const t = i / tubularSegments;
    const center = curve.getPointAt(t);
    const normal = frames.normals[i];
    const binormal = frames.binormals[i];

    // Smooth rounded taper at both ends so ends are plump & closed, never flat
    const taper = Math.pow(Math.sin(Math.PI * t), 0.48);

    // Axial puffed cornmeal bulges along the curl
    const axialWave =
      0.2 * Math.sin(t * Math.PI * 7 + s * 1.7) +
      0.13 * Math.cos(t * Math.PI * 13 + s * 2.9);

    for (let j = 0; j <= radialSegments; j++) {
      const v = j / radialSegments;
      const theta = v * Math.PI * 2;

      // Multi-frequency circumferential + helical nodules/blisters
      const radialNodules =
        0.18 * Math.sin(theta * 3 + t * Math.PI * 9 + s * 2.3) +
        0.12 * Math.cos(theta * 5 - t * Math.PI * 15 + s * 3.7) +
        0.09 * Math.sin(theta * 2 + s * 1.1);

      const radius = Math.max(0.012, baseRadius * taper * (1 + axialWave + radialNodules));

      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      const vx = center.x + radius * (cosT * normal.x + sinT * binormal.x);
      const vy = center.y + radius * (cosT * normal.y + sinT * binormal.y);
      const vz = center.z + radius * (cosT * normal.z + sinT * binormal.z);

      positions.push(vx, vy, vz);
      uvs.push(t, v);
    }
  }

  // End pole vertex (closed, rounded tip)
  const endPoint = curve.getPointAt(1);
  positions.push(endPoint.x, endPoint.y, endPoint.z);
  uvs.push(1, 0.5);

  const ringStride = radialSegments + 1;
  const firstRingStart = 1;
  const lastRingIndex = tubularSegments - 2; // 0-based ring index among intermediate rings
  const lastRingStart = firstRingStart + lastRingIndex * ringStride;
  const endPoleIndex = firstRingStart + (tubularSegments - 1) * ringStride;

  // Cap start pole -> first ring
  for (let j = 0; j < radialSegments; j++) {
    indices.push(0, firstRingStart + j + 1, firstRingStart + j);
  }

  // Body quads between intermediate rings
  for (let r = 0; r < tubularSegments - 2; r++) {
    const rowA = firstRingStart + r * ringStride;
    const rowB = firstRingStart + (r + 1) * ringStride;
    for (let j = 0; j < radialSegments; j++) {
      const a = rowA + j;
      const b = rowB + j;
      const c = rowB + j + 1;
      const d = rowA + j + 1;

      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  // Cap last ring -> end pole
  for (let j = 0; j < radialSegments; j++) {
    indices.push(lastRingStart + j, lastRingStart + j + 1, endPoleIndex);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createCrispySpiceTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;

  // Albedo map: fried puffed cornmeal with crispy golden highlights & roasted masala speckles
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d');

  // Bump map: blistered puffed surface + spice micro-relief
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  if (aCtx && bCtx) {
    aCtx.fillStyle = '#E27D1E';
    aCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#7A7A7A';
    bCtx.fillRect(0, 0, size, size);

    // Puffed cornmeal blister blotches (#FFD073, #F4A938, #E27D1E)
    const goldenPalette = ['#FFD073', '#F4A938', '#E27D1E', '#F7B94B'];
    for (let i = 0; i < 420; i++) {
      const x = seededNoise(i, 1) * size;
      const y = seededNoise(i, 2) * size;
      const r = 3 + seededNoise(i, 3) * 11;
      const color = goldenPalette[Math.floor(seededNoise(i, 4) * goldenPalette.length)];

      aCtx.globalAlpha = 0.22 + seededNoise(i, 5) * 0.34;
      aCtx.fillStyle = color;
      aCtx.beginPath();
      aCtx.arc(x, y, r, 0, Math.PI * 2);
      aCtx.fill();

      const bVal = Math.floor(115 + seededNoise(i, 6) * 135);
      bCtx.globalAlpha = 0.3 + seededNoise(i, 7) * 0.35;
      bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bCtx.beginPath();
      bCtx.arc(x, y, r * 0.85, 0, Math.PI * 2);
      bCtx.fill();
    }

    // Crispy micro-dimples & toasted ridges
    for (let i = 0; i < 650; i++) {
      const x = seededNoise(i + 500, 1) * size;
      const y = seededNoise(i + 500, 2) * size;
      const r = 0.9 + seededNoise(i + 500, 3) * 2.4;
      const isHighlight = seededNoise(i + 500, 4) > 0.45;

      aCtx.globalAlpha = isHighlight ? 0.35 : 0.25;
      aCtx.fillStyle = isHighlight ? '#FFD073' : '#C86416';
      aCtx.beginPath();
      aCtx.arc(x, y, r, 0, Math.PI * 2);
      aCtx.fill();

      const bVal = isHighlight
        ? Math.floor(185 + seededNoise(i + 500, 5) * 70)
        : Math.floor(45 + seededNoise(i + 500, 5) * 65);
      bCtx.globalAlpha = 0.55;
      bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bCtx.beginPath();
      bCtx.arc(x, y, r, 0, Math.PI * 2);
      bCtx.fill();
    }

    // Fine roasted red/dark masala spice speckles (#9E2411, #4A1208)
    for (let i = 0; i < 950; i++) {
      const x = seededNoise(i + 1500, 1) * size;
      const y = seededNoise(i + 1500, 2) * size;
      const r = 0.55 + seededNoise(i + 1500, 3) * 1.65;
      const isDarkRoast = seededNoise(i + 1500, 4) > 0.58;

      aCtx.globalAlpha = 0.55 + seededNoise(i + 1500, 5) * 0.4;
      aCtx.fillStyle = isDarkRoast ? '#4A1208' : '#9E2411';
      aCtx.beginPath();
      aCtx.arc(x, y, r, 0, Math.PI * 2);
      aCtx.fill();

      bCtx.globalAlpha = 0.65;
      bCtx.fillStyle = '#EAEAEA';
      bCtx.beginPath();
      bCtx.arc(x, y, r * 0.9, 0, Math.PI * 2);
      bCtx.fill();
    }

    aCtx.globalAlpha = 1;
    bCtx.globalAlpha = 1;
  }

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 2);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 2);

  return { map, bumpMap };
}

function createPaniPuriShellGeometry(seed: number): THREE.BufferGeometry {
  const s = seed * 1.61;
  const hasTopOpening = seed % 2 === 1;

  // Half of the shells are hollow thin-walled puffed puris with a top opening;
  // the other half are slightly oblate puffed-globe whole puris.
  const profile = hasTopOpening
    ? [
        new THREE.Vector2(0.0, -0.36),
        new THREE.Vector2(0.16, -0.35),
        new THREE.Vector2(0.34, -0.29),
        new THREE.Vector2(0.49, -0.15),
        new THREE.Vector2(0.56, 0.02),
        new THREE.Vector2(0.52, 0.19),
        new THREE.Vector2(0.39, 0.31),
        new THREE.Vector2(0.27, 0.35),
        new THREE.Vector2(0.22, 0.33),
        new THREE.Vector2(0.24, 0.28),
        new THREE.Vector2(0.35, 0.23),
        new THREE.Vector2(0.45, 0.13),
        new THREE.Vector2(0.49, 0.0),
        new THREE.Vector2(0.42, -0.14),
        new THREE.Vector2(0.28, -0.24),
        new THREE.Vector2(0.14, -0.29),
        new THREE.Vector2(0.0, -0.3),
      ]
    : [
        new THREE.Vector2(0.0, -0.38),
        new THREE.Vector2(0.18, -0.365),
        new THREE.Vector2(0.36, -0.295),
        new THREE.Vector2(0.5, -0.16),
        new THREE.Vector2(0.56, 0.0),
        new THREE.Vector2(0.52, 0.17),
        new THREE.Vector2(0.38, 0.3),
        new THREE.Vector2(0.2, 0.365),
        new THREE.Vector2(0.0, 0.38),
      ];

  const geo = new THREE.LatheGeometry(profile, 40);
  const posAttr = geo.getAttribute('position');

  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vy = posAttr.getY(i);
    const vz = posAttr.getZ(i);
    const r = Math.hypot(vx, vz);

    if (r > 0.001) {
      const angle = Math.atan2(vz, vx);
      const radialMask = Math.min(1, r / 0.16);

      // Subtle fried-dough puffing & blister undulations across the crispy crust
      const puffWave =
        (0.042 * Math.sin(angle * 3 + vy * 6.5 + s) +
          0.026 * Math.cos(angle * 5 - vy * 10 + s * 1.9) +
          0.018 * Math.sin(angle * 8 + vy * 14 + s * 2.7)) *
        radialMask;

      const microBlister =
        0.014 * Math.sin(vx * 14 + vz * 12 + vy * 9 + s * 3.1) * radialMask;

      // Irregular crispy torn rim around the top opening for open puri shells
      let rimJaggedY = 0;
      let rimJaggedR = 0;
      if (hasTopOpening && vy > 0.2 && r > 0.18 && r < 0.36) {
        const rimWeight = THREE.MathUtils.clamp((vy - 0.2) / 0.15, 0, 1);
        rimJaggedY =
          (0.045 * Math.sin(angle * 5 + s * 1.4) +
            0.028 * Math.cos(angle * 9 - s * 2.3) +
            0.016 * Math.sin(angle * 13 + s * 3.1)) *
          rimWeight;
        rimJaggedR =
          (0.032 * Math.cos(angle * 4 - s * 1.7) +
            0.018 * Math.sin(angle * 7 + s * 2.9)) *
          rimWeight;
      }

      const radialFactor = 1 + puffWave + microBlister + rimJaggedR;
      posAttr.setXYZ(
        i,
        vx * radialFactor,
        vy + microBlister * 0.7 + rimJaggedY,
        vz * radialFactor,
      );
    }
  }

  posAttr.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function createPuriCrustTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  if (aCtx && bCtx) {
    aCtx.fillStyle = '#E39E3A';
    aCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#7E7E7E';
    bCtx.fillRect(0, 0, size, size);

    // Golden-fried semolina/wheat puri crust blotches (#F7CB73, #E39E3A, #C87822)
    const crustPalette = ['#F7CB73', '#E39E3A', '#C87822', '#F2BA5E'];
    for (let i = 0; i < 380; i++) {
      const x = seededNoise(i + 3000, 1) * size;
      const y = seededNoise(i + 3000, 2) * size;
      const r = 3.5 + seededNoise(i + 3000, 3) * 12;
      const color = crustPalette[Math.floor(seededNoise(i + 3000, 4) * crustPalette.length)];

      aCtx.globalAlpha = 0.22 + seededNoise(i + 3000, 5) * 0.3;
      aCtx.fillStyle = color;
      aCtx.beginPath();
      aCtx.arc(x, y, r, 0, Math.PI * 2);
      aCtx.fill();

      const bVal = Math.floor(110 + seededNoise(i + 3000, 6) * 135);
      bCtx.globalAlpha = 0.32 + seededNoise(i + 3000, 7) * 0.34;
      bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bCtx.beginPath();
      bCtx.arc(x, y, r * 0.88, 0, Math.PI * 2);
      bCtx.fill();
    }

    // Fine crispy fried-dough blistering & warm semolina highlights
    for (let i = 0; i < 760; i++) {
      const x = seededNoise(i + 4000, 1) * size;
      const y = seededNoise(i + 4000, 2) * size;
      const r = 0.8 + seededNoise(i + 4000, 3) * 2.5;
      const isHighlight = seededNoise(i + 4000, 4) > 0.42;

      aCtx.globalAlpha = isHighlight ? 0.42 : 0.28;
      aCtx.fillStyle = isHighlight ? '#F7CB73' : '#C87822';
      aCtx.beginPath();
      aCtx.arc(x, y, r, 0, Math.PI * 2);
      aCtx.fill();

      const bVal = isHighlight
        ? Math.floor(190 + seededNoise(i + 4000, 5) * 65)
        : Math.floor(48 + seededNoise(i + 4000, 5) * 60);
      bCtx.globalAlpha = 0.58;
      bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bCtx.beginPath();
      bCtx.arc(x, y, r, 0, Math.PI * 2);
      bCtx.fill();
    }

    // Subtle fine toasted suji/semolina grain specks
    for (let i = 0; i < 480; i++) {
      const x = seededNoise(i + 5000, 1) * size;
      const y = seededNoise(i + 5000, 2) * size;
      const r = 0.5 + seededNoise(i + 5000, 3) * 1.25;
      const isLightGrain = seededNoise(i + 5000, 4) > 0.55;

      aCtx.globalAlpha = 0.38 + seededNoise(i + 5000, 5) * 0.3;
      aCtx.fillStyle = isLightGrain ? '#FFE4A3' : '#A95D17';
      aCtx.beginPath();
      aCtx.arc(x, y, r, 0, Math.PI * 2);
      aCtx.fill();

      bCtx.globalAlpha = 0.5;
      bCtx.fillStyle = isLightGrain ? '#F0F0F0' : '#505050';
      bCtx.beginPath();
      bCtx.arc(x, y, r * 0.9, 0, Math.PI * 2);
      bCtx.fill();
    }

    aCtx.globalAlpha = 1;
    bCtx.globalAlpha = 1;
  }

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);

  return { map, bumpMap };
}

function createMintDropletGeometry(): THREE.BufferGeometry {
  const profile = [
    new THREE.Vector2(0.0, -0.58),
    new THREE.Vector2(0.28, -0.53),
    new THREE.Vector2(0.48, -0.34),
    new THREE.Vector2(0.52, -0.06),
    new THREE.Vector2(0.42, 0.24),
    new THREE.Vector2(0.24, 0.52),
    new THREE.Vector2(0.09, 0.76),
    new THREE.Vector2(0.0, 0.9),
  ];
  const geo = new THREE.LatheGeometry(profile, 20);
  geo.computeVertexNormals();
  return geo;
}

function createCrispyPipeGeometry(seed: number): THREE.BufferGeometry {
  const s = seed * 1.53;
  // Short hollow cylindrical puffed tube with rounded crispy outer/inner walls
  const profile = [
    new THREE.Vector2(0.16, -0.5),
    new THREE.Vector2(0.21, -0.54),
    new THREE.Vector2(0.26, -0.5),
    new THREE.Vector2(0.28, -0.32),
    new THREE.Vector2(0.285, 0.0),
    new THREE.Vector2(0.28, 0.32),
    new THREE.Vector2(0.26, 0.5),
    new THREE.Vector2(0.21, 0.54),
    new THREE.Vector2(0.16, 0.5),
    new THREE.Vector2(0.155, 0.25),
    new THREE.Vector2(0.155, -0.25),
    new THREE.Vector2(0.16, -0.5),
  ];

  const geo = new THREE.LatheGeometry(profile, 32);
  const posAttr = geo.getAttribute('position');

  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vy = posAttr.getY(i);
    const vz = posAttr.getZ(i);
    const r = Math.hypot(vx, vz);

    if (r > 0.001) {
      const angle = Math.atan2(vz, vx);
      const puffWave =
        0.036 * Math.sin(angle * 4 + vy * 7.5 + s) +
        0.022 * Math.cos(angle * 6 - vy * 11 + s * 1.8) +
        0.015 * Math.sin(vy * 9 + s * 2.4);

      const blister =
        0.014 * Math.sin(vx * 14 + vz * 12 + vy * 10 + s * 3.1);

      const radialFactor = 1 + puffWave + blister;
      posAttr.setXYZ(i, vx * radialFactor, vy + blister * 0.55, vz * radialFactor);
    }
  }

  posAttr.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function createNoodleStickGeometry(seed: number): THREE.BufferGeometry {
  const s = seed * 1.31;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.62, -0.05 * Math.sin(s), 0.03 * Math.cos(s)),
    new THREE.Vector3(-0.2, 0.06 * Math.cos(s + 0.7), -0.04 * Math.sin(s + 0.4)),
    new THREE.Vector3(0.22, -0.04 * Math.sin(s + 1.4), 0.05 * Math.cos(s + 0.9)),
    new THREE.Vector3(0.62, 0.05 * Math.cos(s + 2.1), -0.03 * Math.sin(s + 1.5)),
  ]);

  const tubularSegments = 28;
  const radialSegments = 12;
  const baseRadius = 0.072;
  const frames = curve.computeFrenetFrames(tubularSegments, false);

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const startPoint = curve.getPointAt(0);
  positions.push(startPoint.x, startPoint.y, startPoint.z);
  uvs.push(0, 0.5);

  for (let i = 1; i < tubularSegments; i++) {
    const t = i / tubularSegments;
    const center = curve.getPointAt(t);
    const normal = frames.normals[i];
    const binormal = frames.binormals[i];
    const endRound = Math.min(1, Math.sin(Math.PI * t) / 0.18);
    const taper = Math.pow(endRound, 0.35);

    for (let j = 0; j <= radialSegments; j++) {
      const v = j / radialSegments;
      const theta = v * Math.PI * 2;
      const micro = 0.08 * Math.sin(theta * 3 + t * 14 + s);
      const radius = Math.max(0.008, baseRadius * taper * (1 + micro));
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      positions.push(
        center.x + radius * (cosT * normal.x + sinT * binormal.x),
        center.y + radius * (cosT * normal.y + sinT * binormal.y),
        center.z + radius * (cosT * normal.z + sinT * binormal.z),
      );
      uvs.push(t, v);
    }
  }

  const endPoint = curve.getPointAt(1);
  positions.push(endPoint.x, endPoint.y, endPoint.z);
  uvs.push(1, 0.5);

  const ringStride = radialSegments + 1;
  const firstRingStart = 1;
  const lastRingStart = firstRingStart + (tubularSegments - 2) * ringStride;
  const endPoleIndex = firstRingStart + (tubularSegments - 1) * ringStride;

  for (let j = 0; j < radialSegments; j++) {
    indices.push(0, firstRingStart + j + 1, firstRingStart + j);
  }
  for (let r = 0; r < tubularSegments - 2; r++) {
    const rowA = firstRingStart + r * ringStride;
    const rowB = firstRingStart + (r + 1) * ringStride;
    for (let j = 0; j < radialSegments; j++) {
      const a = rowA + j;
      const b = rowB + j;
      const c = rowB + j + 1;
      const d = rowA + j + 1;
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }
  for (let j = 0; j < radialSegments; j++) {
    indices.push(lastRingStart + j, lastRingStart + j + 1, endPoleIndex);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createKarecheWheelGeometry(seed: number): THREE.BufferGeometry {
  const s = seed * 1.19;
  const outerRadius = 0.5;
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerRadius, 0, Math.PI * 2, false);

  const spokeCount = 6;
  const innerR = 0.14;
  const outerHoleR = 0.4;
  const halfGapAngle = (Math.PI / spokeCount) * 0.56;

  for (let k = 0; k < spokeCount; k++) {
    const centerAngle = (k / spokeCount) * Math.PI * 2;
    const a1 = centerAngle - halfGapAngle;
    const a2 = centerAngle + halfGapAngle;
    const hole = new THREE.Path();
    hole.moveTo(Math.cos(a1) * innerR, Math.sin(a1) * innerR);
    hole.absarc(0, 0, outerHoleR, a1, a2, false);
    hole.absarc(0, 0, innerR, a2, a1, true);
    shape.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.11,
    bevelEnabled: true,
    bevelThickness: 0.028,
    bevelSize: 0.024,
    bevelSegments: 3,
    curveSegments: 20,
  });
  geo.center();

  const posAttr = geo.getAttribute('position');
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vy = posAttr.getY(i);
    const vz = posAttr.getZ(i);
    const puff = 0.012 * Math.sin(vx * 11 + vy * 13 + s);
    posAttr.setXYZ(i, vx + puff * 0.4, vy + puff * 0.4, vz + puff);
  }
  posAttr.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function createMoongDalGeometry(seed: number): THREE.BufferGeometry {
  const s = seed * 1.51;
  const geo = new THREE.SphereGeometry(0.16, 18, 14);
  const posAttr = geo.getAttribute('position');

  for (let i = 0; i < posAttr.count; i++) {
    let vx = posAttr.getX(i) * 1.18;
    let vy = posAttr.getY(i) * 0.54;
    let vz = posAttr.getZ(i) * 0.86;
    if (vy < 0) {
      vy *= 0.45;
    }
    const blister = 0.008 * Math.sin(vx * 18 + vz * 16 + s);
    vx += blister;
    vz += blister * 0.8;
    posAttr.setXYZ(i, vx, vy, vz);
  }

  posAttr.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

interface LazySnackAssetCache {
  crispyTextures?: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture };
  puriTextures?: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture };
  dropletGeometry?: THREE.BufferGeometry;
  snackCurls?: SnackPieceConfig[];
  katoriCups?: SnackPieceConfig[];
  puriShells?: SnackPieceConfig[];
  pipeSnacks?: SnackPieceConfig[];
  noodleSticks?: SnackPieceConfig[];
  karecheWheels?: SnackPieceConfig[];
  moongDalLentils?: SnackPieceConfig[];
}

const MINT_DROPLETS = [
  { pos: [-0.1, 0.85, -1.1] as [number, number, number], rot: [0.18, 0.1, -0.2] as [number, number, number], scale: 0.095, color: '#4CC468' },
  { pos: [2.45, 1.35, -1.6] as [number, number, number], rot: [-0.15, 0.25, 0.14] as [number, number, number], scale: 0.115, color: '#2BA84A' },
  { pos: [2.85, 0.55, 0.75] as [number, number, number], rot: [0.22, -0.18, 0.12] as [number, number, number], scale: 0.072, color: '#4CC468' },
  { pos: [0.28, -0.95, 0.88] as [number, number, number], rot: [-0.12, 0.3, -0.16] as [number, number, number], scale: 0.068, color: '#2BA84A' },
  { pos: [1.95, -1.45, -0.55] as [number, number, number], rot: [0.14, -0.22, 0.2] as [number, number, number], scale: 0.105, color: '#4CC468' },
  { pos: [0.85, 1.48, 0.42] as [number, number, number], rot: [-0.2, 0.15, -0.1] as [number, number, number], scale: 0.062, color: '#2BA84A' },
  { pos: [2.72, -0.35, -1.85] as [number, number, number], rot: [0.1, 0.28, 0.18] as [number, number, number], scale: 0.12, color: '#4CC468' },
  { pos: [1.55, 0.65, 1.15] as [number, number, number], rot: [-0.16, -0.12, 0.22] as [number, number, number], scale: 0.06, color: '#2BA84A' },
  { pos: [-0.32, -0.28, -0.45] as [number, number, number], rot: [0.24, 0.16, -0.14] as [number, number, number], scale: 0.084, color: '#4CC468' },
];

function ensureSlideAssets(cache: LazySnackAssetCache, slideIndex: number): LazySnackAssetCache {
  const ensureCrispy = () => {
    if (!cache.crispyTextures) {
      cache.crispyTextures = createCrispySpiceTextures();
    }
    return cache.crispyTextures;
  };
  const ensurePuri = () => {
    if (!cache.puriTextures) {
      cache.puriTextures = createPuriCrustTextures();
    }
    return cache.puriTextures;
  };

  switch (slideIndex) {
    case 0:
      ensureCrispy();
      if (!cache.snackCurls) {
        cache.snackCurls = [
          { pos: [-0.38, 1.52, -1.9], rot: [0.45, 0.72, 0.28], scale: 0.82, tint: '#FFF7EA', geometry: createKnobblyCurlGeometry(1) },
          { pos: [2.88, 1.58, -2.4], rot: [0.85, -0.4, 0.32], scale: 0.92, tint: '#FFFFFF', geometry: createKnobblyCurlGeometry(2) },
          { pos: [3.08, -1.32, -1.35], rot: [-0.35, 0.25, 0.82], scale: 0.78, tint: '#FFEAD0', geometry: createKnobblyCurlGeometry(3) },
          { pos: [-0.24, -1.58, 0.58], rot: [0.25, -0.65, -0.45], scale: 0.64, tint: '#FFFFFF', geometry: createKnobblyCurlGeometry(4) },
          { pos: [2.48, 0.16, 1.35], rot: [-0.55, 0.45, 0.55], scale: 0.56, tint: '#FFF2DC', geometry: createKnobblyCurlGeometry(5) },
          { pos: [1.38, 1.98, -0.68], rot: [0.62, 0.3, -0.42], scale: 0.7, tint: '#FFE7C8', geometry: createKnobblyCurlGeometry(6) },
          { pos: [0.65, -1.92, -1.15], rot: [-0.42, -0.52, 0.36], scale: 0.74, tint: '#FFF5E4', geometry: createKnobblyCurlGeometry(7) },
        ];
      }
      break;
    case 1:
      ensureCrispy();
      if (!cache.katoriCups) {
        cache.katoriCups = [
          { pos: [-0.36, 1.48, -1.85], rot: [0.68, 0.42, 0.24], scale: 0.72, tint: '#FFF3DF', geometry: createKatoriCupGeometry(1) },
          { pos: [2.92, 1.52, -2.4], rot: [-0.52, 0.65, -0.32], scale: 0.84, tint: '#FFFFFF', geometry: createKatoriCupGeometry(2) },
          { pos: [3.04, -1.36, -1.3], rot: [0.42, -0.58, 0.68], scale: 0.76, tint: '#FFE7C2', geometry: createKatoriCupGeometry(3) },
          { pos: [-0.26, -1.56, 0.62], rot: [0.35, -0.45, -0.48], scale: 0.6, tint: '#FFF8EB', geometry: createKatoriCupGeometry(4) },
          { pos: [2.52, 0.18, 1.35], rot: [-0.62, 0.38, 0.44], scale: 0.54, tint: '#FFEFD4', geometry: createKatoriCupGeometry(5) },
          { pos: [1.34, 1.94, -0.72], rot: [0.58, 0.28, -0.38], scale: 0.66, tint: '#FFE4B8', geometry: createKatoriCupGeometry(6) },
          { pos: [0.62, -1.88, -1.18], rot: [-0.46, -0.5, 0.34], scale: 0.7, tint: '#FFF5E2', geometry: createKatoriCupGeometry(7) },
        ];
      }
      break;
    case 2:
      ensurePuri();
      if (!cache.dropletGeometry) {
        cache.dropletGeometry = createMintDropletGeometry();
      }
      if (!cache.puriShells) {
        cache.puriShells = [
          { pos: [-0.36, 1.5, -1.85], rot: [0.64, 0.45, 0.3], scale: 0.46, tint: '#FFF6E5', geometry: createPaniPuriShellGeometry(1) },
          { pos: [2.92, 1.54, -2.4], rot: [-0.46, 0.62, -0.28], scale: 0.56, tint: '#FFFFFF', geometry: createPaniPuriShellGeometry(2) },
          { pos: [3.08, -1.32, -1.32], rot: [0.42, -0.52, 0.64], scale: 0.48, tint: '#FFEBC8', geometry: createPaniPuriShellGeometry(3) },
          { pos: [-0.26, -1.56, 0.62], rot: [0.34, -0.44, -0.46], scale: 0.36, tint: '#FFF9EE', geometry: createPaniPuriShellGeometry(4) },
          { pos: [2.52, 0.18, 1.35], rot: [-0.58, 0.36, 0.44], scale: 0.3, tint: '#FFF1D6', geometry: createPaniPuriShellGeometry(5) },
          { pos: [1.34, 1.96, -0.72], rot: [0.54, 0.28, -0.38], scale: 0.42, tint: '#FFE7BF', geometry: createPaniPuriShellGeometry(6) },
          { pos: [0.62, -1.9, -1.16], rot: [-0.42, -0.48, 0.34], scale: 0.44, tint: '#FFF5E2', geometry: createPaniPuriShellGeometry(7) },
          { pos: [2.32, -0.68, -2.1], rot: [0.38, 0.72, -0.22], scale: 0.52, tint: '#FFEED0', geometry: createPaniPuriShellGeometry(8) },
        ];
      }
      break;
    case 3:
      ensureCrispy();
      if (!cache.pipeSnacks) {
        cache.pipeSnacks = [
          { pos: [-0.38, 1.48, -1.85], rot: [0.58, 0.42, 0.34], scale: 0.48, tint: '#FFD6B0', geometry: createCrispyPipeGeometry(1) },
          { pos: [2.9, 1.54, -2.4], rot: [-0.46, 0.65, -0.32], scale: 0.56, tint: '#FFC9A2', geometry: createCrispyPipeGeometry(2) },
          { pos: [3.06, -1.34, -1.32], rot: [0.42, -0.54, 0.68], scale: 0.46, tint: '#FFE0C2', geometry: createCrispyPipeGeometry(3) },
          { pos: [-0.26, -1.54, 0.62], rot: [0.36, -0.42, -0.48], scale: 0.38, tint: '#FFD3AC', geometry: createCrispyPipeGeometry(4) },
          { pos: [2.5, 0.16, 1.35], rot: [-0.56, 0.38, 0.46], scale: 0.34, tint: '#FFE4C8', geometry: createCrispyPipeGeometry(5) },
          { pos: [1.34, 1.94, -0.72], rot: [0.54, 0.3, -0.38], scale: 0.44, tint: '#FFC79E', geometry: createCrispyPipeGeometry(6) },
          { pos: [0.62, -1.88, -1.16], rot: [-0.42, -0.48, 0.34], scale: 0.45, tint: '#FFD9B6', geometry: createCrispyPipeGeometry(7) },
          { pos: [2.3, -0.66, -2.1], rot: [0.38, 0.72, -0.22], scale: 0.52, tint: '#FFCEA8', geometry: createCrispyPipeGeometry(8) },
        ];
      }
      break;
    case 5:
      ensureCrispy();
      if (!cache.noodleSticks) {
        cache.noodleSticks = [
          { pos: [-0.34, 1.52, -1.85], rot: [0.42, 0.56, 0.38], scale: 0.72, tint: '#FFE39E', geometry: createNoodleStickGeometry(1) },
          { pos: [2.88, 1.56, -2.35], rot: [-0.38, 0.48, -0.34], scale: 0.82, tint: '#FFD982', geometry: createNoodleStickGeometry(2) },
          { pos: [3.04, -1.3, -1.3], rot: [0.36, -0.52, 0.62], scale: 0.74, tint: '#FFECA8', geometry: createNoodleStickGeometry(3) },
          { pos: [-0.24, -1.52, 0.64], rot: [0.28, -0.4, -0.44], scale: 0.58, tint: '#FFE096', geometry: createNoodleStickGeometry(4) },
          { pos: [2.52, 0.18, 1.32], rot: [-0.48, 0.34, 0.42], scale: 0.52, tint: '#FFF0B8', geometry: createNoodleStickGeometry(5) },
          { pos: [1.34, 1.94, -0.74], rot: [0.52, 0.28, -0.36], scale: 0.66, tint: '#FFD678', geometry: createNoodleStickGeometry(6) },
          { pos: [0.64, -1.86, -1.16], rot: [-0.4, -0.46, 0.32], scale: 0.68, tint: '#FFE6A2', geometry: createNoodleStickGeometry(7) },
          { pos: [2.32, -0.68, -2.05], rot: [0.34, 0.68, -0.22], scale: 0.76, tint: '#FFDC8C', geometry: createNoodleStickGeometry(8) },
        ];
      }
      break;
    case 7:
      ensureCrispy();
      if (!cache.karecheWheels) {
        cache.karecheWheels = [
          { pos: [-0.36, 1.48, -1.85], rot: [0.58, 0.44, 0.26], scale: 0.64, tint: '#FFE1A8', geometry: createKarecheWheelGeometry(1) },
          { pos: [2.9, 1.54, -2.4], rot: [-0.48, 0.62, -0.3], scale: 0.74, tint: '#FFD594', geometry: createKarecheWheelGeometry(2) },
          { pos: [3.06, -1.34, -1.32], rot: [0.42, -0.54, 0.66], scale: 0.66, tint: '#FFE8BC', geometry: createKarecheWheelGeometry(3) },
          { pos: [-0.26, -1.54, 0.62], rot: [0.36, -0.42, -0.48], scale: 0.52, tint: '#FFDCB0', geometry: createKarecheWheelGeometry(4) },
          { pos: [2.5, 0.16, 1.35], rot: [-0.56, 0.38, 0.46], scale: 0.46, tint: '#FFEBD0', geometry: createKarecheWheelGeometry(5) },
          { pos: [1.34, 1.94, -0.72], rot: [0.54, 0.3, -0.38], scale: 0.58, tint: '#FFD08A', geometry: createKarecheWheelGeometry(6) },
          { pos: [0.62, -1.88, -1.16], rot: [-0.42, -0.48, 0.34], scale: 0.6, tint: '#FFE2B4', geometry: createKarecheWheelGeometry(7) },
        ];
      }
      break;
    case 8:
      ensurePuri();
      if (!cache.moongDalLentils) {
        cache.moongDalLentils = [
          { pos: [-0.32, 1.44, -1.75], rot: [0.5, 0.42, 0.28], scale: 0.42, tint: '#FFE680', geometry: createMoongDalGeometry(1) },
          { pos: [2.84, 1.5, -2.25], rot: [-0.42, 0.58, -0.26], scale: 0.48, tint: '#FFDF6B', geometry: createMoongDalGeometry(2) },
          { pos: [2.98, -1.28, -1.25], rot: [0.38, -0.48, 0.58], scale: 0.4, tint: '#FFEC99', geometry: createMoongDalGeometry(3) },
          { pos: [-0.24, -1.48, 0.68], rot: [0.32, -0.38, -0.42], scale: 0.32, tint: '#FFE375', geometry: createMoongDalGeometry(4) },
          { pos: [2.46, 0.2, 1.38], rot: [-0.52, 0.34, 0.4], scale: 0.28, tint: '#FFF0AA', geometry: createMoongDalGeometry(5) },
          { pos: [1.3, 1.88, -0.68], rot: [0.48, 0.26, -0.34], scale: 0.36, tint: '#FFDC60', geometry: createMoongDalGeometry(6) },
          { pos: [0.6, -1.82, -1.12], rot: [-0.38, -0.44, 0.3], scale: 0.38, tint: '#FFE888', geometry: createMoongDalGeometry(7) },
          { pos: [2.26, -0.62, -1.95], rot: [0.34, 0.66, -0.2], scale: 0.44, tint: '#FFE170', geometry: createMoongDalGeometry(8) },
          { pos: [0.88, 1.24, 0.92], rot: [-0.24, 0.48, 0.18], scale: 0.26, tint: '#FFEE9E', geometry: createMoongDalGeometry(9) },
        ];
      }
      break;
  }
  return cache;
}

function AtmosphericScene({
  activeSlide,
  pointerRef,
  scrollProgressRef,
  isMobile,
}: {
  activeSlide: number;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollProgressRef: React.MutableRefObject<number>;
  isMobile: boolean;
}) {
  const pointsRef = useRef<THREE.Points>(null);
  const snackGroupRef = useRef<THREE.Group>(null);
  const katoriGroupRef = useRef<THREE.Group>(null);
  const puriGroupRef = useRef<THREE.Group>(null);
  const dropletGroupRef = useRef<THREE.Group>(null);
  const pipeGroupRef = useRef<THREE.Group>(null);
  const noodleGroupRef = useRef<THREE.Group>(null);
  const karecheGroupRef = useRef<THREE.Group>(null);
  const moongDalGroupRef = useRef<THREE.Group>(null);
  const slideBlendRef = useRef(THREE.MathUtils.clamp(activeSlide, 0, 8));
  const assetCacheRef = useRef<LazySnackAssetCache>({});

  const particleCount = isMobile ? 32 : 95;
  const stageCenterX = isMobile ? 0 : 1.1;

  const { geometry, material } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const scales = new Float32Array(particleCount);
    const phases = new Float32Array(particleCount);
    const mixes = new Float32Array(particleCount);
    const softness = new Float32Array(particleCount);
    const opacities = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      const tierRoll = Math.random();

      if (tierRoll < 0.34) {
        // Background atmospheric masala dust across the full canvas (z: -4.5 to -1.5)
        positions[i * 3] = (Math.random() - 0.5) * 16;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
        positions[i * 3 + 2] = -4.5 + Math.random() * 3.0;
        scales[i] = Math.random() * 0.55 + 0.25;
        mixes[i] = Math.random() * 0.38;
        softness[i] = 1.9;
        opacities[i] = 0.45;
      } else if (tierRoll < 0.84) {
        // Concentrated golden masala dust & warm spice embers biased around the product stage
        const gaussianX = (Math.random() + Math.random() - 1) * 3.2;
        const gaussianY = (Math.random() + Math.random() - 1) * 2.9;
        positions[i * 3] = stageCenterX + gaussianX;
        positions[i * 3 + 1] = gaussianY;
        positions[i * 3 + 2] = -1.6 + Math.random() * 2.2;
        scales[i] = Math.random() * 0.95 + 0.45;
        mixes[i] = Math.random() * 0.52;
        softness[i] = 1.55;
        opacities[i] = 0.82;
      } else {
        // Foreground warm bokeh motes around the product stage (z: +0.5 to +2.2)
        const gaussianX = (Math.random() + Math.random() - 1) * 3.6;
        positions[i * 3] = stageCenterX + gaussianX;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 6.4;
        positions[i * 3 + 2] = 0.5 + Math.random() * 1.7;
        scales[i] = Math.random() * 1.5 + 0.95;
        mixes[i] = Math.random() * 0.22;
        softness[i] = 1.15;
        opacities[i] = 0.38;
      }

      phases[i] = Math.random() * Math.PI * 2;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aMix', new THREE.BufferAttribute(mixes, 1));
    geo.setAttribute('aSoftness', new THREE.BufferAttribute(softness, 1));
    geo.setAttribute('aOpacity', new THREE.BufferAttribute(opacities, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.5) },
        uColorGold: { value: GOLD_COLOR.clone() },
        uColorAccent: { value: SLIDE_ACCENTS[0].clone() },
      },
    });

    return { geometry: geo, material: mat };
  }, [particleCount, stageCenterX]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  const snackAssets = useMemo(
    () => ensureSlideAssets(assetCacheRef.current, activeSlide),
    [activeSlide],
  );

  useEffect(() => {
    const cache = assetCacheRef.current;
    return () => {
      cache.crispyTextures?.map.dispose();
      cache.crispyTextures?.bumpMap.dispose();
      cache.puriTextures?.map.dispose();
      cache.puriTextures?.bumpMap.dispose();
      cache.dropletGeometry?.dispose();
      cache.snackCurls?.forEach((item) => item.geometry.dispose());
      cache.katoriCups?.forEach((item) => item.geometry.dispose());
      cache.puriShells?.forEach((item) => item.geometry.dispose());
      cache.pipeSnacks?.forEach((item) => item.geometry.dispose());
      cache.noodleSticks?.forEach((item) => item.geometry.dispose());
      cache.karecheWheels?.forEach((item) => item.geometry.dispose());
      cache.moongDalLentils?.forEach((item) => item.geometry.dispose());
    };
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const elapsed = state.clock.elapsedTime;

    // Smooth 9-way slide transition blend (0..8)
    const targetBlend = THREE.MathUtils.clamp(activeSlide, 0, 8);
    slideBlendRef.current = THREE.MathUtils.lerp(slideBlendRef.current, targetBlend, dt * 3.2);
    const blend = slideBlendRef.current;

    // Update particle shader uniforms
    material.uniforms.uTime.value = elapsed;
    const lowerIdx = Math.min(SLIDE_ACCENTS.length - 1, Math.floor(blend));
    const upperIdx = Math.min(SLIDE_ACCENTS.length - 1, lowerIdx + 1);
    const frac = blend - lowerIdx;
    material.uniforms.uColorAccent.value
      .copy(SLIDE_ACCENTS[lowerIdx])
      .lerp(SLIDE_ACCENTS[upperIdx], frac);

    // Subtle mouse-driven camera parallax + ScrollTrigger camera dolly zoom (z: 6 -> 4.35)
    const targetCamX = pointerRef.current.x * 0.38;
    const targetCamY = pointerRef.current.y * 0.24;
    const progress = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
    const targetCamZ = THREE.MathUtils.lerp(6, 4.35, progress);

    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetCamX, dt * 3.5);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetCamY, dt * 3.5);
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetCamZ, dt * 4.5);
    state.camera.lookAt(0, 0, 0);

    if (pointsRef.current) {
      pointsRef.current.rotation.y = elapsed * 0.02;
    }

    // Animate Slide 1 sculpted 3D spiced snack curls
    if (snackGroupRef.current && snackAssets.snackCurls) {
      const snackVis = Math.max(0, 1 - blend * 1.4);
      snackGroupRef.current.visible = snackVis > 0.01;
      if (snackGroupRef.current.visible) {
        snackGroupRef.current.position.x = isMobile ? -1.05 : 0;
        snackGroupRef.current.children.forEach((child, idx) => {
          const mesh = child as THREE.Mesh;
          const cfg = snackAssets.snackCurls![idx];
          mesh.position.y = cfg.pos[1] + Math.sin(elapsed * 0.68 + idx * 1.7) * 0.18;
          mesh.rotation.x = cfg.rot[0] + elapsed * 0.16 * (idx % 2 === 0 ? 1 : -1);
          mesh.rotation.y = cfg.rot[1] + elapsed * 0.2;
          mesh.scale.setScalar(cfg.scale * (0.72 + 0.28 * snackVis));
          const mat = mesh.material as THREE.MeshStandardMaterial;
          mat.opacity = 0.92 * snackVis;
        });
      }
    }

    // Animate Slide 2 sculpted 3D puffed katori cups
    if (katoriGroupRef.current && snackAssets.katoriCups) {
      const katoriVis = Math.max(0, 1 - Math.abs(blend - 1) * 1.4);
      katoriGroupRef.current.visible = katoriVis > 0.01;
      if (katoriGroupRef.current.visible) {
        katoriGroupRef.current.position.x = isMobile ? -1.05 : 0;
        katoriGroupRef.current.children.forEach((child, idx) => {
          const mesh = child as THREE.Mesh;
          const cfg = snackAssets.katoriCups![idx];
          mesh.position.y = cfg.pos[1] + Math.cos(elapsed * 0.65 + idx * 1.9) * 0.17;
          mesh.rotation.x = cfg.rot[0] + Math.sin(elapsed * 0.32 + idx) * 0.25;
          mesh.rotation.y = cfg.rot[1] + elapsed * 0.22 * (idx % 2 === 0 ? 1 : -1);
          mesh.scale.setScalar(cfg.scale * (0.72 + 0.28 * katoriVis));
          const mat = mesh.material as THREE.MeshStandardMaterial;
          mat.opacity = 0.92 * katoriVis;
        });
      }
    }

    // Animate Slide 3 sculpted 3D golden Pani Puri shells & subtle mint-water droplets
    const puriVis = Math.max(0, 1 - Math.abs(blend - 2) * 1.4);
    if (puriGroupRef.current && snackAssets.puriShells) {
      puriGroupRef.current.visible = puriVis > 0.01;
      if (puriGroupRef.current.visible) {
        puriGroupRef.current.position.x = isMobile ? -1.05 : 0;
        puriGroupRef.current.children.forEach((child, idx) => {
          const mesh = child as THREE.Mesh;
          const cfg = snackAssets.puriShells![idx];
          mesh.position.y = cfg.pos[1] + Math.sin(elapsed * 0.62 + idx * 1.85) * 0.17;
          mesh.rotation.x = cfg.rot[0] + Math.sin(elapsed * 0.34 + idx) * 0.22;
          mesh.rotation.y = cfg.rot[1] + elapsed * 0.2 * (idx % 2 === 0 ? 1 : -1);
          mesh.rotation.z = cfg.rot[2] + Math.cos(elapsed * 0.36 + idx * 1.2) * 0.14;
          mesh.scale.setScalar(cfg.scale * (0.72 + 0.28 * puriVis));
          const mat = mesh.material as THREE.MeshStandardMaterial;
          mat.opacity = 0.94 * puriVis;
        });
      }
    }

    if (dropletGroupRef.current && snackAssets.dropletGeometry) {
      dropletGroupRef.current.visible = puriVis > 0.01;
      if (dropletGroupRef.current.visible) {
        dropletGroupRef.current.position.x = isMobile ? -1.05 : 0;
        dropletGroupRef.current.children.forEach((child, idx) => {
          const mesh = child as THREE.Mesh;
          const cfg = MINT_DROPLETS[idx];
          mesh.position.y = cfg.pos[1] + Math.sin(elapsed * 0.85 + idx * 2.1) * 0.14;
          mesh.position.x = cfg.pos[0] + Math.cos(elapsed * 0.55 + idx * 1.4) * 0.06;
          mesh.rotation.z = cfg.rot[2] + Math.sin(elapsed * 0.6 + idx) * 0.12;
          mesh.scale.setScalar(cfg.scale * (0.72 + 0.28 * puriVis));
          const mat = mesh.material as THREE.MeshStandardMaterial;
          mat.opacity = 0.68 * puriVis;
        });
      }
    }

    // Animate Slide 4 sculpted 3D hollow crispy Kashmir Masala pipe snacks
    const pipeVis = Math.max(0, 1 - Math.abs(blend - 3) * 1.4);
    if (pipeGroupRef.current && snackAssets.pipeSnacks) {
      pipeGroupRef.current.visible = pipeVis > 0.01;
      if (pipeGroupRef.current.visible) {
        pipeGroupRef.current.position.x = isMobile ? -1.05 : 0;
        pipeGroupRef.current.children.forEach((child, idx) => {
          const mesh = child as THREE.Mesh;
          const cfg = snackAssets.pipeSnacks![idx];
          mesh.position.y = cfg.pos[1] + Math.sin(elapsed * 0.64 + idx * 1.75) * 0.17;
          mesh.rotation.x = cfg.rot[0] + elapsed * 0.16 * (idx % 2 === 0 ? 1 : -1);
          mesh.rotation.y = cfg.rot[1] + elapsed * 0.22 * (idx % 2 === 0 ? -1 : 1);
          mesh.rotation.z = cfg.rot[2] + Math.cos(elapsed * 0.34 + idx * 1.1) * 0.14;
          mesh.scale.setScalar(cfg.scale * (0.72 + 0.28 * pipeVis));
          const mat = mesh.material as THREE.MeshStandardMaterial;
          mat.opacity = 0.94 * pipeVis;
        });
      }
    }

    // Animate Slide 6 sculpted 3D crispy masala noodle sticks
    const noodleVis = Math.max(0, 1 - Math.abs(blend - 5) * 1.4);
    if (noodleGroupRef.current && snackAssets.noodleSticks) {
      noodleGroupRef.current.visible = noodleVis > 0.01;
      if (noodleGroupRef.current.visible) {
        noodleGroupRef.current.position.x = isMobile ? -1.05 : 0;
        noodleGroupRef.current.children.forEach((child, idx) => {
          const mesh = child as THREE.Mesh;
          const cfg = snackAssets.noodleSticks![idx];
          mesh.position.y = cfg.pos[1] + Math.sin(elapsed * 0.66 + idx * 1.65) * 0.16;
          mesh.rotation.x = cfg.rot[0] + elapsed * 0.14 * (idx % 2 === 0 ? 1 : -1);
          mesh.rotation.y = cfg.rot[1] + elapsed * 0.18 * (idx % 2 === 0 ? -1 : 1);
          mesh.rotation.z = cfg.rot[2] + Math.sin(elapsed * 0.3 + idx) * 0.12;
          mesh.scale.setScalar(cfg.scale * (0.72 + 0.28 * noodleVis));
          const mat = mesh.material as THREE.MeshStandardMaterial;
          mat.opacity = 0.94 * noodleVis;
        });
      }
    }

    // Animate Slide 8 sculpted 3D 6-spoke golden Kareche wheel snacks
    const karecheVis = Math.max(0, 1 - Math.abs(blend - 7) * 1.4);
    if (karecheGroupRef.current && snackAssets.karecheWheels) {
      karecheGroupRef.current.visible = karecheVis > 0.01;
      if (karecheGroupRef.current.visible) {
        karecheGroupRef.current.position.x = isMobile ? -1.05 : 0;
        karecheGroupRef.current.children.forEach((child, idx) => {
          const mesh = child as THREE.Mesh;
          const cfg = snackAssets.karecheWheels![idx];
          mesh.position.y = cfg.pos[1] + Math.cos(elapsed * 0.62 + idx * 1.8) * 0.17;
          mesh.rotation.x = cfg.rot[0] + Math.sin(elapsed * 0.34 + idx) * 0.22;
          mesh.rotation.y = cfg.rot[1] + elapsed * 0.22 * (idx % 2 === 0 ? 1 : -1);
          mesh.rotation.z = cfg.rot[2] + elapsed * 0.12 * (idx % 2 === 0 ? -1 : 1);
          mesh.scale.setScalar(cfg.scale * (0.72 + 0.28 * karecheVis));
          const mat = mesh.material as THREE.MeshStandardMaterial;
          mat.opacity = 0.94 * karecheVis;
        });
      }
    }

    // Animate Slide 9 sculpted 3D golden split moong dal lentils
    const moongVis = Math.max(0, 1 - Math.abs(blend - 8) * 1.4);
    if (moongDalGroupRef.current && snackAssets.moongDalLentils) {
      moongDalGroupRef.current.visible = moongVis > 0.01;
      if (moongDalGroupRef.current.visible) {
        moongDalGroupRef.current.position.x = isMobile ? -1.05 : 0;
        moongDalGroupRef.current.children.forEach((child, idx) => {
          const mesh = child as THREE.Mesh;
          const cfg = snackAssets.moongDalLentils![idx];
          mesh.position.y = cfg.pos[1] + Math.sin(elapsed * 0.72 + idx * 1.95) * 0.15;
          mesh.rotation.x = cfg.rot[0] + elapsed * 0.2 * (idx % 2 === 0 ? 1 : -1);
          mesh.rotation.y = cfg.rot[1] + elapsed * 0.25;
          mesh.rotation.z = cfg.rot[2] + Math.cos(elapsed * 0.4 + idx) * 0.15;
          mesh.scale.setScalar(cfg.scale * (0.72 + 0.28 * moongVis));
          const mat = mesh.material as THREE.MeshStandardMaterial;
          mat.opacity = 0.94 * moongVis;
        });
      }
    }
  });

  return (
    <>
      <ambientLight intensity={0.62} />
      <directionalLight position={[4, 5, 4]} intensity={1.55} color="#FFE4A0" />
      <directionalLight position={[-2.5, 2.5, -3.5]} intensity={1.1} color="#F7D184" />
      <pointLight position={[3.5, 3.2, -2.2]} intensity={2.2} distance={12} color="#F7D184" />
      <pointLight position={[-1.5, -2.5, 3.5]} intensity={1.4} distance={12} color="#F2B654" />
      <pointLight
        position={[-4, -3, 2]}
        intensity={0.95}
        color={SLIDE_LIGHT_COLORS[activeSlide] ?? '#D4A853'}
      />
      {activeSlide === 3 ? (
        <pointLight position={[3.2, -2.2, 1.8]} intensity={0.85} distance={10} color="#2BA84A" />
      ) : null}

      <points ref={pointsRef} geometry={geometry} material={material} />

      {/* Slide 1: Sculpted 3D floating masala-dusted Karum Kurum curls */}
      {snackAssets.snackCurls && snackAssets.crispyTextures ? (
        <group ref={snackGroupRef}>
          {snackAssets.snackCurls.map((cfg, idx) => (
            <mesh
              key={`snack-curl-${idx}`}
              position={cfg.pos}
              rotation={cfg.rot}
              geometry={cfg.geometry}
            >
              <meshStandardMaterial
                color={cfg.tint}
                map={snackAssets.crispyTextures!.map}
                bumpMap={snackAssets.crispyTextures!.bumpMap}
                bumpScale={0.08}
                emissive="#8A320D"
                emissiveIntensity={0.14}
                metalness={0.08}
                roughness={0.72}
                transparent
                opacity={0.94}
                depthWrite
              />
            </mesh>
          ))}
        </group>
      ) : null}

      {/* Slide 2: Sculpted 3D floating crispy puffed katori cups */}
      {snackAssets.katoriCups && snackAssets.crispyTextures ? (
        <group ref={katoriGroupRef}>
          {snackAssets.katoriCups.map((cfg, idx) => (
            <mesh
              key={`katori-${idx}`}
              position={cfg.pos}
              rotation={cfg.rot}
              geometry={cfg.geometry}
            >
              <meshStandardMaterial
                color={cfg.tint}
                map={snackAssets.crispyTextures!.map}
                bumpMap={snackAssets.crispyTextures!.bumpMap}
                bumpScale={0.08}
                emissive="#8A320D"
                emissiveIntensity={0.14}
                metalness={0.08}
                roughness={0.72}
                transparent
                opacity={0.94}
                depthWrite
              />
            </mesh>
          ))}
        </group>
      ) : null}

      {/* Slide 3: Sculpted 3D golden, crispy, hollow Pani Puri shells */}
      {snackAssets.puriShells && snackAssets.puriTextures ? (
        <group ref={puriGroupRef}>
          {snackAssets.puriShells.map((cfg, idx) => (
            <mesh
              key={`puri-shell-${idx}`}
              position={cfg.pos}
              rotation={cfg.rot}
              geometry={cfg.geometry}
            >
              <meshStandardMaterial
                color={cfg.tint}
                map={snackAssets.puriTextures!.map}
                bumpMap={snackAssets.puriTextures!.bumpMap}
                bumpScale={0.075}
                emissive="#7A3E0A"
                emissiveIntensity={0.12}
                metalness={0.06}
                roughness={0.68}
                transparent
                opacity={0.94}
                depthWrite
              />
            </mesh>
          ))}
        </group>
      ) : null}

      {/* Slide 3 secondary effect: subtle translucent mint-water droplets */}
      {snackAssets.dropletGeometry ? (
        <group ref={dropletGroupRef}>
          {MINT_DROPLETS.map((cfg, idx) => (
            <mesh
              key={`mint-droplet-${idx}`}
              position={cfg.pos}
              rotation={cfg.rot}
              geometry={snackAssets.dropletGeometry}
            >
              <meshStandardMaterial
                color={cfg.color}
                emissive="#1A6E28"
                emissiveIntensity={0.18}
                metalness={0.12}
                roughness={0.08}
                transparent
                opacity={0.68}
                depthWrite={false}
              />
            </mesh>
          ))}
        </group>
      ) : null}

      {/* Slide 4: Sculpted 3D hollow crispy Kashmir Masala pipe snacks */}
      {snackAssets.pipeSnacks && snackAssets.crispyTextures ? (
        <group ref={pipeGroupRef}>
          {snackAssets.pipeSnacks.map((cfg, idx) => (
            <mesh
              key={`pipe-snack-${idx}`}
              position={cfg.pos}
              rotation={cfg.rot}
              geometry={cfg.geometry}
            >
              <meshStandardMaterial
                color={cfg.tint}
                map={snackAssets.crispyTextures!.map}
                bumpMap={snackAssets.crispyTextures!.bumpMap}
                bumpScale={0.08}
                emissive="#9E2411"
                emissiveIntensity={0.16}
                metalness={0.07}
                roughness={0.72}
                transparent
                opacity={0.94}
                depthWrite
              />
            </mesh>
          ))}
        </group>
      ) : null}

      {/* Slide 6: Sculpted 3D crispy masala noodle sticks */}
      {snackAssets.noodleSticks && snackAssets.crispyTextures ? (
        <group ref={noodleGroupRef}>
          {snackAssets.noodleSticks.map((cfg, idx) => (
            <mesh
              key={`noodle-stick-${idx}`}
              position={cfg.pos}
              rotation={cfg.rot}
              geometry={cfg.geometry}
            >
              <meshStandardMaterial
                color={cfg.tint}
                map={snackAssets.crispyTextures!.map}
                bumpMap={snackAssets.crispyTextures!.bumpMap}
                bumpScale={0.075}
                emissive="#8F540D"
                emissiveIntensity={0.14}
                metalness={0.07}
                roughness={0.68}
                transparent
                opacity={0.94}
                depthWrite
              />
            </mesh>
          ))}
        </group>
      ) : null}

      {/* Slide 8: Sculpted 3D 6-spoke golden Kareche wheel snacks */}
      {snackAssets.karecheWheels && snackAssets.crispyTextures ? (
        <group ref={karecheGroupRef}>
          {snackAssets.karecheWheels.map((cfg, idx) => (
            <mesh
              key={`kareche-wheel-${idx}`}
              position={cfg.pos}
              rotation={cfg.rot}
              geometry={cfg.geometry}
            >
              <meshStandardMaterial
                color={cfg.tint}
                map={snackAssets.crispyTextures!.map}
                bumpMap={snackAssets.crispyTextures!.bumpMap}
                bumpScale={0.08}
                emissive="#94320F"
                emissiveIntensity={0.15}
                metalness={0.08}
                roughness={0.7}
                transparent
                opacity={0.94}
                depthWrite
              />
            </mesh>
          ))}
        </group>
      ) : null}

      {/* Slide 9: Sculpted 3D golden split moong dal lentils */}
      {snackAssets.moongDalLentils && snackAssets.puriTextures ? (
        <group ref={moongDalGroupRef}>
          {snackAssets.moongDalLentils.map((cfg, idx) => (
            <mesh
              key={`moong-dal-${idx}`}
              position={cfg.pos}
              rotation={cfg.rot}
              geometry={cfg.geometry}
            >
              <meshStandardMaterial
                color={cfg.tint}
                map={snackAssets.puriTextures!.map}
                bumpMap={snackAssets.puriTextures!.bumpMap}
                bumpScale={0.05}
                emissive="#8C6208"
                emissiveIntensity={0.14}
                metalness={0.08}
                roughness={0.62}
                transparent
                opacity={0.94}
                depthWrite
              />
            </mesh>
          ))}
        </group>
      ) : null}
    </>
  );
}

export function HeroParticlesCanvas({
  activeSlide,
  pointerRef,
  scrollProgressRef,
  isActive = true,
  isLightweightMobile,
}: HeroParticlesCanvasProps) {
  const [canRender, setCanRender] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState(() =>
    typeof document !== 'undefined' ? document.visibilityState !== 'hidden' : true,
  );

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobileQuery = window.matchMedia('(max-width: 767px)');
    setIsMobile(mobileQuery.matches);

    const handleResize = () => setIsMobile(mobileQuery.matches);
    mobileQuery.addEventListener('change', handleResize);

    const handleVisibility = () => {
      setIsTabVisible(document.visibilityState !== 'hidden');
    };
    document.addEventListener('visibilitychange', handleVisibility);

    if (!reducedMotion && isWebGLAvailable()) {
      setCanRender(true);
    }

    return () => {
      mobileQuery.removeEventListener('change', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  if (!canRender) {
    return null;
  }

  const effectiveMobile = isLightweightMobile ?? isMobile;

  return (
    <WebGLErrorBoundary>
      <div
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
        aria-hidden="true"
      >
        <Canvas
          frameloop={isActive && isTabVisible ? 'always' : 'demand'}
          dpr={effectiveMobile ? 1 : [1, 1.5]}
          camera={{ position: [0, 0, 6], fov: 46, near: 0.1, far: 30 }}
          gl={{
            antialias: false,
            alpha: true,
            powerPreference: 'high-performance',
          }}
        >
          <AtmosphericScene
            activeSlide={activeSlide}
            pointerRef={pointerRef}
            scrollProgressRef={scrollProgressRef}
            isMobile={effectiveMobile}
          />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
