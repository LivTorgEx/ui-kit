"use client";

import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
  type SelectHTMLAttributes,
} from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "../../utils/cn";
import { menuOptionVariants } from "../DropdownMenu/menuVariants";
import { Popover, PopoverContent, PopoverTrigger } from "../Popover/Popover";
import {
  attachRef,
  dispatchNativeBlur,
  dispatchNativeChange,
  initialNativeSelect,
  observeValueWrites,
  readNativeSelect,
  sameNativeSelect,
  type NativeSelectSnapshot,
  type SelectControlOption,
} from "./nativeSelect";
import {
  selectChevronVariants,
  selectContentVariants,
  selectNativeVariants,
  selectOptionLabelVariants,
  selectRootVariants,
  selectTriggerVariants,
  selectValueVariants,
} from "./selectVariants";

export interface SelectControlProps extends Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  "className" | "multiple" | "size"
> {
  /** The native select: what `register`, `Controller` and form validation read and focus. */
  ref?: Ref<HTMLSelectElement>;
  options?: readonly SelectControlOption[];
  /** `<option>` elements, used when `options` is not given. */
  children?: ReactNode;
  /** The field's control classes (border, background, padding, text) for the trigger. */
  triggerClassName: string;
  /** Id of the visible label; it also names the option list. */
  labelId?: string;
  inputGroup?: boolean;
}

const ENABLED_OPTION_SELECTOR = '[role="option"]:not([aria-disabled="true"])';
const TYPEAHEAD_RESET_MS = 500;

function enabledOptions(list: HTMLElement): HTMLElement[] {
  return Array.from(list.querySelectorAll<HTMLElement>(ENABLED_OPTION_SELECTOR));
}

function focusOnPointerMove(event: PointerEvent<HTMLElement>) {
  if (event.pointerType === "mouse" && document.activeElement !== event.currentTarget) {
    event.currentTarget.focus();
  }
}

/**
 * The kit select: a trigger button and an option list in the `DropdownMenu` style, over a hidden
 * native `<select>` that keeps the form contract. `ref`, `name`, `value`, `defaultValue`,
 * `required`, `onChange`, `onInput` and `onBlur` work as on a native select: a choice fires
 * `input` and `change` on it, leaving the control fires its `onBlur`, and focusing it (for
 * example react-hook-form on a validation error) moves focus to the trigger. The trigger shows
 * what the native select holds, including values written with `select.value = …`.
 *
 * Keyboard: Enter, Space, ArrowDown or ArrowUp opens the list on the selected option. In the
 * list, ArrowUp/ArrowDown move (wrapping), Home/End jump, typing moves to the next matching
 * option, Enter or Space chooses, and Esc or Tab closes; focus returns to the trigger. Disabled
 * options are skipped.
 */
