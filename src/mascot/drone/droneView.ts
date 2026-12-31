import type { MascotHost, MascotRenderStats } from "../engine/characterTypes";
import { createWebglScissor } from "../engine/webgl/webglFrame";
import type { MascotWebglView, WebglFollow } from "../engine/webgl/webglView";
import { VIEW_HALF } from "./constants";
import type { DroneDisplay } from "./droneDisplay";
import { writeDroneFrame, type DronePose } from "./droneFrame";
import type { DroneLook, DronePalette } from "./droneLook";
import {
  createDroneUniforms,
  type DroneMat3Uniform,
  type DroneVec3Uniform,
  type DroneVec4Uniform,
} from "./droneUniforms";

/** The drone's canvas is small and tight around it: it follows to the nearest CSS pixel. */
const PIXEL_FOLLOW: WebglFollow = { kind: "pixel" };

/**
 * The drone on screen: a small square WebGL canvas centred on it (the scissored SDF draw) on the
 * shared WebGL core, which also recovers a lost context. A viewport resize needs nothing here
 * (the core renders a docked drone again by itself).
 */
export class DroneView implements DroneDisplay {
  private readonly uniforms = createDroneUniforms();
  private readonly scissor = createWebglScissor();

  constructor(
    private readonly host: MascotHost,
    private readonly view: MascotWebglView<DroneVec4Uniform, DroneVec3Uniform, DroneMat3Uniform>,
  ) {}

  render(pose: DronePose, look: DroneLook, palette: DronePalette): void {
    const world = this.host.world;
    const css = Math.round(VIEW_HALF * 2 * world.pxPerMeter);
    const cx = world.xToPx(pose.x);
    const cy = world.yToPx(pose.y);
    const view = this.view;
    view.place(PIXEL_FOLLOW, css, css, cx - css / 2, cy - css / 2, cx, cy);
    if (!view.ready) return;
    writeDroneFrame(this.uniforms, pose, look, palette, world, view.frame, this.scissor);
    view.draw(this.uniforms, this.scissor);
  }

  readStats(out: MascotRenderStats): void {
    this.view.readStats(out);
  }

  dispose(): void {
    this.view.dispose();
  }
}
