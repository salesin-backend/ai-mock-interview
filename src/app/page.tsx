import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { ShieldCheck, Cpu, Fingerprint, Star, Briefcase, Server, CheckCircle2 } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen hero-gradient noise-overlay relative overflow-hidden font-sans">
      <Navbar />

      {/* Floating Orbs Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[100px] animate-pulse-glow" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-fuchsia-600/10 rounded-full blur-[120px] animate-pulse-glow animation-delay-400" />
      </div>

      <main className="relative z-10 flex flex-col items-center min-h-screen pt-32 pb-20 px-4">

        {/* --- HERO SECTION --- */}
        <section className="text-center max-w-5xl mx-auto mb-32 relative">

          <div className="animate-fade-in-up mb-8 flex justify-center">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold glass border border-purple-500/30 text-purple-300 shadow-[0_0_15px_-3px_rgba(168,85,247,0.3)] backdrop-blur-md uppercase tracking-widest">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
              Enterprise-Grade AI Proctoring Active
            </span>
          </div>

          <h1 className="animate-fade-in-up animation-delay-100 text-6xl sm:text-7xl lg:text-8xl font-black tracking-tighter leading-[1.1]">
            <span className="bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent drop-shadow-sm">
              Experience
            </span>
            <br />
            <span className="bg-gradient-to-r from-purple-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(192,132,252,0.4)]">
              2026-Standard
            </span>
            <br />
            <span className="bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent drop-shadow-sm">
              Technical Interviews.
            </span>
          </h1>

          <p className="animate-fade-in-up animation-delay-200 mt-8 text-xl sm:text-2xl text-slate-400 max-w-3xl mx-auto leading-relaxed font-light">
            Adaptive, realistic, and completely bias-free. Built for elite software engineers preparing for FAANG, and rigorous enterprise HR teams demanding the best.
          </p>

          <div className="animate-fade-in-up animation-delay-300 mt-12 flex flex-col sm:flex-row gap-5 justify-center">
            <Link
              href="/sign-up"
              className="group relative inline-flex items-center justify-center px-10 py-5 rounded-2xl font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 shadow-[0_0_40px_-10px_rgba(147,51,234,0.5)] hover:shadow-[0_0_60px_-10px_rgba(147,51,234,0.7)] hover:scale-[1.03] transition-all duration-300 text-lg"
            >
              Get Started for Free
              <svg className="w-6 h-6 ml-3 group-hover:translate-x-1.5 transition-transform duration-300" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </Link>
            <Link
              href="#enterprise-features"
              className="inline-flex items-center justify-center px-10 py-5 rounded-2xl font-bold text-slate-200 glass border border-white/10 hover:border-white/20 hover:bg-white/5 transition-all duration-300 hover:scale-[1.02] text-lg"
            >
              Explore For Enterprise
            </Link>
          </div>

          <p className="animate-fade-in-up animation-delay-400 mt-8 text-sm text-slate-500 flex items-center justify-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            No credit card required. Includes 3 free trial credits.
          </p>
        </section>

        {/* --- ENTERPRISE TRUST BADGES & FEATURES --- */}
        <section id="enterprise-features" className="w-full max-w-7xl mx-auto mb-32 scroll-mt-24">
          <div className="text-center mb-16">
            <h2 className="text-sm font-black tracking-[0.2em] text-purple-500 uppercase mb-4">Why Tech Leads Choose Us</h2>
            <h3 className="text-4xl md:text-5xl font-bold text-slate-100 mb-6">Uncompromising Security & Precision.</h3>
            <p className="text-slate-400 max-w-2xl mx-auto text-lg">Our architectural foundation is built on absolute data privacy and state-of-the-art fraud detection, ensuring screening integrity.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<ShieldCheck className="w-10 h-10 text-emerald-400" />}
              title="KVKK & GDPR Compliant"
              desc="Military-grade end-to-end encryption. PII scrubbing is performed at the edge before context hits the LLMs. We never train models on your data."
            />
            <FeatureCard
              icon={<Fingerprint className="w-10 h-10 text-rose-400" />}
              title="Anti-Cheat & Deepfake Proctoring"
              desc="Client-side WebRTC 3D mesh analysis actively flags eye-tracking anomalies and audio spoofing in real-time. Protect your hiring pipeline."
            />
            <FeatureCard
              icon={<Cpu className="w-10 h-10 text-amber-400" />}
              title="Vibe-Coding (AI Fluency) Detection"
              desc="Our evaluator distinguishes between passive LLM copy-pasting and genuine architectural reasoning, forcing candidates to explain their intent."
            />
          </div>
        </section>

        {/* --- CORE INTERVIEW SUITE --- */}
        <section className="w-full max-w-7xl mx-auto mb-32">
          <div className="glass rounded-[3rem] border border-white/10 p-12 md:p-20 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-bl from-indigo-500/20 to-transparent rounded-full blur-[80px] pointer-events-none" />

            <h2 className="text-4xl md:text-5xl font-bold text-slate-100 mb-16 relative z-10 max-w-2xl leading-tight">
              A comprehensive suite covering every phase of the interview loop.
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 relative z-10">
              <div>
                <h4 className="text-2xl font-bold text-slate-100 flex items-center gap-3 mb-4">
                  <Server className="w-8 h-8 text-fuchsia-400" />
                  Interactive System Design
                </h4>
                <p className="text-slate-400 leading-relaxed text-lg">
                  Integrated Tldraw canvas embedded alongside the AI architect. Discuss CAP theorems, microservices, and database sharding with an agent that understands drawings dynamically.
                </p>
              </div>
              <div>
                <h4 className="text-2xl font-bold text-slate-100 flex items-center gap-3 mb-4">
                  <Briefcase className="w-8 h-8 text-blue-400" />
                  Targeted Company Culture
                </h4>
                <p className="text-slate-400 leading-relaxed text-lg">
                  Don't just practice generally. Configure the agent to mimic the rigidness of a FAANG principal engineer or the chaotic flexibility of an early-stage startup CTO.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* --- SOCIAL PROOF / TESTIMONIALS --- */}
        <section className="w-full max-w-7xl mx-auto mb-32">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-100">Trusted by Global Tech Ecosystems</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
            <TestimonialCard
              name="Sarah Jenkins"
              role="VP of Engineering @ Tier-1 Fintech"
              text="The Vibe-Coding detection saved our pipeline. We were losing hours interviewing candidates who could pass basic HackerRank tests but couldn't architect systems. This AI roots out the imposters."
            />
            <TestimonialCard
              name="Alexey Volkov"
              role="Senior Staff Engineer"
              text="I used InterviewAI to practice for my Staff promotion loop. The AI grilled me on distributed transaction failures harder than the actual Meta interview panel did. Highly recommended."
            />
            <TestimonialCard
              name="Dr. Aris Thorne"
              role="Head of Talent Acquisition"
              text="As a GDPR-reliant company in Europe, the strict edge-side PII scrubbing gave our legal team the confidence to roll this out enterprise-wide as an initial screening layer."
            />
          </div>
        </section>

        {/* --- BOTTOM CTA --- */}
        <section className="w-full max-w-5xl mx-auto text-center glass rounded-[3rem] border border-white/5 shadow-2xl p-16 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-900/40 to-indigo-900/40 opacity-50" />
          <div className="relative z-10">
            <h2 className="text-4xl md:text-5xl font-black text-white mb-6 drop-shadow-lg">Pay only for what you use.</h2>
            <p className="text-xl text-slate-300 mb-10 max-w-2xl mx-auto font-medium">
              No expensive recurring subscriptions.
              Our strict credit-based system means your unused credits NEVER expire.
            </p>
            <Link
              href="/pricing"
              className="inline-flex items-center justify-center px-10 py-5 rounded-2xl font-bold text-white bg-white/10 hover:bg-white/20 border border-white/20 transition-all duration-300 hover:scale-[1.02] text-lg backdrop-blur-md"
            >
              View Credit Packages
              <svg className="w-6 h-6 ml-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 8.25L21 12m0 0l-3.75 3.75M21 12H3" />
              </svg>
            </Link>
          </div>
        </section>

      </main>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: any) {
  return (
    <div className="glass rounded-3xl p-8 border border-white/5 hover:border-white/10 hover:bg-white/[0.03] transition-all duration-500 overflow-hidden relative group">
      <div className="bg-slate-900/50 w-20 h-20 rounded-2xl flex items-center justify-center mb-6 shadow-inner relative z-10 border border-white/5 group-hover:scale-110 transition-transform duration-500">
        {icon}
      </div>
      <h3 className="text-2xl font-bold text-slate-100 mb-4 relative z-10">{title}</h3>
      <p className="text-slate-400 leading-relaxed relative z-10">{desc}</p>

      <div className="absolute -bottom-10 -right-10 opacity-[0.03] transform scale-[2.5] rotate-12 group-hover:opacity-10 transition-all duration-700 pointer-events-none">
        {icon}
      </div>
    </div>
  )
}

function TestimonialCard({ name, role, text }: any) {
  return (
    <div className="glass rounded-3xl p-8 border border-white/5 relative">
      <div className="flex text-amber-400 mb-6 gap-1">
        <Star className="w-5 h-5 fill-amber-400" />
        <Star className="w-5 h-5 fill-amber-400" />
        <Star className="w-5 h-5 fill-amber-400" />
        <Star className="w-5 h-5 fill-amber-400" />
        <Star className="w-5 h-5 fill-amber-400" />
      </div>
      <p className="text-slate-300 leading-relaxed italic mb-8 relative z-10">"{text}"</p>
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500/30 to-purple-500/30 border border-white/10 flex items-center justify-center font-bold text-slate-300">
          {name.charAt(0)}
        </div>
        <div>
          <h4 className="text-slate-200 font-bold">{name}</h4>
          <p className="text-sm text-purple-400/80 font-medium">{role}</p>
        </div>
      </div>
    </div>
  )
}
