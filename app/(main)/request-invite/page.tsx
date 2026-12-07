// app/(main)/request-invite/page.tsx
// Stitch-redesigned Request an Invitation page wrapping InvitationRequestForm

import Link from "next/link";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { InvitationRequestForm } from "@components/invitations/invitation-request-form";

const STEPS = [
  {
    step: "1",
    title: "Submit Credentials",
    description: "Share your laboratory affiliation, analytical title, and specialization.",
    circleClass: "bg-[#0a2a4a] text-white",
  },
  {
    step: "2",
    title: "Admin Verification",
    description: "Reviewed by FAF editorial admins within 24–48 hours to keep discussions high-signal.",
    circleClass: "bg-[#0a2a4a] text-white",
  },
  {
    step: "3",
    title: "Secure Invite Email",
    description: "Receive a private one-time onboarding link directly in your inbox.",
    circleClass: "bg-[#4a9d23] text-white",
  },
];

export default function RequestInvitePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
        {/* Left Context & 3-Step Verification Column (4 cols) */}
        <div className="space-y-6 lg:sticky lg:top-24 lg:col-span-4">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-[#eef8e8] px-3 py-1 text-xs font-bold tracking-wider text-[#266d00] uppercase">
              <ShieldCheck className="h-3.5 w-3.5" />
              Curated Membership
            </span>
            <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-[#0a2a4a] dark:text-white">
              Apply to Join Food Analyst Forum
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Every application is reviewed by our editorial admins to keep technical discussions
              and SOPs high-signal and spam-free.
            </p>
          </div>

          {/* 3-Step Timeline Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <ol className="relative ml-3 flex flex-col gap-6 border-l border-slate-200 pl-6 dark:border-slate-700">
              {STEPS.map((item) => (
                <li key={item.step} className="relative">
                  <span
                    className={`absolute top-0.5 -left-9 flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs font-bold ${item.circleClass}`}
                  >
                    {item.step}
                  </span>
                  <h2 className="text-sm font-bold text-[#0a2a4a] dark:text-white">{item.title}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {item.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>

          {/* Deep Navy Trust Card */}
          <div className="flims-grid-bg rounded-2xl bg-[#0a2a4a] p-6 text-white shadow-md">
            <p className="text-xs font-bold tracking-wider text-[#84dc5b] uppercase">
              Included Upon Approval
            </p>
            <ul className="mt-3 space-y-2.5 text-xs text-slate-200">
              {[
                "Peer-verified Technical Forum & Communities",
                "Members-only ISO 17025 SOPs & Templates",
                "Verified Food Safety & Lab Jobs Board",
                "Accredited Training & Certification Courses",
              ].map((benefit) => (
                <li key={benefit} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#84dc5b]" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 border-t border-white/10 pt-4 text-xs text-slate-300">
              Already have an invite?{" "}
              <Link href="/accept-invite" className="font-bold text-[#84dc5b] hover:underline">
                Accept here
              </Link>{" "}
              ·{" "}
              <Link href="/login" className="font-bold text-white hover:underline">
                Sign in
              </Link>
            </div>
          </div>
        </div>

        {/* Right Application Form Card (8 cols) */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 lg:col-span-8 dark:border-slate-800 dark:bg-slate-900">
          <InvitationRequestForm />
        </div>
      </div>
    </div>
  );
}
