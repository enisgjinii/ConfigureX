"use client";

import { useEffect } from "react";
import mixpanel from "mixpanel-browser";

export function MixpanelAnalytics() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (typeof window === "undefined") return;
    if ((window as any).__mixpanel_inited) return;

    // Initialize Mixpanel with the provided project token and options
    mixpanel.init("c979d6a4937b20cfb2c711ac67627daf", {
      debug: false,
      track_pageview: true,
      persistence: "localStorage",
      autocapture: true, // Automatically track clicks, etc.
      record_sessions_percent: 100, // Record 100% of sessions
      api_host: "/mp/api", // Proxy through Next.js rewrites
    });
    (window as any).__mixpanel_inited = true;
  }, []);

  return null;
}
