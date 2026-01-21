"use client";

import type React from "react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Logo } from "@/components/icons";
import { toast } from "sonner";
import { Loader2, Eye, EyeOff, Building2, Mail, Lock, ArrowRight, Check, Zap } from "lucide-react";
import { auth } from "@/lib/firebase";
import { firestoreService } from "@/lib/firestore";
import { useAuth } from "@/lib/auth-context";
import { motion } from "framer-motion";

const PLANS = [
  { value: "basic", label: "Basic", price: "€29", features: ["5 Configurators"] },
  { value: "pro", label: "Pro", price: "€59", features: ["Unlimited", "AI Tools"], recommended: true },
  { value: "business", label: "Business", price: "€99", features: ["Team", "API Access"] },
];

export default function RegisterPage() {
  const router = useRouter();
  const { register, loginWithGoogle, user, isLoading: authLoading } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    plan: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // Redirect if already logged in (and 2FA not pending)
  useEffect(() => {
    if (!authLoading && user && !isLoading && !isGoogleLoading) {
      // Check if 2FA is pending
      const pending2FA = sessionStorage.getItem('pending_2fa') === 'true';
      
      // Don't redirect if 2FA is pending
      if (!pending2FA) {
        router.push("/studio");
      }
    }
  }, [user, authLoading, router, isLoading, isGoogleLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await register(formData.email, formData.password, formData.name);
      const user = auth.currentUser;
      if (user) {
        await firestoreService.createClient({
          name: formData.name,
          email: formData.email,
          themeColor: "#10b981",
          subscriptionPlan: formData.plan as "basic" | "pro" | "business",
          userId: user.uid,
        });
      }
      toast.success("Account created!");
      router.push("/studio");
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Failed to create account");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    setIsGoogleLoading(true);
    try {
      await loginWithGoogle(formData.plan as 'basic' | 'pro' | 'business');
      toast.success("Account created!");
      router.push("/studio");
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Failed to sign up with Google");
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-purple-500/10 via-background to-primary/5 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(147,51,234,0.15),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_70%,rgba(59,130,246,0.1),transparent_50%)]" />
        
        <div className="relative z-10 flex flex-col justify-center px-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Link href="/" className="flex items-center gap-3 mb-8">
              <div className="p-2 rounded-xl bg-primary/10 border border-primary/20">
                <Logo className="w-8 h-8 text-primary" />
              </div>
              <span className="text-2xl font-bold">ConfigureX</span>
            </Link>
            
            <h1 className="text-4xl font-bold mb-4 leading-tight">
              Start Building<br />
              <span className="bg-gradient-to-r from-purple-500 to-primary bg-clip-text text-transparent">
                In Minutes
              </span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-md">
              Join 5,000+ businesses creating stunning 3D product experiences.
            </p>

            {/* Stats */}
            <div className="mt-8 grid grid-cols-3 gap-6">
              {[
                { value: "1700+", label: "Free Models" },
                { value: "50+", label: "Templates" },
                { value: "99.9%", label: "Uptime" },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + i * 0.1 }}
                  className="text-center"
                >
                  <div className="text-2xl font-bold text-primary">{stat.value}</div>
                  <div className="text-xs text-muted-foreground">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm"
        >
          {/* Mobile Logo */}
          <div className="lg:hidden flex justify-center mb-6">
            <Link href="/" className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-primary/10 border border-primary/20">
                <Logo className="w-6 h-6 text-primary" />
              </div>
              <span className="text-xl font-bold">ConfigureX</span>
            </Link>
          </div>

          <div className="text-center mb-5">
            <h2 className="text-2xl font-bold">Get started free</h2>
            <p className="text-sm text-muted-foreground mt-1">No credit card required</p>
          </div>

          {/* Google Sign Up */}
          <Button
            type="button"
            variant="outline"
            className="w-full h-10 mb-4"
            onClick={handleGoogleSignup}
            disabled={isLoading || isGoogleLoading}
          >
            {isGoogleLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                Continue with Google
              </>
            )}
          </Button>

          {/* Divider */}
          <div className="relative mb-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border/50" />
            </div>
            <div className="relative flex justify-center text-[10px] uppercase">
              <span className="bg-background px-3 text-muted-foreground">or with email</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {/* Company Name */}
            <div className="relative">
              <Building2 className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Company name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="pl-9 h-10 bg-muted/50 border-border/50"
                required
              />
            </div>

            {/* Email */}
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
              <Input
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="pl-9 h-10 bg-muted/50 border-border/50"
                required
              />
            </div>

            {/* Password */}
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="Password (8+ characters)"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="pl-9 pr-9 h-10 bg-muted/50 border-border/50"
                required
                minLength={8}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Plan Selection - Compact */}
            <div className="pt-2">
              <div className="grid grid-cols-3 gap-2">
                {PLANS.map((plan) => (
                  <button
                    key={plan.value}
                    type="button"
                    onClick={() => setFormData({ ...formData, plan: plan.value })}
                    className={`relative p-2 rounded-lg border transition-all text-center ${
                      formData.plan === plan.value
                        ? "border-primary bg-primary/10"
                        : "border-border/50 bg-muted/30 hover:border-border"
                    }`}
                  >
                    {plan.recommended && (
                      <div className="absolute -top-2 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-[8px] font-bold px-1.5 py-0.5 rounded-full">
                        BEST
                      </div>
                    )}
                    <div className="text-xs font-semibold">{plan.label}</div>
                    <div className="text-sm font-bold text-primary">{plan.price}</div>
                    <div className="text-[9px] text-muted-foreground">/month</div>
                    {formData.plan === plan.value && (
                      <div className="absolute -right-1 -top-1 bg-primary text-primary-foreground rounded-full p-0.5">
                        <Check className="w-2.5 h-2.5" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Terms */}
            <div className="flex items-start gap-2 text-[11px] text-muted-foreground">
              <input type="checkbox" defaultChecked className="w-3 h-3 mt-0.5 accent-primary" />
              <span>
                I agree to the{" "}
                <Link href="/terms" className="text-primary hover:underline">Terms</Link>
                {" "}and{" "}
                <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link>
              </span>
            </div>

            {/* Submit */}
            <Button
              type="submit"
              className="w-full h-10 bg-primary hover:bg-primary/90"
              disabled={isLoading || isGoogleLoading}
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>Create account <ArrowRight className="w-4 h-4 ml-2" /></>
              )}
            </Button>
          </form>

          {/* Sign in link */}
          <p className="text-center text-sm text-muted-foreground mt-5">
            Already have an account?{" "}
            <Link href="/login" className="text-primary font-medium hover:underline">
              Sign in
            </Link>
          </p>

          {/* Footer */}
          <div className="flex justify-center gap-4 text-[10px] text-muted-foreground mt-8">
            <Link href="/privacy" className="hover:text-foreground">Privacy</Link>
            <Link href="/terms" className="hover:text-foreground">Terms</Link>
            <Link href="/help" className="hover:text-foreground">Help</Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
