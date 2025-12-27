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

export type AuditAction =
    | "user.created"
    | "user.updated"
    | "user.deleted"
    | "user.tier_changed"
    | "model.uploaded"
    | "model.deleted"
    | "model.visibility_changed"
    | "contact.read"
    | "contact.archived"
    | "contact.deleted"
    | "settings.updated"
    | "api_key.created"
    | "api_key.revoked"
    | "webhook.configured"
    | "email.sent"
    | "report.generated"
    | "login.success"
    | "login.failed"
    | "logout";

export interface AuditLogEntry {
    id: string;
    action: AuditAction;
    actorId: string;
    actorEmail: string;
    targetId?: string;
    targetType?: "user" | "model" | "contact" | "setting" | "api_key" | "webhook";
    details?: Record<string, any>;
    ipAddress?: string;
    userAgent?: string;
    createdAt: Timestamp | Date;
}

export interface CreateAuditLogParams {
    action: AuditAction;
    actorId: string;
    actorEmail: string;
    targetId?: string;
    targetType?: "user" | "model" | "contact" | "setting" | "api_key" | "webhook";
    details?: Record<string, any>;
    ipAddress?: string;
    userAgent?: string;
}

/**
 * Create a new audit log entry
 */
export async function createAuditLog(params: CreateAuditLogParams): Promise<string> {
    try {
        const docRef = await addDoc(collection(db, "audit_logs"), {
            ...params,
            createdAt: serverTimestamp(),
        });
        return docRef.id;
    } catch (error) {
        console.error("Failed to create audit log:", error);
        throw error;
    }
}

/**
 * Get audit logs with optional filters
 */
export async function getAuditLogs(options?: {
    action?: AuditAction;
    actorId?: string;
    targetId?: string;
    limitCount?: number;
    startDate?: Date;
    endDate?: Date;
}): Promise<AuditLogEntry[]> {
    try {
        let q = query(
            collection(db, "audit_logs"),
            orderBy("createdAt", "desc"),
            limit(options?.limitCount || 100)
        );

        if (options?.action) {
            q = query(q, where("action", "==", options.action));
        }

        if (options?.actorId) {
            q = query(q, where("actorId", "==", options.actorId));
        }

        if (options?.targetId) {
            q = query(q, where("targetId", "==", options.targetId));
        }

        const snapshot = await getDocs(q);
        const logs: AuditLogEntry[] = [];

        snapshot.forEach((doc) => {
            const data = doc.data();
            logs.push({
                id: doc.id,
                action: data.action,
                actorId: data.actorId,
                actorEmail: data.actorEmail,
                targetId: data.targetId,
                targetType: data.targetType,
                details: data.details,
                ipAddress: data.ipAddress,
                userAgent: data.userAgent,
                createdAt: data.createdAt,
            });
        });

        return logs;
    } catch (error) {
        console.error("Failed to get audit logs:", error);
        return [];
    }
}

/**
 * Get human-readable description for an audit action
 */
export function getActionDescription(action: AuditAction): string {
    const descriptions: Record<AuditAction, string> = {
        "user.created": "Created a user",
        "user.updated": "Updated user details",
        "user.deleted": "Deleted a user",
        "user.tier_changed": "Changed user subscription tier",
        "model.uploaded": "Uploaded a 3D model",
        "model.deleted": "Deleted a 3D model",
        "model.visibility_changed": "Changed model visibility",
        "contact.read": "Marked contact as read",
        "contact.archived": "Archived a contact message",
        "contact.deleted": "Deleted a contact message",
        "settings.updated": "Updated settings",
        "api_key.created": "Created an API key",
        "api_key.revoked": "Revoked an API key",
        "webhook.configured": "Configured a webhook",
        "email.sent": "Sent an email",
        "report.generated": "Generated a report",
        "login.success": "Logged in successfully",
        "login.failed": "Failed login attempt",
        logout: "Logged out",
    };

    return descriptions[action] || action;
}

/**
 * Get badge color for action type
 */
export function getActionColor(action: AuditAction): string {
    if (action.startsWith("user.")) return "bg-blue-500/10 text-blue-500";
    if (action.startsWith("model.")) return "bg-purple-500/10 text-purple-500";
    if (action.startsWith("contact.")) return "bg-orange-500/10 text-orange-500";
    if (action.startsWith("settings.")) return "bg-gray-500/10 text-gray-500";
    if (action.startsWith("api_key.")) return "bg-green-500/10 text-green-500";
    if (action.startsWith("webhook.")) return "bg-cyan-500/10 text-cyan-500";
    if (action.startsWith("email.")) return "bg-pink-500/10 text-pink-500";
    if (action.startsWith("report.")) return "bg-indigo-500/10 text-indigo-500";
    if (action.startsWith("login.")) return "bg-amber-500/10 text-amber-500";
    if (action === "logout") return "bg-red-500/10 text-red-500";
    return "bg-muted text-muted-foreground";
}
