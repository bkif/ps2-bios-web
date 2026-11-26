import * as THREE from "three";

export interface TowerNode {
  mesh: THREE.Mesh;
  baseY: number;
  phase: number;
  speed: number;
  label: string;
  sizeKb: number;
}

export function createTowerField(scene: THREE.Scene): TowerNode[] {
  const nodes: TowerNode[] = [];
  const labels = [
    "SAVE_01: GT4",
    "SAVE_02: MGS3",
    "SAVE_03: SH2",
    "SAVE_04: FFX",
    "SAVE_05: SOTC",
    "SAVE_06: DMC3",
  ];

  const material = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.42,
    roughness: 0.15,
    metalness: 0.1,
    transmission: 0.4,
  });

  for (let i = 0; i < 36; i++) {
    const h = 1.2 + (i % 5) * 0.65;
    const geo = new THREE.BoxGeometry(0.65, h, 0.65);
    const mesh = new THREE.Mesh(geo, material.clone());
    const col = (i % 6) - 2.5;
    const row = Math.floor(i / 6) - 2.5;
    const baseY = -1.5 + (i % 3) * 0.4;
    mesh.position.set(col * 1.45, baseY, row * 1.45);
    scene.add(mesh);

    nodes.push({
      mesh,
      baseY,
      phase: i * 0.45,
      speed: 0.6 + (i % 4) * 0.15,
      label: labels[i % labels.length],
      sizeKb: 64 * ((i % 4) + 1),
    });
  }

  return nodes;
}
