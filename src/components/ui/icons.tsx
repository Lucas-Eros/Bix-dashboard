import type { ReactNode } from "react";

type IconProps = { className?: string };

/** Decorative 24×24 stroke icons; the text next to them (or an aria-label) carries the meaning. */
function Icon({ className, children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export function LogoutIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M9 4H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h3" />
      <path d="M15 8l4 4-4 4M19 12H9" />
    </Icon>
  );
}

export function ChevronLeftIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="m15 6-6 6 6 6" />
    </Icon>
  );
}

export function ChevronRightIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="m9 6 6 6-6 6" />
    </Icon>
  );
}

export function ChevronDownIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="m6 9 6 6 6-6" />
    </Icon>
  );
}

export function CalendarIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <rect x="4" y="5" width="16" height="15" rx="2.5" />
      <path d="M8 3v4M16 3v4M4 10h16" />
    </Icon>
  );
}

export function FunnelIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M4 5h16l-6.25 7.5V18l-3.5 1.75V12.5L4 5Z" />
    </Icon>
  );
}

export function LinkIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1" />
      <path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" />
    </Icon>
  );
}

export function CheckIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </Icon>
  );
}

export function ArrowUpRightIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M7 17 17 7M8 7h9v9" />
    </Icon>
  );
}

export function ArrowDownLeftIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M17 7 7 17M16 17H7V8" />
    </Icon>
  );
}

export function BulbIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M9 18h6M10 21h4" />
      <path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3Z" />
    </Icon>
  );
}

/** Four circles, the "dashboard" mark of the reference sidebar. */
export function DashboardIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <circle cx="7.5" cy="7.5" r="3.25" />
      <circle cx="16.5" cy="7.5" r="3.25" />
      <circle cx="7.5" cy="16.5" r="3.25" />
      <circle cx="16.5" cy="16.5" r="3.25" />
    </Icon>
  );
}

export function OverviewIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <path d="M4 10h16M10 10v10" />
    </Icon>
  );
}

export function TransactionsIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M4 8h14m0 0-3.5-3.5M18 8l-3.5 3.5" />
      <path d="M20 16H6m0 0 3.5-3.5M6 16l3.5 3.5" />
    </Icon>
  );
}

export function MenuIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </Icon>
  );
}

export function GlobeIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17" />
      <path d="M12 3.5c2.2 2.4 3.3 5.2 3.3 8.5s-1.1 6.1-3.3 8.5c-2.2-2.4-3.3-5.2-3.3-8.5s1.1-6.1 3.3-8.5Z" />
    </Icon>
  );
}

/** A panel with its left column marked: collapse or expand the sidebar. */
export function SidebarIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <rect x="3.5" y="4.5" width="17" height="15" rx="3" />
      <path d="M9.5 4.5v15" />
    </Icon>
  );
}
