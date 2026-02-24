"use client";

import { motion } from "framer-motion";
import Link from "next/link";

export default function CTASection() {
  return (
    <section className="relative py-32 px-4 overflow-hidden">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-x-0 top-0 h-px"
          style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-175 h-100 rounded-full opacity-20 blur-[140px]"
          style={{ background: "radial-gradient(ellipse, #6EE7F7 0%, #818CF8 50%, transparent 70%)" }} />
        {/* Noise texture */}
        <div className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E\")",
            backgroundRepeat: "repeat",
          }} />
      </div>

      <div className="max-w-3xl mx-auto text-center">
        {/* Animated rings */}
        <div className="relative inline-flex items-center justify-center mb-10">
          {[80, 120, 160].map((size, i) => (
            <motion.div
              key={size}
              className="absolute rounded-full border"
              style={{
                width: size,
                height: size,
                borderColor: `rgba(110, 231, 247, ${0.12 - i * 0.03})`,
              }}
              animate={{ scale: [1, 1.08, 1], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 3, delay: i * 0.4, repeat: Infinity, ease: "easeInOut" }}
            />
          ))}
          <div
            className="relative z-10 w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-black"
            style={{
              background: "linear-gradient(135deg, #6EE7F7, #818CF8)",
              color: "#0a0a0f",
              boxShadow: "0 0 40px rgba(110, 231, 247, 0.4)",
            }}
          >
            ⚡
          </div>
        </div>

        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="text-5xl md:text-6xl font-black tracking-[-0.04em] text-white leading-[1.05] mb-6"
        >
          Your team deserves{" "}
          <span style={{ background: "linear-gradient(135deg, #6EE7F7 0%, #818CF8 50%, #F472B6 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            better communication.
          </span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="text-white/45 text-base leading-relaxed mb-10 max-w-lg mx-auto"
        >
          Join thousands of teams already using BlinkChat to move faster, stay aligned, and build better things — together.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link href="/login">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              className="group relative inline-flex items-center gap-2.5 rounded-xl px-8 py-4 text-sm font-bold text-[#0a0a0f] overflow-hidden"
              style={{ background: "linear-gradient(135deg, #6EE7F7 0%, #818CF8 100%)" }}
            >
              {/* Shimmer on hover */}
              <span className="absolute inset-0 -translate-x-full roup-hover:translate-x-full transition-transform duration-700 bg-linear-to-r from-transparent via-white/20 to-transparent skew-x-[-15deg]" />
              Start Messaging Now
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
              </svg>
            </motion.button>
          </Link>
        </motion.div>

        {/* Social proof */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="mt-10 flex items-center justify-center gap-3 text-[12px] text-white/30"
        >
          <span className="flex -space-x-1.5">
            {["#6EE7F7", "#818CF8", "#F472B6", "#34D399"].map((c, i) => (
              <span key={i} className="w-6 h-6 rounded-full border border-[#0a0a0f]" style={{ background: c }} />
            ))}
          </span>
          <span>Trusted by 10,000+ teams worldwide</span>
          <span>·</span>
          <span className="flex items-center gap-1">
            {"★★★★★".split("").map((s, i) => (
              <span key={i} className="text-[#FBBF24]">{s}</span>
            ))}
            5.0
          </span>
        </motion.div>
      </div>

      {/* Footer bar */}
      <div className="mt-20 border-t border-white/5 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 max-w-5xl mx-auto">
        <div className="flex items-center gap-2">
          <span
            className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black"
            style={{ background: "linear-gradient(135deg, #6EE7F7, #818CF8)", color: "#0a0a0f" }}
          >
            B
          </span>
          <span className="text-sm font-bold text-white tracking-tight">BlinkChat</span>
        </div>
        <p className="text-[11px] text-white/20">© {new Date().getFullYear()} BlinkChat. All rights reserved.</p>
        <div className="flex items-center gap-4">
          {["Privacy", "Terms", "Docs"].map((l) => (
            <a key={l} href="#" className="text-[11px] text-white/25 hover:text-white/60 transition-colors">{l}</a>
          ))}
        </div>
      </div>
    </section>
  );
}