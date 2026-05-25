'use client';

import { type FormEvent, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, Lock, Mail, Play, SkipForward } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

const INTRO_FALLBACK_MS = 5200;

export const LoginExperience = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('admin@starassurance.com');
  const [password, setPassword] = useState('Admin123!');
  const [rememberAccess, setRememberAccess] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [introVisible, setIntroVisible] = useState(true);

  useEffect(() => {
    const fallbackTimer = window.setTimeout(() => {
      setIntroVisible(false);
    }, INTRO_FALLBACK_MS);

    return () => {
      window.clearTimeout(fallbackTimer);
    };
  }, []);

  const finishIntro = () => {
    setIntroVisible(false);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await login(email, password, rememberAccess);
      navigate('/dashboard');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#020813] text-slate-100">
      <div className="absolute inset-0">
        <img
          src="/Futuristic_Cargo_Background_A_digital_radar_display_shows_maritime_traffic_nQPF_6ig.png"
          alt="Tunisia route map background"
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_35%,rgba(20,235,255,0.12),transparent_35%),linear-gradient(90deg,rgba(1,5,14,0.78)_0%,rgba(1,5,14,0.52)_34%,rgba(1,5,14,0.2)_60%,rgba(1,5,14,0.72)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_50%,rgba(255,255,255,0.025)_50%)] bg-[length:100%_3px] opacity-50" />
      </div>

      <AnimatePresence>
        {introVisible && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 z-50 bg-[#020813]"
          >
            <video
              autoPlay
              muted
              playsInline
              preload="auto"
              onEnded={finishIntro}
              className="h-full w-full object-cover opacity-95"
            >
              <source src="/Futuristic_Cargo_Background_In_a_futuristic_style_a_digital_globe_animates_L5SQP54q.mp4" type="video/mp4" />
            </video>

            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,transparent_42%,rgba(1,5,14,0.55)_100%)]" />
            <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#020813] to-transparent" />

            <div className="absolute left-4 top-4 flex items-center gap-3 rounded-full border border-cyan-300/20 bg-black/35 px-4 py-2 text-[10px] uppercase tracking-[0.24em] text-cyan-100 backdrop-blur-md sm:left-6 sm:top-6">
              <Play className="h-3.5 w-3.5" />
              Booting secure interface
            </div>

            <button
              type="button"
              onClick={finishIntro}
              className="absolute bottom-5 right-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-4 py-2 text-[10px] uppercase tracking-[0.2em] text-slate-100 backdrop-blur-md transition hover:border-cyan-300/30 hover:text-cyan-100"
            >
              <SkipForward className="h-3.5 w-3.5" />
              Skip intro
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="relative z-10 flex min-h-screen items-center justify-start px-4 py-10 sm:px-6 lg:px-10">
        <div className="grid w-full max-w-7xl items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          
          <motion.section
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
            className="w-full max-w-[430px] justify-self-start rounded-[28px] border border-cyan-300/18 bg-[linear-gradient(180deg,rgba(11,18,31,0.84),rgba(5,10,18,0.9))] p-5 shadow-[0_30px_90px_rgba(0,0,0,0.46)] backdrop-blur-xl sm:p-6"
          >
            <div className="pointer-events-none absolute inset-0 rounded-[28px] bg-[linear-gradient(150deg,rgba(34,211,238,0.08),transparent_26%,rgba(34,211,238,0.04)_72%,transparent_100%)]" />

            <div className="relative flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-cyan-100/70">Authentication</p>
                <h2 className="mt-1 text-2xl font-semibold text-white">Operator access</h2>
              </div>
              <div className="rounded-full border border-cyan-300/15 bg-cyan-300/8 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-cyan-100/80">
                Live link
              </div>
            </div>

            <form onSubmit={handleSubmit} className="relative mt-5 space-y-4">
              <label className="block space-y-2">
                <span className="text-[10px] uppercase tracking-[0.22em] text-cyan-100/70">Operator ID</span>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-100/40" />
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="admin@starassurance.com"
                    className="w-full border-b border-white/10 bg-white/[0.03] py-3 pl-10 pr-4 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-300/60 focus:bg-white/[0.05]"
                    required
                  />
                </div>
              </label>

              <label className="block space-y-2">
                <span className="text-[10px] uppercase tracking-[0.22em] text-cyan-100/70">Access key</span>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-100/40" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Password"
                    className="w-full border-b border-white/10 bg-white/[0.03] py-3 pl-10 pr-11 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-300/60 focus:bg-white/[0.05]"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    className="absolute right-1 top-1/2 -translate-y-1/2 rounded-md p-2 text-cyan-100/45 transition hover:text-cyan-100"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </label>

              <button
                type="button"
                onClick={() => setRememberAccess((current) => !current)}
                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-[10px] uppercase tracking-[0.2em] transition ${
                  rememberAccess
                    ? 'border-cyan-300/30 bg-cyan-300/10 text-cyan-100'
                    : 'border-white/10 bg-white/[0.02] text-slate-300/70 hover:border-cyan-300/20 hover:bg-white/[0.04]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className={`h-1.5 w-1.5 rounded-full ${rememberAccess ? 'bg-cyan-300' : 'bg-slate-500'}`} />
                  remember this device
                </span>
                <span className="text-cyan-200/80">{rememberAccess ? 'Enabled' : 'Off'}</span>
              </button>

              <motion.button
                whileTap={{ scale: 0.99 }}
                type="submit"
                disabled={submitting}
                className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-[#29dcea] px-4 py-3.5 text-sm font-semibold uppercase tracking-[0.16em] text-[#03111b] shadow-[0_12px_28px_rgba(34,211,238,0.18)] transition hover:bg-[#59ebf4] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {submitting ? 'Signing in...' : 'Initialize uplink'}
                {!submitting && <ArrowRight className="h-4 w-4" />}
              </motion.button>
            </form>

            <div className="relative mt-5 grid grid-cols-2 gap-3 text-[10px] uppercase tracking-[0.18em] text-slate-300/70">
              <div className="rounded-xl border border-white/8 bg-white/[0.02] px-3 py-2">
                <div className="text-slate-400/70">System</div>
                <div className="mt-1 text-cyan-100">Stable</div>
              </div>
              <div className="rounded-xl border border-white/8 bg-white/[0.02] px-3 py-2">
                <div className="text-slate-400/70">Security</div>
                <div className="mt-1 text-cyan-100">Secure</div>
              </div>
            </div>

            <div className="relative mt-4 flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-slate-400/70">
              <span>Need an account?</span>
              <Link to="/signup" className="text-cyan-200 transition hover:text-cyan-100">
                Create access
              </Link>
            </div>
          </motion.section>
        </div>
      </main>
    </div>
  );
};