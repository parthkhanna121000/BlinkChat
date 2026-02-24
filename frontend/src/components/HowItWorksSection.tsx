"use client";

import { motion } from "framer-motion";

const STEPS = [
  {
    number: "01",
    title: "Sign Up",
    description: "Create your account in seconds. Secure JWT authentication with instant access to your workspace.",
    icon: "◎",
    accent: "#6EE7F7",
  },
  {
    number: "02",
    title: "Start Chatting",
    description: "Create channels, start direct messages, and invite your team. Everything syncs in real time.",
    icon: "◈",
    accent: "#818CF8",
  },
  {
    number: "03",
    title: "Collaborate Instantly",
    description: "AI summaries, smart replies, and team tools keep your whole org aligned and moving fast.",
    icon: "◉",
    accent: "#F472B6",
  },
];

const USP_FEATURES = [
  {
    icon: "✦",
    title: "AI Chat Assistant",
    description: "An embedded AI copilot that answers questions, summarizes threads, and drafts replies within your conversations.",
    badge: "AI Powered",
    accent: "#818CF8",
  },
  {
    icon: "≡",
    title: "Smart Summaries",
    description: "Missed a long thread? BlinkChat condenses hundreds of messages into a crisp, actionable summary in one click.",
    badge: "Productivity",
    accent: "#6EE7F7",
  },
  {
    icon: "⊘",
    title: "Auto Moderation",
    description: "AI-powered content moderation detects and filters harmful content automatically, keeping your workspace safe.",
    badge: "Safety",
    accent: "#F472B6",
  },
  {
    icon: "⊞",
    title: "Team Collaboration Mode",
    description: "Shared channels, guest access, role-based permissions, and rich media support for modern teams.",
    badge: "Teams",
    accent: "#34D399",
  },
];

export default function HowItWorksSection() {
  return (
    <>
      {/* How It Works */}
      <section className="relative py-32 px-4 overflow-hidden">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-20">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 rounded-full border border-[#6EE7F7]/20 bg-[#6EE7F7]/6 px-4 py-1.5 text-xs font-medium text-[#6EE7F7] mb-6"
            >
              ◎ How It Works
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-4xl md:text-5xl font-black tracking-[-0.03em] text-white"
            >
              Up and running in{" "}
              <span style={{ background: "linear-gradient(135deg, #6EE7F7, #818CF8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                three steps.
              </span>
            </motion.h2>
          </div>

          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Connecting line */}
            <div className="hidden md:block absolute top-10 left-[16.67%] right-[16.67%] h-px"
              style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.08), rgba(255,255,255,0.08), transparent)" }} />

            {STEPS.map((step, i) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="relative flex flex-col items-center text-center group"
              >
                <div
                  className="relative z-10 w-20 h-20 rounded-2xl flex items-center justify-center mb-6 text-3xl transition-transform duration-300 group-hover:-translate-y-1"
                  style={{ background: `${step.accent}12`, border: `1px solid ${step.accent}25`, color: step.accent }}
                >
                  {step.icon}
                  {/* Step number badge */}
                  <span
                    className="absolute -top-2.5 -right-2.5 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold"
                    style={{ background: step.accent, color: "#0a0a0f" }}
                  >
                    {i + 1}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white mb-3 tracking-tight">{step.title}</h3>
                <p className="text-sm text-white/45 leading-relaxed max-w-60">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Unique Selling Section */}
      <section className="relative py-32 px-4 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute bottom-0 left-1/4 w-150 h-75 rounded-full opacity-[0.06] blur-[120px]"
            style={{ background: "radial-gradient(ellipse, #F472B6 0%, transparent 70%)" }} />
        </div>

        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left: Heading */}
            <div>
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="inline-flex items-center gap-2 rounded-full border border-[#F472B6]/20 bg-[#F472B6]/6 px-4 py-1.5 text-xs font-medium text-[#F472B6] mb-6"
              >
                ✦ What Makes Us Different
              </motion.div>

              <motion.h2
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="text-4xl md:text-5xl font-black tracking-[-0.03em] text-white leading-tight mb-6"
              >
                Intelligence woven into every{" "}
                <span style={{ background: "linear-gradient(135deg, #F472B6, #818CF8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                  conversation.
                </span>
              </motion.h2>

              <motion.p
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="text-white/45 text-base leading-relaxed"
              >
                BlinkChat isn't just a messaging app. It's an intelligent communication layer that learns from your team, protects your workspace, and accelerates how work gets done.
              </motion.p>
            </div>

            {/* Right: USP cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {USP_FEATURES.map((item, i) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.08 }}
                  whileHover={{ y: -3, transition: { duration: 0.2 } }}
                  className="group relative rounded-2xl border border-white/[0.07] bg-white/2 p-5 overflow-hidden cursor-default"
                >
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    style={{ background: `radial-gradient(200px circle at 50% -20%, ${item.accent}12 0%, transparent 70%)` }}
                  />
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-lg" style={{ color: item.accent }}>{item.icon}</span>
                    <span
                      className="ml-auto text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full"
                      style={{ background: `${item.accent}18`, color: item.accent }}
                    >
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-white mb-1.5">{item.title}</h3>
                  <p className="text-[12px] text-white/40 leading-relaxed">{item.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}