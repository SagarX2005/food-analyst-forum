import * as React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { LoginForm } from "@components/auth/login-form";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in to your Food Analyst Forum account to access peer discussions, validated ISO 17025 SOPs, and regulatory advisories.",
};

const HIGHLIGHTS = [
  "Peer-verified LC-MS/MS, HPLC & microbiology discussions",
  "Validated ISO/IEC 17025 SOPs & uncertainty calculators",
  "Real-time FSSAI & NABL regulatory compliance advisories",
];

export default function LoginPage() {
  return (
    <div className="grid min-h-[calc(100vh-4rem)] grid-cols-1 lg:grid-cols-12">
      {/* Left Deep-Navy Brand Panel (5 cols) */}
      <div className="flims-grid-bg relative hidden flex-col justify-between overflow-hidden bg-[#0a2a4a] p-12 text-white lg:col-span-5 lg:flex xl:p-16">
        {/* Ambient Leaf-Green Glow */}
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#4a9d23]/25 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 space-y-10">
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white backdrop-blur-xs">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M9 3H15M10 3V8.4L5.2 16.8C4.5 18 5.4 19.5 6.8 19.5H17.2C18.6 19.5 19.5 18 18.8 16.8L14 8.4V3"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M8.5 14.5C10.5 14.5 12 13 13.5 13C14.8 13 15.8 13.7 16.8 14.5"
                  stroke="#4a9d23"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <path
                  d="M12.5 11.2C13.8 9.8 15.6 9.5 16.5 10.2C16.2 11.4 15.2 12.4 13.8 12.6"
                  fill="#4a9d23"
                />
              </svg>
            </span>
            <span className="text-base font-extrabold tracking-tight text-white">
              Food Analyst <span className="text-[#84dc5b]">Forum</span>
            </span>
          </Link>

          <div className="max-w-md space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#4a9d23]/40 bg-[#4a9d23]/20 px-3 py-1 text-[11px] font-bold tracking-wider text-[#84dc5b] uppercase">
              <ShieldCheck className="h-3.5 w-3.5" />
              Invite-Only Verified Network
            </span>

            <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-white xl:text-4xl">
              Welcome back to India&apos;s trusted laboratory community.
            </h1>

            <ul className="space-y-3.5 pt-2">
              {HIGHLIGHTS.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-slate-200">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#84dc5b]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Glass Stat Bar */}
        <div className="relative z-10 mt-12 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="font-mono text-lg font-bold text-white tabular-nums">5,000+</p>
              <p className="text-[11px] text-slate-300">Verified Analysts</p>
            </div>
            <div className="border-x border-white/10">
              <p className="font-mono text-lg font-bold text-[#84dc5b] tabular-nums">1,000+</p>
              <p className="text-[11px] text-slate-300">Accredited Labs</p>
            </div>
            <div>
              <p className="font-mono text-lg font-bold text-white tabular-nums">3,000+</p>
              <p className="text-[11px] text-slate-300">Validated SOPs</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Sign-In Panel (7 cols) */}
      <div className="flex flex-col items-center justify-center bg-[#f6f8fa] px-4 py-10 sm:px-8 lg:col-span-7 dark:bg-[#0b1220]">
        <div className="w-full max-w-md space-y-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-[#0a2a4a] dark:text-slate-400 dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Food Analyst Forum
          </Link>

          <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-10 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-6 space-y-1.5">
              <h2 className="text-2xl font-extrabold tracking-tight text-[#0a2a4a] dark:text-white">
                Sign in to your account
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Enter your verified laboratory or professional credentials to continue.
              </p>
            </div>

            <React.Suspense
              fallback={
                <div className="h-64 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
              }
            >
              <LoginForm />
            </React.Suspense>

            {/* Invite-Only Callout Box */}
            <div className="mt-6 rounded-2xl border border-slate-200/80 bg-[#f8fafc] p-4 text-center dark:border-slate-800 dark:bg-slate-800/50">
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Not a member yet? FAF is invite-only.
              </p>
              <Link
                href="/request-invite"
                className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-[#4a9d23] hover:underline"
              >
                Request an Invitation <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
