import { useLayoutEffect, useRef, useState } from "react";
import type { ForwardedRef } from "react";

export function setRef<T>(ref: ForwardedRef<T>, value: T | null) {
  if (typeof ref === "function") ref(value);
  else if (ref) ref.current = value;
}

export interface Box {
  width: number;
  height: number;
}

export function useMeasuredBox(
  nodeRef: React.RefObject<HTMLDivElement | null>,
  defaultBox: Box,
) {
  const [box, setBox] = useState(defaultBox);
  const [isMeasured, setIsMeasured] = useState(false);

  useLayoutEffect(() => {
    const node = nodeRef.current;
    if (!node) return;

    const rect = node.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      setBox({ width: rect.width, height: rect.height });
      setIsMeasured(true);
    }

    const resizeObserver = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) {
        setBox({ width, height });
        setIsMeasured(true);
      }
    });
    resizeObserver.observe(node);
    return () => resizeObserver.disconnect();
  }, [nodeRef]);

  return { box, isMeasured };
}

const DEFAULT_TOOLTIP_SIZE: Box = { width: 0, height: 0 };

export function useMeasuredSize(
  nodeRef: React.RefObject<HTMLDivElement | null>,
  key: number | null,
) {
  const [size, setSize] = useState(DEFAULT_TOOLTIP_SIZE);

  useLayoutEffect(() => {
    const node = nodeRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    setSize({ width: rect.width, height: rect.height });
  }, [key, nodeRef]);

  return size;
}

export function useReveal(active: boolean) {
  const [revealed, setRevealed] = useState(false);
  const hasTriggeredRef = useRef(false);

  useLayoutEffect(() => {
    if (!active || hasTriggeredRef.current) return;
    hasTriggeredRef.current = true;
    const frame = requestAnimationFrame(() => setRevealed(true));
    return () => cancelAnimationFrame(frame);
  }, [active]);

  return revealed;
}
