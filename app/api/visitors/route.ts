import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

interface GeoData {
  ip: string;
  city: string;
  region: string;
  country: string;
  countryCode: string;
  isp: string;
  timezone: string;
  lat: number;
  lon: number;
}

interface VisitorPayload {
  fingerprint: string;
  url: string;
  referrer: string;
  screenWidth: number;
  screenHeight: number;
  colorDepth: number;
  language: string;
  platform: string;
  userAgent: string;
  sessionId: string;
}

// Parse user agent to extract browser and OS info
function parseUserAgent(ua: string) {
  const browser = {
    name: "Unknown",
    version: "",
  };
  const os = {
    name: "Unknown",
    version: "",
  };
  let deviceType = "Desktop";

  // Detect browser
  if (ua.includes("Firefox/")) {
    browser.name = "Firefox";
    browser.version = ua.match(/Firefox\/(\d+)/)?.[1] || "";
  } else if (ua.includes("Edg/")) {
    browser.name = "Edge";
    browser.version = ua.match(/Edg\/(\d+)/)?.[1] || "";
  } else if (ua.includes("Chrome/")) {
    browser.name = "Chrome";
    browser.version = ua.match(/Chrome\/(\d+)/)?.[1] || "";
  } else if (ua.includes("Safari/") && !ua.includes("Chrome")) {
    browser.name = "Safari";
    browser.version = ua.match(/Version\/(\d+)/)?.[1] || "";
  }

  // Detect OS
  if (ua.includes("Windows NT")) {
    os.name = "Windows";
    const version = ua.match(/Windows NT (\d+\.\d+)/)?.[1] || "";
    if (version === "10.0") os.version = "10/11";
    else if (version === "6.3") os.version = "8.1";
    else if (version === "6.2") os.version = "8";
  } else if (ua.includes("Mac OS X")) {
    os.name = "macOS";
    os.version = ua.match(/Mac OS X (\d+[._]\d+)/)?.[1]?.replace("_", ".") || "";
  } else if (ua.includes("Linux")) {
    os.name = "Linux";
  } else if (ua.includes("Android")) {
    os.name = "Android";
    os.version = ua.match(/Android (\d+)/)?.[1] || "";
  } else if (ua.includes("iPhone") || ua.includes("iPad")) {
    os.name = "iOS";
    os.version = ua.match(/OS (\d+)/)?.[1] || "";
  }

  // Detect device type
  if (ua.includes("Mobile") || ua.includes("Android") && !ua.includes("Tablet")) {
    deviceType = "Mobile";
  } else if (ua.includes("Tablet") || ua.includes("iPad")) {
    deviceType = "Tablet";
  }

  return { browser, os, deviceType };
}

// Fetch geolocation data from ip-api.com (free tier)
async function getGeoData(ip: string): Promise<GeoData | null> {
  // Skip localhost/private IPs
  if (ip === "127.0.0.1" || ip === "::1" || ip.startsWith("192.168.") || ip.startsWith("10.")) {
    return {
      ip,
      city: "Local",
      region: "Development",
      country: "Localhost",
      countryCode: "XX",
      isp: "Local Network",
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      lat: 0,
      lon: 0,
    };
  }

  try {
    const res = await fetch(`http://ip-api.com/json/${ip}?fields=status,message,country,countryCode,region,regionName,city,lat,lon,timezone,isp,query`);
    const data = await res.json();

    if (data.status === "success") {
      return {
        ip: data.query,
        city: data.city || "Unknown",
        region: data.regionName || data.region || "",
        country: data.country || "Unknown",
        countryCode: data.countryCode || "XX",
        isp: data.isp || "Unknown",
        timezone: data.timezone || "",
        lat: data.lat || 0,
        lon: data.lon || 0,
      };
    }
  } catch (err) {
    console.error("Geo lookup failed:", err);
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const body: VisitorPayload = await req.json();

    // Get real IP from headers (Vercel, Cloudflare, etc.)
    const forwardedFor = req.headers.get("x-forwarded-for");
    const realIp = req.headers.get("x-real-ip");
    const ip = forwardedFor?.split(",")[0]?.trim() || realIp || "127.0.0.1";

    // Get geo data
    const geo = await getGeoData(ip);

    // Parse user agent
    const ua = body.userAgent || req.headers.get("user-agent") || "";
    const { browser, os, deviceType } = parseUserAgent(ua);

    // Prepare visitor document
    const visitorData = {
      fingerprint: body.fingerprint,
      ip: geo?.ip || ip,
      city: geo?.city || "Unknown",
      region: geo?.region || "",
      country: geo?.country || "Unknown",
      countryCode: geo?.countryCode || "XX",
      isp: geo?.isp || "Unknown",
      timezone: geo?.timezone || body.language,
      lat: geo?.lat || 0,
      lon: geo?.lon || 0,
      browser: `${browser.name} ${browser.version}`.trim(),
      browserName: browser.name,
      os: `${os.name} ${os.version}`.trim(),
      osName: os.name,
      deviceType,
      screenResolution: `${body.screenWidth}x${body.screenHeight}`,
      colorDepth: body.colorDepth,
      language: body.language,
      platform: body.platform,
      referrer: body.referrer || "Direct",
      sessionId: body.sessionId,
      userAgent: ua,
    };

    // Save to Firestore using Admin SDK to bypass rules
    const { getFirestoreAdmin } = await import("@/lib/firestore-admin");
    const db = await getFirestoreAdmin();
    const admin = await import("firebase-admin");
    const FieldValue = admin.firestore.FieldValue;

    const visitorsRef = db.collection("visitors");
    const visitorDoc = visitorsRef.doc(body.fingerprint);
    const existing = await visitorDoc.get();

    const pageView = {
      url: body.url,
      referrer: body.referrer,
      timestamp: new Date().toISOString(),
    };

    if (existing.exists) {
      // Update existing visitor
      await visitorDoc.update({
        lastSeenAt: FieldValue.serverTimestamp(),
        pageViews: FieldValue.arrayUnion(pageView),
        visitCount: ((existing.data()?.visitCount || 1) as number) + 1,
        // Update location in case they moved
        ip: visitorData.ip,
        city: visitorData.city,
        region: visitorData.region,
        country: visitorData.country,
        countryCode: visitorData.countryCode,
      });
    } else {
      // Create new visitor
      await visitorDoc.set({
        ...visitorData,
        firstSeenAt: FieldValue.serverTimestamp(),
        lastSeenAt: FieldValue.serverTimestamp(),
        pageViews: [pageView],
        visitCount: 1,
      });
    }

    return NextResponse.json({ success: true, isNew: !existing.exists });
  } catch (error) {
    console.error("Visitor tracking error:", error);
    return NextResponse.json({ error: "Tracking failed" }, { status: 500 });
  }
}

// GET endpoint for fetching visitor stats
export async function GET() {
  try {
    const { getFirestoreAdmin } = await import("@/lib/firestore-admin");
    const db = await getFirestoreAdmin();

    const visitorsRef = db.collection("visitors");
    const snapshot = await visitorsRef.orderBy("lastSeenAt", "desc").limit(100).get();

    const visitors = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return NextResponse.json({ visitors });
  } catch (error) {
    console.error("Error fetching visitors:", error);
    return NextResponse.json({ error: "Failed to fetch visitors" }, { status: 500 });
  }
}
