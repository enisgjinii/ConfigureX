import { db } from "@/lib/firebase";
import {
    collection,
    doc,
    addDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    serverTimestamp,
    Timestamp,
} from "firebase/firestore";
import crypto from "crypto";

export interface ApiKey {
    id: string;
    name: string;
    key: string; // Hashed, only shown once on creation
    prefix: string; // First 8 chars for identification
    permissions: ApiKeyPermission[];
    createdBy: string;
    createdByEmail: string;
    createdAt: Timestamp | Date;
    lastUsedAt?: Timestamp | Date;
    expiresAt?: Timestamp | Date;
    isActive: boolean;
    usageCount: number;
}

export type ApiKeyPermission =
    | "models.read"
    | "models.write"
    | "users.read"
    | "analytics.read"
    | "webhooks.trigger";

export const API_KEY_PERMISSIONS: Record<ApiKeyPermission, string> = {
    "models.read": "Read 3D Models",
    "models.write": "Upload/Delete Models",
    "users.read": "Read User Data",
    "analytics.read": "Read Analytics",
    "webhooks.trigger": "Trigger Webhooks",
};

/**
 * Generate a new API key
 */
export function generateApiKey(): { key: string; hash: string; prefix: string } {
    const key = `cx_${crypto.randomBytes(32).toString("hex")}`;
    const hash = crypto.createHash("sha256").update(key).digest("hex");
    const prefix = key.slice(0, 11); // "cx_" + first 8 chars
    return { key, hash, prefix };
}

/**
 * Create a new API key
 */
export async function createApiKey(params: {
    name: string;
    permissions: ApiKeyPermission[];
    createdBy: string;
    createdByEmail: string;
    expiresAt?: Date;
}): Promise<{ id: string; key: string }> {
    const { key, hash, prefix } = generateApiKey();

    const docRef = await addDoc(collection(db, "api_keys"), {
        name: params.name,
        key: hash,
        prefix,
        permissions: params.permissions,
        createdBy: params.createdBy,
        createdByEmail: params.createdByEmail,
        createdAt: serverTimestamp(),
        expiresAt: params.expiresAt || null,
        isActive: true,
        usageCount: 0,
    });

    return { id: docRef.id, key };
}

/**
 * Get all API keys (without the actual key, just metadata)
 */
export async function getApiKeys(): Promise<Omit<ApiKey, "key">[]> {
    const snapshot = await getDocs(
        query(collection(db, "api_keys"), orderBy("createdAt", "desc"))
    );

    const keys: Omit<ApiKey, "key">[] = [];
    snapshot.forEach((doc) => {
        const data = doc.data();
        keys.push({
            id: doc.id,
            name: data.name,
            prefix: data.prefix,
            permissions: data.permissions,
            createdBy: data.createdBy,
            createdByEmail: data.createdByEmail,
            createdAt: data.createdAt,
            lastUsedAt: data.lastUsedAt,
            expiresAt: data.expiresAt,
            isActive: data.isActive,
            usageCount: data.usageCount || 0,
        });
    });

    return keys;
}

/**
 * Revoke an API key
 */
export async function revokeApiKey(keyId: string): Promise<void> {
    await updateDoc(doc(db, "api_keys", keyId), {
        isActive: false,
        revokedAt: serverTimestamp(),
    });
}

/**
 * Delete an API key permanently
 */
export async function deleteApiKey(keyId: string): Promise<void> {
    await deleteDoc(doc(db, "api_keys", keyId));
}

/**
 * Validate an API key and return its permissions
 */
export async function validateApiKey(
    apiKey: string
): Promise<{ valid: boolean; permissions?: ApiKeyPermission[] }> {
    const hash = crypto.createHash("sha256").update(apiKey).digest("hex");

    const snapshot = await getDocs(
        query(
            collection(db, "api_keys"),
            where("key", "==", hash),
            where("isActive", "==", true)
        )
    );

    if (snapshot.empty) {
        return { valid: false };
    }

    const keyDoc = snapshot.docs[0];
    const data = keyDoc.data();

    // Check expiration
    if (data.expiresAt) {
        const expiresAt = data.expiresAt.toDate ? data.expiresAt.toDate() : new Date(data.expiresAt);
        if (expiresAt < new Date()) {
            return { valid: false };
        }
    }

    // Update usage stats
    await updateDoc(doc(db, "api_keys", keyDoc.id), {
        lastUsedAt: serverTimestamp(),
        usageCount: (data.usageCount || 0) + 1,
    });

    return { valid: true, permissions: data.permissions };
}
