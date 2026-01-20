'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Logo } from '@/components/icons';
import { toast } from 'sonner';
import { Loader2, ArrowRight, HelpCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export const dynamic = 'force-dynamic';

function TwoFAVerificationContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [useBackupCode, setUseBackupCode] = useState(false);
  const [showBackupInfo, setShowBackupInfo] = useState(false);
  
  // Get 2FA session from sessionStorage (not URL params for security)
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const redirect = searchParams.get('redirect') || '/studio';

  useEffect(() => {
    // Retrieve 2FA session from sessionStorage
    const session = sessionStorage.getItem('2fa_session');
    if (session) {
      try {
        const parsed = JSON.parse(session);
        setUserId(parsed.userId);
        setEmail(parsed.email);
        setSessionToken(parsed.sessionToken);
      } catch (error) {
        console.error('Invalid 2FA session:', error);
        toast.error('Invalid 2FA session');
        router.push('/login');
      }
    } else {
      toast.error('Invalid 2FA session');
      router.push('/login');
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!code.trim()) {
      toast.error('Please enter a verification code');
      return;
    }

    if (!useBackupCode && code.length !== 6) {
      toast.error('Verification code must be 6 digits');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/2fa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include', // Include HttpOnly cookies
        body: JSON.stringify({
          userId,
          code: code.trim(),
          useBackupCode,
          // sessionToken: NOT sent - server validates from HttpOnly cookie instead
          csrfToken: sessionStorage.getItem('2fa_csrf') || '',
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.verified) {
        toast.error(data.error || 'Invalid verification code');
        setCode('');
        return;
      }

      // Verification successful - complete the login
      const completeResponse = await fetch('/api/auth/complete-2fa-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          userId,
          sessionToken,
        }),
      });

      if (!completeResponse.ok) {
        const errorData = await completeResponse.json().catch(() => ({}));
        toast.error(errorData.error || 'Failed to complete login');
        return;
      }

      toast.success('Welcome back!');
      // Force navigation to ensure new cookies are applied
      window.location.href = redirect;
    } catch (error) {
      console.error('Verification error:', error);
      toast.error('Verification failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary/10 via-background to-purple-500/5 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(59,130,246,0.15),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_70%,rgba(147,51,234,0.1),transparent_50%)]" />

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
              Secure Your<br />
              <span className="bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
                Account
              </span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-md">
              Two-factor authentication adds an extra layer of security to protect your account.
            </p>

            <div className="mt-8 space-y-3">
              {[
                'Enhanced Security',
                'Protects Sensitive Data',
                'Easy to Use',
              ].map((feature, i) => (
                <motion.div
                  key={feature}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.1 }}
                  className="flex items-center gap-2 text-sm text-muted-foreground"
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
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6">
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

          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold">Two-Factor Authentication</h2>
            <p className="text-sm text-muted-foreground mt-1">
              {email}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium">
                {useBackupCode
                  ? 'Enter a Backup Code'
                  : 'Enter the code from your authenticator app'}
              </label>
              <Input
                type="text"
                placeholder={useBackupCode ? '1234-5678' : '000000'}
                value={code}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCode(e.target.value)}
                className="mt-2 text-center text-2xl tracking-widest font-mono"
                disabled={isLoading}
                maxLength={useBackupCode ? 9 : 6}
              />
            </div>

            <Button
              type="submit"
              className="w-full h-10 bg-primary hover:bg-primary/90"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Verifying...
                </>
              ) : (
                <>Verify <ArrowRight className="w-4 h-4 ml-2" /></>
              )}
            </Button>
          </form>

          {/* Divider */}
          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border/50" />
            </div>
            <div className="relative flex justify-center text-[10px] uppercase">
              <span className="bg-background px-3 text-muted-foreground">or</span>
            </div>
          </div>

          {/* Backup Code Toggle */}
          <div className="space-y-3">
            <Button
              type="button"
              variant={useBackupCode ? 'default' : 'outline'}
              className="w-full"
              onClick={() => {
                setUseBackupCode(!useBackupCode);
                setCode('');
              }}
            >
              {useBackupCode
                ? 'Use Authenticator App'
                : 'Use Backup Code'}
            </Button>

            <Button
              type="button"
              variant="ghost"
              className="w-full text-xs"
              onClick={() => setShowBackupInfo(true)}
            >
              <HelpCircle className="w-3.5 h-3.5 mr-1" />
              Don&lsquo;t have access to your authenticator?
            </Button>
          </div>

          {/* Help Dialog */}
          <Dialog open={showBackupInfo} onOpenChange={setShowBackupInfo}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Locked Out of Your Authenticator?</DialogTitle>
                <DialogDescription>
                  If you don&lsquo;t have access to your authenticator app, you can use a backup code.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3 text-sm">
                <p>
                  <strong>Backup codes</strong> are special codes that were provided to you when
                  you set up two-factor authentication.
                </p>
                <p>
                  Each backup code can only be used once. If you&lsquo;ve used all your backup codes,
                  contact support.
                </p>
                <p className="text-muted-foreground text-xs">
                  Format: XXXX-XXXX (with or without spaces)
                </p>
              </div>
            </DialogContent>
          </Dialog>

          {/* Footer */}
          <div className="flex justify-center gap-4 text-[10px] text-muted-foreground mt-8">
            <Link href="/help" className="hover:text-foreground">
              Help
            </Link>
            <Link href="/terms" className="hover:text-foreground">
              Terms
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default function TwoFAVerificationPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    }>
      <TwoFAVerificationContent />
    </Suspense>
  );
}

