import { UserProfile } from "@clerk/nextjs";
import { Navbar } from "@/components/navbar";

export default function ProfilePage() {
    return (
        <div className="min-h-screen bg-background noise-overlay relative">
            <Navbar />

            {/* Background Effects */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-purple-500/5 rounded-full blur-3xl" />
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-fuchsia-500/5 rounded-full blur-3xl" />
            </div>

            <main className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
                <div className="mb-10 animate-fade-in">
                    <h1 className="text-3xl sm:text-4xl font-bold text-foreground">
                        Profile &{" "}
                        <span className="bg-gradient-to-r from-purple-400 to-fuchsia-400 bg-clip-text text-transparent">
                            Security
                        </span>
                    </h1>
                    <p className="text-muted-foreground mt-2 text-lg">
                        Manage your connected social accounts, email magic links, and security preferences.
                    </p>
                </div>

                <div className="animate-fade-in animation-delay-200">
                    <UserProfile
                        path="/dashboard/profile"
                        routing="path"
                        appearance={{
                            elements: {
                                rootBox: "mx-auto w-full",
                                card: "glass-strong rounded-2xl shadow-xl w-full max-w-none border-slate-800/60",
                                navbarButton: "text-slate-300 hover:text-slate-100 hover:bg-white/5 transition-colors rounded-lg",
                                navbarButtonIcon: "text-slate-400",
                                // Passwordless enforcement: hide password management in profile
                                "formFieldRow__currentPassword": "hidden",
                                "formFieldRow__newPassword": "hidden",
                                "formFieldRow__confirmPassword": "hidden",
                                "formFieldRow__password": "hidden",
                            }
                        }}
                    />
                </div>
            </main>
        </div>
    );
}
