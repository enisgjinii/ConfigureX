"use client";

import { ModelUvUploader } from "@/components/viewer/model-uv-uploader";

export default function AITextureEditorPage() {
  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">AI Texture Editor</h1>
        <p className="text-muted-foreground mb-6">
          Upload a 3D model, extract its UV map, prompt an AI texture, and apply it live on the model.
        </p>

        <ModelUvUploader />
      </div>
    </div>
  );
}
