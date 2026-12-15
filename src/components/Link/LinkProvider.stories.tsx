import type { Meta, StoryObj } from "@storybook/react-vite";
import { LinkProvider } from "../../context/LinkContext";
import { PreventDefaultLink } from "../../stories/PreventDefaultLink";
import { Breadcrumbs } from "../Breadcrumbs/Breadcrumbs";
import { ButtonLink } from "../Button/ButtonLink";
import { TextLink } from "./TextLink";

/**
 * `LinkProvider` injects the app's router link into every kit link. An app passes an adapter
 * such as `({ href, ...props }) => <Link to={href} {...props} />`. Here the injected component
 * prevents navigation, so clicks stay inside Storybook.
 */
const meta: Meta<typeof LinkProvider> = {
  title: "Components/LinkProvider",
  component: LinkProvider,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof LinkProvider>;

export const InjectedRouterLink: Story = {
  render: () => (
    <LinkProvider component={PreventDefaultLink}>
      <div className="flex flex-col gap-4">
        <Breadcrumbs
          items={[
            { id: "home", label: "Home", href: "/" },
            { id: "orders", label: "Orders", href: "/orders" },
            { id: "order", label: "Order 1042" },
          ]}
        />
        <div className="flex items-center gap-4">
          <TextLink href="/orders">Back to orders</TextLink>
          <ButtonLink href="/orders/1042/edit" variant="secondary" size="sm">
            Edit order
          </ButtonLink>
        </div>
      </div>
    </LinkProvider>
  ),
};
