import { create } from "zustand";
import type { AppwriteModel } from "./appwrite";

interface ConfiguratorState {
  // Current model
  model: AppwriteModel | null;
  setModel: (model: AppwriteModel | null) => void;

  // Selected materials/colors per mesh
  selectedMaterials: Record<string, { colorId?: string; textureId?: string }>;
  setMaterialColor: (meshName: string, colorId: string) => void;
  setMaterialTexture: (meshName: string, textureId: string) => void;

  // Text engraving
  engravingText: string;
  setEngravingText: (text: string) => void;

  // Camera
  cameraPosition: { x: number; y: number; z: number };
  setCameraPosition: (pos: { x: number; y: number; z: number }) => void;

  // UI state
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;

  // Reset
  resetConfiguration: () => void;
}

export const useConfiguratorStore = create<ConfiguratorState>((set) => ({
  model: null,
  setModel: (model) => set({ model }),

  selectedMaterials: {},
  setMaterialColor: (meshName, colorId) =>
    set((state) => ({
      selectedMaterials: {
        ...state.selectedMaterials,
        [meshName]: { ...state.selectedMaterials[meshName], colorId },
      },
    })),
  setMaterialTexture: (meshName, textureId) =>
    set((state) => ({
      selectedMaterials: {
        ...state.selectedMaterials,
        [meshName]: { ...state.selectedMaterials[meshName], textureId },
      },
    })),

  engravingText: "",
  setEngravingText: (text) => set({ engravingText: text }),

  cameraPosition: { x: 0, y: 1, z: 5 },
  setCameraPosition: (pos) => set({ cameraPosition: pos }),

  isLoading: false,
  setIsLoading: (loading) => set({ isLoading: loading }),

  resetConfiguration: () =>
    set({
      selectedMaterials: {},
      engravingText: "",
      cameraPosition: { x: 0, y: 1, z: 5 },
    }),
}));

// Admin store
interface AdminState {
  clients: any[];
  models: any[];
  selectedClient: string | null;
  setClients: (clients: any[]) => void;
  setModels: (models: any[]) => void;
  setSelectedClient: (clientId: string | null) => void;
}

export const useAdminStore = create<AdminState>((set) => ({
  clients: [],
  models: [],
  selectedClient: null,
  setClients: (clients) => set({ clients }),
  setModels: (models) => set({ models }),
  setSelectedClient: (clientId) => set({ selectedClient: clientId }),
}));
