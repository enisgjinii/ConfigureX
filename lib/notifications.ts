
import { db } from "@/lib/firestore";
import {
    collection,
    addDoc,
    getDocs,
    query,
    where,
    orderBy,
    limit,
    Timestamp,
    doc,
    updateDoc
} from "firebase/firestore";

export type NotificationType = "info" | "warning" | "success" | "error";

export interface AppNotification {
    id: string;
    userId: string | "all"; // 'all' for system-wide announcements
    title: string;
    message: string;
    type: NotificationType;
    read: boolean;
    createdAt: Date;
    expiresAt?: Date;
    actionUrl?: string;
    actionLabel?: string;
}

export type CreateNotificationParams = Omit<AppNotification, "id" | "createdAt" | "read">;

/**
 * Send a notification to a specific user or all users
 */
export async function sendNotification(params: CreateNotificationParams): Promise<string> {
    const notificationsRef = collection(db, "notifications");

    const notificationData = {
        ...params,
        read: false,
        createdAt: Timestamp.now(),
        expiresAt: params.expiresAt ? Timestamp.fromDate(params.expiresAt) : null,
    };

    const docRef = await addDoc(notificationsRef, notificationData);
    return docRef.id;
}

/**
 * Get notifications for a specific user (including 'all')
 */
export async function getUserNotifications(userId: string): Promise<AppNotification[]> {
    const notificationsRef = collection(db, "notifications");

    // This is a complex query that might need a composite index in Firestore
    // Ideally, one query for 'all' and one for userId, merged client-side

    // Fetch system-wide notifications
    const globalQuery = query(
        notificationsRef,
        where("userId", "==", "all"),
        orderBy("createdAt", "desc"),
        limit(20)
    );

    // Fetch user-specific notifications
    const userQuery = query(
        notificationsRef,
        where("userId", "==", userId),
        orderBy("createdAt", "desc"),
        limit(20)
    );

    const [globalSnap, userSnap] = await Promise.all([
        getDocs(globalQuery),
        getDocs(userQuery)
    ]);

    const notifications: AppNotification[] = [];

    const processDoc = (doc: any) => {
        const data = doc.data();
        notifications.push({
            id: doc.id,
            userId: data.userId,
            title: data.title,
            message: data.message,
            type: data.type,
            read: data.read,
            createdAt: data.createdAt.toDate(),
            expiresAt: data.expiresAt?.toDate(),
            actionUrl: data.actionUrl,
            actionLabel: data.actionLabel,
        });
    };

    globalSnap.forEach(processDoc);
    userSnap.forEach(processDoc);

    // Sort combined results
    return notifications.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

/**
 * Mark a notification as read
 */
export async function markNotificationRead(notificationId: string): Promise<void> {
    const docRef = doc(db, "notifications", notificationId);
    await updateDoc(docRef, {
        read: true
    });
}
