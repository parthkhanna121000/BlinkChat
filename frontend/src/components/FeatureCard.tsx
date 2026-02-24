"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

interface FeatureCardProps {
  icon: ReactNode;
  title: string;
  description: string;
  index?: number;
  accent?: string;
}

export default function FeatureCard({
  icon,
  title,
  description,
  index = 0,
  accent = "#6EE7F7",
}: FeatureCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="group relative rounded-2xl border border-white/[0.07] bg-white/3 p-6 backdrop-blur-sm overflow-hidden cursor-default"
    >
      {/* Hover glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"
        style={{
          background: `radial-gradient(300px circle at 50% 0%, ${accent}18 0%, transparent 70%)`,
        }}
      />

      {/* Top border accent */}
      <div
        className="absolute top-0 left-6 right-6 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{ background: `linear-gradient(90deg, transparent, ${accent}80, transparent)` }}
      />

      <div
        className="mb-4 inline-flex items-center justify-center w-11 h-11 rounded-xl text-xl"
        style={{ background: `${accent}18`, color: accent }}
      >
        {icon}
      </div>

      <h3 className="font-semibold text-white text-[15px] mb-2 tracking-tight">{title}</h3>
      <p className="text-sm text-white/45 leading-relaxed">{description}</p>
    </motion.div>
  );
}