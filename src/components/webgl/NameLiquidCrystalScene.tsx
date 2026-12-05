'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import {
  NAME_LIQUID_FRAGMENT,
  NAME_LIQUID_VERTEX,
} from './shaders/nameLiquidCrystal.glsl';

import type { ThemeMode } from '@/context/PortfolioContext';

interface NameLiquidCrystalSceneProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  nameRef: React.RefObject<HTMLHeadingElement | null>;
  reducedMotion: boolean;
  isVisible: boolean;
  theme: ThemeMode;
  onTexturesReady?: () => void;
}

const TRAIL_LEN = 16;

interface TrailNode {
  u: number;
  v: number;
  radius: number;
  strength: number;
}

function drawTopographicAudioPattern(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  isLight: boolean
) {
  // Subtle contrasting backing inside the revealed letterforms
  ctx.fillStyle = isLight ? '#FAF9F6' : '#121215';
  ctx.fillRect(0, 0, w, h);

  // Fine ink & terracotta topographic contours
  for (let row = 0; row < 22; row++) {
    ctx.beginPath();
    const baseY = (row / 21) * h;
    for (let x = 0; x <= w; x += 6) {
      const nx = x / Math.max(w, 1);
      const y =
        baseY +
        Math.sin(nx * 10.0 + row * 0.55) * 14 +
        Math.cos(nx * 23.0 - row * 0.35) * 6;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle =
      row % 4 === 1
        ? isLight
          ? 'rgba(217, 93, 57, 0.82)'
          : 'rgba(217, 93, 57, 0.72)'
        : isLight
          ? 'rgba(18, 18, 20, 0.3)'
          : 'rgba(204, 202, 196, 0.34)';
    ctx.lineWidth = row % 4 === 1 ? 1.5 : 1.0;
    ctx.stroke();
  }

  // Crisp vertical DSP harmonic waveform lines across the middle band
  const midY = h * 0.52;
  for (let x = 8; x < w - 8; x += 5) {
    const nx = x / Math.max(w, 1);
    const amp =
      (6 + h * 0.24 * Math.abs(Math.sin(nx * 26.0) * Math.cos(nx * 61.0))) *
      Math.sin(nx * Math.PI);
    ctx.fillStyle =
      x % 15 === 0
        ? isLight
          ? 'rgba(217, 93, 57, 0.92)'
          : 'rgba(217, 93, 57, 0.88)'
        : isLight
          ? 'rgba(18, 18, 20, 0.45)'
          : 'rgba(242, 240, 235, 0.52)';
    ctx.fillRect(x, midY - amp, 2, amp * 2);
  }
}

export function NameLiquidCrystalScene({
  containerRef,
  nameRef,
  reducedMotion,
  isVisible,
  theme,
  onTexturesReady,
}: NameLiquidCrystalSceneProps) {
  const boxAspectRef = useRef(2.5);
  const texturesRef = useRef<{
    base: THREE.CanvasTexture | null;
    reveal: THREE.CanvasTexture | null;
  }>({ base: null, reveal: null });

  const trailRef = useRef<TrailNode[]>(
    Array.from({ length: TRAIL_LEN }, () => ({
      u: 0.5,
      v: 0.5,
      radius: 0.16,
      strength: 0,
    }))
  );

  const pointerRef = useRef({
    u: 0.5,
    v: 0.5,
    prevU: 0.5,
    prevV: 0.5,
    inside: false,
    lastMoveMs: 0,
    isTouch: false,
    writeHead: 0,
    accumDist: 0,
  });

  const material = useMemo(() => {
    const emptyTex = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1);
    emptyTex.needsUpdate = true;

    const trailUniform = Array.from(
      { length: TRAIL_LEN },
      () => new THREE.Vector4(0.5, 0.5, 0.16, 0)
    );

    return new THREE.ShaderMaterial({
      vertexShader: NAME_LIQUID_VERTEX,
      fragmentShader: NAME_LIQUID_FRAGMENT,
      uniforms: {
        uTexBase: { value: emptyTex },
        uTexReveal: { value: emptyTex },
        uTrail: { value: trailUniform },
        uAspect: { value: new THREE.Vector2(2.5, 1.0) },
        uTime: { value: 0 },
        uIsLight: { value: theme === 'light' ? 1 : 0 },
      },
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
  }, []);

  useEffect(() => {
    return () => {
      texturesRef.current.base?.dispose();
      texturesRef.current.reveal?.dispose();
      material.dispose();
    };
  }, [material]);

  // Render aligned uTexBase and uTexReveal matching the exact DOM <h1> geometry
  useEffect(() => {
    let cancelled = false;

    const bakeTextures = () => {
      if (cancelled) return;
      const boxEl = containerRef.current;
      const nameEl = nameRef.current;
      if (!boxEl || !nameEl) return;

      const boxRect = boxEl.getBoundingClientRect();
      if (boxRect.width <= 0 || boxRect.height <= 0) return;

      boxAspectRef.current = Math.max(boxRect.width / boxRect.height, 0.5);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = boxRect.width;
      const cssH = boxRect.height;

      const baseCanvas = document.createElement('canvas');
      baseCanvas.width = Math.max(1, Math.round(cssW * dpr));
      baseCanvas.height = Math.max(1, Math.round(cssH * dpr));
      const baseCtx = baseCanvas.getContext('2d');

      const revealCanvas = document.createElement('canvas');
      revealCanvas.width = baseCanvas.width;
      revealCanvas.height = baseCanvas.height;
      const revCtx = revealCanvas.getContext('2d');

      if (!baseCtx || !revCtx) return;

      const cs = window.getComputedStyle(nameEl);
      const fontSize = parseFloat(cs.fontSize) || 100;
      const fontFamily = cs.fontFamily || '"Syne", sans-serif';
      const fontWeight = cs.fontWeight || '800';
      const letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;

      const configureTextCtx = (ctx: CanvasRenderingContext2D) => {
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, cssW, cssH);
        ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
        ctx.textBaseline = 'alphabetic';
        if ('letterSpacing' in ctx) {
          (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
            letterSpacing;
        }
      };

      configureTextCtx(baseCtx);
      configureTextCtx(revCtx);

      // Measure exact baseline positions of each line relative to containerRef
      const lines: Array<{ text: string; x: number; y: number }> = [];
      const walker = document.createTreeWalker(nameEl, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        const text = node.textContent?.trim();
        if (!text) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        const rect = range.getBoundingClientRect();
        const metrics = baseCtx.measureText(text);
        const ascent = metrics.actualBoundingBoxAscent || fontSize * 0.78;
        const descent = metrics.actualBoundingBoxDescent || fontSize * 0.08;
        const glyphHeight = ascent + descent;
        const relX = rect.left - boxRect.left;
        const relTop = rect.top - boxRect.top;
        const baselineY = relTop + (rect.height - glyphHeight) * 0.5 + ascent;
        lines.push({ text, x: relX, y: baselineY });
      }

      if (lines.length === 0) {
        lines.push({ text: 'YASH', x: 0, y: fontSize * 0.85 });
        lines.push({ text: 'SAWANT', x: 0, y: fontSize * 1.73 });
      }

      const isLight = theme === 'light';

      // 1. Base Layer: Solid crisp typography matching active theme ink
      baseCtx.fillStyle = isLight ? '#121214' : '#F2F0EB';
      for (const line of lines) {
        baseCtx.fillText(line.text, line.x, line.y);
      }

      // 2. Reveal Layer: Hollow wireframe YASH SAWANT filled with fine terracotta & ink topographic/audio-waveform lines
      revCtx.save();
      revCtx.fillStyle = '#FFFFFF';
      for (const line of lines) {
        revCtx.fillText(line.text, line.x, line.y);
      }
      revCtx.globalCompositeOperation = 'source-in';
      drawTopographicAudioPattern(revCtx, cssW, cssH, isLight);
      revCtx.restore();

      // Add crisp hollow terracotta/off-white outline stroke around letterforms on reveal layer
      revCtx.lineWidth = Math.max(1.4, fontSize * 0.015);
      revCtx.strokeStyle = '#D95D39';
      for (const line of lines) {
        revCtx.strokeText(line.text, line.x, line.y);
      }

      const baseTex = new THREE.CanvasTexture(baseCanvas);
      baseTex.colorSpace = THREE.SRGBColorSpace;
      baseTex.minFilter = THREE.LinearFilter;
      baseTex.magFilter = THREE.LinearFilter;
      baseTex.needsUpdate = true;

      const revTex = new THREE.CanvasTexture(revealCanvas);
      revTex.colorSpace = THREE.SRGBColorSpace;
      revTex.minFilter = THREE.LinearFilter;
      revTex.magFilter = THREE.LinearFilter;
      revTex.needsUpdate = true;

      texturesRef.current.base?.dispose();
      texturesRef.current.reveal?.dispose();
      texturesRef.current = { base: baseTex, reveal: revTex };

      material.uniforms.uTexBase.value = baseTex;
      material.uniforms.uTexReveal.value = revTex;
      onTexturesReady?.();
    };

    const run = async () => {
      try {
        await document.fonts.ready;
      } catch {
        // ignore
      }
      bakeTextures();
    };

    run();

    const ro = new ResizeObserver(() => bakeTextures());
    if (containerRef.current) ro.observe(containerRef.current);
    if (nameRef.current) ro.observe(nameRef.current);

    return () => {
      cancelled = true;
      ro.disconnect();
    };
  }, [containerRef, material, nameRef, onTexturesReady, theme]);

  // Track cursor coordinates relative to the title container
  useEffect(() => {
    pointerRef.current.isTouch = window.matchMedia('(pointer: coarse)').matches;

    const onPointerMove = (e: PointerEvent) => {
      const boxEl = containerRef.current;
      if (!boxEl) return;
      const rect = boxEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const u = (e.clientX - rect.left) / rect.width;
      const v = 1 - (e.clientY - rect.top) / rect.height;
      const inside = u >= -0.06 && u <= 1.06 && v >= -0.08 && v <= 1.08;

      const wasInside = pointerRef.current.inside;
      pointerRef.current.inside = inside;
      if (inside) {
        const clampedU = THREE.MathUtils.clamp(u, 0, 1);
        const clampedV = THREE.MathUtils.clamp(v, 0, 1);
        if (!wasInside || pointerRef.current.lastMoveMs === 0) {
          pointerRef.current.prevU = clampedU;
          pointerRef.current.prevV = clampedV;
        }
        pointerRef.current.u = clampedU;
        pointerRef.current.v = clampedV;
        pointerRef.current.lastMoveMs = performance.now();
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [containerRef]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uAspect.value.set(boxAspectRef.current, 1.0);
    material.uniforms.uIsLight.value = theme === 'light' ? 1.0 : 0.0;

    if (!isVisible || reducedMotion) return;

    const p = pointerRef.current;
    const trail = trailRef.current;
    const now = performance.now();
    const idleMs = now - p.lastMoveMs;

    // Exponential decay on all 16 metaball trail nodes
    const decayRate = p.inside && idleMs < 400 ? 2.1 : 3.2;
    const decayFactor = Math.exp(-decayRate * dt);
    for (let i = 0; i < TRAIL_LEN; i++) {
      trail[i].strength *= decayFactor;
      if (trail[i].strength < 0.004) trail[i].strength = 0;
    }

    const pushNode = (u: number, v: number, speed: number, baseRadius: number) => {
      const idx = p.writeHead;
      p.writeHead = (p.writeHead + 1) % TRAIL_LEN;
      trail[idx].u = u;
      trail[idx].v = v;
      trail[idx].radius = THREE.MathUtils.clamp(
        baseRadius + speed * 0.45,
        0.13,
        0.27
      );
      trail[idx].strength = 1.0;
    };

    if (p.isTouch) {
      // Gentle slow ambient drift for touch devices
      const t = state.clock.elapsedTime;
      const au = 0.48 + Math.sin(t * 0.55) * 0.34;
      const av = 0.5 + Math.cos(t * 0.72) * 0.22;
      const dist = Math.hypot(au - p.prevU, av - p.prevV);
      if (dist > 0.015) {
        pushNode(au, av, dist, 0.14);
        p.prevU = au;
        p.prevV = av;
      }
    } else if (p.inside && idleMs < 1500) {
      const du = p.u - p.prevU;
      const dv = p.v - p.prevV;
      const dist = Math.hypot(du, dv);
      p.accumDist += dist;

      // Always keep head alive while actively hovering inside name
      if (dist > 0.003 || idleMs < 180) {
        pushNode(p.u, p.v, dist, 0.17);
        p.prevU = p.u;
        p.prevV = p.v;
        p.accumDist = 0;
      }
    }

    const uniformArray = material.uniforms.uTrail.value as THREE.Vector4[];
    for (let i = 0; i < TRAIL_LEN; i++) {
      const node = trail[i];
      uniformArray[i].set(node.u, node.v, node.radius, node.strength);
    }
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}
