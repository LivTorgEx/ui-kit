import { clamp } from "../engine/math";
import type { MascotRuntime } from "../engine/mascotRuntime";
import { createRect } from "../engine/targetRegistry";
import type { MascotCommandResult, MascotEvent, MascotPoint } from "../engine/types";

export type DemoSource = "mascot" | "user";

export interface DemoLogEntry {
  readonly id: number;
  readonly text: string;
}

export interface DemoCommand {
  /** Button text. */
  readonly label: string;
  readonly run: (mascot: MascotRuntime) => Promise<MascotCommandResult>;
}

/** Free-drop candidates, as fractions of the viewport (tried nearest the centre first). */
const FREE_FRACTIONS: readonly number[] = [0.1, 0.3, 0.5, 0.7, 0.9];

const FREE_CANDIDATES: readonly MascotPoint[] = FREE_FRACTIONS.flatMap((fy) =>
  FREE_FRACTIONS.map((fx) => ({ x: fx, y: fy })),
).sort((a, b) => Math.hypot(a.x - 0.5, a.y - 0.5) - Math.hypot(b.x - 0.5, b.y - 0.5));

/**
 * A free drag destination for the position card, viewport px: the candidate nearest the centre
 * where the card (kept inside the viewport as the drag keeps it) covers no control and no secret
 * element; the centre when none is free.
 */
export function freeDropPoint(runtime: MascotRuntime): MascotPoint {
  const { registry, world } = runtime;
  const vw = world.widthPx;
  const vh = world.heightPx;
  const card = registry.get("position");
  if (card === undefined) return { x: vw / 2, y: vh / 2 };
  const w = card.rect.right - card.rect.left;
  const h = card.rect.bottom - card.rect.top;
  const scratch = createRect();
  for (const candidate of FREE_CANDIDATES) {
    const x = clamp(candidate.x * vw, w / 2 + 4, Math.max(w / 2 + 4, vw - w / 2 - 4));
    const y = clamp(candidate.y * vh, h / 2 + 4, Math.max(h / 2 + 4, vh - h / 2 - 4));
    const left = x - w / 2;
    const top = y - h / 2;
    const right = x + w / 2;
    const bottom = y + h / 2;
    if (world.controls.overlaps(left, top, right, bottom)) continue;
    let secret = false;
    for (const entry of registry.values()) {
      if (!entry.options().secret) continue;
      const r = registry.visibleRect(entry, scratch);
      if (left < r.right && right > r.left && top < r.bottom && bottom > r.top) secret = true;
    }
    if (!secret) return { x, y };
  }
  return { x: vw / 2, y: vh / 2 };
}

/** Every command with an accepted target. */
export const DEMO_COMMANDS: readonly DemoCommand[] = [
  { label: "walkTo(market)", run: (m) => m.walkTo("market") },
  { label: "walkTo(account)", run: (m) => m.walkTo("account") },
  { label: "walkTo(api-key)", run: (m) => m.walkTo("api-key") },
  { label: "pointAt(sell)", run: (m) => m.pointAt("sell") },
  { label: "pointAt(api-key)", run: (m) => m.pointAt("api-key") },
  { label: "press(buy)", run: (m) => m.press("buy") },
  { label: "press(sell)", run: (m) => m.press("sell") },
  { label: "press(deposit)", run: (m) => m.press("deposit") },
  { label: "drag(position, slot-b)", run: (m) => m.drag("position", "slot-b") },
  { label: "drag(position, slot-a)", run: (m) => m.drag("position", "slot-a") },
  { label: "drag(position, free spot)", run: (m) => m.drag("position", freeDropPoint(m)) },
  { label: "park()", run: (m) => m.park() },
];

/** Commands the mascot must refuse, each with the expected reason in its label. */
export const DEMO_REFUSALS: readonly DemoCommand[] = [
  { label: "press(api-key) → secret", run: (m) => m.press("api-key") },
  { label: "drag(api-key) → secret", run: (m) => m.drag("api-key", "slot-a") },
  { label: "drag(position, api-key) → secret", run: (m) => m.drag("position", "api-key") },
  { label: "press(market) → not-pressable", run: (m) => m.press("market") },
  { label: "drag(market) → not-draggable", run: (m) => m.drag("market", "slot-a") },
  { label: "walkTo(nowhere) → unknown", run: (m) => m.walkTo("nowhere") },
];

export const DEMO_LINES: readonly string[] = [
  "Hi, I'm your LivTorgEx assistant. Ask me to place an order.",
  "Your BTC long is up 2.41% today.",
  "Funding flips in two hours: consider your position size.",
  "I never touch your API key.",
];

export function describeResult(result: MascotCommandResult): string {
  return result.ok ? "ok" : `refused: ${result.reason}`;
}

/** One log line for a mascot event. */
export function describeEvent(event: MascotEvent): string {
  switch (event.type) {
    case "command":
      return `${event.command}(${event.targetId ?? ""}) → ${describeResult(event.result)}`;
    case "press":
      return `onPress(${event.targetId}) by the mascot`;
    case "drag-end":
      return `onDragEnd(${event.targetId}) dx ${event.end.dx.toFixed(0)}, dy ${event.end.dy.toFixed(0)}`;
    case "refused":
      return `refused ${event.targetId}: ${event.reason}`;
    case "grab":
      return "grabbed by the pointer";
    case "throw":
      return `thrown at ${event.speed.toFixed(1)} m/s`;
    case "poke":
      return "poked";
    case "standby":
      return event.on ? "standby on" : "standby off";
  }
}
