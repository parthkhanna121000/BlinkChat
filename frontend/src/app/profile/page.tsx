"use client";

import { useAppData } from "@/src/context/AppContext";
import { useRouter } from "next/navigation";
import { useEffect, useState, memo, useMemo, useCallback } from "react";
import Loading from "@/src/components/Loading";
import {
  ArrowLeft, Mail, User as UserIcon, MapPin, Globe, Clock, Edit2,
  CheckCircle, Award, Star, MessageCircle, Coffee, Palette, ShieldAlert
} from "lucide-react";

// ─────────────────────────────────────────────────────────────
// Sub-components (Memoized for performance)
// ─────────────────────────────────────────────────────────────

const InfoRow = memo(({ icon: Icon, label }: { icon: any; label: string }) => (
  <div className="flex items-center gap-3 text-sm group">
    <Icon className="w-4 h-4 text-slate-500 group-hover:text-blue-400 transition-colors shrink-0" />
    <span className="text-slate-300 truncate">{label}</span>
  </div>
));
InfoRow.displayName = "InfoRow";

const SkillBadge = memo(({ skill }: { skill: string }) => (
  <span className="bg-blue-500/10 text-blue-400 px-3 py-1.5 rounded-lg text-xs font-semibold border border-blue-500/20 hover:bg-blue-500/20 transition-colors cursor-default">
    {skill}
  </span>
));
SkillBadge.displayName = "SkillBadge";

const Card = memo(({ children, title, className = "" }: { children: React.ReactNode; title?: string; className?: string }) => (
  <div className={`bg-[#161b22] border border-white/10 rounded-xl p-6 shadow-sm ${className}`}>
    {title && <h2 className="text-lg font-bold mb-4 text-white/90">{title}</h2>}
    {children}
  </div>
));
Card.displayName = "Card";

// ─────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────

const ProfilePage = () => {
  const { user, isAuth, loading, logoutUser } = useAppData();
  const router = useRouter();

  // Mock data - In a real app, this might come from a 'useProfile' hook
  const profile = useMemo(() => ({
    title: "Senior Product Manager",
    dept: "Digital Transformation & AI",
    bio: "Product leader passionate about building AI-powered solutions. I bridge the gap between technical teams and strategic vision.",
    skills: ["Product Strategy", "AI/ML Integration", "Agile Leadership", "User-Centered Design"],
    location: "San Francisco, CA",
    tz: "PST (UTC-8)",
    hours: "9 AM - 6 PM PST",
    status: { type: "online", msg: "Available - Let's collaborate", emoji: "🟢" }
  }), []);

  useEffect(() => {
    if (!isAuth && !loading) router.push("/login");
  }, [isAuth, loading, router]);

  const handleLogout = useCallback(() => {
    if (confirm("Logout from BlinkChat?")) {
      logoutUser();
      router.push("/login");
    }
  }, [logoutUser, router]);

  if (loading) return <Loading />;
  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#0d1117] text-slate-200 selection:bg-blue-500/30">
      {/* ── Visual Banner ── */}
      <div className="h-40 bg-linear-to-r from-blue-700 via-indigo-700 to-purple-800 relative">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20" />
        <div className="max-w-6xl mx-auto px-4 pt-6">
          <button 
            onClick={() => router.back()}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/20 hover:bg-black/40 backdrop-blur-md border border-white/10 transition-all active:scale-95"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm font-medium">Back</span>
          </button>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-4 -mt-16 pb-20 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* ── Left Sidebar: Profile Identity ── */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="text-center">
              <div className="relative inline-block mb-4">
                <div className="w-32 h-32 rounded-3xl bg-gradient-to-tr from-slate-800 to-slate-700 flex items-center justify-center ring-4 ring-[#0d1117] overflow-hidden shadow-2xl">
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    <UserIcon size={48} className="text-slate-400" />
                  )}
                </div>
                <div className="absolute -bottom-1 -right-1 p-1.5 bg-[#0d1117] rounded-xl">
                  <div className={`w-4 h-4 rounded-full border-2 border-[#0d1117] bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] animate-pulse`} />
                </div>
              </div>

              <h1 className="text-2xl font-bold text-white tracking-tight">{user.name}</h1>
              <p className="text-blue-400 font-medium text-sm mt-1">{profile.title}</p>
              <p className="text-slate-500 text-xs mt-0.5 uppercase tracking-widest">{profile.dept}</p>

              <div className="mt-6 flex gap-2">
                <button 
                  onClick={() => router.push("/chat")}
                  className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-2 rounded-xl text-sm font-bold transition-all shadow-lg shadow-blue-900/20 active:scale-95 flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" /> Message
                </button>
                <button className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xl border border-white/5 transition-colors">
                  <Edit2 className="w-4 h-4 text-slate-300" />
                </button>
              </div>

              <div className="mt-6 pt-6 border-t border-white/5 space-y-4">
                <InfoRow icon={MapPin} label={profile.location} />
                <InfoRow icon={Clock} label={profile.tz} />
                <InfoRow icon={Mail} label={user.email} />
              </div>
            </Card>

            <Card className="bg-blue-500/5 border-blue-500/10">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-500/20 rounded-lg">
                  <Coffee className="w-4 h-4 text-blue-400" />
                </div>
                <p className="text-xs text-slate-400 italic leading-relaxed">
                  "Weekend sketch artist & third-wave coffee enthusiast."
                </p>
              </div>
            </Card>
          </div>

          {/* ── Right Content: Professional Details ── */}
          <div className="lg:col-span-8 space-y-6">
            
            <Card title="About Me">
              <p className="text-slate-300 leading-relaxed text-sm">
                {profile.bio}
              </p>
              <div className="mt-6 p-4 rounded-xl bg-slate-900/50 border border-white/5 flex gap-3">
                <span className="text-blue-500 text-2xl font-serif">“</span>
                <p className="text-sm italic text-slate-400">
                  Make it work, make it right, make it fast. — Kent Beck
                </p>
              </div>
            </Card>

            <Card title="Expertise">
              <div className="flex flex-wrap gap-2">
                {profile.skills.map(skill => <SkillBadge key={skill} skill={skill} />)}
              </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card title="Availability">
                <div className="space-y-4">
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">Office Hours</p>
                    <p className="text-sm font-medium text-slate-200">{profile.hours}</p>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-400/10 w-fit px-2 py-1 rounded-md">
                    <CheckCircle className="w-3 h-3" /> Usually responds in 2h
                  </div>
                </div>
              </Card>

              <Card title="Security">
                <div className="space-y-4">
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">Status</p>
                    <div className="flex items-center gap-2">
                      <ShieldAlert className="w-3 h-3 text-emerald-500" />
                      <span className="text-sm text-slate-200">Account Verified</span>
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            {/* Danger Zone */}
            <div className="pt-6">
              <button 
                onClick={handleLogout}
                className="w-full py-3 rounded-xl border border-red-500/20 bg-red-500/5 text-red-500 hover:bg-red-500 hover:text-white transition-all font-bold text-sm"
              >
                Sign Out from BlinkChat
              </button>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default ProfilePage;