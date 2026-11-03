import type * as Three from "three";

export interface LandmarkTarget {
  key: string;
  group: Three.Group;
  hitBounds?: Three.Box3;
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
