// Local draft storage utility
const DRAFT_PREFIX = "studio_draft_";

export interface DraftData {
  modelUrl?: string;
  modelName?: string;
  exportSettings?: Record<string, any>;
  timestamp: number;
}

export function saveDraft(projectId: string, data: DraftData) {
  try {
    const key = `${DRAFT_PREFIX}${projectId}`;
    localStorage.setItem(
      key,
      JSON.stringify({
        ...data,
        timestamp: Date.now(),
      })
    );
  } catch (err) {
    console.error("Failed to save draft:", err);
  }
}

export function getDraft(projectId: string): DraftData | null {
  try {
    const key = `${DRAFT_PREFIX}${projectId}`;
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch (err) {
    console.error("Failed to load draft:", err);
    return null;
  }
}

export function deleteDraft(projectId: string) {
  try {
    const key = `${DRAFT_PREFIX}${projectId}`;
    localStorage.removeItem(key);
  } catch (err) {
    console.error("Failed to delete draft:", err);
  }
}

export function getAllDrafts(): Record<string, DraftData> {
  try {
    const drafts: Record<string, DraftData> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(DRAFT_PREFIX)) {
        const projectId = key.replace(DRAFT_PREFIX, "");
        const data = localStorage.getItem(key);
        if (data) {
          drafts[projectId] = JSON.parse(data);
        }
      }
    }
    return drafts;
  } catch (err) {
    console.error("Failed to get all drafts:", err);
    return {};
  }
}
