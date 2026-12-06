import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  FileText,
  FlaskConical,
  GraduationCap,
  MessageSquare,
  Microscope,
  QrCode,
  Scale,
  ShieldCheck,
} from "lucide-react";

const ECOSYSTEM_CARDS = [
  {
    title: "Technical Discussion Forum",
    description:
      "Troubleshoot HPLC, GC-MS, microbiology, and matrix interference with verified peers.",
    cta: "Join Discussions",
    href: "/forum",
    metric: "140+ Weekly Threads",
    span: "md:col-span-7",
    accent: "navy" as const,
    icon: MessageSquare,
  },
  {
    title: "Validated SOP & Resource Library",
    description:
      "Downloadable test methods, measurement uncertainty templates, and ISO 17025 checklists.",
    cta: "Browse SOPs",
    href: "/resources",
    metric: "3,000+ Files",
    span: "md:col-span-5",
    accent: "green" as const,
    icon: FileCheck2,
  },
  {
    title: "Food Safety & Lab Jobs",
    description:
      "Verified roles for analytical chemists, QA leads, and lab managers from accredited organizations.",
    cta: "Explore Jobs",
    href: "/jobs",
    metric: "Verified Employers",
    span: "md:col-span-5",
    accent: "navy" as const,
    icon: Briefcase,
  },
  {
    title: "Specialized Training & Certifications",
    description:
      "Instructor-led courses on NABL internal audits, FSSAI exams, and instrumentation.",
    cta: "View Courses",
    href: "/training",
    metric: "Live & Self-Paced",
    span: "md:col-span-7",
    accent: "green" as const,
    icon: GraduationCap,
  },
  {
    title: "Regulatory & FSSAI Updates",
    description: "Real-time alerts on MRL revisions, FSSAI notifications, and export compliance.",
    cta: "Read Updates",
    href: "/news",
    metric: "Real-Time Alerts",
    span: "md:col-span-6",
    accent: "navy" as const,
    icon: Scale,
  },
  {
    title: "Verified Labs & Member Directory",
    description:
      "Discover NABL-accredited testing labs, institutes, and domain specialists across India.",
    cta: "Browse Directory",
    href: "/org",
    metric: "1,000+ Labs Listed",
    span: "md:col-span-6",
    accent: "green" as const,
    icon: Building2,
  },
];

const DISCUSSION_PREVIEWS = [
  {
    tag: "FSSAI Regulations",
    tagStyle: "bg-[#eaf1ff] text-[#0a2a4a] dark:bg-[#143152] dark:text-[#d3e4ff]",
    replies: "24 replies",
    title:
      "Revised MRL compliance timelines for ethylene oxide & chlorpyrifos in export spice consignments",
    author: "Dr. Rajesh Kulkarni · Senior Food Analyst, Pune",
  },
  {
    tag: "LC-MS/MS",
    tagStyle: "bg-[#eef8e8] text-[#266d00] dark:bg-[#1b5200] dark:text-[#cdffb0]",
    replies: "18 replies",
    title:
      "QuEChERS d-SPE cleanup optimization to reduce phospholipid matrix suppression in infant formula",
    author: "Meenakshi Iyer · Lead Residue Chemist, Bengaluru",
  },
  {
    tag: "NABL 17025",
    tagStyle:
      "bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700",
    replies: "31 replies",
    title:
      "Structuring measurement uncertainty budgets for AAS heavy-metal testing under Clause 7.6",
    author: "Sandeep Verma · NABL Technical Assessor, Delhi NCR",
  },
];

const ONBOARDING_STEPS = [
  {
    step: "1",
    title: "Submit Your Credentials",
    description:
      "Share your laboratory affiliation, analytical role, and domain specialization.",
    badgeClass: "bg-[#0a2a4a] text-white",
  },
  {
    step: "2",
    title: "Curated Verification",
    description:
      "Reviewed by FAF admins to keep discussions high-signal and strictly peer-verified.",
    badgeClass: "bg-[#0a2a4a] text-white",
  },
  {
    step: "3",
    title: "Unlock Full Access",
    description:
      "Gain immediate entry to the technical forum, validated SOPs, specialized training, and verified hiring.",
    badgeClass: "bg-[#4a9d23] text-white",
  },
];

