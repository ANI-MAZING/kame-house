import type { BufferGeometry, Material } from "three";

/** A rounded, golden Nimbus with an attached tapered tail, modeled after the reference. */
export function createNimbusCloud(
  THREE: typeof import("three"),
  mergeGeometries?: (geometries: BufferGeometry[]) => BufferGeometry | null,
) {
  const group = new THREE.Group();
  group.name = "Nimbus — golden cloud and flowing tail";

  const gradient = new THREE.DataTexture(
    new Uint8Array([100, 100, 100, 255, 178, 178, 178, 255, 255, 255, 255, 255]),
    3, 1, THREE.RGBAFormat,
  );
  gradient.minFilter = THREE.NearestFilter;
  gradient.magFilter = THREE.NearestFilter;
  gradient.generateMipmaps = false;
  gradient.needsUpdate = true;

  const gold = new THREE.MeshToonMaterial({
    color: "#ffc52b", gradientMap: gradient, emissive: "#b27309", emissiveIntensity: .1,
  });
  const amber = new THREE.MeshToonMaterial({
    color: "#f5ae19", gradientMap: gradient, emissive: "#9d5905", emissiveIntensity: .1,
  });
  const outline = new THREE.MeshBasicMaterial({ color: "#a66d17", side: THREE.BackSide });
  const curlInk = new THREE.MeshBasicMaterial({ color: "#bb811d" });

  function addMerged(geometries: BufferGeometry[], material: Material, castShadow = true) {
    const merged = mergeGeometries?.(geometries);
    const meshes = (merged ? [merged] : geometries).map((geometry) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.castShadow = castShadow;
      mesh.receiveShadow = castShadow;
      group.add(mesh);
      return mesh;
    });
    if (merged) geometries.forEach((geometry) => geometry.dispose());
    return meshes;
  }

  // Overlapping, smooth lobes make one compact cloud, with larger scallops at the rim.
  // Top lobes meet the feet of the normalized Goku model at approximately y = .6.
  const lobes = [
    [0, -.16, .05, 1.04, .53, 1.02, 0],
    [0, -.12, .74, .69, .49, .62, 0],
    [-.72, -.12, .40, .61, .48, .64, 0],
    [.72, -.13, .40, .62, .49, .64, 0],
    [-.81, -.19, -.30, .56, .43, .59, 0],
    [.80, -.17, -.31, .58, .44, .61, 0],
    [-.38, -.20, -.78, .59, .44, .57, 1],
    [.36, -.18, -.80, .59, .44, .56, 0],
    [-.39, .17, .23, .49, .45, .48, 0],
    [.35, .18, .23, .51, .45, .50, 0],
    [0, .19, -.32, .54, .43, .53, 0],
    [-.47, -.40, .45, .53, .31, .47, 1],
    [.46, -.39, .43, .54, .32, .49, 1],
    [0, -.43, -.22, .68, .31, .73, 1],
  ] as const;
  const sphere = new THREE.SphereGeometry(1, 22, 14);
  const body: BufferGeometry[][] = [[], []];
  const edges: BufferGeometry[] = [];
  for (const [x, y, z, sx, sy, sz, shade] of lobes) {
    body[shade].push(sphere.clone().scale(sx, sy, sz).translate(x, y, z));
    edges.push(sphere.clone().scale(sx * 1.014, sy * 1.014, sz * 1.014).translate(x, y, z));
  }
  sphere.dispose();
  addMerged(edges, outline, false);
  addMerged(body[0], gold);
  addMerged(body[1], amber);

  // Curled strokes follow the surface of three lobes, like the illustrated reference.
  const curls: BufferGeometry[] = [];
  function curl(x: number, y: number, z: number, sx: number, sy: number, sz: number, side = 0) {
    const points = [];
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      const angle = t * Math.PI * 2.55;
      const radius = .56 * (1 - t) + .035;
      const a = Math.cos(angle) * radius;
      const b = Math.sin(angle) * radius;
      const surface = Math.sqrt(Math.max(0, 1 - a * a - b * b)) + .018;
      points.push(side
        ? new THREE.Vector3(x + side * sx * surface, y + sy * b, z + sz * a)
        : new THREE.Vector3(x + sx * a, y + sy * b, z + sz * surface));
    }
    curls.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 60, .012, 5, false));
  }
  curl(0, -.12, .74, .69, .49, .62);
  curl(-.81, -.19, -.30, .56, .43, .59, -1);
  curl(.80, -.17, -.31, .58, .44, .61, 1);
  addMerged(curls, curlInk, false);

  // This is solid, attached geometry. No particles, emission, fading, or detached smoke.
  const segments = 46, sides = 12;
  const positions = new Float32Array((segments + 1) * (sides + 1) * 3);
  const indices: number[] = [];
  for (let i = 0; i < segments; i++) for (let j = 0; j < sides; j++) {
    const a = i * (sides + 1) + j;
    const b = a + sides + 1;
    indices.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const tailGeometry = new THREE.BufferGeometry();
  tailGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage));
  tailGeometry.setIndex(indices);
  const tail = new THREE.Mesh(tailGeometry, gold);
  tail.name = "Long tapered Nimbus tail";
  tail.castShadow = true;
  tail.receiveShadow = true;
  group.add(tail);
  const tailEdge = new THREE.Mesh(tailGeometry, outline);
  tailEdge.scale.set(1.025, 1.025, 1.003);
  group.add(tailEdge);

  function shapeTail(time: number, speed: number, turn: number) {
    const bend = THREE.MathUtils.clamp(-turn * .35, -.7, .7);
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const flutter = Math.sin(time * 1.8 - t * 3.2) * (.035 + Math.abs(speed) * .12) * t * t;
      const x = Math.sin(t * Math.PI * 1.5) * .16 + bend * t * t;
      const y = -.15 + Math.sin(t * Math.PI * 1.2) * .22 + flutter;
      const z = -.65 - t * 4.8;
      const radius = .39 * Math.pow(1 - t, 1.65) + .003;
      for (let j = 0; j <= sides; j++) {
        const angle = j / sides * Math.PI * 2;
        const k = (i * (sides + 1) + j) * 3;
        positions[k] = x + Math.cos(angle) * radius;
        positions[k + 1] = y + Math.sin(angle) * radius * .65;
        positions[k + 2] = z;
      }
    }
    tailGeometry.attributes.position.needsUpdate = true;
    tailGeometry.computeVertexNormals();
    tailGeometry.computeBoundingSphere();
  }
  shapeTail(0, 0, 0);

  return {
    group,
    update(time: number, speed: number, turn: number, reducedMotion: boolean) {
      if (!reducedMotion) shapeTail(time, speed, turn);
    },
  };
}
