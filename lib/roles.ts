import { db } from "@/lib/firebase";
import {
    collection,
    doc,
    getDoc,
    getDocs,
    setDoc,
    updateDoc,
    deleteDoc,
    query,
    where,
} from "firebase/firestore";

export type Role = "super_admin" | "admin" | "editor" | "viewer";

export interface RoleDefinition {
    name: string;
    description: string;
    permissions: Permission[];
    color: string;
}

export type Permission =
    | "users.view"
    | "users.edit"
    | "users.delete"
    | "users.tier_change"
    | "models.view"
    | "models.upload"
    | "models.delete"
    | "models.visibility"
    | "contacts.view"
    | "contacts.edit"
    | "contacts.delete"
    | "analytics.view"
    | "analytics.export"
    | "settings.view"
    | "settings.edit"
    | "audit.view"
    | "api_keys.view"
    | "api_keys.manage"
    | "webhooks.view"
    | "webhooks.manage"
    | "roles.view"
    | "roles.manage"
    | "billing.view"
    | "billing.manage"
    | "reports.view"
    | "reports.generate"
    | "email.send";

export const ROLE_DEFINITIONS: Record<Role, RoleDefinition> = {
    super_admin: {
        name: "Super Admin",
        description: "Full access to all features and settings",
        permissions: [
            "users.view", "users.edit", "users.delete", "users.tier_change",
            "models.view", "models.upload", "models.delete", "models.visibility",
            "contacts.view", "contacts.edit", "contacts.delete",
            "analytics.view", "analytics.export",
            "settings.view", "settings.edit",
            "audit.view",
            "api_keys.view", "api_keys.manage",
            "webhooks.view", "webhooks.manage",
            "roles.view", "roles.manage",
            "billing.view", "billing.manage",
            "reports.view", "reports.generate",
            "email.send",
        ],
        color: "bg-red-500/10 text-red-500",
    },
    admin: {
        name: "Admin",
        description: "Manage users, content, and view analytics",
        permissions: [
            "users.view", "users.edit", "users.tier_change",
            "models.view", "models.upload", "models.delete", "models.visibility",
            "contacts.view", "contacts.edit", "contacts.delete",
            "analytics.view", "analytics.export",
            "settings.view",
            "audit.view",
            "api_keys.view",
            "webhooks.view",
            "roles.view",
            "billing.view",
            "reports.view", "reports.generate",
            "email.send",
        ],
        color: "bg-purple-500/10 text-purple-500",
    },
    editor: {
        name: "Editor",
        description: "Manage models and contacts",
        permissions: [
            "users.view",
            "models.view", "models.upload", "models.visibility",
            "contacts.view", "contacts.edit",
            "analytics.view",
            "reports.view",
        ],
        color: "bg-blue-500/10 text-blue-500",
    },
    viewer: {
        name: "Viewer",
        description: "Read-only access to view data",
        permissions: [
            "users.view",
            "models.view",
            "contacts.view",
            "analytics.view",
        ],
        color: "bg-gray-500/10 text-gray-500",
    },
};

export interface AdminUserRole {
    id: string;
    email: string;
    role: Role;
    assignedBy: string;
    assignedAt: Date;
}

/**
 * Get all admin users with roles
 */
export async function getAdminUsers(): Promise<AdminUserRole[]> {
    try {
        const snapshot = await getDocs(collection(db, "admin_roles"));
        const admins: AdminUserRole[] = [];

        snapshot.forEach((doc) => {
            const data = doc.data();
            admins.push({
                id: doc.id,
                email: data.email,
                role: data.role,
                assignedBy: data.assignedBy,
                assignedAt: data.assignedAt?.toDate() || new Date(),
            });
        });

        return admins;
    } catch (error) {
        console.error("Failed to get admin users:", error);
        return [];
    }
}

/**
 * Assign a role to a user
 */
export async function assignRole(
    userId: string,
    email: string,
    role: Role,
    assignedBy: string
): Promise<void> {
    try {
        await setDoc(doc(db, "admin_roles", userId), {
            email,
            role,
            assignedBy,
            assignedAt: new Date(),
        });
    } catch (error) {
        console.error("Failed to assign role:", error);
        throw error;
    }
}

/**
 * Update a user's role
 */
export async function updateRole(userId: string, role: Role): Promise<void> {
    try {
        await updateDoc(doc(db, "admin_roles", userId), { role });
    } catch (error) {
        console.error("Failed to update role:", error);
        throw error;
    }
}

/**
 * Remove a user's admin role
 */
export async function removeRole(userId: string): Promise<void> {
    try {
        await deleteDoc(doc(db, "admin_roles", userId));
    } catch (error) {
        console.error("Failed to remove role:", error);
        throw error;
    }
}

/**
 * Get a user's role
 */
export async function getUserRole(userId: string): Promise<Role | null> {
    try {
        const docSnap = await getDoc(doc(db, "admin_roles", userId));
        if (docSnap.exists()) {
            return docSnap.data().role as Role;
        }
        return null;
    } catch (error) {
        console.error("Failed to get user role:", error);
        return null;
    }
}

/**
 * Check if user has a specific permission
 */
export function hasPermission(role: Role, permission: Permission): boolean {
    return ROLE_DEFINITIONS[role]?.permissions.includes(permission) || false;
}

/**
 * Get all permissions for a role
 */
export function getRolePermissions(role: Role): Permission[] {
    return ROLE_DEFINITIONS[role]?.permissions || [];
}
