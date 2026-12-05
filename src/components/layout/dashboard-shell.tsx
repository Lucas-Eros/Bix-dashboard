"use client";

import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { MenuIcon } from "@/components/ui/icons";
import { startSidebarTransition } from "@/lib/sidebar-transition";
import { breakpoints } from "@/styles/media";
import {
  Backdrop,
  Content,
  Main,
  MenuButton,
  MobileBar,
  Shell,
  SidebarSlot,
} from "./dashboard-shell.styles";
import { SidebarStateContext } from "./sidebar-state";

/** Same condition as `media.below("tablet")`, where the sidebar becomes a drawer. */
const DRAWER_QUERY = `(max-width: ${breakpoints.tablet}px)`;

type DashboardShellProps = {
  sidebar: ReactNode;
  children: ReactNode;
  menuLabel: string;
};

/**
 * Two columns on the gray page: the sidebar and the view. On wide screens the sidebar collapses
 * to an icon rail; on narrow screens it is a drawer behind a menu button. `sidebar` and
 * `children` are Server Components passed through untouched; the sidebar reads the collapsed
 * state from context.
 */
export function DashboardShell({ sidebar, children, menuLabel }: DashboardShellProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  // The drawer remembers the path it was opened on, so navigating closes it by itself.
  const [openOnPath, setOpenOnPath] = useState<string | null>(null);
  const isOpen = openOnPath === pathname;

  const sidebarRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  // Focus follows the drawer: into it on open, back to the menu button on close (Escape, the
  // backdrop or a link), unless the user already moved focus somewhere else.
  useEffect(() => {
    if (isOpen) {
      sidebarRef.current?.focus();
    } else if (wasOpen.current) {
      const active = document.activeElement;
      if (!active || active === document.body || sidebarRef.current?.contains(active)) {
        menuButtonRef.current?.focus();
      }
    }
    wasOpen.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenOnPath(null);
    };
    // The drawer only exists on narrow screens; widening the window closes it, so the content
    // never stays inert behind a drawer that is no longer shown.
    const drawerLayout = window.matchMedia(DRAWER_QUERY);
    const closeWhenWide = () => {
      if (!drawerLayout.matches) setOpenOnPath(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    drawerLayout.addEventListener("change", closeWhenWide);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      drawerLayout.removeEventListener("change", closeWhenWide);
    };
  }, [isOpen]);

  const sidebarState = useMemo(
    () => ({
      collapsed,
      toggleCollapsed: () => {
        startSidebarTransition();
        setCollapsed((current) => !current);
      },
    }),
    [collapsed],
  );

  return (
    <SidebarStateContext value={sidebarState}>
      <Shell data-collapsed={collapsed} data-sidebar-open={isOpen}>
        {/* tabIndex -1: the drawer takes focus when it opens; Tab then reaches its first link. */}
        <SidebarSlot id="dashboard-sidebar" ref={sidebarRef} tabIndex={-1}>
          {sidebar}
        </SidebarSlot>
        <Backdrop aria-hidden="true" onClick={() => setOpenOnPath(null)} />
        <Content>
          <MobileBar>
            <MenuButton
              ref={menuButtonRef}
              type="button"
              aria-label={menuLabel}
              aria-expanded={isOpen}
              aria-controls="dashboard-sidebar"
              onClick={() => setOpenOnPath(isOpen ? null : pathname)}
            >
              <MenuIcon />
            </MenuButton>
          </MobileBar>
          {/* While the drawer is open the page behind it is out of reach; the menu button stays
              reachable, so screen reader users can still close the drawer with it. */}
          <Main inert={isOpen}>{children}</Main>
        </Content>
      </Shell>
    </SidebarStateContext>
  );
}
