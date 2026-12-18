"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Eye, EyeOff } from "lucide-react";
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
    <main className="bg-bg px-[5vw] py-12 md:px-6 md:py-16">
      <div className="mx-auto grid max-w-[960px] border border-line bg-white md:grid-cols-12">
        {/* Left Visual Panel */}
        <div className="flex flex-col justify-between border-b border-line bg-canvas p-7 md:col-span-5 md:border-b-0 md:border-r md:p-9">
          <div>
            <p className="mt-tiny">Member Access</p>
            <h2 className="mt-h2 mt-2">
              Pick up right where you <span className="mt-hi">left off.</span>
            </h2>
            <p className="mt-3 text-[14px] leading-[1.6] text-muted">
              Open your courses, join live classes, or manage your teaching studio from one place.
            </p>
          </div>

          <div className="mt-7">
            <div className="relative aspect-[4/3] w-full overflow-hidden border border-line bg-bone">
              <Image
                src="/images/hero-africa-learner.jpg"
                alt="African learner studying on her laptop"
                fill
                sizes="(max-width: 768px) 100vw, 40vw"
                className="object-cover"
              />
            </div>

            <ul className="mt-4 space-y-1.5 border-t border-stone pt-3 text-[13px] text-bodyDark">
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 shrink-0 text-ink" />
                <span>Step-by-step guided lessons</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 shrink-0 text-ink" />
                <span>Your progress saves automatically</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 shrink-0 text-ink" />
                <span>Verified completion certificates</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-7 md:col-span-7 md:p-10">
          <p className="mt-tiny">Welcome Back</p>
          <h1 className="mt-h2 mt-1.5">Sign In to AIVERSE</h1>
          <p className="mt-1 text-[14px] text-muted">
            One account for learning and teaching.
          </p>

          {error && (
            <div className="mt-5 border border-ink bg-canvas p-3.5 text-[13px] font-medium text-ink">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-[13px] font-semibold text-ink">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-input mt-1.5"
              />
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-ink">Password</label>
              <div className="relative mt-1.5">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-input pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-muted hover:text-ink"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button disabled={loading} className="mt-btn mt-2 w-full">
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="mt-6 text-center text-[13px] text-muted">
            New to AIVERSE?{" "}
            <Link href="/signup" className="mt-u font-semibold text-ink">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
