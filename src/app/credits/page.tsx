import type { Metadata } from "next";
import { landmarkCredits } from "@/lib/landmarks";
import scenery from "../../../public/models/scenery/manifest.json";

export const metadata: Metadata = { title: "Model credits — Earth Portfolio" };

export default function Credits() {
  return <main className="credits-page">
    <a href="/">← Return to the world</a>
    <h1>The artists behind this world</h1>
    <p>Models adapted for this miniature Dragon Ball world. Source models, creators, and licenses are listed below.</p>
    <ul>
      <li><a href="https://sketchfab.com/3d-models/son-goku-and-kintoun-nimbus-0e05229282e644ab978d7d9c09ab4ec2">Kid Goku &amp; Nimbus</a><span>Antouss · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></span></li>
      {landmarkCredits.map(credit => <li key={credit.id}><a href={credit.source}>{credit.title}</a><span>{credit.author} · <a href={credit.licenseUrl}>{credit.license}</a></span></li>)}
      {scenery.map(({ id, credit }) => <li key={id}><a href={credit.source}>{credit.title}</a><span>{credit.author.replace(/\s*\(https?:\/\/.*\)$/, "")} · <a href={credit.license.match(/\((https?:\/\/[^)]+)\)/)?.[1]}>{credit.license.split(" (")[0].replaceAll("-", " ")}</a></span></li>)}
    </ul>
    <p>Adaptations include miniature-world placement, optimized geometry and textures, cel-style materials, and a redesigned Nimbus cloud. Original creators retain their respective rights.</p>
  </main>;
}
