import type { Ref, SelectHTMLAttributes } from "react";

export interface SelectControlOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

/** One `<option>` of the native select, as the listbox shows it. */
export interface NativeSelectOption {
  value: string;
  label: string;
  disabled: boolean;
}

/** What the trigger and the listbox show: the native select's options and its selection. */
export interface NativeSelectSnapshot {
  options: NativeSelectOption[];
  /** `-1` when no option is selected. */
  selectedIndex: number;
}

/** Reads the options and the selection the browser holds, including a disabled `<optgroup>`. */
export function readNativeSelect(select: HTMLSelectElement): NativeSelectSnapshot {
  return {
    options: Array.from(select.options, (option) => ({
      value: option.value,
      label: option.label,
      disabled: option.matches(":disabled"),
    })),
    selectedIndex: select.selectedIndex,
  };
}

export function sameNativeSelect(a: NativeSelectSnapshot, b: NativeSelectSnapshot): boolean {
  return (
    a.selectedIndex === b.selectedIndex &&
    a.options.length === b.options.length &&
    a.options.every((option, index) => {
      const other = b.options[index];
      return (
        option.value === other.value &&
        option.label === other.label &&
        option.disabled === other.disabled
      );
    })
  );
}

/**
 * The first render, before the native select exists (also the server render): the option the
 * value names or, like the browser, the first enabled option. `<option>` children are read after
 * mount.
 */
export function initialNativeSelect(
  options: readonly SelectControlOption[] | undefined,
  value: SelectHTMLAttributes<HTMLSelectElement>["value"],
): NativeSelectSnapshot {
  const list = (options ?? []).map((option) => ({
    value: String(option.value),
    label: option.label,
    disabled: option.disabled ?? false,
  }));
  const wanted = typeof value === "string" || typeof value === "number" ? String(value) : null;
  const named = wanted === null ? -1 : list.findIndex((option) => option.value === wanted);
  return {
    options: list,
    selectedIndex: named >= 0 ? named : list.findIndex((option) => !option.disabled),
  };
}

/**
 * Calls `onSet` after `select.value = …`, which fires no event. react-hook-form `register`,
 * `setValue` and `reset` write the value this way. The accessor keeps the native semantics: the
 * first option with that value is selected, or none.
 */
export function observeValueWrites(select: HTMLSelectElement, onSet: () => void): () => void {
  Object.defineProperty(select, "value", {
    configurable: true,
    get: () => select.item(select.selectedIndex)?.value ?? "",
    set: (next: string) => {
      select.selectedIndex = Array.from(select.options).findIndex(
        (option) => option.value === String(next),
      );
      onSet();
    },
  });
  return () => {
    Reflect.deleteProperty(select, "value");
  };
}

/** Attaches a caller's ref and returns its detach, as React does for a ref callback. */
export function attachRef<T>(ref: Ref<T> | undefined, node: T): () => void {
  if (typeof ref === "function") {
    const cleanup = ref(node);
    return typeof cleanup === "function" ? cleanup : () => ref(null);
  }
  if (ref) {
    ref.current = node;
    return () => {
      ref.current = null;
    };
  }
  return () => {};
}

/**
 * Fires the events a user's choice fires on a native select, so `onChange` (and `onInput`) run
 * with the select as `event.target`.
 */
export function dispatchNativeChange(select: HTMLSelectElement) {
  select.dispatchEvent(new Event("input", { bubbles: true }));
  select.dispatchEvent(new Event("change", { bubbles: true }));
}

/** Runs the select's `onBlur` (React listens to `focusout`) with the select as `event.target`. */
export function dispatchNativeBlur(select: HTMLSelectElement) {
  select.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
}
