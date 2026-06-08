'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as zod from 'zod';
import { useApp } from '@/context/AppContext';
import { Mail, Lock, LogIn, ShieldAlert, Sparkles, KeyRound } from 'lucide-react';

const loginSchema = zod.object({
  email: zod.string().email({ message: "Invalid email address format" }),
  password: zod.string().min(6, { message: "Password must be at least 6 characters" }),
});

type LoginFormValues = zod.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { setCurrentUserById, profiles } = useApp();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const { register, handleSubmit, formState: { errors }, watch } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: ''
    }
  });

  const emailValue = watch('email');

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    setErrorMsg(null);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));

    // Find profile by email
    const match = profiles.find(p => p.email.toLowerCase() === data.email.toLowerCase());
    if (match) {
      setCurrentUserById(match.id);
      setIsLoading(false);
      router.push('/dashboard');
    } else {
      setErrorMsg("No account associated with this email. Use the Quick Selector below to authenticate!");
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 600));
    // Default to David Chen for Google Login simulator
    setCurrentUserById('user-david');
    setIsLoading(false);
    router.push('/dashboard');
  };

  const handlePasswordReset = async () => {
    if (!emailValue) {
      setErrorMsg("Please fill in your email address to request a reset link.");
      return;
    }
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    setResetSent(true);
    setErrorMsg(null);
    setIsLoading(false);
  };

  const getProfileIdByRole = (role: 'super_admin' | 'manager' | 'employee') => {
    const mockEmailMap = {
      super_admin: 'sarah.jenkins@hexacore.com',
      manager: 'alex.rivera@hexacore.com',
      employee: 'david.chen@hexacore.com'
    };
    const targetEmail = mockEmailMap[role];
    const mockMatch = profiles.find(p => p.email.toLowerCase() === targetEmail);
    if (mockMatch) return mockMatch.id;

    const roleMatch = profiles.find(p => p.role === role);
    if (roleMatch) return roleMatch.id;

    return `user-${role === 'super_admin' ? 'sarah' : role === 'manager' ? 'alex' : 'david'}`;
  };

  const quickLogin = (id: string) => {
    setCurrentUserById(id);
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6 relative overflow-hidden transition-colors duration-300">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/10 dark:bg-blue-500/5 rounded-full blur-[100px] pointer-events-none -z-10" />

      <div className="w-full max-w-md flex flex-col gap-6">
        {/* Logo and Brand */}
        <div className="flex flex-col items-center gap-2 mb-2">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-xl shadow-blue-500/20">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-6 h-6 animate-pulse">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            </svg>
          </div>
          <div className="text-center">
            <h1 className="font-extrabold tracking-tight text-2xl text-slate-900 dark:text-white">HEXACORE</h1>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 tracking-widest uppercase -mt-0.5 font-bold">Technologies Platform</p>
          </div>
        </div>

        {/* Main Card */}
        <div className="glass-panel p-8 rounded-3xl border border-slate-200/60 dark:border-slate-850/60 bg-white/60 dark:bg-slate-900/60 shadow-xl shadow-slate-100/50 dark:shadow-none">
          <h2 className="text-xl font-bold text-slate-950 dark:text-white mb-6 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-500" />
            <span>Welcome Back</span>
          </h2>

          {errorMsg && (
            <div className="mb-4 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {resetSent && (
            <div className="mb-4 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs flex items-start gap-2">
              <KeyRound className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Check your inbox! We sent a password reset simulation link to your email.</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Email Field */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Email Address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  {...register('email')}
                  type="email"
                  placeholder="e.g. sarah.jenkins@hexacore.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-sm border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/70 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
              </div>
              {errors.email && (
                <p className="text-[11px] text-red-500 font-semibold">{errors.email.message}</p>
              )}
            </div>

            {/* Password Field */}
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Password</label>
                <button
                  type="button"
                  onClick={handlePasswordReset}
                  className="text-[11px] font-bold text-blue-500 hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  {...register('password')}
                  type="password"
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-sm border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/70 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
              </div>
              {errors.password && (
                <p className="text-[11px] text-red-500 font-semibold">{errors.password.message}</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/60 text-white font-semibold text-sm shadow-lg shadow-blue-500/10 flex items-center justify-center gap-2 transition-all"
            >
              <LogIn className="w-4 h-4" />
              <span>{isLoading ? "Signing in..." : "Sign In with Credentials"}</span>
            </button>
          </form>

          {/* Divider */}
          <div className="relative flex py-4 items-center">
            <div className="flex-grow border-t border-slate-200 dark:border-slate-800/80"></div>
            <span className="flex-shrink mx-4 text-xs font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">or</span>
            <div className="flex-grow border-t border-slate-200 dark:border-slate-800/80"></div>
          </div>

          {/* Google SSO Button */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={isLoading}
            className="w-full py-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-300 font-semibold text-sm shadow-sm flex items-center justify-center gap-2 transition-all"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 text-red-500" fill="currentColor">
              <path d="M12.24 10.285V13.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.866-3.577-7.866-8s3.536-8 7.866-8c2.46 0 4.105 1.025 5.047 1.926l2.427-2.334C17.955 2.192 15.34 1 12.24 1 6.033 1 1 6.033 1 12.24s5.033 11.24 11.24 11.24c6.478 0 10.793-4.537 10.793-10.986 0-.745-.08-1.3-.178-1.859H12.24z"/>
            </svg>
            <span>Continue with Google</span>
          </button>
        </div>

        {/* Quick select Simulator Widget */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-200/50 dark:border-slate-850/50 bg-slate-100/40 dark:bg-slate-900/30">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 text-center mb-3">
            Quick Selector: Choose a Simulator Role
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => quickLogin(getProfileIdByRole('super_admin'))}
              className="px-2 py-2.5 rounded-xl border border-blue-500/20 dark:border-blue-500/10 hover:border-blue-500 bg-blue-500/5 hover:bg-blue-500/15 text-blue-600 dark:text-blue-400 font-semibold text-xs transition-all text-center"
            >
              Super Admin
            </button>
            <button
              onClick={() => quickLogin(getProfileIdByRole('manager'))}
              className="px-2 py-2.5 rounded-xl border border-violet-500/20 dark:border-violet-500/10 hover:border-violet-500 bg-violet-500/5 hover:bg-violet-500/15 text-violet-600 dark:text-violet-400 font-semibold text-xs transition-all text-center"
            >
              Manager
            </button>
            <button
              onClick={() => quickLogin(getProfileIdByRole('employee'))}
              className="px-2 py-2.5 rounded-xl border border-emerald-500/20 dark:border-emerald-500/10 hover:border-emerald-500 bg-emerald-500/5 hover:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-semibold text-xs transition-all text-center"
            >
              Employee
            </button>
          </div>
          <p className="text-[9px] text-slate-400 text-center mt-2.5">
            SHANMUGAPRIYAN(ADMIN),AKILAN(ADMIN),KIRUTHIKA(MANAGER),BALA(ADMIN)
          </p>
        </div>
      </div>
    </div>
  );
}
