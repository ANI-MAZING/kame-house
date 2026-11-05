export const flightKeys = ["KeyW", "KeyA", "KeyS", "KeyD"] as const;
export type FlightKey = typeof flightKeys[number];
// Include tablets with a trackpad attached: touch may not be the primary pointer.
export const virtualControlsQuery = "(max-width: 1024px), (any-pointer: coarse)";
type Source = "keyboard" | "virtual";

/** Both devices share flight state; releasing one never releases the other. */
export class FlightInput {
  readonly keys = new Set<string>();
  private keyboard = new Set<string>();
  private virtual = new Set<string>();

  set(code: string, pressed: boolean, source: Source) {
    const device = source === "keyboard" ? this.keyboard : this.virtual;
    if (pressed) device.add(code); else device.delete(code);
    this.sync();
  }
  clear(source?: Source) {
    if (!source || source === "keyboard") this.keyboard.clear();
    if (!source || source === "virtual") this.virtual.clear();
    this.sync();
  }
  private sync() {
    this.keys.clear();
    for (const code of this.keyboard) this.keys.add(code);
    for (const code of this.virtual) this.keys.add(code);
  }
}
