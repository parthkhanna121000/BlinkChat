"use client";

import { motion } from "framer-motion";

const SERVICES = [
  { label: "Next.js Frontend", icon: "▲", color: "#FFFFFF", desc: "App Router · SSR · RSC", layer: 0 },
  { label: "API Gateway", icon: "⬡", color: "#6EE7F7", desc: "Auth · Rate limit · Routing", layer: 1 },
  { label: "User Service", icon: "◎", color: "#818CF8", desc: "Profiles · JWT · Sessions", layer: 2 },
  { label: "Chat Service", icon: "◈", color: "#F472B6", desc: "WebSocket · Rooms · Messages", layer: 2 },
  { label: "Notification Service", icon: "◉", color: "#FBBF24", desc: "Push · Email · In-app", layer: 2 },
  { label: "MongoDB", icon: "⬢", color: "#34D399", desc: "Persistent · Sharded · Fast", layer: 3 },
];

const FLOW_LINES = [
  { from: 0, to: 1 },
  { from: 1, to: 2 },
  { from: 1, to: 3 },
  { from: 1, to: 4 },
  { from: 2, to: 5 },
  { from: 3, to: 5 },
  { from: 4, to: 5 },
];

export default function ArchitectureSection() {
  return (
    <section className="relative py-32 px-4 overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-0 right-0 w-125 h-125 rounded-full opacity-[0.05] blur-[120px]"
          style={{ background: "radial-gradient(circle, #6EE7F7 0%, transparent 70%)" }} />
        <div className="absolute bottom-0 left-0 w-100 h-100 rounded-full opacity-[0.05] blur-[100px]"
          style={{ background: "radial-gradient(circle, #34D399 0%, transparent 70%)" }} />
      </div>

      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-20">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 rounded-full border border-[#34D399]/20 bg-[#34D399]/6 px-4 py-1.5 text-xs font-medium text-[#34D399] mb-6"
          >
            ⬡ Architecture
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-black tracking-[-0.03em] text-white mb-4"
          >
            Built to{" "}
            <span style={{ background: "linear-gradient(135deg, #34D399, #6EE7F7)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              last at scale.
            </span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-white/40 text-sm max-w-md mx-auto"
          >
            Each service operates independently, scales on demand, and communicates over a unified API Gateway.
          </motion.p>
        </div>

        {/* Architecture diagram */}
        <div className="relative">
          {/* Layer: Frontend */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex justify-center mb-6"
          >
            <ServiceNode
              label="Next.js Frontend"
              icon="▲"
              color="#FFFFFF"
              desc="App Router · SSR · RSC"
              delay={0}
              size="lg"
            />
          </motion.div>

          {/* Connector */}
          <ConnectorLine delay={0.2} />

          {/* Layer: API Gateway */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 }}
            className="flex justify-center mb-6"
          >
            <ServiceNode
              label="API Gateway"
              icon="⬡"
              color="#6EE7F7"
              desc="Auth · Rate Limiting · Routing"
              delay={0.15}
              size="lg"
              wide
            />
          </motion.div>

          {/* Connectors to services */}
          <div className="relative flex justify-center mb-6">
            <div className="w-full max-w-xl relative flex justify-center">
              {/* Horizontal bar */}
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="absolute top-0 left-[12.5%] right-[12.5%] h-px origin-center"
                style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.12) 20%, rgba(255,255,255,0.12) 80%, transparent)" }}
              />
              {/* Vertical drops */}
              {["25%", "50%", "75%"].map((left, i) => (
                <motion.div
                  key={i}
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: 0.4 + i * 0.05 }}
                  className="absolute h-6 w-px top-0 origin-top"
                  style={{ left, background: "rgba(255,255,255,0.1)" }}
                />
              ))}
            </div>
          </div>

          {/* Layer: Services */}
          <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto mb-6">
            {[
              { label: "User Service", icon: "◎", color: "#818CF8", desc: "Profiles · JWT · Sessions" },
              { label: "Chat Service", icon: "◈", color: "#F472B6", desc: "WebSocket · Rooms · Messages" },
              { label: "Notification Service", icon: "◉", color: "#FBBF24", desc: "Push · Email · In-app" },
            ].map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.35 + i * 0.08 }}
              >
                <ServiceNode {...s} delay={0.35 + i * 0.08} />
              </motion.div>
            ))}
          </div>

          {/* Connectors to DB */}
          <div className="relative flex justify-center mb-6">
            <div className="w-full max-w-xl relative flex justify-center">
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.55 }}
                className="absolute bottom-0 left-[12.5%] right-[12.5%] h-px origin-center"
                style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.12) 20%, rgba(255,255,255,0.12) 80%, transparent)" }}
              />
              {["25%", "50%", "75%"].map((left, i) => (
                <motion.div
                  key={i}
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: 0.6 + i * 0.05 }}
                  className="absolute h-6 w-px bottom-0 origin-bottom"
                  style={{ left, background: "rgba(255,255,255,0.1)" }}
                />
              ))}
            </div>
          </div>

          {/* Layer: MongoDB */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.65 }}
            className="flex justify-center"
          >
            <ServiceNode
              label="MongoDB"
              icon="⬢"
              color="#34D399"
              desc="Persistent · Sharded · Replicated"
              delay={0.65}
              wide
            />
          </motion.div>
        </div>

        {/* Stats row */}
        <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { value: "<100ms", label: "Message latency" },
            { value: "99.99%", label: "Uptime SLA" },
            { value: "∞", label: "Horizontal scale" },
            { value: "E2E", label: "Encrypted" },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.7 + i * 0.07 }}
              className="text-center rounded-xl border border-white/6 bg-white/2 py-6 px-4"
            >
              <div className="text-2xl font-black tracking-tight mb-1"
                style={{ background: "linear-gradient(135deg, #6EE7F7, #818CF8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                {stat.value}
              </div>
              <div className="text-[11px] text-white/35 uppercase tracking-widest">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

interface ServiceNodeProps {
  label: string;
  icon: string;
  color: string;
  desc: string;
  delay?: number;
  size?: "sm" | "lg";
  wide?: boolean;
}

function ServiceNode({ label, icon, color, desc, delay = 0, size = "sm", wide }: ServiceNodeProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.03, transition: { duration: 0.15 } }}
      className={`group relative flex flex-col items-center text-center rounded-xl border bg-white/2 backdrop-blur-sm cursor-default transition-colors duration-300 ${
        wide ? "w-64 px-6 py-4" : size === "lg" ? "w-48 px-5 py-4" : "w-full px-4 py-4"
      }`}
      style={{ borderColor: `${color}22` }}
    >
      <div className="pointer-events-none absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{ background: `radial-gradient(140px circle at 50% 0%, ${color}10 0%, transparent 70%)` }} />
      <span className="text-xl mb-2" style={{ color }}>{icon}</span>
      <span className="text-[13px] font-semibold text-white mb-0.5">{label}</span>
      <span className="text-[10px] text-white/30">{desc}</span>
    </motion.div>
  );
}

function ConnectorLine({ delay = 0 }: { delay?: number }) {
  return (
    <div className="flex justify-center mb-6">
      <motion.div
        initial={{ scaleY: 0 }}
        whileInView={{ scaleY: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.3, delay }}
        className="h-6 w-px origin-top"
        style={{ background: "linear-gradient(to bottom, rgba(255,255,255,0.15), rgba(255,255,255,0.05))" }}
      />
    </div>
  );
}