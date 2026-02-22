import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
    return (
        <div className="min-h-screen flex items-center justify-center hero-gradient noise-overlay relative">
            <div className="relative z-10 animate-fade-in">
                <SignIn
                    appearance={{
                        elements: {
                            rootBox: "mx-auto",
                            card: "glass-strong rounded-2xl shadow-2xl",
                        },
                    }}
                />
            </div>
        </div>
    );
}
