import manifest from "../../public/models/landmarks/manifest.json";
import type { Destination } from "./portfolio";

export interface LandmarkSpec {
  id: string;
  title: string;
  footprint: number;
  yaw: number;
  lift: number;
  /** Use a known sea/deck origin instead of the mesh's lowest vertex. */
  sourceFloor?: number;
  pad: readonly [number, number, number]; // x, z, nominal height above the site
  focus: number;
  cameraDistance: number;
  foundation: "island" | "grass" | "stone" | "floating" | "launchpad";
}

export const landmarks: Record<Destination, LandmarkSpec> = {
  home: { id: "kame-house", title: "Kame House", footprint: 13.2, yaw: 0, lift: 0,
    sourceFloor: 0, pad: [2.4, 3.8, .4], cameraDistance: 18.5, focus: .42, foundation: "island" },
  about: { id: "childhood-home", title: "Goku’s Childhood Home", footprint: 10.4, yaw: 0, lift: 0,
    pad: [3.5, 5.9, 0], cameraDistance: 25, focus: .43, foundation: "grass" },
  projects: { id: "capsule-corp", title: "Capsule Corp", footprint: 17.2, yaw: 0, lift: 0,
    pad: [4.4, 6.2, .2], cameraDistance: 28.5, focus: .45, foundation: "grass" },
  experience: { id: "tournament", title: "World Martial Arts Tournament", footprint: 16.5, yaw: 0, lift: 0,
    pad: [3.8, 7.7, 0], cameraDistance: 26, focus: .48, foundation: "stone" },
  skills: { id: "lookout", title: "Dende’s Lookout", footprint: 13.4, yaw: -Math.PI / 2, lift: .8,
    pad: [2.5, 2.4, 7.1], cameraDistance: 28, focus: .76, foundation: "floating" },
  journal: { id: "time-chamber", title: "Hyperbolic Time Chamber", footprint: 12.6, yaw: Math.PI * .75, lift: 0,
    pad: [3.2, 4.8, .2], cameraDistance: 25, focus: .45, foundation: "stone" },
  contact: { id: "spaceship", title: "Capsule Corp Spaceship", footprint: 10.2, yaw: 0, lift: 0,
    pad: [3.2, 5.5, .2], cameraDistance: 26, focus: .48, foundation: "launchpad" },
};

export function landmarkSource(id: string) {
  const asset = manifest.find((entry) => entry.id === id);
  if (!asset) throw new Error(`Unknown landmark asset: ${id}`);
  return asset;
}

export function nominalLandmarkHeight(spec: LandmarkSpec) {
  const asset = landmarkSource(spec.id);
  const scale = spec.footprint / Math.max(asset.width, asset.depth);
  const floor = spec.sourceFloor ?? asset.bounds.min[1];
  return (asset.bounds.max[1] - floor) * scale + spec.lift;
}

export const landmarkCredits = manifest.map(({ id, credit }) => ({
  id,
  title: credit.title,
  author: credit.author.replace(/\s*\(https?:\/\/.*\)$/, ""),
  source: credit.source,
  license: credit.license.split(" (")[0].replaceAll("-", " "),
  licenseUrl: credit.license.match(/\((https?:\/\/[^)]+)\)/)?.[1].replace("http://", "https://") ?? credit.source,
}));
