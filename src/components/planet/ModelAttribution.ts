import { landmarkCredits } from "@/lib/landmarks";
import scenery from "../../../public/models/scenery/manifest.json";

export function createModelAttribution(doc: Document) {
  const details = doc.createElement("details");
  details.className = "tp-attribution";
  const summary = doc.createElement("summary");
  summary.textContent = "3D model sources";
  details.append(summary);
  const list = doc.createElement("div");
  list.className = "tp-attribution-list";
  const credits = [
    { title: "Kid Goku & Nimbus", author: "Antouss", source: "https://sketchfab.com/3d-models/son-goku-and-kintoun-nimbus-0e05229282e644ab978d7d9c09ab4ec2", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/" },
    ...landmarkCredits,
    ...scenery.map(({ credit }) => ({
      title: credit.title,
      author: credit.author.replace(/\s*\(https?:\/\/.*\)$/, ""),
      source: credit.source,
      license: credit.license.split(" (")[0].replaceAll("-", " "),
      licenseUrl: credit.license.match(/\((https?:\/\/[^)]+)\)/)?.[1].replace("http://", "https://") ?? credit.source,
    })),
  ];
  for (const credit of credits) {
    const row = doc.createElement("p");
    const source = doc.createElement("a"), license = doc.createElement("a");
    source.textContent = credit.title;
    source.href = credit.source;
    license.textContent = credit.license;
    license.href = credit.licenseUrl;
    for (const link of [source, license]) { link.target = "_blank"; link.rel = "noopener noreferrer"; }
    row.append(source, ` — ${credit.author} · `, license);
    list.append(row);
  }
  const note = doc.createElement("p");
  note.textContent = "Adapted for this world: miniature placement, optimized geometry and textures, cel-style materials, and a redesigned Nimbus. Original creators retain their rights and source licenses.";
  list.append(note);
  details.append(list);
  return details;
}
