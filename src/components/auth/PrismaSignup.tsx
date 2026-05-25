import { type FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Building2, CheckCircle2, KeyRound, Lock, Mail, ShieldCheck, UserRound } from 'lucide-react';
import toast from 'react-hot-toast';
import { PrismaHero } from '@/components/ui/prisma-hero';
import starLogo from '@/assets/logo-color_star.svg';

export const PrismaSignup = () => {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showLogoIntro, setShowLogoIntro] = useState(true);

  useEffect(() => {
    const introTimer = window.setTimeout(() => {
      setShowLogoIntro(false);
    }, 2200);

    return () => {
      window.clearTimeout(introTimer);
    };
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (password !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    if (!agreeTerms) {
      toast.error('Please confirm the access terms.');
      return;
    }

    setSubmitting(true);
    try {
      toast.success('Account request created. Please sign in.');
      navigate('/login');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-black">
      <PrismaHero />

      <AnimatePresence>
        {showLogoIntro && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 z-50 grid place-items-center bg-black/70 backdrop-blur-[2px]"
          >
            <motion.img
              src={starLogo}
              alt="Star Assurance logo"
              initial={{ opacity: 0, scale: 0.72, y: 18 }}
              animate={{ opacity: [0, 1, 1, 0], scale: [0.72, 1, 1.02, 0.95], y: [18, 0, 0, -10] }}
              transition={{ duration: 2.2, times: [0, 0.22, 0.74, 1], ease: [0.16, 1, 0.3, 1] }}
              className="w-[min(64vw,320px)] drop-shadow-[0_0_24px_rgba(144,203,69,0.35)]"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/70 via-black/35 to-black/10" />

      <div className="absolute inset-0 z-30 flex items-center justify-center p-4 sm:justify-end sm:p-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-sm rounded-3xl border border-[#E1E0CC]/35 bg-black/55 p-4 text-[#E1E0CC] shadow-2xl backdrop-blur-xl sm:p-5"
        >
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#90cb45]/25 bg-[#90cb45]/10 text-[#b9e36c] shadow-[0_0_18px_rgba(144,203,69,0.15)]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#E1E0CC]/70">STAR ASSURANCE</p>
              <p className="text-sm font-medium">Request workspace access</p>
            </div>
          </div>

          <div className="mb-4 rounded-2xl border border-[#E1E0CC]/20 bg-[#111111]/55 p-3 text-xs text-[#E1E0CC]/80">
            <div className="mb-1 flex items-center gap-2 font-medium text-[#E1E0CC]">
              <KeyRound className="h-4 w-4" />
              Analyst onboarding channel
            </div>
            Request access for the Star Assurance control room. Admin approval keeps the workspace secure.
          </div>

          <div className="mb-4 rounded-3xl border border-[#90cb45]/20 bg-[linear-gradient(135deg,rgba(16,24,16,0.82),rgba(6,8,8,0.55))] p-3.5">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-2xl border border-[#90cb45]/20 bg-[#90cb45]/10 text-[#b9e36c]">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#E1E0CC]/55">What you get</p>
                <p className="mt-1 text-sm font-medium text-[#E1E0CC]">Claims, forecasts, contracts, and cargo risk in one glass workspace</p>
                <p className="mt-2 text-xs leading-5 text-[#E1E0CC]/72">
                  Same dark theme, same lime-accented control surface, built to sit next to the login screen without visual drift.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <label className="block space-y-2 text-sm">
              <span className="text-[11px] uppercase tracking-[0.18em] text-[#E1E0CC]/70">Full name</span>
              <div className="relative">
                <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#E1E0CC]/60" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-2xl border border-[#E1E0CC]/25 bg-black/45 py-2.5 pl-10 pr-4 text-sm text-[#E1E0CC] outline-none placeholder:text-[#E1E0CC]/50 focus:border-[#E1E0CC]/60"
                  required
                />
              </div>
            </label>

            <label className="block space-y-2 text-sm">
              <span className="text-[11px] uppercase tracking-[0.18em] text-[#E1E0CC]/70">Company</span>
              <div className="relative">
                <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#E1E0CC]/60" />
                <input
                  type="text"
                  value={company}
                  onChange={(event) => setCompany(event.target.value)}
                  placeholder="Company or broker"
                  className="w-full rounded-2xl border border-[#E1E0CC]/25 bg-black/45 py-2.5 pl-10 pr-4 text-sm text-[#E1E0CC] outline-none placeholder:text-[#E1E0CC]/50 focus:border-[#E1E0CC]/60"
                  required
                />
              </div>
            </label>

            <label className="block space-y-2 text-sm">
              <span className="text-[11px] uppercase tracking-[0.18em] text-[#E1E0CC]/70">Email</span>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#E1E0CC]/60" />
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@company.com"
                  className="w-full rounded-2xl border border-[#E1E0CC]/25 bg-black/45 py-2.5 pl-10 pr-4 text-sm text-[#E1E0CC] outline-none placeholder:text-[#E1E0CC]/50 focus:border-[#E1E0CC]/60"
                  required
                />
              </div>
            </label>

            <label className="block space-y-2 text-sm">
              <span className="text-[11px] uppercase tracking-[0.18em] text-[#E1E0CC]/70">Password</span>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#E1E0CC]/60" />
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Create a password"
                  className="w-full rounded-2xl border border-[#E1E0CC]/25 bg-black/45 py-2.5 pl-10 pr-4 text-sm text-[#E1E0CC] outline-none placeholder:text-[#E1E0CC]/50 focus:border-[#E1E0CC]/60"
                  required
                />
              </div>
            </label>

            <label className="block space-y-2 text-sm">
              <span className="text-[11px] uppercase tracking-[0.18em] text-[#E1E0CC]/70">Confirm password</span>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#E1E0CC]/60" />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Repeat your password"
                  className="w-full rounded-2xl border border-[#E1E0CC]/25 bg-black/45 py-3 pl-10 pr-4 text-sm text-[#E1E0CC] outline-none placeholder:text-[#E1E0CC]/50 focus:border-[#E1E0CC]/60"
                  required
                />
              </div>
            </label>

            <label className="flex items-start gap-3 rounded-2xl border border-[#E1E0CC]/12 bg-[#111111]/45 px-4 py-3 text-xs text-[#E1E0CC]/72">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={() => setAgreeTerms((current) => !current)}
                className="mt-0.5 h-4 w-4 rounded border-[#E1E0CC]/40 bg-transparent text-[#90cb45] accent-[#90cb45]"
              />
              <span>
                I confirm I am requesting access for authorized business use and accept the Star Assurance workspace terms.
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#E1E0CC] px-4 py-2.5 text-sm font-semibold text-black transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? 'Submitting...' : 'Request access'}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <div className="mt-3 text-center text-xs text-[#E1E0CC]/70">
            Already have access?{' '}
            <Link to="/login" className="text-[#E1E0CC] underline underline-offset-2">
              Sign in
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};