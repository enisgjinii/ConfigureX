'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { Loader2, Copy, Check, AlertCircle } from 'lucide-react';
import Image from 'next/image';
import { generateTwoFASecret, formatBackupCode } from '@/lib/2fa';
import { storeTwoFASecret, enableTwoFA } from '@/lib/2fa-firestore';
import type { User } from 'firebase/auth';

interface SetupTwoFADialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
  onComplete?: () => void;
}

export function SetupTwoFADialog({
  open,
  onOpenChange,
  user,
  onComplete,
}: SetupTwoFADialogProps) {
  const [step, setStep] = useState<'setup' | 'verify' | 'backup'>('setup');
  const [secret, setSecret] = useState<string>('');
  const [qrCode, setQrCode] = useState<string>('');
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [verificationCode, setVerificationCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerateQR = async () => {
    if (!user?.email) return;

    setIsLoading(true);
    try {
      const setup = await generateTwoFASecret(user.email);
      setSecret(setup.secret);
      setQrCode(setup.qrCode);
      setBackupCodes(setup.backupCodes);
    } catch (error) {
      toast.error('Failed to generate 2FA setup');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    if (!verificationCode || !secret || !user?.uid) {
      toast.error('Please enter the verification code');
      return;
    }

    setIsLoading(true);
    try {
      // Store the 2FA secret and enable it
      await storeTwoFASecret(user.uid, secret, backupCodes);
      
      // Wait a moment for Firestore to sync
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Generate and store CSRF token for verification
      const { generateAndStoreCSRFToken } = await import('@/lib/2fa-firestore');
      const csrfToken = await generateAndStoreCSRFToken(user.uid);

      // Verify the token matches
      const response = await fetch('/api/2fa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.uid,
          code: verificationCode,
          csrfToken,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.verified) {
        toast.error('Invalid verification code. Please try again.');
        setVerificationCode('');
        return;
      }

      // Enable 2FA after successful verification
      await enableTwoFA(user.uid);
      setStep('backup');
      toast.success('2FA enabled successfully!');
    } catch (error) {
      toast.error('Verification failed');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopySecret = () => {
    navigator.clipboard.writeText(secret);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyBackupCodes = () => {
    const codesText = backupCodes.map(formatBackupCode).join('\n');
    navigator.clipboard.writeText(codesText);
    toast.success('Backup codes copied to clipboard');
  };

  const handleClose = () => {
    if (step === 'backup') {
      onOpenChange(false);
      onComplete?.();
      // Reset state
      setStep('setup');
      setSecret('');
      setQrCode('');
      setBackupCodes([]);
      setVerificationCode('');
    } else {
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Set Up Two-Factor Authentication</DialogTitle>
          <DialogDescription>
            Enhance your account security with 2FA
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {step === 'setup' && (
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium mb-2">
                  Step 1: Download an Authenticator App
                </p>
                <p className="text-sm text-muted-foreground">
                  Install one of these apps on your phone:
                </p>
                <ul className="text-sm text-muted-foreground list-disc list-inside mt-2">
                  <li>Google Authenticator</li>
                  <li>Microsoft Authenticator</li>
                  <li>Authy</li>
                  <li>1Password</li>
                </ul>
              </div>

              <div>
                <p className="text-sm font-medium mb-2">
                  Step 2: Scan QR Code
                </p>
                {!qrCode ? (
                  <Button
                    onClick={handleGenerateQR}
                    disabled={isLoading}
                    className="w-full"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Generating...
                      </>
                    ) : (
                      'Generate QR Code'
                    )}
                  </Button>
                ) : (
                  <div className="space-y-3">
                    <div className="flex justify-center p-3 bg-white rounded-lg">
                      <Image src={qrCode} alt="2FA QR Code" width={160} height={160} className="w-40 h-40" />
                    </div>

                    <div>
                      <p className="text-sm font-medium mb-1">Manual Entry Key</p>
                      <div className="flex items-center gap-2 bg-muted p-2 rounded">
                        <code className="text-xs flex-1 break-all font-mono">
                          {secret}
                        </code>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={handleCopySecret}
                        >
                          {copied ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Use this key if you can&lsquo;t scan the QR code
                      </p>
                    </div>

                    <Button
                      onClick={() => setStep('verify')}
                      className="w-full"
                    >
                      Next: Verify Code
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 'verify' && (
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium mb-2">
                  Step 3: Verify Your Setup
                </p>
                <p className="text-sm text-muted-foreground">
                  Enter the 6-digit code from your authenticator app to verify:
                </p>
              </div>

              <div>
                <Input
                  type="text"
                  placeholder="000000"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.slice(0, 6))}
                  maxLength={6}
                  className="text-center text-2xl tracking-widest font-mono"
                />
              </div>

              <Button
                onClick={handleVerifyCode}
                disabled={isLoading || verificationCode.length !== 6}
                className="w-full"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Verifying...
                  </>
                ) : (
                  'Verify'
                )}
              </Button>

              <Button
                variant="outline"
                onClick={() => {
                  setStep('setup');
                  setQrCode('');
                }}
                className="w-full"
              >
                Back
              </Button>
            </div>
          )}

          {step === 'backup' && (
            <div className="space-y-4">
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-amber-800">
                  <p className="font-medium mb-1">Save Your Backup Codes</p>
                  <p>
                    Store these codes safely. Use them if you lose access to your authenticator app.
                  </p>
                </div>
              </div>

              <div className="bg-muted p-3 rounded-lg max-h-48 overflow-y-auto">
                <div className="grid grid-cols-2 gap-2">
                  {backupCodes.map((code, idx) => (
                    <code
                      key={idx}
                      className="text-sm font-mono bg-background p-1.5 rounded text-center"
                    >
                      {formatBackupCode(code)}
                    </code>
                  ))}
                </div>
              </div>

              <Button
                variant="outline"
                onClick={handleCopyBackupCodes}
                className="w-full"
              >
                <Copy className="w-4 h-4 mr-2" />
                Copy All Codes
              </Button>

              <Button onClick={handleClose} className="w-full">
                Done
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
