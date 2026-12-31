import type { MascotDragHandle } from "./characterTypes";
import type { TargetEntry, TargetRegistry } from "./targetRegistry";
import type { MascotWorld } from "./world";

/** The element a drag moves; offsets are world metres (y up), applied as a CSS translate. */
export class DragHandle implements MascotDragHandle {
  offsetX = 0;
  offsetY = 0;

  constructor(
    readonly targetId: string,
    readonly entry: TargetEntry,
    private readonly registry: TargetRegistry,
    private readonly world: MascotWorld,
    readonly startX: number,
    readonly startY: number,
    readonly goalX: number,
    readonly goalY: number,
  ) {}

  setOffset(dx: number, dy: number): void {
    this.offsetX = dx;
    this.offsetY = dy;
    const ppm = this.world.pxPerMeter;
    this.registry.setOffset(this.entry, dx * ppm, -dy * ppm);
  }

  remaining(): number {
    const dx = this.startX + this.offsetX - this.goalX;
    const dy = this.startY + this.offsetY - this.goalY;
    return Math.sqrt(dx * dx + dy * dy);
  }

  /** The goal as an offset in viewport px (y down). */
  goalOffsetPx(out: { x: number; y: number }): void {
    const ppm = this.world.pxPerMeter;
    out.x = (this.goalX - this.startX) * ppm;
    out.y = -(this.goalY - this.startY) * ppm;
  }
}
