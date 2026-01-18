"use client";

import { TwoFASettings } from "@/components/auth/2fa-settings";
import { SessionManagement } from "@/components/auth/session-management";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function SecurityPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Security</h2>
        <p className="text-muted-foreground">Password and authentication</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Password</CardTitle>
          <CardDescription>Soon</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Password management is coming soon.
          </p>
        </CardContent>
      </Card>

      <TwoFASettings />

      <SessionManagement />
    </div>
  );
}
