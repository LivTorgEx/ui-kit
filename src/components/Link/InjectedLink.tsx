import type { LinkComponent, LinkComponentProps } from "../../hooks/useLinkComponent";

export type InjectedLinkProps = LinkComponentProps & {
  /** The link component from `useLinkComponent()`; its identity comes from `LinkProvider`. */
  component: LinkComponent;
};

/**
 * Internal: renders the link component injected through `LinkProvider`. Kit links pass
 * `component={useLinkComponent()}`, so the injected component is rendered as a prop (like the
 * `Text` `as` prop) and never as a value created during the caller's render.
 */
export function InjectedLink({ component: Component, ...props }: InjectedLinkProps) {
  return <Component {...props} />;
}
