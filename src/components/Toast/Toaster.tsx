import { createPortal } from "react-dom";
import { cx } from "../../lib/cx";
import { Toast } from "./Toast";
import { toast, useToasts } from "../../lib/toastStore";
import type { ToastPosition } from "../../lib/toastStore";

export type ToasterPosition = ToastPosition;

export interface ToasterProps {
  /** Horizontal placement of the stack -- it always anchors to the top of
   * the viewport. Newest toast renders nearest the top, pushing earlier
   * ones down. */
  position?: ToasterPosition;
}

const POSITION_CLASSES: Record<ToasterPosition, string> = {
  left: "top-4 left-4 items-start",
  center: "top-4 left-1/2 -translate-x-1/2 items-center",
  right: "top-4 right-4 items-end",
};

export function Toaster({ position = "right" }: ToasterProps) {
  const toasts = useToasts();

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className={cx(
        "fixed z-toast flex flex-col-reverse gap-2",
        POSITION_CLASSES[position],
      )}
    >
      {toasts.map((entry) => (
        <Toast
          key={entry.id}
          variant={entry.variant}
          message={entry.message}
          leadingIcon={entry.leadingIcon}
          size={entry.size}
          action={entry.action}
          duration={entry.duration}
          forceExit={entry.forceExit}
          position={position}
          stackSize={toasts.length}
          onDismiss={() => toast.dismiss(entry.id)}
        />
      ))}
    </div>,
    document.body,
  );
}
