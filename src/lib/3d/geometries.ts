import * as THREE from "three";

export const foodGeometries = {
  sphere: new THREE.SphereGeometry(1, 32, 32),
  cylinder: new THREE.CylinderGeometry(1, 1, 0.4, 32),
  glassCylinder: new THREE.CylinderGeometry(0.6, 0.6, 1.4, 32),
  capsule: new THREE.CapsuleGeometry(0.5, 1, 8, 16),
  torusKnot: new THREE.TorusKnotGeometry(0.6, 0.2, 100, 16),
} as const;

export type FoodGeometryKey = keyof typeof foodGeometries;
