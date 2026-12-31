import type { MascotRenderStats } from "../engine/characterTypes";
import type { DroneLook, DronePalette } from "./droneLook";
import type { DronePose } from "./droneFrame";

/**
 * What draws the drone: the WebGL canvas that follows it. The character drives it once per
 * rendered frame; simulations run the character without one.
 */
export interface DroneDisplay {
  render(pose: DronePose, look: DroneLook, palette: DronePalette): void;
  readStats(out: MascotRenderStats): void;
  dispose(): void;
}
