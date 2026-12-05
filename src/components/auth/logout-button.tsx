import { logout } from "@/actions/auth-actions";
import type { ReactNode } from "react";
import type { Locale } from "@/i18n/locales";

type LogoutButtonProps = {
  locale: Locale;
  label: string;
  className?: string;
  /** Custom content (for example an icon plus the label); defaults to the label. */
  children?: ReactNode;
};

/** Logout is a POST (form + Server Action), never a GET link, so it can't be triggered by prefetch. */
export function LogoutButton({ locale, label, className, children }: LogoutButtonProps) {
  return (
    <form action={logout}>
      <input type="hidden" name="locale" value={locale} />
      <button type="submit" className={className} aria-label={label}>
        {children ?? label}
      </button>
    </form>
  );
}
