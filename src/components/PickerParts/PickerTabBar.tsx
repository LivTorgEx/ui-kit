import type { ReactNode } from "react";
import { Tabs } from "../Tabs/Tabs";

export interface PickerTabBarProps {
  /** Accessible name of the tab list, for example "Instrument type". */
  ariaLabel: string;
  /** The `Tab` elements. */
  children: ReactNode;
}

/** The picker tab row below the search field. */
export function PickerTabBar({ ariaLabel, children }: PickerTabBarProps) {
  return (
    <div className="border-b border-gray-200 px-2 dark:border-gray-800">
      <Tabs ariaLabel={ariaLabel} fullWidth={false}>
        {children}
      </Tabs>
    </div>
  );
}
