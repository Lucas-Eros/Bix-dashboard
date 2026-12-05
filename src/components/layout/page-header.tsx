import type { ReactNode } from "react";
import type { Locale } from "@/i18n/locales";
import { CopyLinkButton } from "./copy-link-button";
import { LocaleSwitcher } from "./locale-switcher";
import { Actions, Header, Heading, Language, Title } from "./page-header.styles";

type PageHeaderProps = {
  /** Name of the view ("Overview"). */
  title: string;
  description: string;
  labels: { copyLink: string; linkCopied: string };
  /** The active language and the name of its switcher, at the end of the header. */
  language: { locale: Locale; label: string };
  /** Controls on the right of the title, such as the filters. */
  actions?: ReactNode;
};

/**
 * Header of each signed-in view: the view's name and a copy-link button, then the view's
 * controls and the language switcher.
 */
export function PageHeader({ title, description, labels, language, actions }: PageHeaderProps) {
  return (
    <Header>
      <Heading>
        <Title>{title}</Title>
        <CopyLinkButton label={labels.copyLink} copiedLabel={labels.linkCopied} />
        <p className="visually-hidden">{description}</p>
      </Heading>
      <Actions>
        {actions}
        <Language>
          <LocaleSwitcher currentLocale={language.locale} label={language.label} compact />
        </Language>
      </Actions>
    </Header>
  );
}
