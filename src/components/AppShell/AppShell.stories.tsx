import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChartColumn, House, Package, Settings, ShoppingCart, Users } from "lucide-react";
import { LinkProvider } from "../../context/LinkContext";
import { PreventDefaultLink } from "../../stories/PreventDefaultLink";
import { Badge } from "../Badge/Badge";
import { Breadcrumbs } from "../Breadcrumbs/Breadcrumbs";
import { Button } from "../Button/Button";
import { PageHeader } from "../PageHeader/PageHeader";
import { Panel } from "../Panel";
import { SidebarNav } from "../SidebarNav";
import type { SidebarNavSectionData } from "../SidebarNav";
import { Text } from "../Text/Text";
import { AppShell } from "./AppShell";

const sections: readonly SidebarNavSectionData[] = [
  {
    id: "overview",
    items: [
      { kind: "link", id: "home", label: "Home", href: "/", match: "exact", icon: <House /> },
      { kind: "link", id: "reports", label: "Reports", href: "/reports", icon: <ChartColumn /> },
    ],
  },
  {
    id: "catalog",
    title: "Catalog",
    items: [
      { kind: "link", id: "products", label: "Products", href: "/products", icon: <Package /> },
      {
        kind: "link",
        id: "orders",
        label: "Orders",
        href: "/orders",
        icon: <ShoppingCart />,
        badge: <Badge variant="warning">12</Badge>,
      },
      { kind: "link", id: "customers", label: "Customers", href: "/customers", icon: <Users /> },
    ],
  },
  {
    id: "workspace",
    title: "Workspace",
    items: [
      { kind: "link", id: "settings", label: "Settings", href: "/settings", icon: <Settings /> },
    ],
  },
];

const meta: Meta<typeof AppShell> = {
  title: "Components/AppShell",
  component: AppShell,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <LinkProvider component={PreventDefaultLink}>
        <Story />
      </LinkProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof AppShell>;

/**
 * Resize below `lg` to see the menu button; it opens the navigation in a left drawer.
 * Tab once from the top of the page to reveal the skip link.
 */
export const Default: Story = {
  render: function AppShellStory() {
    const [mobileNavOpen, setMobileNavOpen] = useState(false);
    const [path, setPath] = useState("/orders");

    return (
      <AppShell
        mobileNavOpen={mobileNavOpen}
        onMobileNavOpenChange={setMobileNavOpen}
        sidebar={
          <SidebarNav
            sections={sections}
            currentPath={path}
            header={
              <Text as="span" variant="body-sm" weight="semibold">
                Workspace
              </Text>
            }
            onNavigate={(href) => {
              setPath(href);
              setMobileNavOpen(false);
            }}
          />
        }
        topbar={
          <div className="flex w-full items-center justify-between gap-3">
            <Text as="span" variant="body-sm" tone="muted" truncate>
              Region A
            </Text>
            <Button variant="secondary" size="sm">
              Account
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-6">
          <PageHeader
            breadcrumbs={
              <Breadcrumbs
                items={[
                  { id: "home", label: "Home", href: "/" },
                  { id: "current", label: "Current page" },
                ]}
              />
            }
            title={`Page ${path}`}
            description="Main content area. Visitors and orders would render here."
            actions={<Button size="sm">New order</Button>}
          />
          <div className="grid gap-4 md:grid-cols-3">
            {["Visitors", "Orders", "Customers"].map((label) => (
              <Panel key={label} title={label} padding="sm">
                <Text variant="body-sm" tone="muted">
                  Sample content for {label.toLowerCase()}.
                </Text>
              </Panel>
            ))}
          </div>
        </div>
      </AppShell>
    );
  },
};
