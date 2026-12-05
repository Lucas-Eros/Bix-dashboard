"use client";

import { createContext, useContext } from "react";
import { SidebarIcon } from "@/components/ui/icons";

type SidebarState = {
  collapsed: boolean;
  toggleCollapsed: () => void;
};

/** Provided by the dashboard shell; the default keeps the sidebar usable on its own (tests). */
export const SidebarStateContext = createContext<SidebarState>({
  collapsed: false,
  toggleCollapsed: () => {},
});

type SidebarCollapseButtonProps = {
  label: string;
  className?: string;
};

/** Collapses the sidebar to an icon rail, or expands it back. */
export function SidebarCollapseButton({ label, className }: SidebarCollapseButtonProps) {
  const { collapsed, toggleCollapsed } = useContext(SidebarStateContext);

  return (
    <button
      type="button"
      className={className}
      aria-label={label}
      aria-expanded={!collapsed}
      aria-controls="dashboard-sidebar"
      title={label}
      onClick={toggleCollapsed}
    >
      <SidebarIcon />
    </button>
  );
}
