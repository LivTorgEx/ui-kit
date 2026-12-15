import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  ChartColumn,
  FileText,
  House,
  LifeBuoy,
  Package,
  Settings,
  ShoppingCart,
  Users,
} from "lucide-react";
import { LinkProvider } from "../../context/LinkContext";
import { PreventDefaultLink } from "../../stories/PreventDefaultLink";
import { Badge } from "../Badge/Badge";
import { Text } from "../Text/Text";
import { SidebarNav } from "./SidebarNav";
import type { SidebarNavSectionData } from "./types";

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
      {
        kind: "link",
        id: "audit",
        label: "Audit log",
        href: "/settings/audit",
        icon: <FileText />,
      },
      {
        kind: "link",
        id: "help",
        label: "Help center",
        href: "https://example.com",
        icon: <LifeBuoy />,
        external: true,
      },
    ],
  },
];

const meta: Meta<typeof SidebarNav> = {
  title: "Components/SidebarNav",
  component: SidebarNav,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <LinkProvider component={PreventDefaultLink}>
        <div className="h-[560px] w-64 border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950">
          <Story />
        </div>
      </LinkProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof SidebarNav>;

export const Default: Story = {
  args: { sections, currentPath: "/orders" },
};

/** `/settings/audit` matches both Settings and Audit log; the longest `href` wins. */
export const NestedPath: Story = {
  args: { sections, currentPath: "/settings/audit/42" },
};

/** Home uses `match: "exact"`, so it is active only on `/`. */
export const ExactMatch: Story = {
  args: { sections, currentPath: "/" },
};

export const WithHeaderAndFooter: Story = {
  args: {
    sections,
    currentPath: "/products/17",
    header: (
      <Text as="span" variant="body-sm" weight="semibold">
        Workspace
      </Text>
    ),
    footer: (
      <Text as="span" variant="caption" tone="muted">
        Signed in as Alex
      </Text>
    ),
  },
};

/** Click a link or use Tab and Enter: the active item follows the selected path. */
export const Interactive: Story = {
  render: function InteractiveSidebarNav() {
    const [path, setPath] = useState("/reports");
    return <SidebarNav sections={sections} currentPath={path} onNavigate={setPath} />;
  },
};
