"use client";

import { Children, isValidElement, useEffect, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

type Direction = "vertical" | "horizontal";

interface AnimatedContentProps {
  children: ReactNode;
  distance?: number;
  direction?: Direction;
  duration?: number;
  ease?: "power3.out" | string;
  blur?: number;
  stagger?: number;
  threshold?: number;
  className?: string;
  once?: boolean;
  asInitial?: boolean;
  delay?: number;
}

export default function AnimatedContent({
  children,
  distance = 100,
  direction = "vertical",
  duration = 0.8,
  ease = "power3.out",
  blur = 0,
  stagger = 0.08,
  threshold = 0.1,
  className,
  once = true,
  asInitial = false,
  delay = 0,
}: AnimatedContentProps) {
  const reduceMotion = useReducedMotion();
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px), (pointer: coarse)");
    const update = () => setCompact(query.matches);
    update();
    query.addEventListener?.("change", update);
    return () => query.removeEventListener?.("change", update);
  }, []);

  if (compact) {
    return <div className={className}>{children}</div>;
  }

  const axis = direction === "horizontal" ? { x: distance } : { y: distance };
  const easing: [number, number, number, number] | "easeOut" = ease === "power3.out"
    ? [0.215, 0.61, 0.355, 1] as [number, number, number, number]
    : "easeOut";

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const childList = Children.toArray(children).filter(isValidElement);

  return (
    <div className={className}>
      {childList.map((child, index) => (
        <motion.div
          key={isValidElement(child) && child.key != null ? child.key : index}
          initial={{ opacity: 0, ...axis, filter: `blur(${blur}px)` }}
          animate={asInitial ? { opacity: 1, x: 0, y: 0, filter: "blur(0px)" } : undefined}
          whileInView={asInitial ? undefined : { opacity: 1, x: 0, y: 0, filter: "blur(0px)" }}
          viewport={asInitial ? undefined : { once, amount: threshold }}
          transition={{
            duration,
            delay: delay + index * stagger,
            ease: easing,
          }}
        >
          {child}
        </motion.div>
      ))}
    </div>
  );
}
