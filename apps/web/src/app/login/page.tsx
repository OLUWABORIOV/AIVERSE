"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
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
    <main className="mx-auto max-w-md px-5 py-14">
      <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
        <p className="font-mono text-xs font-bold uppercase text-cyber">Welcome Back</p>
        <h1 className="mt-1 font-display text-2xl font-extrabold text-ink">Sign In to AIVERSE</h1>

        {error && <div className="mt-4 rounded-lg bg-rose-50 p-3 text-xs font-semibold text-rose-700">{error}</div>}

        <form onSubmit={handleLogin} className="mt-5 space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-700">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 min-h-[48px] w-full rounded-lg border border-slate-300 px-3.5 text-sm focus:border-sovereign focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700">Password</label>
            <div className="relative mt-1">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="min-h-[48px] w-full rounded-lg border border-slate-300 pl-3.5 pr-11 text-sm focus:border-sovereign focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-sovereign"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <button
            disabled={loading}
            className="min-h-[48px] w-full rounded-lg bg-sovereign text-sm font-bold text-white hover:bg-cyber disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-600">
          New to AIVERSE?{" "}
          <Link href="/signup" className="font-bold text-sovereign hover:underline">Create an account</Link>
        </p>
      </div>
    </main>
  );
}