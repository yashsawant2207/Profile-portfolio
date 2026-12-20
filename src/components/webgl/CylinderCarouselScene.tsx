'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { PerspectiveCamera } from '@react-three/drei';
import type { ProjectCaseStudy } from '@/data/portfolio';
import {
  CYLINDER_CARD_FRAGMENT,
  CYLINDER_CARD_VERTEX,
} from './shaders/cylinderCard.glsl';

interface CylinderCarouselSceneProps {
  projects: ProjectCaseStudy[];
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
  onSelectProject: (project: ProjectCaseStudy) => void;
  scrollVelocityRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  isVisible: boolean;
  trackRef: React.RefObject<HTMLDivElement | null>;
}

const SUBTITLES: Record<string, string> = {
  shadaj: 'Neural Audio Synthesis',
  lawshift: 'LawShift',
  orbital: 'Orbital Environment Intel',
  avani: 'AVANI',
  'cellular-segmentation': 'Blood Cell Masking',
  taskflow: 'TaskFlow',
  spectravision: 'SpectraVision',
  'movie-recommendation': 'Movie Recommender',
  'automod-ai': 'AutoMod AI',
};

const ARTWORK_PATHS: Record<string, string> = {
  shadaj: '/projects/shadaj.jpg',
  lawshift: '/projects/lawshift.jpg',
  orbital: '/projects/orbital.jpg',
  avani: '/projects/avani.jpg',
  'cellular-segmentation': '/projects/cellular.jpg',
  taskflow: '/projects/taskflow.jpg',
  spectravision: '/projects/spectravision.jpg',
  'movie-recommendation': '/projects/movie-recommendation.jpg',
  'automod-ai': '/projects/automod-ai.jpg',
};

function drawFallbackArt(
  ctx: CanvasRenderingContext2D,
  index: number,
  w: number,
  h: number
) {
  ctx.fillStyle = '#141416';
  ctx.fillRect(0, 0, w, h);

  const cx = w / 2;
  const cy = h * 0.48;
  if (index === 0) {
    for (let i = 0; i < 90; i++) {
      const t = i / 89;
      const env = Math.sin(t * Math.PI);
      const barH = (12 + Math.abs(Math.sin(t * 24)) * 220) * env;
      ctx.fillStyle = i % 7 === 0 ? '#D95D39' : '#D8A26A';
      ctx.fillRect(140 + i * 18, cy - barH, 8, barH * 2);
    }
  } else {
    ctx.strokeStyle = 'rgba(242, 240, 235, 0.25)';
    ctx.lineWidth = 3;
    ctx.strokeRect(120, 120, w - 240, h - 240);
  }
}

function paintCardCanvas(
  canvas: HTMLCanvasElement,
  project: ProjectCaseStudy,
  index: number,
  image: HTMLImageElement | null
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;

  ctx.clearRect(0, 0, w, h);

  if (image && image.complete && image.naturalWidth > 0) {
    // Cover-fit high-res artwork across entire card
    const imgRatio = image.naturalWidth / image.naturalHeight;
    const canvasRatio = w / h;
    let sx = 0;
    let sy = 0;
    let sw = image.naturalWidth;
    let sh = image.naturalHeight;

    if (imgRatio > canvasRatio) {
      sw = image.naturalHeight * canvasRatio;
      sx = (image.naturalWidth - sw) * 0.5;
    } else {
      sh = image.naturalWidth / canvasRatio;
      sy = (image.naturalHeight - sh) * 0.5;
    }

    ctx.drawImage(image, sx, sy, sw, sh, 0, 0, w, h);
  } else {
    drawFallbackArt(ctx, index, w, h);
  }

  // Smooth bottom gradient vignette for crisp caption legibility
  const bottomGrad = ctx.createLinearGradient(0, h * 0.58, 0, h);
  bottomGrad.addColorStop(0, 'rgba(11, 11, 12, 0)');
  bottomGrad.addColorStop(0.65, 'rgba(11, 11, 12, 0.55)');
  bottomGrad.addColorStop(1, 'rgba(11, 11, 12, 0.88)');
  ctx.fillStyle = bottomGrad;
  ctx.fillRect(0, h * 0.58, w, h * 0.42);

  // Single centered editorial caption along bottom edge (matching reference)
  const label = `${project.indexLabel} — ${SUBTITLES[project.slug] ?? project.title}`;
  ctx.fillStyle = '#F2F0EB';
  ctx.font = '400 34px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, w / 2, h - 54);
  ctx.textAlign = 'left';
}

