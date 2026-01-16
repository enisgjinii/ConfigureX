"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// Generate a simple fingerprint from browser characteristics
function generateFingerprint(): string {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  let canvasHash = "";
  
  if (ctx) {
    ctx.textBaseline = "top";
    ctx.font = "14px Arial";
    ctx.fillText("ConfigureX", 2, 2);
    canvasHash = canvas.toDataURL().slice(-50);
  }

  const components = [
    navigator.userAgent,
    navigator.language,
    screen.width,
    screen.height,
    screen.colorDepth,
    new Date().getTimezoneOffset(),
    navigator.hardwareConcurrency || 0,
    canvasHash,
  ];

  // Simple hash function
  const str = components.join("|");
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(36) + Date.now().toString(36).slice(-4);
}

// Generate session ID
function getSessionId(): string {
  let sessionId = sessionStorage.getItem("cfgx_session");
  if (!sessionId) {
    sessionId = Math.random().toString(36).substring(2) + Date.now().toString(36);
    sessionStorage.setItem("cfgx_session", sessionId);
  }
  return sessionId;
}

// Get or create fingerprint
function getFingerprint(): string {
  let fp = localStorage.getItem("cfgx_fp");
  if (!fp) {
    fp = generateFingerprint();
    localStorage.setItem("cfgx_fp", fp);
  }
  return fp;
}

async function trackVisit(url: string) {
  try {
    const payload = {
      fingerprint: getFingerprint(),
      url,
      referrer: document.referrer || "",
      screenWidth: screen.width,
      screenHeight: screen.height,
      colorDepth: screen.colorDepth,
      language: navigator.language,
      platform: navigator.platform,
      userAgent: navigator.userAgent,
      sessionId: getSessionId(),
    };

    await fetch("/api/visitors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    // Silently fail - don't break the app for tracking
    console.debug("Visitor tracking failed:", err);
  }
}

export function VisitorTracker() {
  const pathname = usePathname();
  const trackedPaths = useRef<Set<string>>(new Set());

  useEffect(() => {
    // Don't track admin pages
    if (pathname.startsWith("/admin")) return;

    // Don't track same path twice in this session
    const fullUrl = window.location.href;
    if (trackedPaths.current.has(fullUrl)) return;

    trackedPaths.current.add(fullUrl);
    trackVisit(fullUrl);
  }, [pathname]);

  return null;
}
