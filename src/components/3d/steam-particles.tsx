"use client";

import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const PARTICLE_COUNT = 20;
const RISE_HEIGHT = 1.2;
const RISE_SPEED_MIN = 0.25;
const RISE_SPEED_MAX = 0.5;
const FADE_IN_FRACTION = 0.15;

const steamParticleGeometry = new THREE.CircleGeometry(0.05, 8);

export function computeSteamOpacity(progress: number): number {
  if (progress < FADE_IN_FRACTION) return progress / FADE_IN_FRACTION;
  return Math.max(
    0,
    1 - (progress - FADE_IN_FRACTION) / (1 - FADE_IN_FRACTION),
  );
}

interface Particle {
  mesh: THREE.Mesh;
  speed: number;
  driftX: number;
  driftPhase: number;
}

export interface SteamParticlesProps {
  position?: [number, number, number];
  count?: number;
}

export function SteamParticles({
  position = [0, 0, 0],
  count = PARTICLE_COUNT,
}: SteamParticlesProps) {
  const particles = useMemo<Particle[]>(() => {
    return Array.from({ length: count }, () => {
      const material = new THREE.MeshBasicMaterial({
        color: "#f3e9da",
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(steamParticleGeometry, material);
      mesh.position.y = Math.random() * RISE_HEIGHT;
      return {
        mesh,
        speed:
          RISE_SPEED_MIN + Math.random() * (RISE_SPEED_MAX - RISE_SPEED_MIN),
        driftX: (Math.random() - 0.5) * 0.3,
        driftPhase: Math.random() * Math.PI * 2,
      };
    });
  }, [count]);

  useFrame((state, delta) => {
    for (const particle of particles) {
      particle.mesh.position.y += particle.speed * delta;
      particle.mesh.position.x =
        Math.sin(state.clock.elapsedTime + particle.driftPhase) *
        particle.driftX;
      particle.mesh.quaternion.copy(state.camera.quaternion);

      const progress = particle.mesh.position.y / RISE_HEIGHT;
      const material = particle.mesh.material as THREE.MeshBasicMaterial;
      material.opacity = computeSteamOpacity(progress);

      if (progress >= 1) {
        particle.mesh.position.y = 0;
        particle.driftPhase = Math.random() * Math.PI * 2;
      }
    }
  });

  return (
    <group position={position}>
      {particles.map((particle, index) => (
        <primitive key={index} object={particle.mesh} />
      ))}
    </group>
  );
}
