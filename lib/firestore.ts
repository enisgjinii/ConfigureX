import { db } from "./firebase";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";

// Export db for use in other files
export { db };

/**
 * Get Firebase Admin Firestore instance (server-side only)
 * Initializes Firebase Admin SDK if not already initialized
 */
export async function getFirestoreAdmin() {
  const admin = await import('firebase-admin');
  
  if (!admin.apps.length) {
    const clientEmail = process.env.FIREBASE_ADMIN_EMAIL || '';
    const projectId = clientEmail.split('@')[1]?.split('.')[0] || '';
    
    admin.initializeApp({
      credential: admin.credential.cert({
        project_id: projectId,
        client_email: clientEmail,
        private_key: process.env.FIREBASE_ADMIN_KEY?.replace(/\\n/g, '\n'),
      }),
    });
  }
  
  return admin.firestore();
}

export interface ColorOption {
  id: string;
  name: string;
  hex: string;
}

export interface TextureOption {
  id: string;
  name: string;
  fileId: string;
  fileUrl: string;
}

export interface MaterialOption {
  id: string;
  name: string;
  meshName: string;
  colors: ColorOption[];
  textures: TextureOption[];
}

export interface SafeArea {
  id: string;
  name: string;
  meshName: string;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export interface TextOption {
  id: string;
  fontFamily: string;
  maxLength: number;
  defaultText: string;
}

export interface ClientData {
  id?: string;
  name: string;
  email: string;
  themeColor: string;
  subscriptionPlan: "basic" | "pro" | "business";
  userId: string;
  createdAt?: any;
}

export interface ModelData {
  id?: string;
  clientId: string;
  name: string;
  fileId?: string; // Optional since we aren't using storage
  fileUrl?: string;
  materials: string; // JSON string
  safeAreas: string; // JSON string
  textOptions: string; // JSON string
  createdAt?: any;
}

export const firestoreService = {
  // --- Clients ---

  async createClient(data: Omit<ClientData, "id" | "createdAt">) {
    const docRef = await addDoc(collection(db, "clients"), {
      ...data,
      createdAt: serverTimestamp(),
    });
    return { id: docRef.id, ...data };
  },

  async getClients(userId: string) {
    const q = query(collection(db, "clients"), where("userId", "==", userId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(
      (doc) => ({ id: doc.id, ...doc.data() }) as ClientData,
    );
  },

  async getClient(clientId: string) {
    const docRef = await getDoc(doc(db, "clients", clientId));
    if (!docRef.exists()) return null;
    return { id: docRef.id, ...docRef.data() } as ClientData;
  },

  async deleteClient(clientId: string) {
    await deleteDoc(doc(db, "clients", clientId));
  },

  // --- Models ---

  async createModel(data: Omit<ModelData, "id" | "createdAt">) {
    const docRef = await addDoc(collection(db, "models"), {
      ...data,
      createdAt: serverTimestamp(),
    });
    return { id: docRef.id, ...data };
  },

  async getModels() {
    // In a real app we might filter this? Or maybe get all for the dashboard stats.
    const snapshot = await getDocs(collection(db, "models"));
    return snapshot.docs.map(
      (doc) => ({ id: doc.id, ...doc.data() }) as ModelData,
    );
  },

  async getModelsByClientId(clientId: string) {
    const q = query(
      collection(db, "models"),
      where("clientId", "==", clientId),
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(
      (doc) => ({ id: doc.id, ...doc.data() }) as ModelData,
    );
  },

  async updateModel(modelId: string, data: Partial<ModelData>) {
    await updateDoc(doc(db, "models", modelId), data);
  },

  async deleteModel(modelId: string) {
    await deleteDoc(doc(db, "models", modelId));
  },
};
