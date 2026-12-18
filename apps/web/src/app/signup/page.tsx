"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Eye, EyeOff } from "lucide-react";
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

    const redirectOrigin =
      typeof window !== "undefined" && window.location.protocol === "https:"
        ? window.location.origin
        : "https://aiverse-gamma.vercel.app";

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: `${redirectOrigin}/dashboard`,
      },
    });
    setLoading(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }
    if (data.session) {
      router.push("/dashboard");
    } else {
      setMsg("Account created! Check your email inbox to confirm your address and sign in.");
    }
  }

  return (
    <main className="bg-bg px-[5vw] py-12 md:px-6 md:py-16">
      <div className="mx-auto grid max-w-[960px] border border-line bg-white md:grid-cols-12">
        {/* Left Visual Panel */}
        <div className="flex flex-col justify-between border-b border-line bg-canvas p-7 md:col-span-5 md:border-b-0 md:border-r md:p-9">
          <div>
            <p className="mt-tiny">Join AIVERSE Africa</p>
            <h2 className="mt-h2 mt-2">
              Start building real skills <span className="mt-hi">today.</span>
            </h2>
            <p className="mt-3 text-[14px] leading-[1.6] text-muted">
              Create your account to unlock free starter lessons, join live online classes, or
              apply to teach.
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
                <span>Free starter course included</span>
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
          <p className="mt-tiny">Free Account</p>
          <h1 className="mt-h2 mt-1.5">Create Your Account</h1>
          <p className="mt-1 text-[14px] text-muted">
            One account for learning and teaching.
          </p>

          {error && (
            <div className="mt-5 border border-ink bg-canvas p-3.5 text-[13px] font-medium text-ink">
              {error}
            </div>
          )}
          {msg && (
            <div className="mt-5 flex items-start gap-2.5 border border-ink bg-accent/25 p-3.5 text-[13px] font-semibold text-ink">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
              <span>{msg}</span>
            </div>
          )}

          <form onSubmit={handleSignUp} className="mt-6 space-y-4">
            <div>
              <label className="block text-[13px] font-semibold text-ink">Full Name</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Chidinma Okafor"
                className="mt-input mt-1.5"
              />
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-ink">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-input mt-1.5"
              />
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-ink">
                Password (min 6 characters)
              </label>
              <div className="relative mt-1.5">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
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
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <p className="mt-6 text-center text-[13px] text-muted">
            Already have an account?{" "}
            <Link href="/login" className="mt-u font-semibold text-ink">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
