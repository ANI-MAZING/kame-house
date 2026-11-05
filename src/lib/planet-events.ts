import type { Destination } from "./portfolio";
import type { FlightKey } from "./flight-input";

type PlanetCommand =
  | { type: "visit"; key: Destination }
  | { type: "close" | "overview" }
  | { type: "night" | "sound"; on: boolean }
  | { type: "enter"; sound: boolean }
  | { type: "flight-input"; key: FlightKey; pressed: boolean }
  | { type: "release-flight-input" };

export function commandPlanet(command: PlanetCommand) {
  window.dispatchEvent(new CustomEvent("planet:command", { detail: command }));
}
