import { useEffect, useMemo, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firestore";

export interface SavedDesign {
  id: string;
  name: string;
  description?: string;
  folder?: string;
  modelUrl: string;
  modelName: string;
  extension: string;
  modelStoragePath?: string;
  thumbnail?: string;
  sessionData: any;
  sortIndex?: number;
  createdAt: number;
  updatedAt: number;
}

const STORAGE_PREFIX = "studio_saved_designs_";

function getStorageKey(userId: string | null) {
  return `${STORAGE_PREFIX}${userId || "anonymous"}`;
}

export function useSavedDesigns(userId: string | null) {
  const storageKey = useMemo(() => getStorageKey(userId), [userId]);
  const [designs, setDesigns] = useState<SavedDesign[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) {
        setDesigns([]);
        return;
      }
      const parsed = JSON.parse(raw) as SavedDesign[];
      setDesigns(parsed || []);
    } catch (err) {
      console.error("Failed to load saved designs:", err);
      setDesigns([]);
    }
  }, [storageKey]);

  useEffect(() => {
    if (!userId || userId === "anonymous") return;

    const q = query(collection(db, "designs"), where("userId", "==", userId));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const next = snapshot.docs.map((d) => {
          const data: any = d.data();
          const createdAt = data.createdAt?.toMillis
            ? data.createdAt.toMillis()
            : data.createdAt || Date.now();
          const updatedAt = data.updatedAt?.toMillis
            ? data.updatedAt.toMillis()
            : data.updatedAt || Date.now();

          return {
            id: d.id,
            name: data.name,
            description: data.description,
            folder: data.folder,
            modelUrl: data.modelUrl,
            modelName: data.modelName,
            extension: data.extension,
            modelStoragePath: data.modelStoragePath,
            thumbnail: data.thumbnail,
            sessionData: data.sessionData,
            sortIndex:
              typeof data.sortIndex === "number" ? data.sortIndex : undefined,
            createdAt,
            updatedAt,
          } as SavedDesign;
        });

        // Sort by custom order when available, fallback to updatedAt desc
        next.sort((a, b) => {
          const aSort = typeof a.sortIndex === "number" ? a.sortIndex : -a.updatedAt;
          const bSort = typeof b.sortIndex === "number" ? b.sortIndex : -b.updatedAt;
          return aSort - bSort;
        });
        setDesigns(next);
        localStorage.setItem(storageKey, JSON.stringify(next));
      },
      (error) => {
        console.error("Failed to sync saved designs:", error);
      },
    );

    return () => unsub();
  }, [userId, storageKey]);

  const persist = (next: SavedDesign[]) => {
    setDesigns(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch (err) {
      console.error("Failed to persist saved designs:", err);
    }
  };

  const upsertDesign = async (
    design: Omit<SavedDesign, "id" | "createdAt" | "updatedAt"> & {
      id?: string;
    },
  ) => {
    const now = Date.now();
    const existing = design.id ? designs.find((d) => d.id === design.id) : undefined;
    const currentSortMin = designs.length
      ? Math.min(
          ...designs.map((d) => (typeof d.sortIndex === "number" ? d.sortIndex : -d.updatedAt)),
        )
      : 0;

    const saved: SavedDesign = {
      id: existing?.id || (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2)),
      createdAt: existing?.createdAt || now,
      updatedAt: now,
      sortIndex:
        existing?.sortIndex ??
        (typeof design.sortIndex === "number" ? design.sortIndex : currentSortMin - 1),
      ...design,
    } as SavedDesign;

    // Firestore sync first to obtain canonical ID, then persist locally
    if (userId && userId !== "anonymous") {
      try {
        if (existing?.id) {
          await updateDoc(doc(db, "designs", existing.id), {
            name: saved.name,
            description: saved.description || null,
            folder: saved.folder || null,
            modelUrl: saved.modelUrl,
            modelName: saved.modelName,
            extension: saved.extension,
            modelStoragePath: saved.modelStoragePath || null,
            thumbnail: saved.thumbnail || null,
            sessionData: saved.sessionData,
            sortIndex: typeof saved.sortIndex === "number" ? saved.sortIndex : null,
            updatedAt: serverTimestamp(),
          });
        } else {
          const docRef = await addDoc(collection(db, "designs"), {
            userId,
            name: saved.name,
            description: saved.description || null,
            folder: saved.folder || null,
            modelUrl: saved.modelUrl,
            modelName: saved.modelName,
            extension: saved.extension,
            modelStoragePath: saved.modelStoragePath || null,
            thumbnail: saved.thumbnail || null,
            sessionData: saved.sessionData,
            sortIndex: typeof saved.sortIndex === "number" ? saved.sortIndex : null,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          saved.id = docRef.id;
        }
      } catch (err) {
        console.error("Failed to sync design:", err);
        // proceed to persist locally even if remote sync fails
      }
    }

    const next = existing ? designs.map((d) => (d.id === (existing.id || saved.id) ? saved : d)) : [saved, ...designs];
    persist(next);
    return saved;
  };

  const deleteDesign = async (id: string) => {
    persist(designs.filter((d) => d.id !== id));
    if (userId && userId !== "anonymous") {
      try {
        await deleteDoc(doc(db, "designs", id));
      } catch (err) {
        console.error("Failed to delete design:", err);
      }
    }
  };

  const duplicateDesign = async (id: string) => {
    const target = designs.find((d) => d.id === id);
    if (!target) return;

    const now = Date.now();
    const currentSortMin = designs.length
      ? Math.min(
          ...designs.map((d) =>
            typeof d.sortIndex === "number" ? d.sortIndex : -d.updatedAt,
          ),
        )
      : 0;
    const copy: SavedDesign = {
      ...target,
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2),
      name: `${target.name} (Copy)`,
      createdAt: now,
      updatedAt: now,
      sortIndex: currentSortMin - 1,
    };

    persist([copy, ...designs]);

    if (userId && userId !== "anonymous") {
      try {
        await addDoc(collection(db, "designs"), {
          userId,
          name: copy.name,
          description: copy.description || null,
          folder: copy.folder || null,
          modelUrl: copy.modelUrl,
          modelName: copy.modelName,
          extension: copy.extension,
          thumbnail: copy.thumbnail || null,
          sessionData: copy.sessionData,
          sortIndex:
            typeof copy.sortIndex === "number" ? copy.sortIndex : null,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        console.error("Failed to duplicate design:", err);
      }
    }
  };

  const renameDesign = async (id: string, updates: { name: string; description?: string; folder?: string }) => {
    const next = designs.map((d) =>
      d.id === id
        ? {
            ...d,
            name: updates.name,
            description: updates.description,
            folder: updates.folder,
            updatedAt: Date.now(),
          }
        : d,
    );
    persist(next);

      if (userId && userId !== "anonymous") {
        try {
          await updateDoc(doc(db, "designs", id), {
            name: updates.name,
            description: updates.description || null,
            folder: updates.folder || null,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          console.error("Failed to rename design:", err);
        }
      }
  };

  const reorderDesigns = async (folder: string, orderedIds: string[]) => {
    const orderMap = new Map(orderedIds.map((id, index) => [id, index]));
    const next = designs.map((design) => {
      const designFolder = design.folder?.trim() || "Uncategorized";
      if (designFolder !== folder) return design;
      const order = orderMap.get(design.id);
      if (order === undefined) return design;
      return { ...design, sortIndex: order, updatedAt: Date.now() };
    });

    persist(next);

    if (userId && userId !== "anonymous") {
      try {
        await Promise.all(
          orderedIds.map((id, index) =>
            updateDoc(doc(db, "designs", id), {
              sortIndex: index,
              updatedAt: serverTimestamp(),
            }),
          ),
        );
      } catch (err) {
        console.error("Failed to reorder designs:", err);
      }
    }
  };

  return {
    designs,
    upsertDesign,
    deleteDesign,
    duplicateDesign,
    renameDesign,
    reorderDesigns,
  };
}
