import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
    return (
        <div className="min-h-screen flex items-center justify-center hero-gradient noise-overlay relative">
            {/* Background glow */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px]" />
            </div>

            <div className="relative z-10 animate-fade-in">
                <SignIn
                    fallbackRedirectUrl="/dashboard"
                    appearance={{
                        elements: {
                            rootBox: "mx-auto",
                            card: "glass-strong rounded-2xl shadow-2xl border-slate-800/50",
                            // Passwordless enforcement (defense-in-depth)
                            "formFieldRow__password": "hidden",
                            "formFieldRow__confirmPassword": "hidden",
                            "alternativeMethodsBlockButton__passkey": "hidden",
                        },
                    }}
                />
            </div>
        </div>
    );
}
