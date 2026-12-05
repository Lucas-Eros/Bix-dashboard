"use client";

import { useState, type ReactNode } from "react";
import { Children, Group, GroupChevron, GroupToggle, Label } from "./sidebar.styles";

type NavGroupProps = {
  /** Id of the list of links, for `aria-controls`. */
  id: string;
  label: string;
  icon: ReactNode;
  /** The group's `<li>` items. */
  children: ReactNode;
};

/**
 * A sidebar section whose links hang from it in a tree, like "Product › Overview" in the
 * reference. The header button folds the links away; the collapsed rail always shows them.
 */
export function NavGroup({ id, label, icon, children }: NavGroupProps) {
  const [open, setOpen] = useState(true);

  return (
    <Group data-open={open}>
      <GroupToggle
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((current) => !current)}
      >
        {icon}
        <Label>{label}</Label>
        <GroupChevron />
      </GroupToggle>
      <Children id={id}>{children}</Children>
    </Group>
  );
}
