import { createContext } from "react";
import type { TableDensity } from "./tableVariants";

export const TableDensityContext = createContext<TableDensity>("default");
