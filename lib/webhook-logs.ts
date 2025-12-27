import { db } from "@/lib/firebase";
import {
    collection,
    addDoc,
    getDocs,
    query,
    orderBy,
    limit,
    where,
    serverTimestamp,
    Timestamp,
} from "firebase/firestore";

export type WebhookEventStatus = "success" | "failed" | "pending";

export interface WebhookLogEntry {
    id: string;
    eventType: string;
    eventId: string;
    source: "stripe" | "squarespace" | "custom";
    status: WebhookEventStatus;
    payload?: Record<string, any>;
    response?: Record<string, any>;
    errorMessage?: string;
    processingTimeMs?: number;
    createdAt: Timestamp | Date;
}

export interface CreateWebhookLogParams {
    eventType: string;
    eventId: string;
    source: "stripe" | "squarespace" | "custom";
    status: WebhookEventStatus;
    payload?: Record<string, any>;
    response?: Record<string, any>;
    errorMessage?: string;
    processingTimeMs?: number;
}

/**
 * Log a webhook event
 */
export async function logWebhookEvent(params: CreateWebhookLogParams): Promise<string> {
    try {
        const docRef = await addDoc(collection(db, "webhook_logs"), {
            ...params,
            createdAt: serverTimestamp(),
        });
        return docRef.id;
    } catch (error) {
        console.error("Failed to log webhook event:", error);
        throw error;
    }
}

/**
 * Get webhook logs with optional filters
 */
export async function getWebhookLogs(options?: {
    source?: "stripe" | "squarespace" | "custom";
    status?: WebhookEventStatus;
    eventType?: string;
    limitCount?: number;
}): Promise<WebhookLogEntry[]> {
    try {
        let q = query(
            collection(db, "webhook_logs"),
            orderBy("createdAt", "desc"),
            limit(options?.limitCount || 100)
        );

        const snapshot = await getDocs(q);
        let logs: WebhookLogEntry[] = [];

        snapshot.forEach((doc) => {
            const data = doc.data();
            logs.push({
                id: doc.id,
                eventType: data.eventType,
                eventId: data.eventId,
                source: data.source,
                status: data.status,
                payload: data.payload,
                response: data.response,
                errorMessage: data.errorMessage,
                processingTimeMs: data.processingTimeMs,
                createdAt: data.createdAt,
            });
        });

        // Apply filters (done client-side to avoid composite index requirements)
        if (options?.source) {
            logs = logs.filter((log) => log.source === options.source);
        }
        if (options?.status) {
            logs = logs.filter((log) => log.status === options.status);
        }
        if (options?.eventType) {
            logs = logs.filter((log) => log.eventType.includes(options.eventType));
        }

        return logs;
    } catch (error) {
        console.error("Failed to get webhook logs:", error);
        return [];
    }
}

/**
 * Get badge color for webhook status
 */
export function getStatusColor(status: WebhookEventStatus): string {
    switch (status) {
        case "success":
            return "bg-green-500/10 text-green-500";
        case "failed":
            return "bg-red-500/10 text-red-500";
        case "pending":
            return "bg-yellow-500/10 text-yellow-500";
        default:
            return "bg-gray-500/10 text-gray-500";
    }
}

/**
 * Get badge color for webhook source
 */
export function getSourceColor(source: string): string {
    switch (source) {
        case "stripe":
            return "bg-purple-500/10 text-purple-500";
        case "squarespace":
            return "bg-blue-500/10 text-blue-500";
        case "custom":
            return "bg-gray-500/10 text-gray-500";
        default:
            return "bg-muted text-muted-foreground";
    }
}
