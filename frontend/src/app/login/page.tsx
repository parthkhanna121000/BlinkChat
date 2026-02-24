"use client";

import Loading from "@/src/components/Loading";
import { useAppData, user_service } from "@/src/context/AppContext";
import axios from "axios";
import { ArrowRight, Loader2, Mail, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";

const LoginPage = () => {
  const [email, setEmail] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const router = useRouter();

  const { isAuth, loading: userLoading } = useAppData();

  // Handle Redirects in useEffect to avoid render-cycle issues
  useEffect(() => {
    if (isAuth && !userLoading) {
      router.replace("/chat");
    }
  }, [isAuth, userLoading, router]);

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data } = await axios.post(`${user_service}/api/v1/login`, { email });
      toast.success(data.message);
      router.push(`/verify?email=${email}`);
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        toast.error(error.response?.data?.message || "Connection refused. Is the server running?");
      } else {
        toast.error("Something went wrong");
      }
    } finally {
      setLoading(false);
    }
  };

  if (userLoading) return <Loading />;
  if (isAuth) return null; // Let the useEffect handle the redirect

  return (
    <div className="min-h-screen bg-[#0d1117] flex items-center justify-center p-4 selection:bg-blue-500/30">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full" />
      </div>

      <div className="max-w-md w-full relative z-10">
        <div className="bg-[#161b22] border border-white/10 rounded-2xl p-8 shadow-2xl backdrop-blur-sm">
          
          {/* Logo Section */}
          <div className="text-center mb-10">
            <div className="mx-auto w-16 h-16 bg-linear-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-blue-500/20">
              <Zap size={32} className="text-white fill-white" />
            </div>
            <h1 className="text-3xl font-bold text-white tracking-tight mb-2">
              Blink<span className="text-blue-500">Chat</span>
            </h1>
            <p className="text-slate-400 text-sm">
              Enter your email to receive a secure login code
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="email" className="block text-xs font-bold uppercase tracking-widest text-slate-500 ml-1">
                Email Address
              </label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
                <input
                  type="email"
                  id="email"
                  className="w-full pl-12 pr-4 py-4 bg-[#0d1117] border border-white/5 rounded-xl text-white placeholder-slate-600 focus:ring-2 focus:ring-blue-500/50 outline-none transition-all"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white py-4 rounded-xl font-bold transition-all shadow-lg shadow-blue-600/20 active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100"
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Sending Code...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  <span>Continue</span>
                  <ArrowRight className="w-5 h-5" />
                </div>
              )}
            </button>
          </form>

          {/* Footer Note */}
          <div className="mt-8 pt-6 border-t border-white/5 text-center">
            <p className="text-slate-500 text-xs">
              By continuing, you agree to our Terms of Service <br /> and Privacy Policy.
            </p>
          </div>
        </div>
        
        {/* Support Link */}
        <p className="text-center mt-6 text-slate-500 text-sm">
          Having trouble? <button className="text-blue-500 hover:underline">Contact Support</button>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;