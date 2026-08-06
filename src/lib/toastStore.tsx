import { useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";

export type ToastVariant = "default" | "success" | "error";
export type ToastSize = "sm" | "md" | "lg";
export type ToastPosition = "left" | "center" | "right";

export interface ToastAction {
  label: string;
  /** Fires on click, then the toast dismisses itself. */
  onClick: () => void;
}

export interface ToastRecord {
  id: string;
  variant: ToastVariant;
  message: ReactNode;
  leadingIcon?: ReactNode;
  size?: ToastSize;
  action?: ToastAction;
  duration: number;
  /** Set once the max-visible cap evicts this toast -- tells the Toast
   * component to play its normal exit animation instead of the record just
   * vanishing from the array. Internal; not part of the public API. */
  forceExit?: boolean;
}

export interface ToastOptions {
  /** Overrides the default checkmark/exclamation-circle icon for
   * `success`/`error`, or adds one to a `default` toast. */
  leadingIcon?: ReactNode;
  /** Fixed card width -- defaults to "md". */
  size?: ToastSize;
  /** Secondary action rendered below the message (e.g. "Undo"). */
  action?: ToastAction;
  /** Milliseconds before the toast auto-dismisses. */
  duration?: number;
}

export interface ToastPromiseMessages<T> {
  loading: ReactNode;
  success: ReactNode | ((data: T) => ReactNode);
  error: ReactNode | ((error: unknown) => ReactNode);
}

const DEFAULT_DURATION = 2000;
const MAX_VISIBLE_TOASTS = 2;

let toasts: ToastRecord[] = [];
let nextId = 0;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return toasts;
}

function push(
  variant: ToastVariant,
  message: ReactNode,
  options?: ToastOptions,
) {
  const id = `toast-${++nextId}`;
  const next = [
    ...toasts,
    {
      id,
      variant,
      message,
      leadingIcon: options?.leadingIcon,
      size: options?.size,
      action: options?.action,
      duration: options?.duration ?? DEFAULT_DURATION,
    },
  ];

  const activeCount = next.filter((entry) => !entry.forceExit).length;
  let overflow = activeCount - MAX_VISIBLE_TOASTS;

  toasts = next.map((entry) => {
    if (overflow > 0 && !entry.forceExit) {
      overflow--;
      return { ...entry, forceExit: true };
    }
    return entry;
  });

  emit();
  return id;
}

function update(id: string, patch: Partial<Omit<ToastRecord, "id">>) {
  toasts = toasts.map((entry) =>
    entry.id === id ? { ...entry, ...patch } : entry,
  );
  emit();
}

function dismiss(id: string) {
  toasts = toasts.filter((entry) => entry.id !== id);
  emit();
}

function resolveMessage<T>(
  value: ReactNode | ((arg: T) => ReactNode),
  arg: T,
): ReactNode {
  return typeof value === "function"
    ? (value as (arg: T) => ReactNode)(arg)
    : value;
}

function toastPromise<T>(
  value: Promise<T>,
  messages: ToastPromiseMessages<T>,
  options?: Omit<ToastOptions, "leadingIcon">,
) {
  const { action, ...loadingOptions } = options ?? {};

  const id = push("default", messages.loading, {
    ...loadingOptions,
    leadingIcon: <Loader2 className="animate-spin" />,
    duration: Infinity,
  });

  value.then(
    (data) => {
      update(id, {
        variant: "success",
        message: resolveMessage(messages.success, data),
        leadingIcon: undefined,
        action,
        duration: options?.duration ?? DEFAULT_DURATION,
      });
    },
    (error: unknown) => {
      update(id, {
        variant: "error",
        message: resolveMessage(messages.error, error),
        leadingIcon: undefined,
        action: undefined,
        duration: options?.duration ?? DEFAULT_DURATION,
      });
    },
  );

  return value;
}

export function useToasts() {
  return useSyncExternalStore(subscribe, getSnapshot);
}

export const toast = Object.assign(
  (message: ReactNode, options?: ToastOptions) =>
    push("default", message, options),
  {
    success: (message: ReactNode, options?: ToastOptions) =>
      push("success", message, options),
    error: (message: ReactNode, options?: ToastOptions) =>
      push("error", message, options),
    promise: toastPromise,
    dismiss,
  },
);
