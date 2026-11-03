import type * as Three from "three";
import type { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { LandmarkSpec } from "@/lib/landmarks";

/** Frees both attached assets and asynchronous loads that finish after teardown. */
export function disposeLandmark(model: Three.Object3D) {
  const geometries = new Set<Three.BufferGeometry>();
  const materials = new Set<Three.Material>();
  const textures = new Set<Three.Texture>();
  model.traverse((object) => {
    const part = object as Three.Mesh;
    if (part.geometry) geometries.add(part.geometry);
    if (part.material) (Array.isArray(part.material) ? part.material : [part.material]).forEach((material) => materials.add(material));
  });
  materials.forEach((material) => Object.values(material).forEach((value) => {
    if (value?.isTexture) textures.add(value);
  }));
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
  textures.forEach((texture) => {
    texture.dispose();
    const bitmap = texture.source?.data;
    if (typeof bitmap?.close === "function") bitmap.close();
  });
}

export function loadLandmarkModel({ THREE, loader, spec, parent, anisotropy, celRamp, onReady, onError }: {
  THREE: typeof import("three");
  loader: GLTFLoader;
  spec: LandmarkSpec;
  parent: Three.Group;
  anisotropy: number;
  celRamp: Three.Texture;
  onReady: (model: Three.Group, height: number, bounds: Three.Box3) => void;
  onError: () => void;
}) {
  let destroyed = false;
  let loaded: Three.Group | null = null;
  loader.load(`/models/landmarks/${spec.id}.glb`, (gltf) => {
    const model = gltf.scene;
    if (destroyed) { disposeLandmark(model); return; }
    try {
      model.rotation.y += spec.yaw;
      model.updateMatrixWorld(true);
      const bounds = new THREE.Box3().setFromObject(model);
      const size = bounds.getSize(new THREE.Vector3());
      const center = bounds.getCenter(new THREE.Vector3());
      const span = Math.max(size.x, size.z);
      if (!Number.isFinite(span) || span <= 0) throw new Error("Empty landmark");
      const scale = spec.footprint / span;
      const floor = spec.sourceFloor ?? bounds.min.y;
      model.scale.setScalar(scale);
      model.position.set(-center.x * scale, spec.lift - floor * scale, -center.z * scale);
      const styled = new Map<Three.Material, Three.Material>();
      model.traverse((object) => {
        const part = object as Three.Mesh;
        if (!part.isMesh) return;
        const materials = Array.isArray(part.material) ? part.material : [part.material];
        part.castShadow = materials.some((material) => !material.transparent);
        part.receiveShadow = true;
        const fitted = materials.map((base) => {
          const existing = styled.get(base);
          if (existing) return existing;
          const material = base as Three.MeshPhysicalMaterial;
          if (spec.id === "kame-house") {
            if (material.name === "Mat.1") material.color.set("#ed8aab");
            if (material.name === "Mat.2") material.color.set("#b52c38");
          }
          material.toneMapped = true;
          if (typeof material.roughness === "number") material.roughness = Math.max(.48, material.roughness);
          if (typeof material.metalness === "number") material.metalness = Math.min(.35, material.metalness);
          if (typeof material.ior === "number") material.ior = Math.min(1.5, material.ior);
          if (typeof material.specularIntensity === "number") material.specularIntensity = Math.min(.45, material.specularIntensity);
          // The source hourglass glass uses black specular-only paint, which
          // needs an environment map in its original renderer. Fit it to our sky.
          if (spec.id === "time-chamber" && material.name === "Material.003") {
            material.color.set("#b3dce4");
            material.metalness = 0;
            material.roughness = .18;
            material.transparent = true;
            material.opacity = .28;
            material.depthWrite = false;
            material.side = THREE.FrontSide;
            material.needsUpdate = true;
            part.castShadow = false;
          }
          for (const value of Object.values(material)) if (value?.isTexture) value.anisotropy = anisotropy;
          // Retain painted textures and glass while unifying opaque architecture
          // with the terrain's stepped anime lighting.
          if (!material.transparent && material.color && "roughness" in material) {
            const toon = new THREE.MeshToonMaterial({
              name: material.name,
              color: material.color,
              map: material.map,
              normalMap: material.normalMap,
              normalScale: material.normalScale,
              emissive: material.emissive,
              emissiveMap: material.emissiveMap,
              emissiveIntensity: material.emissiveIntensity,
              aoMap: material.aoMap,
              aoMapIntensity: material.aoMapIntensity,
              side: material.side,
              alphaTest: material.alphaTest,
              vertexColors: material.vertexColors,
              gradientMap: celRamp,
            });
            styled.set(base, toon);
            material.dispose();
            return toon;
          }
          styled.set(base, material);
          return material;
        });
        part.material = Array.isArray(part.material) ? fitted : fitted[0];
      });
      loaded = model;
      parent.add(model);
      model.updateWorldMatrix(true, true);
      onReady(model, (bounds.max.y - floor) * scale + spec.lift, new THREE.Box3().setFromObject(model));
    } catch {
      model.removeFromParent();
      disposeLandmark(model);
      loaded = null;
      onError();
    }
  }, undefined, () => { if (!destroyed) onError(); });

  return {
    dispose() {
      destroyed = true;
      if (loaded) {
        loaded.removeFromParent();
        disposeLandmark(loaded);
        loaded = null;
      }
    },
  };
}
