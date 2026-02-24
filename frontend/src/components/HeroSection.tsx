"use client";

import { motion } from "framer-motion";
import Link from "next/link";

const BLINK_COLORS = ["#6EE7F7", "#818CF8", "#F472B6"];

export default function HeroSection() {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden px-4 pt-20">
      {/* Background mesh */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-[-20%] left-[10%] w-150 h-150 rounded-full opacity-20 blur-[120px]"
          style={{ background: "radial-gradient(circle, #6EE7F7 0%, transparent 70%)" }} />
        <div className="absolute bottom-[-10%] right-[5%] w-125 h-125 rounded-full opacity-15 blur-[120px]"
          style={{ background: "radial-gradient(circle, #818CF8 0%, transparent 70%)" }} />
        <div className="absolute top-[40%] right-[30%] w-75  h-75 rounded-full opacity-10 blur-[100px]"
          style={{ background: "radial-gradient(circle, #F472B6 0%, transparent 70%)" }} />
        {/* Grid overlay */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
            backgroundSize: "60px 60px"
          }} />
      </div>

      {/* Badge */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="mb-8 flex items-center gap-2 rounded-full border border-white/10 bg-white/4] px-4 py-1.5 text-xs font-medium text-white/60 backdrop-blur-sm"
      >
        <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
        Real-time · AI-Powered · Microservices
      </motion.div>

      {/* Heading */}
      <motion.h1
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-4xl text-center font-black tracking-[-0.04em] leading-[1.05]"
        style={{ fontSize: "clamp(2.8rem, 7vw, 6rem)" }}
      >
        <span className="text-white">Messages that move at the </span>
        <span
          className="inline-block"
          style={{
            background: "linear-gradient(135deg, #6EE7F7 0%, #818CF8 50%, #F472B6 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          speed of thought.
        </span>
      </motion.h1>

      {/* Subheading */}
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="mt-6 max-w-xl text-center text-base md:text-lg text-white/50 leading-relaxed font-light"
      >
        BlinkChat is a next-generation real-time messaging platform powered by AI, built on scalable
        microservices, delivering instant communication with intelligent features.
      </motion.p>

      {/* CTA Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
        className="mt-10 flex flex-wrap items-center justify-center gap-4"
      >
        <Link href="/login">
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            className="relative inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-semibold text-[#0a0a0f] overflow-hidden"
            style={{
              background: "linear-gradient(135deg, #6EE7F7 0%, #818CF8 100%)",
            }}
          >
            Get Started
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
            </svg>
          </motion.button>
        </Link>

        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/4] px-7 py-3.5 text-sm font-semibold text-white/80 backdrop-blur-sm hover:border-white/20 transition-colors"
        >
          <svg className="w-4 h-4 text-white/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347c-.75.412-1.667-.13-1.667-.986V5.653Z" />
          </svg>
          View Demo
        </motion.button>
      </motion.div>

      {/* Floating chat preview */}
      <motion.div
        initial={{ opacity: 0, y: 48, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.9, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="mt-16 w-full max-w-2xl mx-auto"
      >
        <div className="rounded-2xl border border-white/8 bg-white/2 backdrop-blur-sm overflow-hidden shadow-2xl shadow-black/40">
          {/* Window bar */}
          <div className="flex items-center gap-2 px-4 py-3 border-b border-white/6 bg-white/2">
            <span className="w-3 h-3 rounded-full bg-red-400/60" />
            <span className="w-3 h-3 rounded-full bg-yellow-400/60" />
            <span className="w-3 h-3 rounded-full bg-green-400/60" />
            <span className="ml-3 text-[11px] text-white/30 font-mono">blinkchat.app/chat</span>
          </div>
          {/* Chat content */}
          <div className="p-5 space-y-4">
            {[
              { side: "left", text: "Hey! Just shipped the new feature 🚀", time: "10:41 AM", avatar: "A" },
              { side: "right", text: "Awesome! I can see the read receipt ✓✓", time: "10:41 AM", avatar: "B" },
              { side: "left", text: "BlinkChat suggested: 'Great work! Let's sync later?'", time: "10:42 AM", avatar: "A", ai: true },
            ].map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: msg.side === "left" ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8 + i * 0.18, duration: 0.4 }}
                className={`flex items-end gap-2.5 ${msg.side === "right" ? "flex-row-reverse" : ""}`}
              >
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0"
                  style={{
                    background: msg.side === "left" ? "linear-gradient(135deg,#6EE7F7,#818CF8)" : "linear-gradient(135deg,#F472B6,#818CF8)",
                    color: "#0a0a0f",
                  }}
                >
                  {msg.avatar}
                </div>
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-[13px] ${
                    msg.side === "right"
                      ? "rounded-br-sm text-white/90"
                      : "rounded-bl-sm text-white/80"
                  } ${msg.ai ? "border border-dashed border-[#818CF8]/40" : ""}`}
                  style={{
                    background: msg.side === "right"
                      ? "linear-gradient(135deg, #6EE7F7 0%, #818CF8 100%)"
                      : msg.ai ? "rgba(129,140,248,0.08)" : "rgba(255,255,255,0.05)",
                    color: msg.side === "right" ? "#0a0a0f" : undefined,
                  }}
                >
                  {msg.ai && <span className="text-[10px] text-[#818CF8] font-semibold mr-1">✦ AI Suggest</span>}
                  {msg.text}
                  <div className={`text-[10px] mt-0.5 ${msg.side === "right" ? "text-[#0a0a0f]/50" : "text-white/30"}`}>
                    {msg.time}
                  </div>
                </div>
              </motion.div>
            ))}
            {/* Typing indicator */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.6 }}
              className="flex items-center gap-2"
            >
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 bg-linear-to-br from-pink-400 to-purple-400 text-white/10" style={{color:"#0a0a0f"}}>B</div>
              <div className="flex items-center gap-1 rounded-full bg-white/5 px-3 py-2">
                {[0, 1, 2].map((d) => (
                  <motion.span
                    key={d}
                    className="w-1.5 h-1.5 rounded-full bg-white/40"
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 0.8, delay: d * 0.15, repeat: Infinity, ease: "easeInOut" }}
                  />
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5"
      >
        <span className="text-[10px] text-white/20 font-mono uppercase tracking-widest">Scroll</span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          className="w-px h-8 rounded-full"
          style={{ background: "linear-gradient(to bottom, rgba(255,255,255,0.2), transparent)" }}
        />
      </motion.div>
    </section>
  );
}