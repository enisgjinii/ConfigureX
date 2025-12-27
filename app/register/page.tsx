"use client";

import type React from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Logo } from "@/components/icons";
import { toast } from "sonner";
import { Loader2, Eye, EyeOff, Building2, Mail, Lock, Check, ArrowRight, Zap } from "lucide-react";
import { auth } from "@/lib/firebase";
import { firestoreService } from "@/lib/firestore";
import { useAuth } from "@/lib/auth-context";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    plan: "pro",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await register(formData.email, formData.password, formData.name);

      // Create client record in Firestore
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

      toast.success("Account created! Redirecting to studio...");
      router.push("/studio");
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Failed to create account";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-purple-500/5 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-purple-500/15 rounded-full blur-[120px] animate-pulse" />
      <div className="absolute bottom-0 left-1/4 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] animate-pulse animation-delay-2000" />
      <div className="absolute top-1/2 right-1/3 w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-[100px]" />

      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 bg-[size:60px_60px] opacity-40" style={{
        backgroundImage: `linear-gradient(0deg, transparent 24%, rgba(255, 255, 255, 0.05) 25%, rgba(255, 255, 255, 0.05) 26%, transparent 27%, transparent 74%, rgba(255, 255, 255, 0.05) 75%, rgba(255, 255, 255, 0.05) 76%, transparent 77%, transparent), linear-gradient(90deg, transparent 24%, rgba(255, 255, 255, 0.05) 25%, rgba(255, 255, 255, 0.05) 26%, transparent 27%, transparent 74%, rgba(255, 255, 255, 0.05) 75%, rgba(255, 255, 255, 0.05) 76%, transparent 77%, transparent)`
      }} />

      {/* Content Container */}
      <div className="relative z-10 w-full max-w-md">
        <style>{`
          @keyframes slideUp {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          .animate-slideup {
            animation: slideUp 0.6s ease-out forwards;
          }
          .animation-delay-200 { animation-delay: 0.2s; }
          .animation-delay-400 { animation-delay: 0.4s; }
          .animation-delay-2000 { animation-delay: 2s; }
        `}</style>

        <Card className="bg-card/80 backdrop-blur-xl border border-border/50 shadow-2xl relative overflow-hidden group animate-slideup">
          {/* Gradient Border Effect */}
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 via-transparent to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="absolute inset-0 bg-gradient-to-br from-background/50 to-transparent pointer-events-none" />

          <CardHeader className="text-center space-y-4 pb-6 pt-10 px-6">
            <div className="flex justify-center animate-fadeup animation-delay-200">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/30 to-blue-500/30 rounded-2xl blur-xl opacity-60 group-hover:opacity-100 transition-opacity" />
                <div className="relative bg-gradient-to-br from-purple-500/20 to-purple-500/10 p-3 rounded-2xl border border-purple-500/30 shadow-lg shadow-purple-500/20 group-hover:shadow-purple-500/30 transition-all">
                  <Logo className="w-12 h-12 text-primary" />
                </div>
              </div>
            </div>
            <div className="space-y-2 animate-fadeup animation-delay-400">
              <CardTitle className="text-4xl font-bold bg-gradient-to-r from-foreground via-foreground to-foreground/80 bg-clip-text text-transparent">
                Get started free
              </CardTitle>
              <CardDescription className="text-base text-muted-foreground">
                Build powerful 3D product configurators in minutes
              </CardDescription>
            </div>
          </CardHeader>

          <form onSubmit={handleSubmit} className="animate-fadeup animation-delay-400">
            <CardContent className="space-y-4 px-6">
              {/* Company Name Field */}
              <div className="space-y-2 group/field">
                <Label htmlFor="name" className="text-sm font-semibold text-foreground block">
                  Company Name
                </Label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-3 w-5 h-5 text-muted-foreground/50 group-focus-within/field:text-primary transition-colors" />
                  <Input
                    id="name"
                    placeholder="Acme Inc."
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="pl-10 bg-background/50 border border-border/50 text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all h-12 rounded-lg hover:border-border/80"
                    required
                  />
                </div>
              </div>

              {/* Email Field */}
              <div className="space-y-2 group/field">
                <Label htmlFor="email" className="text-sm font-semibold text-foreground block">
                  Email Address
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-5 h-5 text-muted-foreground/50 group-focus-within/field:text-primary transition-colors" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="pl-10 bg-background/50 border border-border/50 text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all h-12 rounded-lg hover:border-border/80"
                    required
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="space-y-2 group/field">
                <Label htmlFor="password" className="text-sm font-semibold text-foreground block">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-5 h-5 text-muted-foreground/50 group-focus-within/field:text-primary transition-colors" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    className="pl-10 pr-10 bg-background/50 border border-border/50 text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all h-12 rounded-lg hover:border-border/80"
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-muted-foreground/50 hover:text-foreground transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Minimum 8 characters recommended
                </p>
              </div>

              {/* Plan Selection */}
              <div className="space-y-3 pt-2">
                <Label className="text-sm font-semibold text-foreground block">
                  Select Your Plan
                </Label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { value: "basic", label: "Basic", price: "€29" },
                    { value: "pro", label: "Pro", price: "€59", recommended: true },
                    { value: "business", label: "Business", price: "€99" },
                  ].map((plan) => (
                    <button
                      key={plan.value}
                      type="button"
                      onClick={() => setFormData({ ...formData, plan: plan.value })}
                      className={`relative p-3 rounded-lg border-2 transition-all text-center group/plan ${
                        formData.plan === plan.value
                          ? "border-primary bg-primary/10 shadow-lg shadow-primary/20"
                          : "border-border/50 bg-background/50 hover:border-border/80"
                      }`}
                    >
                      {plan.recommended && (
                        <div className="absolute -top-2 left-1/2 -translate-x-1/2 bg-gradient-to-r from-primary to-blue-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap">
                          RECOMMENDED
                        </div>
                      )}
                      <div className="text-sm font-bold text-foreground mb-1">
                        {plan.label}
                      </div>
                      <div className="text-lg font-bold bg-gradient-to-r from-primary to-blue-500 bg-clip-text text-transparent">
                        {plan.price}
                      </div>
                      <div className="text-xs text-muted-foreground">/month</div>
                      {formData.plan === plan.value && (
                        <div className="absolute -right-2 -top-2 bg-primary text-primary-foreground rounded-full p-1">
                          <Check className="w-4 h-4" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
                <div className="bg-primary/5 border border-primary/20 rounded-lg p-3 flex items-start gap-2">
                  <Zap className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                  <p className="text-xs text-muted-foreground">
                    <span className="font-semibold text-foreground">Pro plan</span> includes unlimited configurators and premium support
                  </p>
                </div>
              </div>

              {/* Terms Agreement */}
              <div className="flex items-start gap-2 pt-1">
                <input
                  type="checkbox"
                  id="terms"
                  defaultChecked
                  className="w-4 h-4 rounded border-border/50 bg-background/50 cursor-pointer accent-primary mt-1 shrink-0"
                />
                <label htmlFor="terms" className="text-xs text-muted-foreground cursor-pointer leading-relaxed">
                  I agree to the{" "}
                  <Link href="#" className="text-primary hover:text-primary/80 font-semibold transition-colors">
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link href="#" className="text-primary hover:text-primary/80 font-semibold transition-colors">
                    Privacy Policy
                  </Link>
                </label>
              </div>
            </CardContent>

            <CardFooter className="flex flex-col gap-4 px-6 pb-6 pt-2">
              <Button
                type="submit"
                className="w-full h-12 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary text-primary-foreground font-semibold shadow-lg shadow-primary/30 hover:shadow-primary/40 transition-all hover:scale-[1.01] active:scale-[0.99] rounded-lg group/btn"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating account...
                  </>
                ) : (
                  <>
                    Get started free
                    <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-0.5 transition-transform" />
                  </>
                )}
              </Button>

              {/* Sign In Link */}
              <div className="text-center">
                <p className="text-sm text-muted-foreground">
                  Already have an account?{" "}
                  <Link
                    href="/login"
                    className="text-primary hover:text-primary/80 font-semibold transition-colors hover:underline"
                  >
                    Sign in
                  </Link>
                </p>
              </div>
            </CardFooter>
          </form>
        </Card>

        {/* Footer Links */}
        <div className="mt-8 flex justify-center gap-6 text-sm text-muted-foreground/70">
          <Link href="/" className="hover:text-foreground transition-colors hover:underline">
            Home
          </Link>
          <span className="text-border/30">•</span>
          <Link href="#" className="hover:text-foreground transition-colors hover:underline">
            Privacy
          </Link>
          <span className="text-border/30">•</span>
          <Link href="#" className="hover:text-foreground transition-colors hover:underline">
            Terms
          </Link>
        </div>
      </div>
    </div>
  );
}
