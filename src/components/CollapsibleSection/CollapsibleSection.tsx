"use client";

import {
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { ChevronRight } from "lucide-react";
import { Text } from "../Text/Text";
import {
  collapsibleSectionBodyVariants,
  collapsibleSectionChevronVariants,
  collapsibleSectionHeaderVariants,
  collapsibleSectionTriggerVariants,
  collapsibleSectionVariants,
} from "./collapsibleSectionVariants";

export type CollapsibleSectionVariant = "panel" | "flush";
export type CollapsibleSectionHeadingLevel = 2 | 3 | 4;

export interface CollapsibleSectionProps {
  /** Heading text; it is also the toggle button's name. */
  title: ReactNode;
  /** Muted text under the title, outside the toggle; it describes the toggle. */
  description?: ReactNode;
  /** Short facts beside the title, such as a count or a badge. */
  meta?: ReactNode;
  /** Buttons beside the title, outside the toggle. */
  actions?: ReactNode;
  /** Controlled open state; pair it with `onOpenChange`. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * Id of the section, for deep links: the section opens when the URL hash is `#<id>`, on load
   * and on later hash changes, and scrolls into view on load. Hash changes are read on
   * `hashchange` and `popstate` (back and forward). `history.pushState`, which client-side
   * routers use for in-app links, fires neither event: to open the section from such a link,
   * control `open` from the router's location instead.
   */
  id?: string;
  /**
   * Removes the body while closed (default), so its content and the requests it makes run only
   * when open. `false` keeps it mounted and hidden.
   */
  unmountWhenClosed?: boolean;
  /** Heading element of the title. Defaults to `h3`. */
  headingLevel?: CollapsibleSectionHeadingLevel;
  /** `panel`: bordered surface. `flush`: no surface, for use inside another panel. */
  variant?: CollapsibleSectionVariant;
  children: ReactNode;
}

const headingElements: Record<CollapsibleSectionHeadingLevel, "h2" | "h3" | "h4"> = {
  2: "h2",
  3: "h3",
  4: "h4",
};

function subscribeToHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener("popstate", onChange);
  };
}

function subscribeNever() {
  return () => {};
}

function readHash() {
  return window.location.hash;
}

// The server cannot know the hash; hydration starts closed and opens right after.
function readServerHash() {
  return "";
}

/**
 * A titled section whose body opens and closes. The title is a button (`aria-expanded`,
 * `aria-controls`) inside a heading; `actions` sit outside it. The body is a `region` named by
 * the title. Keyboard: Tab to the title, Enter or Space toggles.
 */
export function CollapsibleSection({
  title,
  description,
  meta,
  actions,
  open,
  defaultOpen = false,
  onOpenChange,
  id,
  unmountWhenClosed = true,
  headingLevel = 3,
  variant = "panel",
  children,
}: CollapsibleSectionProps) {
  const generatedId = useId();
  const triggerId = `${generatedId}-trigger`;
  const bodyId = `${generatedId}-body`;
  const descriptionId = `${generatedId}-description`;
  const rootRef = useRef<HTMLDivElement>(null);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isOpen = open ?? uncontrolledOpen;
  const bodyMounted = isOpen || !unmountWhenClosed;

  const hash = useSyncExternalStore(
    id === undefined ? subscribeNever : subscribeToHash,
    readHash,
    readServerHash,
  );
  const targeted = id !== undefined && hash === `#${id}`;
  const [wasTargeted, setWasTargeted] = useState(false);
  const [hashTarget, setHashTarget] = useState({ count: 0, opened: false });
  // Open once each time the hash starts pointing at the section; closing it again is allowed.
  if (targeted !== wasTargeted) {
    setWasTargeted(targeted);
    if (targeted) {
      if (!isOpen && open === undefined) setUncontrolledOpen(true);
      setHashTarget(({ count }) => ({ count: count + 1, opened: !isOpen }));
    }
  }

  const onHashTarget = useEffectEvent((opened: boolean) => {
    if (opened) onOpenChange?.(true);
    // On load the browser may not have scrolled: the section did not exist yet.
    rootRef.current?.scrollIntoView({ block: "start" });
  });

  useEffect(() => {
    if (hashTarget.count > 0) onHashTarget(hashTarget.opened);
  }, [hashTarget]);

  const changeOpen = (next: boolean) => {
    if (open === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  };

  return (
    <div id={id} ref={rootRef} className={collapsibleSectionVariants({ variant })}>
      <div className={collapsibleSectionHeaderVariants({ variant })}>
        <div className="min-w-0 flex-1">
          <Text as={headingElements[headingLevel]} variant="body-sm" weight="medium">
            <button
              id={triggerId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={bodyMounted ? bodyId : undefined}
              aria-describedby={description ? descriptionId : undefined}
              className={collapsibleSectionTriggerVariants()}
              onClick={() => changeOpen(!isOpen)}
            >
              <ChevronRight
                aria-hidden="true"
                className={collapsibleSectionChevronVariants({ open: isOpen })}
              />
              <span className="min-w-0">{title}</span>
            </button>
          </Text>
          {description ? (
            <Text id={descriptionId} variant="caption" tone="muted" className="mt-0.5 pl-6">
              {description}
            </Text>
          ) : null}
        </div>
        {meta ? (
          <Text
            as="div"
            variant="caption"
            tone="muted"
            className="flex shrink-0 items-center gap-2"
          >
            {meta}
          </Text>
        ) : null}
        {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
      </div>
      {bodyMounted ? (
        <div
          id={bodyId}
          role="region"
          aria-labelledby={triggerId}
          hidden={!isOpen}
          className={collapsibleSectionBodyVariants({ variant })}
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}
