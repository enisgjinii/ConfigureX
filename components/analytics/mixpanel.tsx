"use client";

import { useEffect } from "react";
import mixpanel from "mixpanel-browser";

export function MixpanelAnalytics() {
  useEffect(() => {
    // Initialize Mixpanel with the provided project token and options
    mixpanel.init("c979d6a4937b20cfb2c711ac67627daf", {
      debug: process.env.NODE_ENV === "development",
      track_pageview: true,
      persistence: "localStorage",
      autocapture: true, // Automatically track clicks, etc.
      record_sessions_percent: 100, // Record 100% of sessions
      api_host: "https://api-eu.mixpanel.com", // EU Data Residency
    });
  }, []);

  return null;
}
