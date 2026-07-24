import { forwardRef, useEffect, useRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../../lib/cx";

const GAP = 32;
const BASE_RADIUS = 1.1;
const MAX_RADIUS = 2;
const INFLUENCE_RADIUS = 150;
const REPEL_STRENGTH = 5;
const MOUSE_EASE = 0.15;

export interface CanvasProps extends HTMLAttributes<HTMLDivElement> {
  /** The component instance to preview, centered in the sandbox. */
  children: ReactNode;
  /** Interactive dotted grid background, contained to the canvas's own bounds. */
  dots?: boolean;
}

type RGB = [number, number, number];

function resolveColor(container: HTMLElement, cssVar: string): RGB {
  const probe = document.createElement("span");
  probe.style.color = `var(${cssVar})`;
  probe.style.display = "none";
  container.appendChild(probe);
  const { color } = getComputedStyle(probe);
  container.removeChild(probe);

  const probeCanvas = document.createElement("canvas");
  probeCanvas.width = 1;
  probeCanvas.height = 1;
  const probeCtx = probeCanvas.getContext("2d");
  if (!probeCtx) return [115, 115, 115];
  probeCtx.fillStyle = color;
  probeCtx.fillRect(0, 0, 1, 1);
  const [r, g, b] = probeCtx.getImageData(0, 0, 1, 1).data;
  return [r, g, b];
}

type ThemeColorSubscriber = (base: RGB, max: RGB) => void;

let cachedThemeColors: { base: RGB; max: RGB } | null = null;
const themeColorSubscribers = new Set<ThemeColorSubscriber>();
let themeWatcherStarted = false;

function refreshThemeColors() {
  cachedThemeColors = {
    base: resolveColor(document.body, "--color-foreground-low"),
    max: resolveColor(document.body, "--color-foreground-medium"),
  };
  for (const subscriber of themeColorSubscribers) {
    subscriber(cachedThemeColors.base, cachedThemeColors.max);
  }
}

function ensureThemeWatcher() {
  if (themeWatcherStarted) return;
  themeWatcherStarted = true;
  refreshThemeColors();

  const themeObserver = new MutationObserver(refreshThemeColors);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  window
    .matchMedia("(prefers-color-scheme: dark)")
    .addEventListener("change", refreshThemeColors);
}

function subscribeThemeColors(subscriber: ThemeColorSubscriber): () => void {
  ensureThemeWatcher();
  themeColorSubscribers.add(subscriber);
  if (cachedThemeColors) {
    subscriber(cachedThemeColors.base, cachedThemeColors.max);
  }
  return () => {
    themeColorSubscribers.delete(subscriber);
  };
}

function useDottedBackground(
  containerRef: React.RefObject<HTMLDivElement | null>,
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  enabled: boolean,
) {
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!enabled || !container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let dots: { x: number; y: number }[] = [];
    let baseColor: RGB = [115, 115, 115];
    let maxColor: RGB = [115, 115, 115];

    function layoutDots() {
      const rect = container!.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = width * dpr;
      canvas!.height = height * dpr;
      canvas!.style.width = `${width}px`;
      canvas!.style.height = `${height}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      dots = [];
      const cols = Math.ceil(width / GAP) + 1;
      const rows = Math.ceil(height / GAP) + 1;
      const offsetX = (width - (cols - 1) * GAP) / 2;
      const offsetY = (height - (rows - 1) * GAP) / 2;
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          dots.push({ x: offsetX + col * GAP, y: offsetY + row * GAP });
        }
      }
    }

    const target = { x: -9999, y: -9999 };
    const mouse = { x: -9999, y: -9999 };
    const SETTLE_EPSILON = 0.05;

    function draw() {
      ctx!.clearRect(0, 0, width, height);

      const farPath = new Path2D();
      let hasFar = false;

      for (const dot of dots) {
        const dx = dot.x - mouse.x;
        const dy = dot.y - mouse.y;
        const dist = Math.hypot(dx, dy);

        if (dist < INFLUENCE_RADIUS && dist > 0.01) {
          const t = 1 - dist / INFLUENCE_RADIUS;
          const eased = t * t;
          const x = dot.x + (dx / dist) * REPEL_STRENGTH * eased;
          const y = dot.y + (dy / dist) * REPEL_STRENGTH * eased;
          const radius = BASE_RADIUS + (MAX_RADIUS - BASE_RADIUS) * eased;
          const r = baseColor[0] + (maxColor[0] - baseColor[0]) * eased;
          const g = baseColor[1] + (maxColor[1] - baseColor[1]) * eased;
          const b = baseColor[2] + (maxColor[2] - baseColor[2]) * eased;

          ctx!.beginPath();
          ctx!.fillStyle = `rgb(${r}, ${g}, ${b})`;
          ctx!.arc(x, y, radius, 0, Math.PI * 2);
          ctx!.fill();
        } else {
          hasFar = true;
          farPath.moveTo(dot.x + BASE_RADIUS, dot.y);
          farPath.arc(dot.x, dot.y, BASE_RADIUS, 0, Math.PI * 2);
        }
      }

      if (hasFar) {
        ctx!.fillStyle = `rgb(${baseColor[0]}, ${baseColor[1]}, ${baseColor[2]})`;
        ctx!.fill(farPath);
      }
    }

    let frameId: number | null = null;
    let isIntersecting = true;

    function isSettled() {
      return (
        Math.abs(target.x - mouse.x) < SETTLE_EPSILON &&
        Math.abs(target.y - mouse.y) < SETTLE_EPSILON
      );
    }

    function scheduleFrame() {
      if (frameId !== null || !isIntersecting) return;
      frameId = requestAnimationFrame(tick);
    }

    function tick() {
      frameId = null;
      if (!reduceMotion) {
        mouse.x += (target.x - mouse.x) * MOUSE_EASE;
        mouse.y += (target.y - mouse.y) * MOUSE_EASE;
      }
      draw();
      if (!reduceMotion && !isSettled()) {
        scheduleFrame();
      }
    }

    function handlePointerEnter(event: PointerEvent) {
      const rect = container!.getBoundingClientRect();
      target.x = mouse.x = event.clientX - rect.left;
      target.y = mouse.y = event.clientY - rect.top;
      scheduleFrame();
    }
    function handlePointerMove(event: PointerEvent) {
      const rect = container!.getBoundingClientRect();
      target.x = event.clientX - rect.left;
      target.y = event.clientY - rect.top;
      scheduleFrame();
    }
    function handlePointerLeave() {
      target.x = -9999;
      target.y = -9999;
      scheduleFrame();
    }

    layoutDots();
    scheduleFrame();

    const resizeObserver = new ResizeObserver(() => {
      layoutDots();
      scheduleFrame();
    });
    resizeObserver.observe(container);

    const unsubscribeThemeColors = subscribeThemeColors((base, max) => {
      baseColor = base;
      maxColor = max;
      scheduleFrame();
    });

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      isIntersecting = entry.isIntersecting;
      if (isIntersecting) {
        scheduleFrame();
      } else if (frameId !== null) {
        cancelAnimationFrame(frameId);
        frameId = null;
      }
    });
    intersectionObserver.observe(container);

    if (!reduceMotion) {
      container.addEventListener("pointerenter", handlePointerEnter);
      container.addEventListener("pointermove", handlePointerMove);
      container.addEventListener("pointerleave", handlePointerLeave);
    }

    return () => {
      resizeObserver.disconnect();
      unsubscribeThemeColors();
      intersectionObserver.disconnect();
      if (!reduceMotion) {
        container.removeEventListener("pointerenter", handlePointerEnter);
        container.removeEventListener("pointermove", handlePointerMove);
        container.removeEventListener("pointerleave", handlePointerLeave);
      }
      if (frameId !== null) cancelAnimationFrame(frameId);
    };
  }, [containerRef, canvasRef, enabled]);
}

export const Canvas = forwardRef<HTMLDivElement, CanvasProps>(function Canvas(
  { children, dots = true, className, ...props },
  ref,
) {
  const innerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useDottedBackground(innerRef, canvasRef, dots);

  return (
    <div
      ref={(node) => {
        innerRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      className={cx(
        "relative h-full w-full overflow-hidden rounded-panel border border-border bg-background",
        className,
      )}
      {...props}
    >
      {dots && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
        />
      )}
      <div className="relative z-10 flex h-full w-full items-center justify-center p-6">
        {children}
      </div>
    </div>
  );
});
