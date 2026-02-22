import Link from "next/link";
import { Navbar } from "@/components/navbar";

export default function HomePage() {
  return (
    <div className="min-h-screen hero-gradient noise-overlay relative overflow-hidden">
      <Navbar />

      {/* Floating Orbs Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-fuchsia-500/10 rounded-full blur-3xl animate-float animation-delay-400" />
        <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-indigo-500/8 rounded-full blur-3xl animate-pulse-glow" />
      </div>

      {/* Hero Content */}
      <main className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 text-center">
        {/* Badge */}
        <div className="animate-fade-in mb-6">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium glass border border-purple-500/20 text-purple-300">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            AI-Powered · Real-Time Reasoning Assessment
          </span>
        </div>

        {/* Heading */}
        <h1 className="animate-slide-up text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight max-w-4xl">
          <span className="bg-gradient-to-r from-white via-purple-200 to-fuchsia-200 bg-clip-text text-transparent">
            Ace Your Next
          </span>
          <br />
          <span className="bg-gradient-to-r from-purple-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent animate-gradient">
            Tech Interview
          </span>
        </h1>

        {/* Subtitle */}
        <p className="animate-slide-up animation-delay-200 mt-6 text-lg sm:text-xl text-muted-foreground max-w-2xl leading-relaxed">
          Prepare with AI that adapts to your target company, role, and seniority level.
          No more generic practice — get interview simulations tailored to{" "}
          <span className="text-purple-400 font-medium">exactly where you&apos;re applying</span>.
        </p>

        {/* CTA Buttons */}
        <div className="animate-slide-up animation-delay-400 mt-10 flex flex-col sm:flex-row gap-4">
          <Link
            href="/dashboard"
            className="group relative inline-flex items-center justify-center px-8 py-3.5 rounded-xl font-semibold text-white bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 transition-all duration-300 hover:scale-[1.02]"
          >
            Start Practicing
            <svg
              className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform duration-200"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </Link>
          <Link
            href="#features"
            className="inline-flex items-center justify-center px-8 py-3.5 rounded-xl font-semibold text-foreground border border-white/10 hover:border-white/20 hover:bg-white/5 transition-all duration-300"
          >
            Learn More
          </Link>
        </div>

        {/* Stats */}
        <div className="animate-slide-up animation-delay-600 mt-20 grid grid-cols-3 gap-8 sm:gap-16">
          {[
            { value: "10K+", label: "Sessions Completed" },
            { value: "95%", label: "Success Rate" },
            { value: "500+", label: "Companies Covered" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-purple-400 to-fuchsia-400 bg-clip-text text-transparent">
                {stat.value}
              </div>
              <div className="text-xs sm:text-sm text-muted-foreground mt-1">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Features Grid */}
        <div id="features" className="animate-slide-up animation-delay-800 mt-24 mb-20 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl w-full">
          {[
            {
              icon: "🎯",
              title: "Company-Specific",
              desc: "Tailored questions matching FAANG, startup, or enterprise interview styles.",
            },
            {
              icon: "🧠",
              title: "Reasoning Assessment",
              desc: "AI evaluates your thought process, not just final answers.",
            },
            {
              icon: "📊",
              title: "Role-Adaptive",
              desc: "Difficulty and topics adjust based on your target seniority level.",
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="glass rounded-2xl p-6 text-left hover:glow-primary hover:border-purple-500/20 transition-all duration-300 group"
            >
              <div className="text-3xl mb-3 group-hover:scale-110 transition-transform duration-300 inline-block">
                {feature.icon}
              </div>
              <h3 className="font-semibold text-foreground mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
