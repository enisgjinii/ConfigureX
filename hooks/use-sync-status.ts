import { useState, useEffect } from "react";

interface SyncState {
  isSyncing: boolean;
  lastSynced: number | null;
  pendingChanges: boolean;
}

export function useSyncStatus() {
  const [syncState, setSyncState] = useState<SyncState>({
    isSyncing: false,
    lastSynced: null,
    pendingChanges: false,
  });

  const markPending = () => {
    setSyncState((prev) => ({ ...prev, pendingChanges: true }));
  };

  const syncChanges = async () => {
    setSyncState((prev) => ({ ...prev, isSyncing: true }));
    try {
      // Trigger API to sync pending changes
      // This will be called when connection is restored
      await new Promise((resolve) => setTimeout(resolve, 1000)); // Simulate sync delay
      setSyncState((prev) => ({
        ...prev,
        isSyncing: false,
        lastSynced: Date.now(),
        pendingChanges: false,
      }));
    } catch (err) {
      console.error("Sync failed:", err);
      setSyncState((prev) => ({ ...prev, isSyncing: false }));
    }
  };

  return { syncState, markPending, syncChanges };
}
