"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton, SignedIn, SignedOut, SignInButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export function Navbar() {
    const pathname = usePathname();
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 glass-strong">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2 group">
                        <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-fuchsia-500 flex items-center justify-center shadow-lg group-hover:shadow-purple-500/25 transition-shadow duration-300">
                            <svg
                                className="w-5 h-5 text-white"
                                fill="none"
                                viewBox="0 0 24 24"
                                strokeWidth={2}
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456z"
                                />
                            </svg>
                        </div>
                        <span className="text-lg font-bold bg-gradient-to-r from-purple-400 to-fuchsia-400 bg-clip-text text-transparent">
                            InterviewAI
                        </span>
                    </Link>

                    {/* Desktop Nav */}
                    <div className="hidden md:flex items-center gap-6">
                        <Link
                            href="/dashboard"
                            className={`text-sm font-medium transition-colors duration-200 ${pathname === "/dashboard"
                                ? "text-purple-400"
                                : "text-muted-foreground hover:text-foreground"
                                }`}
                        >
                            Dashboard
                        </Link>
                        <Link
                            href="/pricing"
                            className={`text-sm font-medium transition-colors duration-200 ${pathname === "/pricing"
                                ? "text-purple-400"
                                : "text-muted-foreground hover:text-foreground"
                                }`}
                        >
                            Pricing
                        </Link>

                        <SignedIn>
                            <Link
                                href="/dashboard/profile"
                                className={`text-sm font-medium transition-colors duration-200 ${pathname === "/dashboard/profile"
                                    ? "text-purple-400"
                                    : "text-muted-foreground hover:text-foreground"
                                    }`}
                            >
                                Profile
                            </Link>
                            <UserButton
                                userProfileMode="navigation"
                                userProfileUrl="/dashboard/profile"
                                afterSignOutUrl="/"
                                appearance={{
                                    elements: {
                                        avatarBox:
                                            "w-9 h-9 ring-2 ring-purple-500/30 hover:ring-purple-500/60 transition-all duration-300",
                                    },
                                }}
                            />
                        </SignedIn>
                        <SignedOut>
                            <SignInButton mode="modal">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="border-purple-500/30 hover:border-purple-500/60 hover:bg-purple-500/10 transition-all duration-300"
                                >
                                    Sign In
                                </Button>
                            </SignInButton>
                        </SignedOut>
                    </div>

                    {/* Mobile Toggle */}
                    <button
                        className="md:hidden p-2 rounded-lg hover:bg-white/5 transition-colors"
                        onClick={() => setMobileOpen(!mobileOpen)}
                        aria-label="Toggle menu"
                    >
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                            {mobileOpen ? (
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            ) : (
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 9h16.5m-16.5 6.75h16.5" />
                            )}
                        </svg>
                    </button>
                </div>

                {/* Mobile Menu */}
                {mobileOpen && (
                    <div className="md:hidden pb-4 border-t border-white/5 mt-2 pt-4 animate-fade-in">
                        <div className="flex flex-col gap-3">
                            <Link
                                href="/dashboard"
                                onClick={() => setMobileOpen(false)}
                                className={`text-sm font-medium px-3 py-2 rounded-lg transition-colors ${pathname === "/dashboard"
                                    ? "text-purple-400 bg-purple-500/10"
                                    : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                                    }`}
                            >
                                Dashboard
                            </Link>
                            <Link
                                href="/pricing"
                                onClick={() => setMobileOpen(false)}
                                className={`text-sm font-medium px-3 py-2 rounded-lg transition-colors ${pathname === "/pricing"
                                    ? "text-purple-400 bg-purple-500/10"
                                    : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                                    }`}
                            >
                                Pricing
                            </Link>
                            <div className="px-3 pt-2">
                                <SignedIn>
                                    <Link
                                        href="/dashboard/profile"
                                        onClick={() => setMobileOpen(false)}
                                        className={`text-sm font-medium px-3 py-2 rounded-lg transition-colors block mb-4 -mx-3 ${pathname === "/dashboard/profile"
                                            ? "text-purple-400 bg-purple-500/10"
                                            : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                                            }`}
                                    >
                                        Profile Settings
                                    </Link>
                                    <UserButton
                                        userProfileMode="navigation"
                                        userProfileUrl="/dashboard/profile"
                                        afterSignOutUrl="/"
                                    />
                                </SignedIn>
                                <SignedOut>
                                    <SignInButton mode="modal">
                                        <Button variant="outline" size="sm" className="w-full border-purple-500/30">
                                            Sign In
                                        </Button>
                                    </SignInButton>
                                </SignedOut>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
}
