"use client";

import { useEffect, useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Save, Clock, Check, AlertCircle, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface AutoSaveState {
    lastSaved: Date | null;
    isSaving: boolean;
    hasUnsavedChanges: boolean;
    error: string | null;
}

interface SessionAutoSaveProps {
    sessionData: any;
    onSave: (data: any) => Promise<void>;
    onRestore: (data: any) => void;
    interval?: number; // ms
    storageKey?: string;
}

const STORAGE_KEY_PREFIX = "studio_session_";
const DEFAULT_INTERVAL = 30000; // 30 seconds

export function useSessionAutoSave({
    sessionData,
    onSave,
    interval = DEFAULT_INTERVAL,
    storageKey = "default",
}: Omit<SessionAutoSaveProps, "onRestore">) {
    const [state, setState] = useState<AutoSaveState>({
        lastSaved: null,
        isSaving: false,
        hasUnsavedChanges: false,
        error: null,
    });

    const lastSavedDataRef = useRef<string | null>(null);
    const fullKey = `${STORAGE_KEY_PREFIX}${storageKey}`;

    // Detect changes
    useEffect(() => {
        const currentData = JSON.stringify(sessionData);
        if (lastSavedDataRef.current !== currentData) {
            setState((s) => ({ ...s, hasUnsavedChanges: true }));
        }
    }, [sessionData]);

    // Auto-save interval
    useEffect(() => {
        if (!state.hasUnsavedChanges) return;

        const timer = setTimeout(async () => {
            setState((s) => ({ ...s, isSaving: true, error: null }));
            try {
                await onSave(sessionData);
                const dataStr = JSON.stringify(sessionData);
                localStorage.setItem(fullKey, dataStr);
                lastSavedDataRef.current = dataStr;
                setState((s) => ({
                    ...s,
                    isSaving: false,
                    hasUnsavedChanges: false,
                    lastSaved: new Date(),
                }));
            } catch (err) {
                setState((s) => ({
                    ...s,
                    isSaving: false,
                    error: err instanceof Error ? err.message : "Save failed",
                }));
            }
        }, interval);

        return () => clearTimeout(timer);
    }, [state.hasUnsavedChanges, sessionData, onSave, interval, fullKey]);

    // Manual save
    const saveNow = async () => {
        setState((s) => ({ ...s, isSaving: true, error: null }));
        try {
            await onSave(sessionData);
            const dataStr = JSON.stringify(sessionData);
            localStorage.setItem(fullKey, dataStr);
            lastSavedDataRef.current = dataStr;
            setState((s) => ({
                ...s,
                isSaving: false,
                hasUnsavedChanges: false,
                lastSaved: new Date(),
            }));
        } catch (err) {
            setState((s) => ({
                ...s,
                isSaving: false,
                error: err instanceof Error ? err.message : "Save failed",
            }));
        }
    };

    // Check for existing session on mount
    const getSavedSession = (): any | null => {
        try {
            const saved = localStorage.getItem(fullKey);
            if (saved) {
                return JSON.parse(saved);
            }
        } catch (e) {
            console.error("Failed to parse saved session:", e);
        }
        return null;
    };

    // Clear saved session
    const clearSession = () => {
        localStorage.removeItem(fullKey);
        lastSavedDataRef.current = null;
        setState((s) => ({ ...s, hasUnsavedChanges: false, lastSaved: null }));
    };

    return {
        ...state,
        saveNow,
        getSavedSession,
        clearSession,
    };
}

interface AutoSaveIndicatorProps {
    lastSaved: Date | null;
    isSaving: boolean;
    hasUnsavedChanges: boolean;
    error: string | null;
    onSaveNow: () => void;
}

export function AutoSaveIndicator({
    lastSaved,
    isSaving,
    hasUnsavedChanges,
    error,
    onSaveNow,
}: AutoSaveIndicatorProps) {
    const formatTime = (date: Date) => {
        return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    };

    return (
        <div className="flex items-center gap-2 text-xs">
            {isSaving ? (
                <>
                    <div className="w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    <span className="text-muted-foreground">Saving...</span>
                </>
            ) : error ? (
                <>
                    <AlertCircle className="w-3 h-3 text-destructive" />
                    <span className="text-destructive">Save failed</span>
                    <Button variant="ghost" size="sm" className="h-5 px-1 text-[10px]" onClick={onSaveNow}>
                        Retry
                    </Button>
                </>
            ) : hasUnsavedChanges ? (
                <>
                    <div className="w-2 h-2 rounded-full bg-yellow-500" />
                    <span className="text-muted-foreground">Unsaved changes</span>
                    <Button variant="ghost" size="sm" className="h-5 px-1 text-[10px]" onClick={onSaveNow}>
                        Save
                    </Button>
                </>
            ) : lastSaved ? (
                <>
                    <Check className="w-3 h-3 text-green-500" />
                    <span className="text-muted-foreground">Saved {formatTime(lastSaved)}</span>
                </>
            ) : (
                <span className="text-muted-foreground">Ready</span>
            )}
        </div>
    );
}

interface SessionRecoveryDialogProps {
    savedSession: any;
    onRestore: () => void;
    onDiscard: () => void;
}

export function SessionRecoveryDialog({
    savedSession,
    onRestore,
    onDiscard,
}: SessionRecoveryDialogProps) {
    if (!savedSession) return null;

    const savedDate = savedSession.savedAt
        ? new Date(savedSession.savedAt)
        : new Date();

    return (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
            <Card className="w-full max-w-md shadow-xl">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Clock className="h-5 w-5 text-primary" />
                        Restore Previous Session?
                    </CardTitle>
                    <CardDescription>
                        We found an unsaved session from{" "}
                        {savedDate.toLocaleDateString()} at {savedDate.toLocaleTimeString()}.
                        Would you like to restore it?
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {savedSession.modelName && (
                        <div className="p-3 bg-muted/50 rounded-lg">
                            <p className="text-sm font-medium">{savedSession.modelName}</p>
                            <p className="text-xs text-muted-foreground">
                                {savedSession.layerCount || 0} layers • Step{" "}
                                {savedSession.currentStep || 0}
                            </p>
                        </div>
                    )}
                    <div className="flex gap-2">
                        <Button variant="outline" className="flex-1" onClick={onDiscard}>
                            Start Fresh
                        </Button>
                        <Button className="flex-1" onClick={onRestore}>
                            <Save className="h-4 w-4 mr-2" />
                            Restore Session
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
