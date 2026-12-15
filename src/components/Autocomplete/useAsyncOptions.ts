"use client";

import { useEffect, useEffectEvent, useState } from "react";

/**
 * Loads the options for a query. Abort the work when `signal` aborts: the query changed, the
 * list closed or the component unmounted. The result of an aborted call is ignored.
 */
export type AsyncOptionsLoader<O> = (query: string, signal: AbortSignal) => Promise<readonly O[]>;

/**
 * - `short`: the query has fewer than `minChars` characters, so nothing loads.
 * - `loading`: a request for the current query is waiting for its debounce or its answer.
 * - `error`: the request for the current query failed.
 * - `empty`: the current query has no options.
 * - `ready`: the options of the current query are shown.
 */
export type AsyncOptionsStatus = "short" | "loading" | "error" | "empty" | "ready";

export interface UseAsyncOptionsInput<O> {
  /** Async mode is on when a loader is set; without one the hook stays idle. */
  loadOptions: AsyncOptionsLoader<O> | undefined;
  /** Text typed in the search field. The loader receives it trimmed. */
  query: string;
  /** Loads only while the list is open. */
  open: boolean;
  minChars: number;
  debounceMs: number;
}

export interface AsyncOptions<O> {
  status: AsyncOptionsStatus;
  /** Options of the last finished request; kept while the next one loads. */
  options: readonly O[];
}

interface LoadResult<O> {
  /** Query of the last finished request; `null` before the first one. */
  query: string | null;
  options: readonly O[];
  failed: boolean;
  /** Query of the request in flight. */
  pending: string | null;
}

/** Defaults of the async mode props shared by `Autocomplete` and `AutocompleteMultiselect`. */
export const ASYNC_OPTIONS_DEFAULTS: Readonly<{
  minChars: number;
  debounceMs: number;
  loadingText: string;
  errorText: string;
}> = {
  minChars: 1,
  debounceMs: 250,
  loadingText: "Loading...",
  errorText: "Could not load options",
};

/** Default text while the query is shorter than `minChars`. */
export function defaultMinCharsText(minChars: number): string {
  return `Type at least ${minChars} character${minChars === 1 ? "" : "s"}`;
}

const EMPTY_RESULT: LoadResult<never> = { query: null, options: [], failed: false, pending: null };

/**
 * Debounced, abortable option loading for the autocomplete fields. A new query, closing the
 * list or unmounting aborts the request in flight. A new `loadOptions` function is used from
 * the next request; changing it does not reload by itself.
 */
export function useAsyncOptions<O>({
  loadOptions,
  query,
  open,
  minChars,
  debounceMs,
}: UseAsyncOptionsInput<O>): AsyncOptions<O> {
  const term = query.trim();
  const enabled = loadOptions !== undefined;
  const searchable = term.length >= minChars;
  const [result, setResult] = useState<LoadResult<O>>(EMPTY_RESULT);

  const load = useEffectEvent((searchTerm: string, signal: AbortSignal) => {
    if (loadOptions === undefined) return;
    setResult((current) => ({ ...current, pending: searchTerm }));
    // An aborted request belongs to an older query, list or mount: its outcome is dropped.
    loadOptions(searchTerm, signal).then(
      (options) => {
        if (signal.aborted) return;
        setResult({ query: searchTerm, options, failed: false, pending: null });
      },
      () => {
        if (signal.aborted) return;
        setResult({ query: searchTerm, options: [], failed: true, pending: null });
      },
    );
  });

  useEffect(() => {
    if (!enabled || !open || !searchable) return;
    const controller = new AbortController();
    const timer = setTimeout(() => load(term, controller.signal), debounceMs);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [enabled, open, searchable, term, debounceMs]);

  if (!searchable) return { status: "short", options: [] };
  if (result.query !== term || result.pending === term) {
    return { status: "loading", options: result.options };
  }
  if (result.failed) return { status: "error", options: [] };
  return { status: result.options.length === 0 ? "empty" : "ready", options: result.options };
}
