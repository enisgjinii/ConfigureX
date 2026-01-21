"use client";

import { AlertCircle, WifiOff, Wifi } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface OfflineWarningProps {
  isOpen: boolean;
  onClose: () => void;
  type: "offline" | "online";
}

export function OfflineWarning({ isOpen, onClose, type }: OfflineWarningProps) {
  const isOffline = type === "offline";

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <div className="flex items-center gap-3">
            {isOffline ? (
              <WifiOff className="w-6 h-6 text-destructive" />
            ) : (
              <Wifi className="w-6 h-6 text-green-500" />
            )}
            <DialogTitle>
              {isOffline ? "No Internet Connection" : "Internet Restored"}
            </DialogTitle>
          </div>
          <div className="mt-2 space-y-2 text-sm text-muted-foreground">
            {isOffline ? (
              <>
                <div>You are now offline. Your changes are being saved locally.</div>
                <div className="text-xs">
                  Changes will be synced to the server when your connection is
                  restored.
                </div>
              </>
            ) : (
              <>
                <div>Your internet connection is back!</div>
                <div className="text-xs">
                  Syncing your changes now...
                </div>
              </>
            )}
          </div>
        </DialogHeader>
        <div className="flex gap-2 justify-end">
          <Button variant="outline" onClick={onClose} className="w-full">
            {isOffline ? "Got it" : "Continue"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
