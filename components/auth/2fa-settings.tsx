'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { AlertCircle, Shield, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { isTwoFAEnabled, disableTwoFA } from '@/lib/2fa-firestore';
import { SetupTwoFADialog } from './setup-2fa-dialog';

export function TwoFASettings() {
  const { user } = useAuth();
  const [isEnabled, setIsEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [setupDialogOpen, setSetupDialogOpen] = useState(false);
  const [isDisabling, setIsDisabling] = useState(false);

  // Load 2FA status on mount
  useEffect(() => {
    if (!user?.uid) return;

    const loadTwoFAStatus = async () => {
      try {
        const enabled = await isTwoFAEnabled(user.uid);
        setIsEnabled(enabled);
      } catch (error) {
        console.error('Failed to load 2FA status:', error);
        toast.error('Failed to load 2FA settings');
      } finally {
        setIsLoading(false);
      }
    };

    loadTwoFAStatus();
  }, [user?.uid]);

  const handleDisableTwoFA = async () => {
    if (!user?.uid) return;

    if (
      !confirm(
        'Are you sure you want to disable 2FA? This will reduce your account security.'
      )
    ) {
      return;
    }

    setIsDisabling(true);
    try {
      await disableTwoFA(user.uid);
      setIsEnabled(false);
      toast.success('Two-factor authentication disabled');
    } catch (error) {
      console.error('Failed to disable 2FA:', error);
      toast.error('Failed to disable 2FA');
    } finally {
      setIsDisabling(false);
    }
  };

  const handleSetupComplete = () => {
    setSetupDialogOpen(false);
    setIsEnabled(true);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Two-Factor Authentication</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Two-Factor Authentication
              </CardTitle>
              <CardDescription>
                Add an extra layer of security to your account
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {isEnabled ? (
            <div className="space-y-3">
              <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex gap-2">
                <div className="w-2 h-2 bg-green-600 rounded-full mt-1 flex-shrink-0" />
                <div className="text-sm text-green-800">
                  <p className="font-medium">Two-factor authentication is enabled</p>
                  <p>
                    Your account is protected with an authenticator app. You&lsquo;ll be asked to
                    enter a code from your authenticator when you log in.
                  </p>
                </div>
              </div>

              <Button
                variant="destructive"
                onClick={handleDisableTwoFA}
                disabled={isDisabling}
              >
                {isDisabling ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Disabling...
                  </>
                ) : (
                  'Disable 2FA'
                )}
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex gap-2">
                <AlertCircle className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-800">
                  <p className="font-medium">Two-factor authentication not enabled</p>
                  <p>
                    Enable 2FA to add extra security to your account. You&lsquo;ll need an
                    authenticator app on your phone.
                  </p>
                </div>
              </div>

              <Button onClick={() => setSetupDialogOpen(true)}>
                Enable Two-Factor Authentication
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <SetupTwoFADialog
        open={setupDialogOpen}
        onOpenChange={setSetupDialogOpen}
        user={user}
        onComplete={handleSetupComplete}
      />
    </>
  );
}
