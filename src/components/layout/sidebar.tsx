import type { Dictionary } from "@/i18n/dictionary";
import type { Locale } from "@/i18n/locales";
import { withLocale } from "@/i18n/localized-path";
import { DASHBOARD_VIEWS } from "@/lib/dashboard-views";
import { NavGroup } from "./nav-group";
import {
  Brand,
  BrandName,
  Child,
  ChildLink,
  CollapseButton,
  Footer,
  Label,
  List,
  Logo,
  LogoutItem,
  LogoutItemIcon,
  Nav,
  OverviewViewIcon,
  SectionIcon,
  SidebarRoot,
  Tooltip,
  Top,
  TransactionsViewIcon,
} from "./sidebar.styles";

type SidebarProps = {
  locale: Locale;
  dictionary: Pick<Dictionary, "brand" | "navigation">;
};

/**
 * Dashboard sidebar: the Dogfolio logo, the Dashboard section with its views (Overview and
 * Transactions) in a tree, and Logout at the bottom. When the shell collapses it to an icon rail,
 * the CSS hides the labels and shows each view's icon, with its name as a tooltip. Reads no
 * request data; the proxy restores the saved filters when a view is opened from here.
 */
export function Sidebar({ locale, dictionary }: SidebarProps) {
  const { navigation, brand } = dictionary;
  const views = [
    {
      href: withLocale(locale, DASHBOARD_VIEWS.overview),
      label: navigation.overview,
      icon: <OverviewViewIcon />,
    },
    {
      href: withLocale(locale, DASHBOARD_VIEWS.transactions),
      label: navigation.transactions,
      icon: <TransactionsViewIcon />,
    },
  ];

  return (
    <SidebarRoot>
      <Top>
        <Brand>
          {/* A plain <img>: the logo is a small static file, and next/image would recompress it (q=75 WebP). */}
          <Logo src="/logo.png" alt="" width={332} height={320} aria-hidden="true" />
          <BrandName>{brand.name}</BrandName>
        </Brand>
        <CollapseButton label={navigation.toggleSidebar} />
      </Top>

      <Nav aria-label={navigation.label}>
        <List>
          <NavGroup id="sidebar-dashboard-views" label={navigation.section} icon={<SectionIcon />}>
            {views.map((view) => (
              <Child key={view.href}>
                <ChildLink href={view.href}>
                  {view.icon}
                  <Label>{view.label}</Label>
                </ChildLink>
                <Tooltip>{view.label}</Tooltip>
              </Child>
            ))}
          </NavGroup>
        </List>
      </Nav>

      <Footer>
        <LogoutItem locale={locale} label={navigation.logout}>
          <LogoutItemIcon />
          <Label>{navigation.logout}</Label>
        </LogoutItem>
        <Tooltip>{navigation.logout}</Tooltip>
      </Footer>
    </SidebarRoot>
  );
}
