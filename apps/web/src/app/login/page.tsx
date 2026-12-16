"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCircle2, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { error: loginError } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (loginError) {
      setError(loginError.message);
      return;
    }
    router.push("/dashboard");
  }

  return (
    <main className="bg-sand px-5 py-12 md:py-20">
      <div className="mx-auto grid max-w-[980px] overflow-hidden rounded-3xl border border-stoneLine bg-white shadow-atelier md:grid-cols-12">
        {/* Left Obsidian Brand Panel */}
        <div className="blueprint-grid relative flex flex-col justify-between p-8 text-white md:col-span-5 md:p-10">
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyanAccent/30 bg-cyanAccent/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-cyanAccent">
              <ShieldCheck className="h-3.5 w-3.5" />
              AIVERSE Member Access
            </div>
            <h2 className="mt-5 font-display text-3xl font-extrabold leading-tight">
              Continue your{" "}
              <span className="font-serif italic font-normal text-cyanAccent">
                verified craft.
              </span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Pick up your locked lessons, manage Creator Studio courses, or review governance
              metrics from one unified portal.
            </p>
          </div>

          <div className="relative mt-8 overflow-hidden rounded-2xl border border-white/15">
            <div className="relative aspect-[4/3] w-full">
              <Image
                src="/images/hero-atelier.jpg"
                alt="AIVERSE Atelier Prism"
                fill
                sizes="(max-width: 768px) 100vw, 40vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/20 to-transparent" />
            </div>
            <ul className="space-y-1.5 bg-obsidian/90 p-4 text-xs text-slate-200">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-cyanAccent" />
                Anti-skip telemetry synced to profile
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-cyanAccent" />
                SHA-256 certificate minting
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-cyanAccent" />
                Role-isolated Supabase auth
              </li>
            </ul>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-8 md:col-span-7 md:p-11">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-cyber">
            Welcome Back
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-extrabold text-espresso md:text-3xl">
            Sign In to AIVERSE
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Access your learner tracks, creator uploads, or admin console.
          </p>

          {error && (
            <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="text-xs font-bold text-espresso">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-stoneLine bg-parchment px-3.5 text-sm text-espresso focus:border-sovereign focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-espresso">Password</label>
              <div className="relative mt-1.5">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-[48px] w-full rounded-xl border border-stoneLine bg-parchment pl-3.5 pr-11 text-sm text-espresso focus:border-sovereign focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 hover:bg-sand hover:text-sovereign"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <button
              disabled={loading}
              className="mt-2 min-h-[50px] w-full rounded-full bg-obsidian text-sm font-bold text-white transition hover:bg-sovereign disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-600">
            New to AIVERSE?{" "}
            <Link href="/signup" className="font-bold text-sovereign hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
