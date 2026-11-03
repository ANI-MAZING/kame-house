import type * as Three from "three";

export interface LandmarkTarget {
  key: string;
  group: Three.Group;
  hitBounds?: Three.Box3;
}

export interface NearbyTarget {
  key: string;
  padWorld: Three.Vector3;
  width: number;
}

/** Use real 3D distance so flying under the Lookout doesn't count as arriving. */
export function nearbyLandmark<T extends NearbyTarget>(position: Three.Vector3, targets: T[], currentKey?: string): T | null {
  let nearest: T | null = null;
  let distance = Infinity;
  let current: T | null = null;
  let currentDistance = Infinity;
  for (const target of targets) {
    const d = position.distanceTo(target.padWorld);
    const range = Math.max(12, target.width * .7);
    if (target.key === currentKey && d <= range + 2) { current = target; currentDistance = d; }
    if (d <= range && d < distance) { nearest = target; distance = d; }
  }
  // A small exit margin stops the prompt flickering at a section boundary.
  return current && currentDistance <= distance + 1.5 ? current : nearest;
}

/** Cache each imported model's bounds in its site's coordinate system. */
export function landmarkBounds(THREE: typeof import("three"), model: Three.Object3D, site: Three.Group) {
  site.updateWorldMatrix(true, true);
  const inverse = site.matrixWorld.clone().invert();
  const bounds = new THREE.Box3();
  model.traverse(object => {
    const part = object as Three.Mesh;
    if (!part.isMesh) return;
    part.geometry.computeBoundingBox();
    if (part.geometry.boundingBox) bounds.union(part.geometry.boundingBox.clone().applyMatrix4(
      new THREE.Matrix4().multiplyMatrices(inverse, part.matrixWorld),
    ));
  });
  return bounds.expandByScalar(.12);
}

/** Seven box tests replace raycasting hundreds of thousands of model triangles. */
export function pickLandmark<T extends LandmarkTarget>(THREE: typeof import("three"), ray: Three.Ray, targets: T[], radius: number): T | null {
  const horizon = ray.intersectSphere(new THREE.Sphere(new THREE.Vector3(), radius), new THREE.Vector3());
  let distance = horizon ? ray.origin.distanceTo(horizon) + .15 : Infinity;
  let nearest: T | null = null;
  for (const target of targets) {
    if (!target.hitBounds) continue;
    const local = ray.clone().applyMatrix4(target.group.matrixWorld.clone().invert());
    const hit = local.intersectBox(target.hitBounds, new THREE.Vector3());
    if (!hit) continue;
    hit.applyMatrix4(target.group.matrixWorld);
    const d = ray.origin.distanceTo(hit);
    if (d < distance) { nearest = target; distance = d; }
  }
  return nearest;
}
