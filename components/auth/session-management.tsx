"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, orderBy, query, where } from "firebase/firestore";

interface SessionDeviceInfo {
  browser?: string;
  os?: string;
  deviceType?: string;
}

interface UserSession {
  sessionId: string;
  status: "active" | "logged_out";
  hidden?: boolean;
  isCurrent?: boolean;
  createdAt?: string | null;
  lastActive?: string | null;
  loggedOutAt?: string | null;
  ip?: string;
  userAgent?: string;
  device?: SessionDeviceInfo;
}

function formatDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function SessionManagement() {
  const { user, logout } = useAuth();
  const [sessions, setSessions] = useState<UserSession[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showHidden, setShowHidden] = useState(false);
  const [isClearingHidden, setIsClearingHidden] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

  const fetchSessions = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const idToken = await user.getIdToken(true);
      const response = await fetch("/api/auth/sessions/list", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ includeHidden: true }),
        credentials: "include",
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Failed to load sessions");
      }

      setSessions(data?.sessions || []);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load sessions");
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setCurrentSessionId(sessionStorage.getItem("current_session_id"));
    }
  }, []);

  useEffect(() => {
    if (!user) return;

    const sessionsQuery = query(
      collection(db, "user_sessions"),
      where("userId", "==", user.uid),
      orderBy("lastActive", "desc")
    );

    setIsLoading(true);
    const unsubscribe = onSnapshot(
      sessionsQuery,
      (snapshot) => {
        const nextSessions = snapshot.docs.map((doc) => {
          const data = doc.data();
          const createdAt = data.createdAt?.toDate?.()?.toISOString?.() || null;
          const lastActive = data.lastActive?.toDate?.()?.toISOString?.() || null;
          const loggedOutAt = data.loggedOutAt?.toDate?.()?.toISOString?.() || null;
          const sessionId = data.sessionId || doc.id;
          return {
            sessionId,
            status: data.status || "active",
            hidden: data.hidden === true,
            createdAt,
            lastActive,
            loggedOutAt,
            ip: data.ip || "",
            userAgent: data.userAgent || "",
            device: data.device || {},
            isCurrent: currentSessionId ? sessionId === currentSessionId : false,
          } as UserSession;
        });

        nextSessions.sort((a, b) => {
          if (a.isCurrent && !b.isCurrent) return -1;
          if (!a.isCurrent && b.isCurrent) return 1;
          if (a.status === "active" && b.status !== "active") return -1;
          if (a.status !== "active" && b.status === "active") return 1;
          const aTime = a.lastActive ? new Date(a.lastActive).getTime() : 0;
          const bTime = b.lastActive ? new Date(b.lastActive).getTime() : 0;
          return bTime - aTime;
        });

        setSessions(nextSessions);
        setIsLoading(false);
      },
      (error) => {
        console.error(error);
        setIsLoading(false);
        fetchSessions();
      }
    );

    return () => unsubscribe();
  }, [user, currentSessionId, fetchSessions]);

  const handleLogoutSession = async (sessionId: string) => {
    if (!user) return;
    try {
      const idToken = await user.getIdToken(true);
      const response = await fetch("/api/auth/sessions/logout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ sessionId }),
        credentials: "include",
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Failed to log out session");
      }

      if (data?.shouldSignOut) {
        await logout();
        return;
      }

      setSessions((prev) =>
        prev.map((session) =>
          session.sessionId === sessionId
            ? { ...session, status: "logged_out", loggedOutAt: new Date().toISOString() }
            : session
        )
      );
      toast.success("Session logged out");
    } catch (error) {
      console.error(error);
      toast.error("Failed to log out session");
    }
  };

  const handleHideSession = async (sessionId: string) => {
    if (!user) return;
    try {
      const idToken = await user.getIdToken(true);
      const response = await fetch("/api/auth/sessions/hide", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ sessionId }),
        credentials: "include",
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Failed to hide session");
      }

      setSessions((prev) => {
        const updated = prev.map((session) =>
          session.sessionId === sessionId ? { ...session, hidden: true } : session
        );
        return showHidden ? updated : updated.filter((session) => !session.hidden);
      });
      toast.success("Session hidden");
    } catch (error) {
      console.error(error);
      toast.error("Failed to hide session");
    }
  };

  const handleClearHiddenSessions = async () => {
    if (!user) return;
    setIsClearingHidden(true);
    try {
      const idToken = await user.getIdToken(true);
      const response = await fetch("/api/auth/sessions/clear-hidden", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        credentials: "include",
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Failed to clear hidden sessions");
      }

      setSessions((prev) => prev.filter((session) => !session.hidden));
      toast.success("Hidden sessions cleared");
    } catch (error) {
      console.error(error);
      toast.error("Failed to clear hidden sessions");
    } finally {
      setIsClearingHidden(false);
    }
  };

  const visibleSessions = useMemo(
    () => (showHidden ? sessions : sessions.filter((session) => !session.hidden)),
    [sessions, showHidden]
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Session Management</CardTitle>
        <CardDescription>
          Manage active sessions and remotely log out other devices.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading sessions...</p>
        ) : visibleSessions.length === 0 ? (
          <p className="text-sm text-muted-foreground">No sessions found.</p>
        ) : (
          <div className="space-y-3">
            {visibleSessions.map((session) => {
              const deviceLabel = [
                session.device?.deviceType,
                session.device?.os,
                session.device?.browser,
              ]
                .filter(Boolean)
                .join(" · ");

              return (
                <div
                  key={session.sessionId}
                  className="flex flex-col gap-2 rounded-lg border p-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-medium">
                        {deviceLabel || "Unknown device"}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {session.ip ? `IP ${session.ip}` : "IP unknown"}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {session.isCurrent && (
                        <Badge variant="secondary">Current</Badge>
                      )}
                      {session.hidden && <Badge variant="outline">Hidden</Badge>}
                      <Badge
                        variant={session.status === "active" ? "default" : "outline"}
                      >
                        {session.status === "active" ? "Active" : "Logged out"}
                      </Badge>
                    </div>
                  </div>

                  <div className="text-xs text-muted-foreground">
                    <div>Last active: {formatDate(session.lastActive)}</div>
                    <div>Created: {formatDate(session.createdAt)}</div>
                    {session.loggedOutAt && (
                      <div>Logged out: {formatDate(session.loggedOutAt)}</div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {session.isCurrent ? (
                      <Button variant="outline" size="sm" disabled>
                        Current session
                      </Button>
                    ) : session.status === "active" ? (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleLogoutSession(session.sessionId)}
                      >
                        Log out
                      </Button>
                    ) : session.hidden ? (
                      <Button variant="outline" size="sm" disabled>
                        Hidden
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleHideSession(session.sessionId)}
                      >
                        Hide
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="pt-2 flex flex-wrap gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowHidden((prev) => !prev)}
          >
            {showHidden ? "Hide hidden sessions" : "Show hidden sessions"}
          </Button>

          {showHidden && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleClearHiddenSessions}
              disabled={isClearingHidden}
            >
              {isClearingHidden ? "Clearing..." : "Clear hidden sessions"}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
