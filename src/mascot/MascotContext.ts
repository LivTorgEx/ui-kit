"use client";

import { createContext } from "react";
import type { MascotRuntime } from "./engine/mascotRuntime";

/** The provider's runtime; null outside `MascotProvider`. */
export const MascotContext = createContext<MascotRuntime | null>(null);
