"use client";

import { motion } from "framer-motion";
import FeatureCard from "./FeatureCard";

const FEATURES = [
  {
    icon: "⚡",
    title: "Real-Time Messaging",
    description: "WebSocket-powered instant delivery with sub-100ms latency. Messages appear the moment they're sent.",
    accent: "#6EE7F7",
  },
  {
    icon: "✦",
    title: "AI Smart Replies",
    description: "Context-aware AI suggestions surface the right response at the right time, keeping conversations flowing.",
    accent: "#818CF8",
  },
  {
    icon: "✎",
    title: "Typing Indicators",
    description: "Live presence signals let you know when someone is composing a reply, making conversations feel alive.",
    accent: "#F472B6",
  },
  {
    icon: "✓",
    title: "Read Receipts",
    description: "Double-tick delivery and read confirmations give you full visibility into message status in real time.",
    accent: "#34D399",
  },
  {
    icon: "⬡",
    title: "Microservices Core",
    description: "UserService, ChatService, and NotificationService run independently for maximum resilience and scale.",
    accent: "#FBBF24",
  },
  {
    icon: "🔐",
    title: "Secure Authentication",
    description: "JWT-based auth with refresh tokens and session management baked into every layer of the stack.",
    accent: "#6EE7F7",
  },
  {
    icon: "🔔",
    title: "Notification Service",
    description: "Multi-channel push, in-app, and email notifications so no message is ever missed.",
    accent: "#818CF8",
  },
  {
    icon: "∞",
    title: "Infinitely Scalable",
    description: "Horizontally scalable architecture that handles millions of concurrent connections without breaking a sweat.",
    accent: "#F472B6",
  },
];

export default function FeaturesSection() {
  return (
    <section id="features" className="relative py-32 px-4 overflow-hidden">
      {/* Background accent */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-200 h-100 rounded-full opacity-[0.06] blur-[140px]"
          style={{ background: "radial-gradient(ellipse, #818CF8 0%, transparent 70%)" }} />
      </div>

      <div className="max-w-6xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-[#818CF8]/20 bg-[#818CF8]/6 px-4 py-1.5 text-xs font-medium text-[#818CF8] mb-6"
          >
            ✦ Built Different
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl md:text-5xl font-black tracking-[-0.03em] text-white leading-tight"
          >
            Everything you need,{" "}
            <span
              style={{
                background: "linear-gradient(135deg, #818CF8 0%, #F472B6 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              nothing you don't.
            </span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-4 text-white/45 text-base max-w-lg mx-auto leading-relaxed"
          >
            Every feature is purpose-built for speed, reliability, and intelligence — not bolted on as an afterthought.
          </motion.p>
        </div>

        {/* Feature grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map((feature, i) => (
            <FeatureCard
              key={feature.title}
              icon={<span>{feature.icon}</span>}
              title={feature.title}
              description={feature.description}
              index={i}
              accent={feature.accent}
            />
          ))}
        </div>
      </div>
    </section>
  );
}