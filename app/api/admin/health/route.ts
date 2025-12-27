import { NextResponse } from "next/server";
import { db } from "@/lib/firestore";
import { collection, getDocs, query, limit, where, orderBy, Timestamp } from "firebase/firestore";

export async function GET() {
    const startTime = Date.now();

    try {
        // Measure Firestore latency by doing a simple read
        const dbStart = Date.now();
        const usersRef = collection(db, "users");
        const usersQuery = query(usersRef, limit(1));
        await getDocs(usersQuery);
        const dbLatency = Date.now() - dbStart;

        // Get real counts
        const [usersSnap, subsSnap, modelsSnap, contactsSnap, auditSnap] = await Promise.all([
            getDocs(collection(db, "users")),
            getDocs(query(collection(db, "subscriptions"), where("status", "==", "active"))),
            getDocs(collection(db, "models")),
            getDocs(query(collection(db, "contacts"), where("status", "==", "new"))),
            getDocs(query(
                collection(db, "audit_logs"),
                orderBy("timestamp", "desc"),
                limit(100)
            )),
        ]);

        // Calculate error rate from recent audit logs (mocked as we don't have real error tracking)
        const recentLogs = auditSnap.docs.map(d => d.data());
        const errorCount = recentLogs.filter(l => l.action?.includes("error")).length;
        const errorRate = recentLogs.length > 0 ? (errorCount / recentLogs.length) * 100 : 0;

        // Calculate requests per minute from audit logs (last hour)
        const oneHourAgo = Timestamp.fromDate(new Date(Date.now() - 60 * 60 * 1000));
        const recentActivity = recentLogs.filter(l => {
            const ts = l.timestamp?.toDate?.() || new Date(0);
            return ts > oneHourAgo.toDate();
        });
        const requestsPerMinute = Math.round(recentActivity.length / 60);

        const totalTime = Date.now() - startTime;

        return NextResponse.json({
            status: "healthy",
            timestamp: new Date().toISOString(),
            latency: {
                api: totalTime,
                database: dbLatency,
            },
            metrics: {
                totalUsers: usersSnap.size,
                activeSubscriptions: subsSnap.size,
                totalModels: modelsSnap.size,
                pendingContacts: contactsSnap.size,
                recentAuditEvents: auditSnap.size,
                errorRate: errorRate.toFixed(2),
                requestsPerMinute,
            },
            services: {
                database: dbLatency < 500 ? "operational" : dbLatency < 1000 ? "degraded" : "down",
                api: totalTime < 1000 ? "operational" : totalTime < 3000 ? "degraded" : "down",
                auth: "operational", // Would need real check
                storage: "operational", // Would need real check
            }
        });
    } catch (error) {
        console.error("Health check failed:", error);
        return NextResponse.json({
            status: "unhealthy",
            timestamp: new Date().toISOString(),
            error: error instanceof Error ? error.message : "Unknown error",
            services: {
                database: "down",
                api: "degraded",
                auth: "unknown",
                storage: "unknown",
            }
        }, { status: 500 });
    }
}
