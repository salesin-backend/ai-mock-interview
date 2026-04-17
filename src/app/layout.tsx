import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    template: "%s | InterviewAI",
    default: "InterviewAI — Next-Gen Mock Interview Platform",
  },
  description: "Experience 2026-Standard AI Technical Interviews. Adaptive, realistic, and completely bias-free. Built for engineers and enterprise HR teams.",
  keywords: ["AI interview", "mock interview", "tech interview prep", "system design interview", "behavioral interview", "enterprise HR software"],
  authors: [{ name: "InterviewAI Team" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://interview-ai.app",
    title: "InterviewAI — Next-Gen Mock Interview Platform",
    description: "Experience 2026-Standard AI Technical Interviews. Adaptive, realistic, and completely bias-free.",
    siteName: "InterviewAI",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "InterviewAI Dashboard Preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "InterviewAI — Next-Gen Mock Interview Platform",
    description: "Experience 2026-Standard AI Technical Interviews. Adaptive, realistic, and completely bias-free.",
    images: ["/og-image.png"],
  },
};

const jsonLdData = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "InterviewAI",
  "operatingSystem": "Web",
  "applicationCategory": "EducationalApplication",
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "USD",
  },
  "description": "Enterprise-grade AI mock interview platform featuring system design, live coding, and behavioral assessments."
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      signInFallbackRedirectUrl="/dashboard"
      signUpFallbackRedirectUrl="/dashboard"
      appearance={{
        baseTheme: dark,
        variables: {
          colorPrimary: "#4f46e5", // indigo-600
          colorBackground: "#0f172a", // slate-900
          colorInputBackground: "#020617", // slate-950
          colorInputText: "#e2e8f0", // slate-200
        },
        elements: {
          // --- Core Card & Layout ---
          card: "bg-slate-900/80 backdrop-blur-xl border border-slate-800/60 shadow-2xl rounded-2xl",
          modalBackdrop: "bg-black/60 backdrop-blur-sm",

          // --- Form Elements ---
          formButtonPrimary: "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40 transition-all duration-300 rounded-xl font-semibold",
          formFieldInput: "bg-slate-950 border-slate-700 text-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl",
          formFieldLabel: "text-slate-300 font-medium",

          // --- Social OAuth Buttons ---
          socialButtonsBlockButton: "bg-slate-800/80 border-slate-700 hover:bg-slate-700 text-slate-300 transition-all duration-200 rounded-xl",
          socialButtonsBlockButtonText: "text-slate-200 font-semibold",

          // --- Dividers & Text ---
          dividerLine: "bg-slate-700/50",
          dividerText: "text-slate-500",
          headerTitle: "text-slate-100 font-bold",
          headerSubtitle: "text-slate-400",
          footerActionText: "text-slate-500",
          footerActionLink: "text-indigo-400 hover:text-indigo-300 font-semibold transition-colors",

          // --- UserButton Popover (Navbar Avatar Dropdown) ---
          userButtonPopoverCard: "bg-slate-900/90 backdrop-blur-xl border border-slate-800/60 shadow-2xl rounded-xl",
          userButtonPopoverActionButton: "hover:bg-white/5 transition-colors rounded-lg",
          userButtonPopoverActionButtonText: "text-slate-300",
          userButtonPopoverActionButtonIcon: "text-slate-400",
          userPreviewMainIdentifier: "text-slate-100 font-semibold",
          userPreviewSecondaryIdentifier: "text-slate-400",

          // --- PASSWORDLESS ENFORCEMENT (Defense-in-Depth) ---
          // Hide password fields in case Clerk renders them despite Dashboard config
          "formFieldRow__password": "hidden",
          "formFieldRow__confirmPassword": "hidden",
          "formFieldRow__currentPassword": "hidden",
          "formFieldRow__newPassword": "hidden",
          // Hide passkey prompts (Pro-only feature we cannot use)
          "alternativeMethodsBlockButton__passkey": "hidden",
        }
      }}
    >
      <html lang="en" className="dark">
        <body
          className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        >
          {children}
          {/* Inject JSON-LD Structure for SEO safely to avoid hydration mismatch */}
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdData) }}
          />
        </body>
      </html>
    </ClerkProvider>
  );
}
