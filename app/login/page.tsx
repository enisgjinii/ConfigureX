"use client";

import type React from "react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Logo } from "@/components/icons";
import { toast } from "sonner";
import { Loader2, Eye, EyeOff, Mail, Lock, ArrowRight, Sparkles } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { motion } from "framer-motion";

export default function LoginPage() {
  const router = useRouter();
  const { login, loginWithGoogle, user, isLoading: authLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [requiresTwoFA, setRequiresTwoFA] = useState(false);
  const [twoFAUserId, setTwoFAUserId] = useState<string | null>(null);
  const [twoFASessionToken, setTwoFASessionToken] = useState<string | null>(null);
  const [twoFACode, setTwoFACode] = useState("");
  const [useBackupCode, setUseBackupCode] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // Redirect if already logged in AND 2FA is not pending
  // BUT only if not in the middle of a login attempt
  useEffect(() => {
    if (!authLoading && user && !isLoading && !isGoogleLoading && !requiresTwoFA) {
      // Check if 2FA is pending
      const pending2FA = sessionStorage.getItem('pending_2fa') === 'true';
      
      // Don't redirect if 2FA is pending - user needs to complete 2FA first
      if (!pending2FA) {
        router.push("/studio");
      }
    }
  }, [user, authLoading, router, isLoading, isGoogleLoading, requiresTwoFA]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const result = await login(email, password);
      
      // Check if 2FA is required
      if (result?.requiresTwoFA && result?.userId && result?.sessionToken) {
        setRequiresTwoFA(true);
        setTwoFAUserId(result.userId);
        setTwoFASessionToken(result.sessionToken);
        return;
      }
      
      toast.success("Welcome back!");
      router.push("/studio");
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Invalid credentials");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    try {
      const result = await loginWithGoogle();
      
      // Check if 2FA is required
      if (result?.requiresTwoFA && result?.userId && result?.sessionToken) {
        setRequiresTwoFA(true);
        setTwoFAUserId(result.userId);
        setTwoFASessionToken(result.sessionToken);
        return;
      }
      
      toast.success("Welcome back!");
      router.push("/studio");
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Failed to login with Google");
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleVerifyTwoFA = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!twoFACode.trim()) {
      toast.error("Please enter a verification code");
      return;
    }

    if (!useBackupCode && twoFACode.trim().length !== 6) {
      toast.error("Verification code must be 6 digits");
      return;
    }

    if (!twoFAUserId || !twoFASessionToken) {
      toast.error("Invalid 2FA session. Please log in again.");
      setRequiresTwoFA(false);
      return;
    }

    setIsVerifying(true);
    try {
      const verifyResponse = await fetch('/api/2fa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          userId: twoFAUserId,
          code: twoFACode.trim(),
          useBackupCode,
          csrfToken: sessionStorage.getItem('2fa_csrf') || '',
        }),
      });

      const verifyData = await verifyResponse.json();
      if (!verifyResponse.ok || !verifyData.verified) {
        toast.error(verifyData.error || 'Invalid verification code');
        setTwoFACode('');
        return;
      }

      const completeResponse = await fetch('/api/auth/complete-2fa-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          userId: twoFAUserId,
          sessionToken: twoFASessionToken,
        }),
      });

      if (!completeResponse.ok) {
        const completeData = await completeResponse.json().catch(() => ({}));
        toast.error(completeData.error || 'Failed to complete login');
        return;
      }

      try {
        if (user) {
          const idToken = await user.getIdToken(true);
          await fetch('/api/auth/sessions/create', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${idToken}`,
            },
            credentials: 'include',
          });
        }
      } catch (error) {
        console.error('Failed to create session after 2FA:', error);
      }

      sessionStorage.removeItem('pending_2fa');
      sessionStorage.removeItem('2fa_csrf');
      sessionStorage.removeItem('2fa_session');

      toast.success("Welcome back!");
      window.location.href = '/studio';
    } catch (error) {
      console.error('2FA verification error:', error);
      toast.error('Verification failed. Please try again.');
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-background flex overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 -left-20 h-80 w-80 rounded-full bg-primary/15 blur-3xl" />
        <div className="absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-purple-500/10 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(99,102,241,0.07),transparent_55%)]" />
      </div>

      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-[54%] bg-gradient-to-br from-primary/10 via-background to-purple-500/5 relative overflow-hidden border-r border-border/40">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(59,130,246,0.15),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_70%,rgba(147,51,234,0.1),transparent_50%)]" />
        
        <div className="relative z-10 flex flex-col justify-center px-12 xl:px-16">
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
            
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs text-primary mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              Trusted by 500+ designers
            </div>

            <h1 className="text-4xl xl:text-5xl font-bold mb-4 leading-tight">
              Build 3D Product<br />
              <span className="bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
                Configurators
              </span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-md">
              Create stunning product visualizations with real-time customization and AR preview.
            </p>

            {/* Features */}
            <div className="mt-10 grid gap-3 max-w-lg">
              {["1700+ Free Models", "AI Texture Generator", "One-Click Export"].map((feature, i) => (
                <motion.div
                  key={feature}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.1 }}
                  className="flex items-center gap-2.5 rounded-xl border border-border/50 bg-background/50 backdrop-blur-sm px-3 py-2 text-sm text-muted-foreground"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                  {feature}
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="relative z-10 w-full lg:w-[46%] flex items-center justify-center p-6 md:p-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          {/* Mobile Logo */}
          <div className="lg:hidden flex justify-center mb-8">
            <Link href="/" className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-primary/10 border border-primary/20">
                <Logo className="w-6 h-6 text-primary" />
              </div>
              <span className="text-xl font-bold">ConfigureX</span>
            </Link>
          </div>

          <div className="rounded-2xl border border-border/60 bg-background/75 backdrop-blur-xl shadow-xl shadow-black/5 p-6 md:p-7">
            <div className="text-center mb-6">
              <h2 className="text-2xl md:text-3xl font-bold">
                {requiresTwoFA ? "Two-Factor Authentication" : "Welcome back"}
              </h2>
              <p className="text-sm text-muted-foreground mt-1.5">
                {requiresTwoFA ? email : "Sign in to continue to ConfigureX Studio"}
              </p>
            </div>

            {!requiresTwoFA ? (
            <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-muted-foreground" />
              <Input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10 h-11 rounded-xl bg-muted/40 border-border/50 focus-visible:ring-2 focus-visible:ring-primary/25"
                required
              />
            </div>

            {/* Password */}
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-muted-foreground" />
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 pr-10 h-11 rounded-xl bg-muted/40 border-border/50 focus-visible:ring-2 focus-visible:ring-primary/25"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Remember & Forgot */}
            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 cursor-pointer text-muted-foreground">
                <input type="checkbox" className="w-3.5 h-3.5 rounded accent-primary" />
                Remember me
              </label>
              <Link href="/forgot-password" className="text-primary hover:underline">
                Forgot password?
              </Link>
            </div>

            {/* Submit */}
            <Button
              type="submit"
              className="w-full h-11 rounded-xl bg-primary hover:bg-primary/90"
              disabled={isLoading || isGoogleLoading}
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>Sign in <ArrowRight className="w-4 h-4 ml-2" /></>
              )}
            </Button>
          </form>
          ) : (
            <form onSubmit={handleVerifyTwoFA} className="space-y-4">
              <div>
                <label className="text-sm font-medium">
                  {useBackupCode ? 'Enter a Backup Code' : 'Enter the code from your authenticator app'}
                </label>
                <Input
                  type="text"
                  placeholder={useBackupCode ? '1234-5678' : '000000'}
                  value={twoFACode}
                  onChange={(e) => setTwoFACode(e.target.value)}
                  className="mt-2 h-12 rounded-xl text-center text-2xl tracking-widest font-mono bg-muted/40 border-border/50"
                  disabled={isVerifying}
                  maxLength={useBackupCode ? 9 : 6}
                />
              </div>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  className="text-primary hover:underline"
                  onClick={() => setUseBackupCode(!useBackupCode)}
                >
                  {useBackupCode ? 'Use authenticator code' : 'Use backup code'}
                </button>
                <button
                  type="button"
                  className="text-muted-foreground hover:text-foreground"
                  onClick={() => {
                    setRequiresTwoFA(false);
                    setTwoFACode('');
                    setUseBackupCode(false);
                  }}
                >
                  Back to login
                </button>
              </div>

              <Button
                type="submit"
                className="w-full h-11 rounded-xl bg-primary hover:bg-primary/90"
                disabled={isVerifying}
              >
                {isVerifying ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>Verify <ArrowRight className="w-4 h-4 ml-2" /></>
                )}
              </Button>
            </form>
          )}

          {!requiresTwoFA && (
            <>
              {/* Divider */}
              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border/50" />
                </div>
                <div className="relative flex justify-center text-[10px] uppercase">
                  <span className="bg-background px-3 text-muted-foreground">or</span>
                </div>
              </div>

              {/* Google */}
              <Button
                type="button"
                variant="outline"
                className="w-full h-11 rounded-xl border-border/60"
                onClick={handleGoogleLogin}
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

              {/* Sign up link */}
              <p className="text-center text-sm text-muted-foreground mt-5">
                New here?{" "}
                <Link href="/register" className="text-primary font-medium hover:underline">
                  Create account
                </Link>
              </p>

              {/* Footer */}
              <div className="flex justify-center gap-4 text-[10px] text-muted-foreground mt-8">
                <Link href="/privacy" className="hover:text-foreground">Privacy</Link>
                <Link href="/terms" className="hover:text-foreground">Terms</Link>
                <Link href="/help" className="hover:text-foreground">Help</Link>
              </div>
            </>
          )}
          </div>

          <p className="text-center text-xs text-muted-foreground mt-4">
            Secure sign-in protected with encrypted sessions.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
