"use client";

import {
  PanelBottom,
  PanelLeft,
  PanelRight,
  PictureInPicture2,
  type LucideIcon,
} from "lucide-react";
import { ActionMenu, type ActionMenuEntry } from "../ActionMenu/ActionMenu";
import { Button } from "../Button/Button";
import type { FloatingPanelDock, FloatingPanelDockSide } from "./floatingPanelGeometry";

/** The texts of the position menu. */
export interface FloatingPanelDockMenuLabels {
  /** The menu button and the menu. */
  position: string;
  float: string;
  dockLeft: string;
  dockRight: string;
  dockBottom: string;
}

export interface FloatingPanelDockMenuProps {
  dock: FloatingPanelDock;
  /** The edges the panel may dock to. */
  docks: readonly FloatingPanelDockSide[];
  labels: FloatingPanelDockMenuLabels;
  onDockChange: (dock: FloatingPanelDock) => void;
}

const DOCK_ORDER: readonly FloatingPanelDock[] = ["floating", "left", "right", "bottom"];

const DOCK_ICONS: Record<FloatingPanelDock, LucideIcon> = {
  floating: PictureInPicture2,
  left: PanelLeft,
  right: PanelRight,
  bottom: PanelBottom,
};

function dockLabel(dock: FloatingPanelDock, labels: FloatingPanelDockMenuLabels): string {
  switch (dock) {
    case "floating":
      return labels.float;
    case "left":
      return labels.dockLeft;
    case "right":
      return labels.dockRight;
    case "bottom":
      return labels.dockBottom;
  }
}

/**
 * Internal: the `FloatingPanel` position menu in the header, the keyboard and single-click way
 * to dock the panel to an allowed edge or float it again. The button shows the current place.
 */
export function FloatingPanelDockMenu({
  dock,
  docks,
  labels,
  onDockChange,
}: FloatingPanelDockMenuProps) {
  const CurrentIcon = DOCK_ICONS[dock];
  const items: ActionMenuEntry[] = [
    { kind: "label", id: "position", label: labels.position },
    ...DOCK_ORDER.filter(
      (option) => option === "floating" || option === dock || docks.includes(option),
    ).map((option): ActionMenuEntry => {
      const Icon = DOCK_ICONS[option];
      return {
        kind: "radio",
        id: option,
        label: dockLabel(option, labels),
        icon: <Icon className="h-4 w-4" aria-hidden="true" />,
        checked: option === dock,
        onSelect: () => onDockChange(option),
      };
    }),
  ];

  return (
    <ActionMenu
      label={labels.position}
      items={items}
      renderTrigger={() => (
        <Button
          type="button"
          variant="icon-ghost"
          size="xs"
          aria-label={labels.position}
          title={labels.position}
        >
          <CurrentIcon className="h-4 w-4" aria-hidden="true" />
        </Button>
      )}
    />
  );
}
