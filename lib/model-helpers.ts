
// Helper to parse model data
import type { ModelData, MaterialOption, SafeArea, TextOption } from "./firestore"

export function parseModelData(model: ModelData) {
    return {
        ...model,
        materials: JSON.parse(model.materials || "[]") as MaterialOption[],
        safeAreas: JSON.parse(model.safeAreas || "[]") as SafeArea[],
        textOptions: JSON.parse(model.textOptions || "[]") as TextOption[],
    }
}
