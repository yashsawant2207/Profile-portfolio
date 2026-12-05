'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { usePortfolio, type DisintegrationRequest } from '@/context/PortfolioContext';
import {
  DISINTEGRATE_FRAGMENT,
  DISINTEGRATE_VERTEX,
} from './shaders/disintegrate.glsl';

interface DisintegrationSceneProps {
  request: DisintegrationRequest;
  onComplete: (id: number) => void;
}

const COLS = 135;
const ROWS = 135;
const PARTICLE_COUNT = COLS * ROWS;

export function DisintegrationScene({
  request,
  onComplete,
}: DisintegrationSceneProps) {
  const { theme } = usePortfolio();
  const { viewport, size, gl } = useThree();
  const progressRef = useRef(0);
  const completedRef = useRef(false);

  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const gridUvs = new Float32Array(PARTICLE_COUNT * 2);
    const seeds = new Float32Array(PARTICLE_COUNT);

    // Map DOM pixel rect into Three.js orthographic/perspective viewport plane at z = 0
    const viewWidth = Math.max(size.width, 1);
    const viewHeight = Math.max(size.height, 1);

    const worldWidth = (request.rect.width / viewWidth) * viewport.width;
    const worldHeight = (request.rect.height / viewHeight) * viewport.height;

    const centerPxX = request.rect.left + request.rect.width * 0.5;
    const centerPxY = request.rect.top + request.rect.height * 0.5;

    const worldCenterX = (centerPxX / viewWidth - 0.5) * viewport.width;
    const worldCenterY = -(centerPxY / viewHeight - 0.5) * viewport.height;

    let ptr = 0;
    for (let r = 0; r < ROWS; r++) {
      const v = r / (ROWS - 1);
      for (let c = 0; c < COLS; c++) {
        const u = c / (COLS - 1);
        const i3 = ptr * 3;
        const i2 = ptr * 2;

        // Slight jitter keeps grid from looking synthetic
        const jx = (Math.sin(ptr * 12.9898) * 0.5) * (worldWidth / COLS);
        const jy = (Math.cos(ptr * 78.233) * 0.5) * (worldHeight / ROWS);

        positions[i3] = worldCenterX + (u - 0.5) * worldWidth + jx;
        positions[i3 + 1] = worldCenterY + (0.5 - v) * worldHeight + jy;
        positions[i3 + 2] = 0;

        gridUvs[i2] = u;
        gridUvs[i2 + 1] = v;

        seeds[ptr] = Math.abs(Math.sin(ptr * 43758.5453) % 1);
        ptr++;
      }
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('aGridUv', new THREE.BufferAttribute(gridUvs, 2));
    geom.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: DISINTEGRATE_VERTEX,
      fragmentShader: DISINTEGRATE_FRAGMENT,
      uniforms: {
        uProgress: { value: 0 },
        uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
        uTime: { value: 0 },
        uIsLight: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      depthTest: false,
    });

    return { geometry: geom, material: mat };
  }, [gl, request.rect, size.height, size.width, viewport.height, viewport.width]);

  useEffect(() => {
    progressRef.current = 0;
    completedRef.current = false;
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state, delta) => {
    if (completedRef.current) return;
    progressRef.current = Math.min(1, progressRef.current + Math.min(delta, 0.05) / 0.68);
    material.uniforms.uProgress.value = progressRef.current;
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uIsLight.value = theme === 'light' ? 1 : 0;

    if (progressRef.current >= 1) {
      completedRef.current = true;
      onComplete(request.id);
    }
  });

  return <points geometry={geometry} material={material} frustumCulled={false} />;
}
