"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function SignUpPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMsg("");
    setLoading(true);
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    setLoading(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }
    if (data.session) {
      router.push("/dashboard");
    } else {
      setMsg("Account created! Check your email to confirm, or disable Confirm Email in Supabase Auth settings for instant login.");
    }
  }

  return (
    <main className="mx-auto max-w-md px-5 py-14">
      <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
        <p className="font-mono text-xs font-bold uppercase text-cyber">Join AIVERSE</p>
        <h1 className="mt-1 font-display text-2xl font-extrabold text-ink">Create Your Account</h1>
        <p className="mt-1 text-xs text-slate-500">
          Start learning applied AI or apply to become a verified Creator Admin.
        </p>

        {error && <div className="mt-4 rounded-lg bg-rose-50 p-3 text-xs font-semibold text-rose-700">{error}</div>}
        {msg && <div className="mt-4 rounded-lg bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">{msg}</div>}

        <form onSubmit={handleSignUp} className="mt-5 space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-700">Full Name</label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Oluwabori Odeyale"
              className="mt-1 min-h-[48px] w-full rounded-lg border border-slate-300 px-3.5 text-sm focus:border-sovereign focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1 min-h-[48px] w-full rounded-lg border border-slate-300 px-3.5 text-sm focus:border-sovereign focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700">Password (min 6 chars)</label>
            <div className="relative mt-1">
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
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
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-600">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-sovereign hover:underline">Log in</Link>
        </p>
      </div>
    </main>
  );
}