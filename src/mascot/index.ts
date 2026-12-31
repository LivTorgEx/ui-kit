export { MascotProvider } from "./MascotProvider";
export type { MascotProviderProps } from "./MascotProvider";
export { MascotHome } from "./MascotHome";
export type { MascotHomeProps } from "./MascotHome";
export { MascotStage } from "./MascotStage";
export type { MascotStageProps } from "./MascotStage";
export { useMascot } from "./useMascot";
export { useMascotTarget } from "./useMascotTarget";
export { useMascotAnchor } from "./useMascotAnchor";
export * from "./MascotColumn/index";
export * from "./MascotSurface/index";
export * from "./MascotStatus/index";
export {
  MASCOT_DRAG_SLOP_PX,
  MASCOT_HOVER_MENU_MS,
  MASCOT_LONG_PRESS_MS,
} from "./engine/constants";
export { MASCOT_STATES } from "./engine/types";
export type {
  MascotApi,
  MascotBadge,
  MascotCommandName,
  MascotCommandResult,
  MascotEvent,
  MascotLabels,
  MascotMenuSource,
  MascotMode,
  MascotRefusal,
  MascotSpot,
  MascotState,
  MascotStats,
  MascotTargetInfo,
  MascotTargetOptions,
} from "./engine/types";
export type { MascotDefinition } from "./engine/characterTypes";
export { TradingDroneIcon } from "./drone/TradingDroneIcon";
export type { TradingDroneIconProps } from "./drone/TradingDroneIcon";

/** Every mascot module; each one is its own chunk. */
export interface MascotModules {
  drone: typeof import("./drone");
  bull: typeof import("./bull");
}

export type MascotKind = keyof MascotModules;

/** Lazy loaders: a mascot's code loads only when its loader is called. */
export const MASCOT_LOADERS: { readonly [K in MascotKind]: () => Promise<MascotModules[K]> } = {
  drone: () => import("./drone"),
  bull: () => import("./bull"),
};
