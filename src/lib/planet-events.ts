import type { Destination } from "./portfolio";

type PlanetCommand =
  | { type: "visit"; key: Destination }
  | { type: "close" | "overview" }
  | { type: "night" | "sound"; on: boolean }
  | { type: "enter"; sound: boolean };

export function commandPlanet(command: PlanetCommand) {
  window.dispatchEvent(new CustomEvent("planet:command", { detail: command }));
}