const FLIMS_SAMPLES = [
  {
    name: "Turmeric Powder · Pesticide Screen",
    code: "SMP-4092 · LC-MS/MS-02",
    status: "COA Approved",
    statusClass: "bg-[#4a9d23]/20 text-[#84dc5b]",
  },
  {
    name: "Whole Milk Powder · Aflatoxin M1",
    code: "SMP-4093 · HPLC-FLD-01",
    status: "QA Review",
    statusClass: "bg-[#143152] text-[#adc8f0]",
  },
  {
    name: "Packaged Drinking Water · Heavy Metals",
    code: "SMP-4094 · ICP-MS-01",
    status: "In Analysis",
    statusClass: "bg-slate-800 text-slate-300",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-16 py-2 sm:space-y-20">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-10 lg:p-14 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column */}
          <div className="flex flex-col items-start gap-6 lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-[#eef8e8] px-3.5 py-1.5 text-xs font-semibold text-[#266d00] dark:border-[#266d00]/40 dark:bg-[#1b5200]/50 dark:text-[#84dc5b]">
              <span className="inline-block h-2 w-2 rounded-full bg-[#4a9d23]" aria-hidden="true" />
              India&apos;s Invite-Only Laboratory Network
            </span>

            <h1 className="text-3xl leading-[1.15] font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-[48px] dark:text-white">
              Where Food Analysis Professionals{" "}
              <span className="text-[#4a9d23]">Connect, Learn &amp; Grow.</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              A curated ecosystem connecting food analysts, NABL-accredited laboratories, regulatory
              experts, and QA leaders through validated SOPs, peer discussions, specialized
              training, and career opportunities.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href="/request-invite"
                className="group inline-flex items-center justify-center gap-2 rounded-lg bg-[#0a2a4a] px-6 py-3 text-sm font-semibold text-white transition-all duration-150 hover:-translate-y-0.5 hover:bg-slate-900 hover:shadow-md focus-visible:ring-2 focus-visible:ring-[#0a2a4a] focus-visible:ring-offset-2 focus-visible:outline-none dark:bg-[#4a9d23] dark:text-slate-950 dark:hover:bg-[#5eb832]"
              >
                <span>Request an Invitation</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>

              <Link
                href="#ecosystem"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition-all duration-150 hover:border-[#0a2a4a] hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-[#0a2a4a] focus-visible:ring-offset-2 focus-visible:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-500 dark:hover:bg-slate-800"
              >
                Explore Platform
              </Link>
            </div>

            {/* Compact Trust Bar */}
            <div className="mt-1 w-full border-t border-slate-200 pt-6 dark:border-slate-800">
              <ul className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <li className="flex items-center gap-2 text-xs font-semibold text-slate-900 tabular-nums sm:text-sm dark:text-slate-200">
                  <ShieldCheck className="h-4 w-4 text-[#266d00] dark:text-[#84dc5b]" />
                  <span>5,000+ Verified Analysts</span>
                </li>
                <li className="flex items-center gap-2 text-xs font-semibold text-slate-900 tabular-nums sm:text-sm dark:text-slate-200">
                  <Microscope className="h-4 w-4 text-[#266d00] dark:text-[#84dc5b]" />
                  <span>1,000+ Accredited Labs</span>
                </li>
                <li className="flex items-center gap-2 text-xs font-semibold text-slate-900 tabular-nums sm:text-sm dark:text-slate-200">
                  <FileText className="h-4 w-4 text-[#266d00] dark:text-[#84dc5b]" />
                  <span>3,000+ Validated SOPs</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right Column: Framed Lab Photo + Two Floating Glassmorphic Cards */}
          <div className="group relative lg:col-span-6">
            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm dark:border-slate-700 dark:bg-slate-800">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/hero-lab.jpg"
                alt="Food testing analyst operating analytical instrumentation inside an NABL-accredited Indian laboratory"
                className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a2a4a]/30 via-transparent to-transparent" />
            </div>

            {/* Top-Right Glassmorphic Badge Card */}
            <div className="absolute top-3 right-3 max-w-xs rounded-xl border border-white/70 bg-white/90 px-3.5 py-2.5 shadow-md backdrop-blur-md transition-transform duration-200 hover:-translate-y-0.5 sm:top-4 sm:right-4 dark:border-slate-700/70 dark:bg-slate-900/90">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#eef8e8] text-[#266d00] dark:bg-[#1b5200] dark:text-[#84dc5b]">
                  <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-slate-900 dark:text-white">
                    ISO/IEC 17025:2017 &amp; FSSAI Aligned
                  </span>
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    NABL Peer-Reviewed Standards
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom-Left Floating Mini Activity Card */}
            <div className="mt-4 rounded-xl border border-slate-200/90 bg-white/95 p-4 shadow-lg backdrop-blur-md transition-transform duration-200 hover:-translate-y-0.5 lg:absolute lg:bottom-4 lg:left-4 lg:mt-0 lg:max-w-sm dark:border-slate-700/80 dark:bg-slate-900/95">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center rounded-full bg-[#eef8e8] px-2.5 py-0.5 text-xs font-semibold text-[#266d00] dark:bg-[#1b5200] dark:text-[#84dc5b]">
                  Active Thread · LC-MS/MS
                </span>
                <span className="text-xs font-semibold text-slate-500 tabular-nums dark:text-slate-400">
                  18 Expert Replies
                </span>
              </div>
              <p className="text-sm leading-snug font-semibold text-slate-900 dark:text-white">
                LC-MS/MS Pesticide Residue Matrix Effect in Spices
              </p>
              <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                <CheckCircle2
                  className="h-3.5 w-3.5 shrink-0 text-[#266d00] dark:text-[#84dc5b]"
                  aria-hidden="true"
                />
                <span>Verified protocol shared by NABL Technical Manager</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ECOSYSTEM BENTO GRID */}
      <section id="ecosystem" className="scroll-mt-24 space-y-10">
        <div className="mx-auto max-w-2xl space-y-3 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Everything Your Lab &amp; Career Need
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
            Built for practicing analytical chemists, microbiologists, and quality assurance teams
            operating under NABL and FSSAI frameworks.
          </p>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-12">
          {ECOSYSTEM_CARDS.map((item) => {
            const Icon = item.icon;
            const iconBoxClass =
              item.accent === "green"
                ? "bg-[#eef8e8] text-[#266d00] group-hover:bg-[#4a9d23] group-hover:text-white dark:bg-[#1b5200]/60 dark:text-[#84dc5b]"
                : "border border-slate-200 bg-slate-50 text-[#0a2a4a] group-hover:border-[#0a2a4a] group-hover:bg-[#0a2a4a] group-hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200";

            return (
              <article
                key={item.title}
                className={`group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 transition-all duration-200 hover:-translate-y-1 hover:border-[#0a2a4a] hover:shadow-md dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-[#4a9d23] ${item.span}`}
              >
                <div>
                  <div className="mb-4 flex items-center justify-between gap-4">
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-lg transition-colors duration-150 ${iconBoxClass}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
                      {item.metric}
                    </span>
                  </div>
                  <h3 className="mb-2 text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="max-w-prose text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6">
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0a2a4a] transition-colors duration-150 hover:text-[#266d00] dark:text-[#84dc5b] dark:hover:text-[#a6eb85]"
                  >
                    <span>{item.cta}</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3. INSIDE THE COMMUNITY (PREVIEW + INVITE FLOW) */}
      <section className="rounded-3xl border border-slate-200 bg-slate-50/90 p-6 sm:p-10 lg:p-12 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="mb-10 max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Inside the Community
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
            High-signal peer review from verified Indian food testing laboratories, kept free of
            noise through credentialed onboarding.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: Latest Regulatory & Technical Discussions (7 cols) */}
          <div className="lg:col-span-7">
            <div className="mb-4 flex items-center justify-between gap-4">
              <h3 className="text-base font-semibold text-slate-900 sm:text-lg dark:text-white">
                Latest Regulatory &amp; Technical Discussions
              </h3>
              <Link
                href="/forum"
                className="font-mono text-xs font-medium text-slate-500 transition-colors hover:text-[#0a2a4a] dark:text-slate-400 dark:hover:text-[#84dc5b]"
              >
                View Forum →
              </Link>
            </div>

            <ul className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
              {DISCUSSION_PREVIEWS.map((thread) => (
                <li
                  key={thread.title}
                  className="flex flex-col gap-2.5 p-5 transition-colors duration-150 hover:bg-slate-50/80 dark:hover:bg-slate-800/50"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${thread.tagStyle}`}
                    >
                      {thread.tag}
                    </span>
                    <span className="text-xs font-semibold text-slate-500 tabular-nums dark:text-slate-400">
                      {thread.replies}
                    </span>
                  </div>
                  <p className="text-sm leading-snug font-semibold text-slate-900 sm:text-base dark:text-white">
                    {thread.title}
                  </p>
                  <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                    <BadgeCheck
                      className="h-3.5 w-3.5 shrink-0 text-[#266d00] dark:text-[#84dc5b]"
                      aria-hidden="true"
                    />
                    <span>{thread.author}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Right: How Invite-Only Membership Works (5 cols) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-7 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="mb-6 text-base font-semibold text-slate-900 sm:text-lg dark:text-white">
              How Invite-Only Membership Works
            </h3>

            <ol className="relative ml-3.5 flex flex-col gap-7 border-l border-slate-200 pl-7 dark:border-slate-700">
              {ONBOARDING_STEPS.map((item) => (
                <li key={item.step} className="relative">
                  <span
                    className={`absolute top-0.5 -left-10 flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs font-semibold tabular-nums ${item.badgeClass}`}
                  >
                    {item.step}
                  </span>
                  <h4 className="text-sm font-semibold text-slate-900 sm:text-base dark:text-white">
                    {item.title}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
                    {item.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 4. FLIMS SPOTLIGHT BANNER */}
      <section id="flims" className="scroll-mt-24">
        <div className="flims-grid-bg relative overflow-hidden rounded-3xl bg-[#0a2a4a] p-7 text-slate-100 shadow-xl sm:p-10 lg:p-12">
          {/* Subtle Green Radial Glow */}
          <div
            className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#4a9d23]/25 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Left Side */}
            <div className="flex flex-col items-start gap-5 lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#4a9d23]/40 bg-[#4a9d23]/20 px-3 py-1 text-xs font-semibold tracking-wide text-[#84dc5b]">
                <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                FLIMS PLATFORM
              </span>

              <h2 className="text-2xl leading-tight font-bold tracking-tight text-white sm:text-4xl">
                Food Analyst Laboratory Information Management System
              </h2>

              <p className="max-w-prose text-sm leading-relaxed text-slate-300 sm:text-base">
                Purpose-built for Indian food testing laboratories. Streamline sample accessioning,
                parameter allocation, instrument calibration logs, and one-click NABL/FSSAI-compliant
                report dispatch.
              </p>

              {/* 3 Compact Feature Pills */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-400/25 bg-[#143152] px-3 py-1.5 text-xs font-semibold text-slate-100">
                  <QrCode className="h-3.5 w-3.5 text-[#84dc5b]" aria-hidden="true" />
                  Sample Tracking
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-400/25 bg-[#143152] px-3 py-1.5 text-xs font-semibold text-slate-100">
                  <ClipboardCheck className="h-3.5 w-3.5 text-[#84dc5b]" aria-hidden="true" />
                  ISO 17025 Audit Logs
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-400/25 bg-[#143152] px-3 py-1.5 text-xs font-semibold text-slate-100">
                  <FileCheck2 className="h-3.5 w-3.5 text-[#84dc5b]" aria-hidden="true" />
                  Auto COA Generation
                </span>
              </div>

              <div className="pt-2">
                <Link
                  href="/flims"
                  className="group inline-flex items-center justify-center gap-2 rounded-lg bg-[#4a9d23] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#5eb832] focus-visible:ring-2 focus-visible:ring-[#84dc5b] focus-visible:outline-none"
                >
                  <span>Request FLIMS Demo</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>

            {/* Right Side: Stylized Dashboard UI Mockup */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-slate-400/20 bg-[#0f172a] p-5 shadow-2xl">
                {/* Window Header */}
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/70 pb-3.5">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#4a9d23]" />
                    <span className="ml-2 font-mono text-xs text-slate-300">
                      FLIMS · Sample Batch #IN-2026-884
                    </span>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#4a9d23]/20 px-2.5 py-0.5 text-xs font-semibold text-[#84dc5b]">
                    NABL Ready
                  </span>
                </div>

                {/* KPI Metrics Row */}
                <div className="mb-4 grid grid-cols-3 gap-3">
                  <div className="rounded-lg border border-slate-700/60 bg-[#143152] p-3">
                    <span className="block text-xs text-slate-300">Active Samples</span>
                    <span className="mt-1 block text-xl font-bold text-white tabular-nums sm:text-2xl">
                      128
                    </span>
                  </div>
                  <div className="rounded-lg border border-slate-700/60 bg-[#143152] p-3">
                    <span className="block text-xs text-slate-300">Calibrated</span>
                    <span className="mt-1 block text-xl font-bold text-[#84dc5b] tabular-nums sm:text-2xl">
                      14/14
                    </span>
                  </div>
                  <div className="rounded-lg border border-slate-700/60 bg-[#143152] p-3">
                    <span className="block text-xs text-slate-300">COAs Sent</span>
                    <span className="mt-1 block text-xl font-bold text-white tabular-nums sm:text-2xl">
                      94.2%
                    </span>
                  </div>
                </div>

                {/* Sample Rows */}
                <div className="divide-y divide-slate-700/60 rounded-lg border border-slate-700/60 bg-[#143152]">
                  {FLIMS_SAMPLES.map((sample) => (
                    <div
                      key={sample.code}
                      className="flex items-center justify-between gap-3 px-4 py-2.5"
                    >
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate text-xs font-semibold text-white sm:text-sm">
                          {sample.name}
                        </span>
                        <span className="font-mono text-[11px] text-slate-300">{sample.code}</span>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${sample.statusClass}`}
                      >
                        {sample.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FINAL CTA */}
      <section className="mx-auto max-w-4xl text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs sm:p-12 dark:border-slate-800 dark:bg-slate-900/70">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Ready to join India&apos;s most trusted food analysis community?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
            Apply with your laboratory credentials for full access to peer troubleshooting,
            validated SOPs, and regulatory intelligence.
          </p>
          <div className="mt-7 flex flex-col items-center gap-4">
            <Link
              href="/request-invite"
              className="group inline-flex items-center justify-center gap-2 rounded-lg bg-[#0a2a4a] px-6 py-3 text-sm font-semibold text-white transition-all duration-150 hover:-translate-y-0.5 hover:bg-slate-900 hover:shadow-md focus-visible:ring-2 focus-visible:ring-[#0a2a4a] focus-visible:ring-offset-2 focus-visible:outline-none dark:bg-[#4a9d23] dark:text-slate-950 dark:hover:bg-[#5eb832]"
            >
              <span>Request an Invitation</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
            <Link
              href="/apply-recruiter"
              className="text-xs text-slate-600 underline decoration-slate-300 underline-offset-4 transition-colors hover:text-[#0a2a4a] sm:text-sm dark:text-slate-400 dark:decoration-slate-600 dark:hover:text-[#84dc5b]"
            >
              Hiring for your lab? Apply as a Verified Recruiter
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
