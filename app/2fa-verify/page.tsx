import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { TwoFAVerificationForm } from './2fa-verify-form';

export const dynamic = 'force-dynamic';

export default function TwoFAVerificationPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    }>
      <TwoFAVerificationForm />
    </Suspense>
  );
}

