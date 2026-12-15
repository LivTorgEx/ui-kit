import type { LinkComponentProps } from "../../hooks/useLinkComponent";

/** Link used when no `LinkProvider` is mounted: a plain anchor (full page navigation). */
export function DefaultLink(props: LinkComponentProps) {
  return <a {...props} />;
}
