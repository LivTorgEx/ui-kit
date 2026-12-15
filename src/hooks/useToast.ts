"use client";

import { useContext } from "react";
import type { ToastApi } from "../components/Toast/types";
import { ToastContext } from "../context/ToastContext";

/** Shows and dismisses toasts. Must be used inside a `ToastProvider`. */
export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return api;
}
