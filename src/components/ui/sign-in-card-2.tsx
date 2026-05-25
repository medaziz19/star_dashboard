'use client';

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValue, useTransform } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import IntroEarth from '@/components/auth/IntroEarth';

function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        'file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground border-input flex h-10 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-sm shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
        'focus-visible:border-white/40 focus-visible:ring-white/20 focus-visible:ring-[3px]',
        className,
      )}
      {...props}
    />
  );
}

type SignInCard2Props = {
  mode?: 'signin' | 'signup';
  title?: string;
  subtitle?: string;
  onSubmit?: (email: string, password: string) => Promise<void> | void;
};

export function SignInCard2({
  mode = 'signin',
  title = 'Welcome Back',
  subtitle = 'Sign in to continue',
  onSubmit,
}: SignInCard2Props) {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState(mode === 'signin' ? 'admin@starassurance.com' : '');
  const [password, setPassword] = useState(mode === 'signin' ? 'Admin123!' : '');
  const [isLoading, setIsLoading] = useState(false);
  const [focusedInput, setFocusedInput] = useState<'email' | 'password' | null>(null);
  const [rememberMe, setRememberMe] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useTransform(mouseY, [-300, 300], [10, -10]);
  const rotateY = useTransform(mouseX, [-300, 300], [-10, 10]);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    mouseX.set(event.clientX - rect.left - rect.width / 2);
    mouseY.set(event.clientY - rect.top - rect.height / 2);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    try {
      if (onSubmit) {
        await onSubmit(email, password);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const isSignIn = mode === 'signin';
  const [introDone, setIntroDone] = useState(false);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#06150f]">
      {!introDone && <IntroEarth onDone={() => setIntroDone(true)} />}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 mx-auto flex min-h-screen w-full max-w-sm items-center justify-center px-4"
        style={{ perspective: 1500 }}
      >
        <motion.div
          className="relative w-full"
          style={{ rotateX, rotateY }}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          <div className="relative rounded-2xl border border-white/10 bg-black/40 p-5 shadow-2xl backdrop-blur-xl sm:p-6">
            <div className="mb-5 space-y-1 text-center">
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', duration: 0.8 }}
                className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-[#6de36c]/50 bg-[#0f2c22]"
              >
                <ShieldCheck className="h-5 w-5 text-[#6de36c]" />
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-xl font-bold text-white"
              >
                {title}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-xs text-white/70"
              >
                {subtitle}
              </motion.p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <motion.div className="space-y-3">
                <motion.div className={cn('relative', focusedInput === 'email' ? 'z-10' : '')}>
                  <Mail className={cn('absolute left-3 top-3 h-4 w-4', focusedInput === 'email' ? 'text-[#6de36c]' : 'text-white/50')} />
                  <Input
                    type="email"
                    placeholder="Email address"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    onFocus={() => setFocusedInput('email')}
                    onBlur={() => setFocusedInput(null)}
                    className="border-white/10 bg-white/5 pl-10 pr-3 text-white placeholder:text-white/35 focus:bg-white/10"
                    required
                  />
                </motion.div>

                <motion.div className={cn('relative', focusedInput === 'password' ? 'z-10' : '')}>
                  <Lock className={cn('absolute left-3 top-3 h-4 w-4', focusedInput === 'password' ? 'text-[#6de36c]' : 'text-white/50')} />
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    onFocus={() => setFocusedInput('password')}
                    onBlur={() => setFocusedInput(null)}
                    className="border-white/10 bg-white/5 pl-10 pr-10 text-white placeholder:text-white/35 focus:bg-white/10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-2 top-2 rounded-md border border-transparent bg-transparent p-1 text-white/70 hover:text-white"
                  >
                    {showPassword ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  </button>
                </motion.div>
              </motion.div>

              {isSignIn && (
                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 text-xs text-white/70">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={() => setRememberMe((value) => !value)}
                      className="h-4 w-4 rounded border-white/30 bg-transparent accent-[#6de36c]"
                    />
                    Remember me
                  </label>
                  <Link to="/signup" className="text-xs text-[#6de36c] hover:text-[#9af095]">
                    Need account?
                  </Link>
                </div>
              )}

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isLoading}
                className="mt-4 flex h-10 w-full items-center justify-center gap-1 rounded-lg bg-[#6de36c] text-sm font-semibold text-[#0b2e14] transition hover:bg-[#8cf18a] disabled:opacity-70"
              >
                <AnimatePresence mode="wait">
                  {isLoading ? (
                    <motion.div
                      key="loading"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="h-4 w-4 animate-spin rounded-full border-2 border-[#0b2e14]/70 border-t-transparent"
                    />
                  ) : (
                    <motion.span
                      key="button-text"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center gap-1"
                    >
                      {isSignIn ? 'Sign In' : 'Create Account'}
                      <ArrowRight className="h-3 w-3" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>

              <p className="pt-2 text-center text-xs text-white/60">
                {isSignIn ? "Don't have an account?" : 'Already have an account?'}{' '}
                <Link
                  to={isSignIn ? '/signup' : '/login'}
                  className="font-medium text-[#6de36c] transition hover:text-[#9af095]"
                >
                  {isSignIn ? 'Sign up' : 'Sign in'}
                </Link>
              </p>
            </form>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

export function Component() {
  return <SignInCard2 mode="signin" />;
}
