import type { MascotDefinition } from "../engine/characterTypes";
import { MascotWebglView } from "../engine/webgl/webglView";
import { DRONE_PX_PER_METER } from "./constants";
import { DroneCharacter } from "./droneCharacter";
import { DRONE_PROGRAM } from "./droneShader";
import { DroneView } from "./droneView";

/**
 * The trading drone for `MascotStage`, loaded lazily as its own chunk through
 * `MASCOT_LOADERS.drone`. A stable module-level definition: a new object identity is a new
 * mascot. Without WebGL2 `create` returns null: nothing is drawn, the home button shows the
 * icon, and commands still resolve.
 */
export const tradingDroneMascot: MascotDefinition = {
  id: "trading-drone",
  label: "Trading drone",
  pxPerMeter: DRONE_PX_PER_METER,
  create: (host) => {
    const view = MascotWebglView.create(host, DRONE_PROGRAM);
    if (view === null) return null;
    return new DroneCharacter(host, new DroneView(host, view));
  },
};