export function SelectControl({
  ref,
  options,
  children,
  triggerClassName,
  labelId,
  inputGroup = false,
  id,
  disabled,
  required,
  autoFocus,
  title,
  tabIndex,
  onFocus,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...selectProps
}: SelectControlProps) {
  const [open, setOpen] = useState(false);
  const [snapshot, setSnapshot] = useState<NativeSelectSnapshot>(() =>
    initialNativeSelect(options, selectProps.value ?? selectProps.defaultValue),
  );
  const selectRef = useRef<HTMLSelectElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const typeaheadRef = useRef({ query: "", lastKeyAt: 0 });

  const sync = useCallback(() => {
    const select = selectRef.current;
    if (!select) return;
    const next = readNativeSelect(select);
    setSnapshot((current) => (sameNativeSelect(current, next) ? current : next));
  }, []);

  // The value watcher goes in before the caller's ref, so the value `register` writes on attach
  // reaches the trigger too.
  const setSelect = useCallback(
    (node: HTMLSelectElement | null) => {
      if (!node) return;
      selectRef.current = node;
      const stopObserving = observeValueWrites(node, sync);
      const detachRef = attachRef(ref, node);
      return () => {
        detachRef();
        stopObserving();
        selectRef.current = null;
      };
    },
    [ref, sync],
  );

  // A controlled value, new options or a form reset change the native select without an event.
  useLayoutEffect(() => {
    sync();
  });

  const choose = (index: number) => {
    const select = selectRef.current;
    triggerRef.current?.focus();
    setOpen(false);
    if (!select || select.selectedIndex === index) return;
    select.selectedIndex = index;
    sync();
    dispatchNativeChange(select);
  };

  const focusSelectedOption = (list: HTMLElement) => {
    const items = enabledOptions(list);
    const target = items.find((item) => item.getAttribute("aria-selected") === "true") ?? items[0];
    if (target) target.focus();
    else list.focus();
  };

  const focusByTypeahead = (
    key: string,
    timeStamp: number,
    items: HTMLElement[],
    current: number,
  ) => {
    const state = typeaheadRef.current;
    if (timeStamp - state.lastKeyAt > TYPEAHEAD_RESET_MS) state.query = "";
    state.lastKeyAt = timeStamp;
    state.query += key.toLowerCase();
    // A single letter moves past the current option; a longer query may stay on it.
    const start = state.query.length === 1 ? current + 1 : Math.max(current, 0);
    for (let offset = 0; offset < items.length; offset += 1) {
      const item = items[(start + offset) % items.length];
      if ((item.textContent ?? "").trim().toLowerCase().startsWith(state.query)) {
        item.focus();
        return;
      }
    }
  };

  const onTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    setOpen(true);
  };

  const onListKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // Keys handled by the list never reach parents such as forms or keyboard-activated rows.
    event.stopPropagation();
    const items = enabledOptions(event.currentTarget);
    const current = items.findIndex((item) => item === document.activeElement);

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        items[current < 0 ? 0 : (current + 1) % items.length]?.focus();
        return;
      case "ArrowUp":
        event.preventDefault();
        items[current <= 0 ? items.length - 1 : current - 1]?.focus();
        return;
      case "Home":
        event.preventDefault();
        items[0]?.focus();
        return;
      case "End":
        event.preventDefault();
        items[items.length - 1]?.focus();
        return;
      case "Tab":
        event.preventDefault();
        setOpen(false);
        return;
      case " ":
        // The option button chooses itself on Space; it is not a typeahead letter.
        return;
    }

    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      focusByTypeahead(event.key, event.timeStamp, items, current);
    }
  };

  // Focus leaving both the trigger and the list is the control's blur.
  const onFocusLeave = (event: FocusEvent<Element>) => {
    const select = selectRef.current;
    if (!select || event.target === select) return;
    const next = event.relatedTarget;
    if (next instanceof Node) {
      if (event.currentTarget.contains(next) || listRef.current?.contains(next)) return;
    }
    dispatchNativeBlur(select);
  };

  const selectedOption = snapshot.options[snapshot.selectedIndex];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className={selectRootVariants({ inputGroup })} onBlur={onFocusLeave}>
        <select
          ref={setSelect}
          aria-hidden="true"
          tabIndex={-1}
          disabled={disabled}
          required={required}
          className={selectNativeVariants()}
          onFocus={(event) => {
            onFocus?.(event);
            triggerRef.current?.focus();
          }}
          {...selectProps}
        >
          {options
            ? options.map((option) => (
                <option key={option.value} value={option.value} disabled={option.disabled}>
                  {option.label}
                </option>
              ))
            : children}
        </select>
        <PopoverTrigger asChild>
          <button
            ref={triggerRef}
            type="button"
            role="combobox"
            aria-haspopup="listbox"
            id={id}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-describedby={ariaDescribedBy}
            aria-invalid={ariaInvalid}
            aria-required={required}
            disabled={disabled}
            autoFocus={autoFocus}
            title={title}
            tabIndex={tabIndex}
            className={cn(triggerClassName, selectTriggerVariants())}
            onKeyDown={onTriggerKeyDown}
          >
            <span className={selectValueVariants()}>{selectedOption?.label || "\u00a0"}</span>
            <ChevronDown aria-hidden="true" className={selectChevronVariants({ open })} />
          </button>
        </PopoverTrigger>
        <PopoverContent
          ref={listRef}
          role="listbox"
          aria-labelledby={labelId ?? ariaLabelledBy}
          aria-label={labelId || ariaLabelledBy ? undefined : ariaLabel}
          align="start"
          className={selectContentVariants()}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            if (listRef.current) focusSelectedOption(listRef.current);
          }}
          onKeyDown={onListKeyDown}
        >
          {snapshot.options.map((option, index) => {
            const selected = index === snapshot.selectedIndex;
            return (
              <button
                key={index}
                type="button"
                role="option"
                tabIndex={-1}
                aria-selected={selected}
                disabled={option.disabled}
                aria-disabled={option.disabled ? true : undefined}
                className={menuOptionVariants({ itemAppearance: "list", selected })}
                onPointerMove={focusOnPointerMove}
                onClick={() => {
                  if (!option.disabled) choose(index);
                }}
              >
                <span className={selectOptionLabelVariants()}>{option.label || "\u00a0"}</span>
                {selected ? (
                  <Check size={14} className="shrink-0 text-emerald-300" aria-hidden="true" />
                ) : null}
              </button>
            );
          })}
        </PopoverContent>
      </div>
    </Popover>
  );
}
