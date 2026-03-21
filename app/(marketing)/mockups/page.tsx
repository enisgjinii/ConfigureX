"use client";

import { ModelUvUploader } from "@/components/viewer/model-uv-uploader";

export default function MockupsPage() {
  return (
    <div className="min-h-screen pt-24 md:pt-28 pb-12 bg-background">
      <div className="max-w-6xl mx-auto px-4">
        <h1 className="text-3xl md:text-4xl font-bold mb-2">Upload 3D Model & Preview UV Map</h1>
        <p className="text-muted-foreground mb-6">
          Upload a model file and view its UV map. Nothing more.
        </p>

        <ModelUvUploader />
      </div>
    </div>
  );
}
