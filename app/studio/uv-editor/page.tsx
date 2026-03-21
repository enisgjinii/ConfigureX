"use client";

import { ModelUvUploader } from "@/components/viewer/model-uv-uploader";

export default function UVEditorPage() {
  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">UV Map Preview</h1>
        <p className="text-muted-foreground mb-6">
          Upload your 3D model and preview its UV map only.
        </p>

        <ModelUvUploader />
      </div>
    </div>
  );
}
