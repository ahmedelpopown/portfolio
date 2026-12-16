"use client";

import { useEffect, useRef } from "react";
import { createRobotHead, type RobotHead } from "@/lib/robotHead";
import { useTheme } from "./ThemeProvider";

/**
 * Canvas host for the hero character. All the drawing lives in lib/robotHead.ts;
 * this component only wires pointer, visibility and theme changes into it.
 * It renders nothing server-side beyond the empty canvas, so SSR is safe.
 */
export function RobotCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const robotRef = useRef<RobotHead | null>(null);
  const { theme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const robot = createRobotHead(canvas);
    robotRef.current = robot;

    const hero = canvas.closest(".hero");
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    const onPointerMove = (e: PointerEvent) => {
      robot.setPointer((e.clientX / window.innerWidth - 0.5) * 2, (e.clientY / window.innerHeight - 0.5) * 2);
    };
    const onPointerDown = () => robot.pulse();

    if (fine) window.addEventListener("pointermove", onPointerMove, { passive: true });
    hero?.addEventListener("pointerdown", onPointerDown);

    const observer = new IntersectionObserver(([entry]) => robot.setVisible(entry.isIntersecting), {
      threshold: 0,
    });
    if (hero) observer.observe(hero);

    const onVisibilityChange = () => {
      if (document.hidden) robot.setVisible(false);
      else if (hero) robot.setVisible(hero.getBoundingClientRect().bottom > 0);
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => robot.resize(), 160);
    };
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      hero?.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("resize", onResize);
      window.clearTimeout(resizeTimer);
      observer.disconnect();
      robot.destroy();
      robotRef.current = null;
    };
  }, []);

  // Recolour the head whenever the theme changes.
  useEffect(() => {
    robotRef.current?.refreshColors();
  }, [theme]);

  return <canvas id="orb" ref={canvasRef} aria-hidden="true" />;
}
