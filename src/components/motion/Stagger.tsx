"use client";

import { m } from "framer-motion";
import { cn } from "@/lib/utils";

const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
const item = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } },
};

interface StaggerListProps {
  as?: "ul" | "ol";
  className?: string;
  children: React.ReactNode;
}

export function StaggerList({ as = "ul", className, children }: StaggerListProps) {
  const Tag = as === "ol" ? m.ol : m.ul;
  return (
    <Tag
      className={cn(className)}
      variants={container}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-40px" }}
    >
      {children}
    </Tag>
  );
}

export function StaggerItem({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <m.li className={cn(className)} variants={item}>
      {children}
    </m.li>
  );
}
