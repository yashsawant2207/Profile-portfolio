'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import {
  FLUID_ADVECTION_FRAGMENT,
  FLUID_BASE_VERTEX,
  FLUID_DIVERGENCE_FRAGMENT,
  FLUID_GRADIENT_SUBTRACT_FRAGMENT,
  FLUID_PRESSURE_FRAGMENT,
  FLUID_SPLAT_FRAGMENT,
} from './shaders/fluidSim.glsl';
import {
  HERO_REVEAL_FRAGMENT,
  HERO_REVEAL_VERTEX,
} from './shaders/heroReveal.glsl';

import type { ThemeMode } from '@/context/PortfolioContext';

interface HeroFluidSceneProps {
  trackRef: React.RefObject<HTMLDivElement | null>;
  reducedMotion: boolean;
  isVisible: boolean;
  theme: ThemeMode;
}

const SIM_RES = 128;

function createFBO(size: number) {
  return new THREE.WebGLRenderTarget(size, size, {
    type: THREE.HalfFloatType,
    format: THREE.RGBAFormat,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: false,
    stencilBuffer: false,
    wrapS: THREE.ClampToEdgeWrapping,
    wrapT: THREE.ClampToEdgeWrapping,
  });
}

export function HeroFluidScene({
  trackRef,
  reducedMotion,
  isVisible,
  theme,
}: HeroFluidSceneProps) {
  const { gl } = useThree();
  const rectSizeRef = useRef({ width: 1440, height: 900 });
  const pointerState = useRef({
    uvX: 0.5,
    uvY: 0.5,
    prevUvX: 0.5,
    prevUvY: 0.5,
    lastMoveTime: 0,
    hasPointer: false,
    isTouch: false,
  });

  const simResources = useMemo(() => {
    const velA = createFBO(SIM_RES);
    const velB = createFBO(SIM_RES);
    const densityA = createFBO(SIM_RES);
    const densityB = createFBO(SIM_RES);
    const divergence = createFBO(SIM_RES);
    const pressureA = createFBO(SIM_RES);
    const pressureB = createFBO(SIM_RES);

    const simCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const simScene = new THREE.Scene();
    const quadGeom = new THREE.PlaneGeometry(2, 2);
    const texelSize = new THREE.Vector2(1 / SIM_RES, 1 / SIM_RES);

    const splatMat = new THREE.ShaderMaterial({
      vertexShader: FLUID_BASE_VERTEX,
      fragmentShader: FLUID_SPLAT_FRAGMENT,
      uniforms: {
        uTarget: { value: null },
        uAspect: { value: 1 },
        uPoint: { value: new THREE.Vector2(0.5, 0.5) },
        uValue: { value: new THREE.Vector3(0, 0, 0) },
        uRadius: { value: 0.0045 },
      },
      depthTest: false,
      depthWrite: false,
    });

    const advectionMat = new THREE.ShaderMaterial({
      vertexShader: FLUID_BASE_VERTEX,
      fragmentShader: FLUID_ADVECTION_FRAGMENT,
      uniforms: {
        uVelocity: { value: null },
        uSource: { value: null },
        uTexelSize: { value: texelSize },
        uDt: { value: 0.016 },
        uDissipation: { value: 0.975 },
      },
      depthTest: false,
      depthWrite: false,
    });

    const divergenceMat = new THREE.ShaderMaterial({
      vertexShader: FLUID_BASE_VERTEX,
      fragmentShader: FLUID_DIVERGENCE_FRAGMENT,
      uniforms: {
        uVelocity: { value: null },
        uTexelSize: { value: texelSize },
      },
      depthTest: false,
      depthWrite: false,
    });

    const pressureMat = new THREE.ShaderMaterial({
      vertexShader: FLUID_BASE_VERTEX,
      fragmentShader: FLUID_PRESSURE_FRAGMENT,
      uniforms: {
        uPressure: { value: null },
        uDivergence: { value: null },
        uTexelSize: { value: texelSize },
      },
      depthTest: false,
      depthWrite: false,
    });

    const gradSubtractMat = new THREE.ShaderMaterial({
      vertexShader: FLUID_BASE_VERTEX,
      fragmentShader: FLUID_GRADIENT_SUBTRACT_FRAGMENT,
      uniforms: {
        uPressure: { value: null },
        uVelocity: { value: null },
        uTexelSize: { value: texelSize },
      },
      depthTest: false,
      depthWrite: false,
    });

    const quadMesh = new THREE.Mesh(quadGeom, splatMat);
    simScene.add(quadMesh);

    const displayMat = new THREE.ShaderMaterial({
      vertexShader: HERO_REVEAL_VERTEX,
      fragmentShader: HERO_REVEAL_FRAGMENT,
      uniforms: {
        uVelocity: { value: velA.texture },
        uDensity: { value: densityA.texture },
        uPointer: { value: new THREE.Vector2(0.5, 0.5) },
        uPointerActive: { value: 0 },
        uTime: { value: 0 },
        uResolution: { value: new THREE.Vector2(1440, 900) },
        uReducedMotion: { value: 0 },
        uIsLight: { value: theme === 'light' ? 1 : 0 },
      },
      depthTest: false,
      depthWrite: false,
    });

    return {
      vel: { read: velA, write: velB },
      density: { read: densityA, write: densityB },
      divergence,
      pressure: { read: pressureA, write: pressureB },
      simCamera,
      simScene,
      quadGeom,
      quadMesh,
      splatMat,
      advectionMat,
      divergenceMat,
      pressureMat,
      gradSubtractMat,
      displayMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      simResources.vel.read.dispose();
      simResources.vel.write.dispose();
      simResources.density.read.dispose();
      simResources.density.write.dispose();
      simResources.divergence.dispose();
      simResources.pressure.read.dispose();
      simResources.pressure.write.dispose();
      simResources.quadGeom.dispose();
      simResources.splatMat.dispose();
      simResources.advectionMat.dispose();
      simResources.divergenceMat.dispose();
      simResources.pressureMat.dispose();
      simResources.gradSubtractMat.dispose();
      simResources.displayMat.dispose();
    };
  }, [simResources]);

  useEffect(() => {
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    pointerState.current.isTouch = coarse;

    const updateRectSize = () => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        rectSizeRef.current.width = rect.width;
        rectSizeRef.current.height = rect.height;
      }
    };

    updateRectSize();
    const ro = new ResizeObserver(updateRectSize);
    if (trackRef.current) ro.observe(trackRef.current);

    const handlePointerMove = (e: PointerEvent) => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      rectSizeRef.current.width = rect.width;
      rectSizeRef.current.height = rect.height;

      const u = THREE.MathUtils.clamp((e.clientX - rect.left) / rect.width, 0, 1);
      const v = THREE.MathUtils.clamp(
        1 - (e.clientY - rect.top) / rect.height,
        0,
        1
      );

      if (!pointerState.current.hasPointer) {
        pointerState.current.prevUvX = u;
        pointerState.current.prevUvY = v;
        pointerState.current.hasPointer = true;
      }

      pointerState.current.uvX = u;
      pointerState.current.uvY = v;
      pointerState.current.lastMoveTime = performance.now();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, [trackRef]);

  const swap = <T extends { read: THREE.WebGLRenderTarget; write: THREE.WebGLRenderTarget }>(
    pair: T
  ) => {
    const temp = pair.read;
    pair.read = pair.write;
    pair.write = temp;
  };

  useFrame((state, delta) => {
    const {
      vel,
      density,
      divergence,
      pressure,
      simCamera,
      simScene,
      quadMesh,
      splatMat,
      advectionMat,
      divergenceMat,
      pressureMat,
      gradSubtractMat,
      displayMat,
    } = simResources;

    const rectW = Math.max(rectSizeRef.current.width || 1440, 1);
    const rectH = Math.max(rectSizeRef.current.height || 900, 1);

    displayMat.uniforms.uTime.value = state.clock.elapsedTime;
    displayMat.uniforms.uResolution.value.set(rectW, rectH);
    displayMat.uniforms.uReducedMotion.value = reducedMotion ? 1.0 : 0.0;
    const targetLight = theme === 'light' ? 1.0 : 0.0;
    displayMat.uniforms.uIsLight.value = reducedMotion
      ? targetLight
      : THREE.MathUtils.damp(
          displayMat.uniforms.uIsLight.value,
          targetLight,
          10,
          Math.min(delta, 0.05)
        );

    if (!isVisible || reducedMotion) {
      return;
    }

    const dt = Math.min(delta, 0.033);
    const aspect = Math.max(rectW / rectH, 0.5);

    const prevTarget = gl.getRenderTarget();
    const prevScissorTest = gl.getScissorTest();
    const prevViewport = new THREE.Vector4();
    const prevScissor = new THREE.Vector4();
    gl.getViewport(prevViewport);
    gl.getScissor(prevScissor);

    gl.setScissorTest(false);

    const runPass = (
      material: THREE.ShaderMaterial,
      target: THREE.WebGLRenderTarget
    ) => {
      quadMesh.material = material;
      gl.setRenderTarget(target);
      gl.setViewport(0, 0, target.width, target.height);
      gl.render(simScene, simCamera);
    };

    const now = performance.now();
    const idleMs = now - pointerState.current.lastMoveTime;
    const useIdleDrift =
      pointerState.current.isTouch ||
      !pointerState.current.hasPointer ||
      idleMs > 1800;

    let splatX = pointerState.current.uvX;
    let splatY = pointerState.current.uvY;
    let dx = 0;
    let dy = 0;

    if (useIdleDrift) {
      const t = state.clock.elapsedTime;
      const nextX = 0.52 + Math.sin(t * 0.42) * 0.24 + Math.cos(t * 0.21) * 0.08;
      const nextY = 0.5 + Math.cos(t * 0.36) * 0.18 + Math.sin(t * 0.63) * 0.06;
      dx = (nextX - pointerState.current.prevUvX) * 0.55;
      dy = (nextY - pointerState.current.prevUvY) * 0.55;
      splatX = nextX;
      splatY = nextY;
      pointerState.current.prevUvX = nextX;
      pointerState.current.prevUvY = nextY;
    } else {
      dx = pointerState.current.uvX - pointerState.current.prevUvX;
      dy = pointerState.current.uvY - pointerState.current.prevUvY;
      pointerState.current.prevUvX = pointerState.current.uvX;
      pointerState.current.prevUvY = pointerState.current.uvY;
    }

    const speed = Math.hypot(dx, dy);
    if (speed > 0.0004) {
      const forceScale = useIdleDrift ? 9.0 : 28.0;
      splatMat.uniforms.uAspect.value = aspect;
      splatMat.uniforms.uPoint.value.set(splatX, splatY);
      splatMat.uniforms.uRadius.value = useIdleDrift ? 0.0075 : 0.0045;
      splatMat.uniforms.uTarget.value = vel.read.texture;
      splatMat.uniforms.uValue.value.set(
        THREE.MathUtils.clamp(dx * forceScale, -1.2, 1.2),
        THREE.MathUtils.clamp(dy * forceScale, -1.2, 1.2),
        0
      );
      runPass(splatMat, vel.write);
      swap(vel);

      const dyeAmount = THREE.MathUtils.clamp(speed * (useIdleDrift ? 6.0 : 12.0), 0.05, 0.62);
      splatMat.uniforms.uTarget.value = density.read.texture;
      splatMat.uniforms.uValue.value.set(dyeAmount, dyeAmount, dyeAmount);
      splatMat.uniforms.uRadius.value = useIdleDrift ? 0.011 : 0.0065;
      runPass(splatMat, density.write);
      swap(density);
    }

    divergenceMat.uniforms.uVelocity.value = vel.read.texture;
    runPass(divergenceMat, divergence);

    pressureMat.uniforms.uDivergence.value = divergence.texture;
    for (let i = 0; i < 10; i++) {
      pressureMat.uniforms.uPressure.value = pressure.read.texture;
      runPass(pressureMat, pressure.write);
      swap(pressure);
    }

    gradSubtractMat.uniforms.uPressure.value = pressure.read.texture;
    gradSubtractMat.uniforms.uVelocity.value = vel.read.texture;
    runPass(gradSubtractMat, vel.write);
    swap(vel);

    advectionMat.uniforms.uVelocity.value = vel.read.texture;
    advectionMat.uniforms.uSource.value = vel.read.texture;
    advectionMat.uniforms.uDt.value = dt;
    advectionMat.uniforms.uDissipation.value = 0.972;
    runPass(advectionMat, vel.write);
    swap(vel);

    advectionMat.uniforms.uVelocity.value = vel.read.texture;
    advectionMat.uniforms.uSource.value = density.read.texture;
    advectionMat.uniforms.uDissipation.value = 0.978;
    runPass(advectionMat, density.write);
    swap(density);

    displayMat.uniforms.uVelocity.value = vel.read.texture;
    displayMat.uniforms.uDensity.value = density.read.texture;
    displayMat.uniforms.uPointer.value.set(splatX, splatY);
    displayMat.uniforms.uPointerActive.value = useIdleDrift ? 0.35 : 1.0;

    gl.setRenderTarget(prevTarget);
    gl.setViewport(prevViewport);
    gl.setScissor(prevScissor);
    gl.setScissorTest(prevScissorTest);
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <primitive object={simResources.displayMat} attach="material" />
    </mesh>
  );
}
