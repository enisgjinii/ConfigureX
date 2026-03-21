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

const GEO_TIMEOUT_MS = 700;
const GEO_CACHE_TTL_MS = 10 * 60 * 1000;
const geoCache = new Map<string, { data: GeoData | null; expiresAt: number }>();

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

// Fetch geolocation data with timeout + small in-memory cache.
async function getGeoData(ip: string): Promise<GeoData | null> {
  const cached = geoCache.get(ip);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  // Skip localhost/private IPs
  if (ip === "127.0.0.1" || ip === "::1" || ip.startsWith("192.168.") || ip.startsWith("10.")) {
    const localData = {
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
    geoCache.set(ip, { data: localData, expiresAt: Date.now() + GEO_CACHE_TTL_MS });
    return localData;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), GEO_TIMEOUT_MS);

  try {
    const res = await fetch(`https://ipwho.is/${ip}`, {
      signal: controller.signal,
      cache: "no-store",
    });
    const data = await res.json();

    if (data.success) {
      const geoData = {
        ip: data.ip || ip,
        city: data.city || "Unknown",
        region: data.region || "",
        country: data.country || "Unknown",
        countryCode: data.country_code || "XX",
        isp: data.connection?.isp || "Unknown",
        timezone: data.timezone?.id || "",
        lat: data.latitude || 0,
        lon: data.longitude || 0,
      };
      geoCache.set(ip, { data: geoData, expiresAt: Date.now() + GEO_CACHE_TTL_MS });
      return geoData;
    }
  } catch (err) {
    // Non-blocking on purpose: analytics should not slow down app UX.
  } finally {
    clearTimeout(timeoutId);
  }

  geoCache.set(ip, { data: null, expiresAt: Date.now() + 30 * 1000 });
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const body: VisitorPayload = await req.json();

    // Get real IP from headers (Vercel, Cloudflare, etc.)
    const forwardedFor = req.headers.get("x-forwarded-for");
    const realIp = req.headers.get("x-real-ip");
    const ip = forwardedFor?.split(",")[0]?.trim() || realIp || "127.0.0.1";

    // Parse user agent
    const ua = body.userAgent || req.headers.get("user-agent") || "";
    const { browser, os, deviceType } = parseUserAgent(ua);

    // In parallel: geo lookup + admin firestore modules
    const [geo, firestoreModule, admin] = await Promise.all([
      getGeoData(ip),
      import("@/lib/firestore-admin"),
      import("firebase-admin"),
    ]);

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
    const db = await firestoreModule.getFirestoreAdmin();
    const FieldValue = admin.firestore.FieldValue;

    const visitorsRef = db.collection("visitors");
    const visitorDoc = visitorsRef.doc(body.fingerprint);

    const pageView = {
      url: body.url,
      referrer: body.referrer,
      timestamp: new Date().toISOString(),
    };

    try {
      // Fast path: update existing visitor without read
      await visitorDoc.update({
        lastSeenAt: FieldValue.serverTimestamp(),
        pageViews: FieldValue.arrayUnion(pageView),
        visitCount: FieldValue.increment(1),
        // Update location in case they moved
        ip: visitorData.ip,
        city: visitorData.city,
        region: visitorData.region,
        country: visitorData.country,
        countryCode: visitorData.countryCode,
      });
      return NextResponse.json({ success: true, isNew: false });
    } catch (e: any) {
      // Not found => create new visitor
      const code = e?.code ?? e?.status ?? "";
      const isNotFound = String(code).includes("5") || String(code).toLowerCase().includes("not-found");
      if (!isNotFound) throw e;

      await visitorDoc.set({
        ...visitorData,
        firstSeenAt: FieldValue.serverTimestamp(),
        lastSeenAt: FieldValue.serverTimestamp(),
        pageViews: [pageView],
        visitCount: 1,
      });
      return NextResponse.json({ success: true, isNew: true });
    }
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
