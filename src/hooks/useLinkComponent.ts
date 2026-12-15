"use client";

import { useContext, type AnchorHTMLAttributes, type ReactNode, type Ref } from "react";
import { LinkContext } from "../context/LinkContext";

/** Props every injected link component receives. `href` is always a string path or URL. */
export type LinkComponentProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string;
  ref?: Ref<HTMLAnchorElement>;
};

/**
 * Component that renders an in-app link. Apps inject their router link through
 * `LinkProvider`, for example `({ href, ...props }) => <Link to={href} {...props} />`.
 */
export type LinkComponent = (props: LinkComponentProps) => ReactNode;

/** Returns the link component from the nearest `LinkProvider`, or a plain `<a>` without one. */
export function useLinkComponent(): LinkComponent {
  return useContext(LinkContext);
}
