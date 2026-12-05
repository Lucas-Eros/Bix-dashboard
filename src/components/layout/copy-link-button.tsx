"use client";

import { useEffect, useState } from "react";
import { CheckIcon, LinkIcon } from "@/components/ui/icons";
import { CopyButton } from "./page-header.styles";

const CONFIRMATION_MS = 2000;

type CopyLinkButtonProps = {
  label: string;
  copiedLabel: string;
};

/**
 * Copies the address of the current view. The filters and page live in the URL, so the link
 * reopens exactly what is on screen.
 */
export function CopyLinkButton({ label, copiedLabel }: CopyLinkButtonProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), CONFIRMATION_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      // Clipboard access can be refused (permissions, insecure context); the address bar still works.
    }
  }

  return (
    <>
      <CopyButton
        type="button"
        aria-label={label}
        title={copied ? copiedLabel : label}
        data-copied={copied}
        onClick={copy}
      >
        {copied ? <CheckIcon /> : <LinkIcon />}
      </CopyButton>
      <span role="status" aria-live="polite" className="visually-hidden">
        {copied ? copiedLabel : ""}
      </span>
    </>
  );
}