export function CylinderCarouselScene({
  projects,
  activeIndex,
  onActiveIndexChange,
  onSelectProject,
  scrollVelocityRef,
  reducedMotion,
  isVisible,
  trackRef,
}: CylinderCarouselSceneProps) {
  const { gl } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [isCompact, setIsCompact] = useState(false);

  const count = Math.max(projects.length, 1);
  const STEP = (Math.PI * 2) / count;

  useEffect(() => {
    const checkSize = () => {
      const w = trackRef.current?.clientWidth ?? window.innerWidth;
      setIsCompact(w < 768);
    };
    checkSize();
    const ro = new ResizeObserver(checkSize);
    if (trackRef.current) ro.observe(trackRef.current);
    return () => ro.disconnect();
  }, [trackRef]);

  // Scale cylinder radius with project count so cards never overlap while keeping front card distance constant
  const radius = isCompact
    ? Math.max(4.2, count * 0.72)
    : Math.max(6.2, count * 1.05);
  const cardWidth = isCompact ? 3.2 : 4.8;
  const cardHeight = isCompact ? 2.07 : 3.1;

  const angleState = useRef({
    currentRotation: -activeIndex * STEP,
    targetRotation: -activeIndex * STEP,
    velocity: 0,
    isDragging: false,
    dragStartX: 0,
    dragStartRotation: 0,
    dragDistance: 0,
    lastReportedIndex: activeIndex,
    wheelSnapTimer: null as number | null,
  });

  useEffect(() => {
    const state = angleState.current;
    const desired = -activeIndex * STEP;
    const currentSnapped =
      ((Math.round(-state.targetRotation / STEP) % count) + count) % count;
    if (currentSnapped !== activeIndex && !state.isDragging) {
      const shortestDiff = Math.atan2(
        Math.sin(desired - state.targetRotation),
        Math.cos(desired - state.targetRotation)
      );
      state.targetRotation =
        Math.round((state.targetRotation + shortestDiff) / STEP) * STEP;
    }
  }, [activeIndex, count, STEP]);

  const maxAnisotropy = useMemo(() => gl.capabilities.getMaxAnisotropy(), [gl]);

  const cardMaterials = useMemo(() => {
    return projects.map((project, idx) => {
      const canvas = document.createElement('canvas');
      canvas.width = 1920;
      canvas.height = 1240;
      paintCardCanvas(canvas, project, idx, null);

      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.anisotropy = Math.min(8, maxAnisotropy);
      texture.needsUpdate = true;

      return {
        canvas,
        texture,
        material: new THREE.ShaderMaterial({
          vertexShader: CYLINDER_CARD_VERTEX,
          fragmentShader: CYLINDER_CARD_FRAGMENT,
          uniforms: {
            uTexture: { value: texture },
            uRadius: { value: radius },
            uBendStrength: { value: 0.82 },
            uHover: { value: 0 },
            uVelocity: { value: 0 },
            uTime: { value: 0 },
            uActive: { value: idx === activeIndex ? 1 : 0 },
            uCardAspect: {
              value: new THREE.Vector2(cardWidth / cardHeight, 1.0),
            },
          },
          transparent: true,
          side: THREE.DoubleSide,
        }),
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projects, radius, cardWidth, cardHeight, maxAnisotropy]);

  // Load bespoke generated project artwork and repaint supersampled card textures cleanly
  useEffect(() => {
    let cancelled = false;
    const loadedImages: HTMLImageElement[] = [];

    const repaintAll = (imgMap: Map<string, HTMLImageElement>) => {
      if (cancelled) return;
      projects.forEach((project, idx) => {
        const entry = cardMaterials[idx];
        if (!entry) return;
        const img = imgMap.get(project.slug) ?? null;
        paintCardCanvas(entry.canvas, project, idx, img);
        entry.texture.needsUpdate = true;
      });
    };

    const imgMap = new Map<string, HTMLImageElement>();

    projects.forEach((project) => {
      const src = ARTWORK_PATHS[project.slug];
      if (!src) return;
      const img = new Image();
      img.onload = () => {
        imgMap.set(project.slug, img);
        repaintAll(imgMap);
      };
      img.src = src;
      loadedImages.push(img);
    });

    document.fonts?.ready
      .then(() => repaintAll(imgMap))
      .catch(() => {});

    return () => {
      cancelled = true;
      loadedImages.forEach((img) => {
        img.onload = null;
      });
    };
  }, [cardMaterials, projects]);

  useEffect(() => {
    return () => {
      cardMaterials.forEach(({ texture, material }) => {
        texture.dispose();
        material.dispose();
      });
    };
  }, [cardMaterials]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const scheduleWheelSnap = () => {
      const s = angleState.current;
      if (s.wheelSnapTimer !== null) {
        window.clearTimeout(s.wheelSnapTimer);
      }
      s.wheelSnapTimer = window.setTimeout(() => {
        s.targetRotation = Math.round(s.targetRotation / STEP) * STEP;
        s.wheelSnapTimer = null;
      }, 120);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const s = angleState.current;
      s.isDragging = true;
      s.dragStartX = e.clientX;
      s.dragStartRotation = s.currentRotation;
      s.dragDistance = 0;
      s.velocity = 0;
      if (s.wheelSnapTimer !== null) {
        window.clearTimeout(s.wheelSnapTimer);
        s.wheelSnapTimer = null;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const s = angleState.current;
      if (!s.isDragging) return;
      const dx = e.clientX - s.dragStartX;
      s.dragDistance = Math.max(s.dragDistance, Math.abs(dx));
      const nextTarget = s.dragStartRotation + dx * 0.0042;
      s.velocity = nextTarget - s.targetRotation;
      s.targetRotation = nextTarget;
    };

    const finishDrag = () => {
      const s = angleState.current;
      if (!s.isDragging) return;
      s.isDragging = false;
      const projected = s.currentRotation + s.velocity * 12;
      s.targetRotation = Math.round(projected / STEP) * STEP;
    };

    const onWheel = (e: WheelEvent) => {
      const horizontalIntent =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
      if (!horizontalIntent) return;
      e.preventDefault();
      const delta = e.shiftKey ? e.deltaY : e.deltaX;
      angleState.current.targetRotation -= delta * 0.0024;
      scheduleWheelSnap();
    };

    el.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);
    window.addEventListener('blur', finishDrag);
    el.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      if (angleState.current.wheelSnapTimer !== null) {
        window.clearTimeout(angleState.current.wheelSnapTimer);
      }
      el.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', finishDrag);
      window.removeEventListener('blur', finishDrag);
      el.removeEventListener('wheel', onWheel);
    };
  }, [STEP, trackRef]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const s = angleState.current;
    const dt = Math.min(delta, 0.05);

    const scrollSkew =
      isVisible && !reducedMotion && !s.isDragging
        ? THREE.MathUtils.clamp(scrollVelocityRef.current * 0.0022, -0.06, 0.06)
        : 0;

    if (reducedMotion) {
      s.currentRotation = Math.round(s.targetRotation / STEP) * STEP;
      s.velocity = 0;
    } else {
      const prev = s.currentRotation;
      s.currentRotation = THREE.MathUtils.damp(
        s.currentRotation,
        s.targetRotation,
        7,
        dt
      );
      s.velocity = s.currentRotation - prev;
    }

    groupRef.current.rotation.y = s.currentRotation + scrollSkew;

    const frontIdx =
      ((Math.round(-s.currentRotation / STEP) % count) + count) % count;
    if (frontIdx !== s.lastReportedIndex) {
      s.lastReportedIndex = frontIdx;
      onActiveIndexChange(frontIdx);
    }

    cardMaterials.forEach(({ material }, idx) => {
      const targetHover = hoveredIndex === idx ? 1.0 : 0.0;
      const targetActive = frontIdx === idx ? 1.0 : 0.0;
      material.uniforms.uHover.value = THREE.MathUtils.damp(
        material.uniforms.uHover.value,
        targetHover,
        10,
        dt
      );
      material.uniforms.uActive.value = THREE.MathUtils.damp(
        material.uniforms.uActive.value,
        targetActive,
        8,
        dt
      );
      material.uniforms.uVelocity.value = THREE.MathUtils.clamp(
        s.velocity * 8.0,
        -1,
        1
      );
      material.uniforms.uTime.value = state.clock.elapsedTime;
    });
  });

  const cameraZ = isCompact ? 6.6 : 7.5;
  const frontZ = isCompact ? 2.0 : 2.35;
  const cylinderZ = frontZ - radius;

  return (
    <>
      <PerspectiveCamera
        makeDefault
        position={[0, 0, cameraZ]}
        fov={40}
        near={0.1}
        far={100}
      />

      <group position={[0, 0, cylinderZ]}>
        <group ref={groupRef}>
          {projects.map((project, idx) => {
            const theta = idx * STEP;
            const x = Math.sin(theta) * radius;
            const z = Math.cos(theta) * radius;
            return (
              <mesh
                key={project.slug}
                position={[x, 0, z]}
                rotation={[0, theta, 0]}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  setHoveredIndex(idx);
                  document.body.style.cursor = 'pointer';
                }}
                onPointerOut={() => {
                  setHoveredIndex((prev) => (prev === idx ? null : prev));
                  document.body.style.cursor = 'auto';
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (angleState.current.dragDistance > 8) return;
                  if (idx !== activeIndex) {
                    onActiveIndexChange(idx);
                  } else {
                    onSelectProject(project);
                  }
                }}
              >
                <planeGeometry args={[cardWidth, cardHeight, 32, 8]} />
                <primitive object={cardMaterials[idx].material} attach="material" />
              </mesh>
            );
          })}
        </group>
      </group>
    </>
  );
}
