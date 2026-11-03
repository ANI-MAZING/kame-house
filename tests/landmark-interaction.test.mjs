import assert from "node:assert/strict";
import test from "node:test";
import * as THREE from "three";
import { landmarkBounds, pickLandmark } from "../src/components/planet/LandmarkInteraction.ts";

const ray = new THREE.Ray(new THREE.Vector3(0, 0, 60), new THREE.Vector3(0, 0, -1));
function target(key, z) {
  const group = new THREE.Group();
  group.position.z = z;
  group.updateMatrixWorld();
  return { key, group, hitBounds: new THREE.Box3(new THREE.Vector3(-2, -2, -2), new THREE.Vector3(2, 2, 2)) };
}
test("the closest visible landmark wins regardless of list order", () => {
  assert.equal(pickLandmark(THREE, ray, [target("far", 33), target("near", 42)], 30)?.key, "near");
});
test("Earth blocks picking a landmark on its far side", () => {
  assert.equal(pickLandmark(THREE, ray, [target("hidden", -33)], 30), null);
});
test("a raised lookout remains selectable beyond Earth's silhouette", () => {
  const sideRay = new THREE.Ray(new THREE.Vector3(38, 0, 60), new THREE.Vector3(0, 0, -1));
  const lookout = target("skills", 0);
  lookout.group.position.x = 38;
  lookout.group.updateMatrixWorld();
  assert.equal(pickLandmark(THREE, sideRay, [lookout], 30)?.key, "skills");
});
test("site-local bounds preserve a rotated, elevated model's shape", () => {
  const site = new THREE.Group();
  site.position.set(4, 30, 7);
  site.rotation.z = .7;
  const model = new THREE.Group();
  model.position.y = 12;
  model.add(new THREE.Mesh(new THREE.BoxGeometry(8, 4, 6)));
  site.add(model);
  const bounds = landmarkBounds(THREE, model, site);
  assert.ok(Math.abs(bounds.min.y - 9.88) < 1e-6);
  assert.ok(Math.abs(bounds.max.y - 14.12) < 1e-6);
  assert.ok(Math.abs(bounds.getSize(new THREE.Vector3()).x - 8.24) < 1e-6);
});
