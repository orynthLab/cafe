import * as THREE from "three";

export const foodMaterials = {
  burgerBun: new THREE.MeshStandardMaterial({
    color: "#c1502e",
    roughness: 0.8,
  }),
  pizzaCrust: new THREE.MeshStandardMaterial({
    color: "#d9a441",
    roughness: 0.7,
  }),
  coffeeGlass: new THREE.MeshPhysicalMaterial({
    color: "#1c1410",
    roughness: 0.05,
    transmission: 1,
    thickness: 0.5,
    ior: 1.4,
  }),
  momosDough: new THREE.MeshStandardMaterial({
    color: "#f3e9da",
    roughness: 0.6,
  }),
  noodlesGold: new THREE.MeshStandardMaterial({
    color: "#d9a441",
    roughness: 0.5,
    metalness: 0.1,
  }),
} as const;

export type FoodMaterialKey = keyof typeof foodMaterials;
