"use client";

import { createContext, useContext, useMemo, useState } from "react";

interface SaveActionState {
  visible: boolean;
  label?: string;
  onClick?: () => void;
  disabled?: boolean;
}

interface HeaderStatusState {
  visible: boolean;
  label?: string;
  tone?: "muted" | "warning" | "success" | "error" | "info";
}

interface StudioHeaderActionsContextValue {
  saveAction: SaveActionState;
  setSaveAction: (next: SaveActionState) => void;
  status: HeaderStatusState;
  setStatus: (next: HeaderStatusState) => void;
}

const StudioHeaderActionsContext = createContext<
  StudioHeaderActionsContextValue | undefined
>(undefined);

export function StudioHeaderActionsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [saveAction, setSaveAction] = useState<SaveActionState>({
    visible: false,
  });
  const [status, setStatus] = useState<HeaderStatusState>({
    visible: false,
  });

  const value = useMemo(
    () => ({
      saveAction,
      setSaveAction,
      status,
      setStatus,
    }),
    [saveAction, status],
  );

  return (
    <StudioHeaderActionsContext.Provider value={value}>
      {children}
    </StudioHeaderActionsContext.Provider>
  );
}

export function useStudioHeaderActions() {
  const context = useContext(StudioHeaderActionsContext);
  if (!context) {
    throw new Error(
      "useStudioHeaderActions must be used within StudioHeaderActionsProvider",
    );
  }
  return context;
}
