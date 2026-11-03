import type * as Three from "three";
import type { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { disposeLandmark } from "./LandmarkModels";

/** Load each decorative model once; all placements share its geometry and textures. */
export function loadSceneryModel({ THREE, loader, id, placements, celRamp, anisotropy, onReady }: {
  THREE: typeof import("three");
  loader: GLTFLoader;
  id: string;
  placements: { anchor: Three.Group; width: number }[];
  celRamp: Three.Texture;
  anisotropy: number;
  onReady: (count: number) => void;
}) {
  let destroyed = false;
  let source: Three.Group | null = null;
  const copies: Three.Group[] = [];
  loader.load(`/models/scenery/${id}.glb`, gltf => {
    const model = gltf.scene;
    if (destroyed) { disposeLandmark(model); return; }
    const styled = new Map<Three.Material, Three.Material>();
    model.traverse(object => {
      const part = object as Three.Mesh;
      if (!part.isMesh) return;
      const materials = (Array.isArray(part.material) ? part.material : [part.material]).map(base => {
        if (styled.has(base)) return styled.get(base)!;
        const material = base as Three.MeshStandardMaterial;
        for (const value of Object.values(material)) if (value?.isTexture) value.anisotropy = anisotropy;
        if (material.transparent || !material.color) {
          material.depthWrite = false;
          material.side = THREE.FrontSide;
          styled.set(base, material);
          return material;
        }
        const toon = new THREE.MeshToonMaterial({ color: material.color, map: material.map,
          normalMap: material.normalMap, normalScale: material.normalScale,
          emissive: material.emissive, emissiveMap: material.emissiveMap,
          emissiveIntensity: material.emissiveIntensity, side: material.side,
          alphaTest: material.alphaTest, vertexColors: material.vertexColors, gradientMap: celRamp });
        styled.set(base, toon);
        material.dispose();
        return toon;
      });
      part.material = Array.isArray(part.material) ? materials : materials[0];
      part.castShadow = materials.some(material => !material.transparent);
      part.receiveShadow = true;
    });
    model.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(model);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    const scale = 1 / Math.max(size.x, size.z, .001);
    model.scale.setScalar(scale);
    model.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);
    source = model;
    for (const placement of placements) {
      const copy = new THREE.Group();
      copy.name = `scenery-${id}`;
      copy.add(model.clone(true));
      copy.scale.setScalar(placement.width);
      placement.anchor.add(copy);
      copies.push(copy);
    }
    onReady(copies.length);
  }, undefined, () => { if (!destroyed) onReady(0); });
  return { dispose() {
    destroyed = true;
    copies.forEach(copy => copy.removeFromParent());
    if (source) { disposeLandmark(source); source = null; }
  } };
}
