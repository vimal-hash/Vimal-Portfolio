import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Drawn instead of a mesh that has been merged. The mesh itself stays, because some carry lights.
const HIDDEN = new THREE.MeshBasicMaterial({ visible: false });

type Batch = { material: THREE.MeshStandardMaterial; parts: THREE.BufferGeometry[] };

// Materials that only differ in colour can share one draw call.
function batchKey(mesh: THREE.Mesh): string | null {
  const m = mesh.material as THREE.MeshStandardMaterial;
  // Exactly this class. Subclasses such as the reflective floor keep the same type name but carry state clone() drops.
  if (Array.isArray(mesh.material) || m.constructor !== THREE.MeshStandardMaterial) return null;
  if (m.map || m.metalnessMap || m.roughnessMap || m.normalMap || m.emissiveMap || m.aoMap || m.alphaMap) return null;
  if (m.transparent || m.vertexColors || m.displacementMap) return null;
  // Shadows are drawn per mesh, and a mirrored mesh would light its faces from the wrong side.
  if (mesh.castShadow || mesh.receiveShadow || mesh.matrixWorld.determinant() < 0) return null;
  return [m.roughness, m.metalness, m.emissive.getHexString(), m.emissiveIntensity, m.side, m.flatShading].join('|');
}

/**
 * Merges the meshes under `root` whose materials differ only in colour, with the colour moved into the
 * vertices. The scene looks the same and the logo wall goes from dozens of draw calls to a few.
 * Returns a function that undoes it.
 */
export function batchFlatMeshes(root: THREE.Object3D) {
  root.updateWorldMatrix(true, true);
  const toRoot = root.matrixWorld.clone().invert();
  const batches = new Map<string, Batch>();
  const merged: THREE.Mesh[] = [];
  const restore: [THREE.Mesh, THREE.Material][] = [];

  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    const key = batchKey(mesh);
    if (!key) return;

    const source = mesh.geometry;
    const part = new THREE.BufferGeometry();
    part.setAttribute('position', source.getAttribute('position').clone());
    part.setAttribute('normal', source.getAttribute('normal').clone());
    const count = part.getAttribute('position').count;
    part.setIndex(source.index ? source.index.clone() : [...Array(count).keys()]);
    part.applyMatrix4(new THREE.Matrix4().multiplyMatrices(toRoot, mesh.matrixWorld));

    const color = (mesh.material as THREE.MeshStandardMaterial).color;
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) color.toArray(colors, i * 3);
    part.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    let batch = batches.get(key);
    if (!batch) {
      const material = (mesh.material as THREE.MeshStandardMaterial).clone();
      material.color.set(0xffffff);
      material.vertexColors = true;
      batch = { material, parts: [] };
      batches.set(key, batch);
    }
    batch.parts.push(part);
    restore.push([mesh, mesh.material as THREE.Material]);
    mesh.material = HIDDEN;
  });

  batches.forEach(({ material, parts }) => {
    const geometry = mergeGeometries(parts);
    parts.forEach((part) => part.dispose());
    if (!geometry) return;
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = 'batched';
    root.add(mesh);
    merged.push(mesh);
  });

  return () => {
    restore.forEach(([mesh, material]) => (mesh.material = material));
    merged.forEach((mesh) => {
      mesh.removeFromParent();
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
    });
  };
}
