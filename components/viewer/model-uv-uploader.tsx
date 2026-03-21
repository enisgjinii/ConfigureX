"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Upload, RefreshCw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { BabylonViewer, BabylonViewerRef } from "@/components/viewer/babylon-viewer";

const getPluginExtension = (fileName: string): string => {
  const ext = fileName.split(".").pop()?.toLowerCase();
  if (!ext) return ".glb";
  if (ext === "gltf") return ".gltf";
  if (ext === "obj") return ".obj";
  if (ext === "stl") return ".stl";
  return ".glb";
};

export function ModelUvUploader() {
  const viewerRef = useRef<BabylonViewerRef>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [modelUrl, setModelUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [pluginExtension, setPluginExtension] = useState<string>(".glb");

  const [uvMapUrl, setUvMapUrl] = useState<string | null>(null);
  const [prompt, setPrompt] = useState("");
  const [isGeneratingUv, setIsGeneratingUv] = useState(false);
  const [isGeneratingTexture, setIsGeneratingTexture] = useState(false);

  const [generatedTextureUrl, setGeneratedTextureUrl] = useState<string | null>(null);
  const [appliedTextureUrl, setAppliedTextureUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const hasModel = useMemo(() => !!modelUrl, [modelUrl]);

  const generateUvMap = async () => {
    if (!viewerRef.current || !hasModel) return;

    setIsGeneratingUv(true);
    setUvMapUrl(null);
    setError(null);

    for (let attempt = 0; attempt < 10; attempt++) {
      const result = viewerRef.current.getModelTextureUrl({ forceGenerate: true });
      if (result && result.startsWith("data:")) {
        setUvMapUrl(result);
        setIsGeneratingUv(false);
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, 350));
    }

    setIsGeneratingUv(false);
    setError("Could not generate UV map from this model.");
  };

  const generateTextureFromPrompt = async () => {
    if (!prompt.trim()) {
      setError("Please enter a prompt.");
      return;
    }
    if (!uvMapUrl) {
      setError("Generate UV map first.");
      return;
    }

    setIsGeneratingTexture(true);
    setError(null);

    try {
      const response = await fetch("/api/ai/texture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompt.trim(), uvMap: uvMapUrl }),
      });

      const data = await response.json();
      if (!response.ok || !data?.success || !data?.textureDataUrl) {
        throw new Error(data?.error || "Texture generation failed.");
      }

      setGeneratedTextureUrl(data.textureDataUrl);
      setAppliedTextureUrl(data.textureDataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Texture generation failed.");
    } finally {
      setIsGeneratingTexture(false);
    }
  };

  const onUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setUvMapUrl(null);
    setGeneratedTextureUrl(null);
    setAppliedTextureUrl(null);

    setFileName(file.name);
    setPluginExtension(getPluginExtension(file.name));

    setModelUrl((currentUrl) => {
      if (currentUrl?.startsWith("blob:")) URL.revokeObjectURL(currentUrl);
      return URL.createObjectURL(file);
    });
  };

  useEffect(() => {
    if (!hasModel) return;
    const timer = setTimeout(() => {
      generateUvMap();
    }, 900);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modelUrl]);

  useEffect(() => {
    if (!modelUrl || !viewerRef.current) return;

    let attempts = 0;
    const timer = setInterval(() => {
      attempts += 1;
      viewerRef.current?.setDoubleSided(true);
      if (attempts >= 10) clearInterval(timer);
    }, 300);

    return () => clearInterval(timer);
  }, [modelUrl, appliedTextureUrl]);

  useEffect(() => {
    return () => {
      if (modelUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(modelUrl);
      }
    };
  }, [modelUrl]);

  return (
    <div className="space-y-5">
      <Card className="p-5 border-primary/10">
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">1) Upload 3D model</p>
              <p className="text-sm text-muted-foreground">
                Supported: .glb, .gltf, .obj, .stl
              </p>
              {fileName && <p className="text-xs text-primary mt-1">{fileName}</p>}
            </div>

            <div className="flex gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".glb,.gltf,.obj,.stl,model/gltf-binary,model/gltf+json"
                className="hidden"
                aria-label="Upload 3D model file"
                onChange={onUpload}
              />
              <Button onClick={() => fileInputRef.current?.click()}>
                <Upload className="w-4 h-4 mr-2" /> Upload Model
              </Button>
              <Button
                variant="outline"
                onClick={generateUvMap}
                disabled={!hasModel || isGeneratingUv}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${isGeneratingUv ? "animate-spin" : ""}`} />
                {isGeneratingUv ? "Getting UV..." : "Refresh UV"}
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <p className="font-semibold">2) Prompt AI texture generation</p>
            <div className="flex flex-col sm:flex-row gap-2">
              <Input
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Example: premium matte black with subtle gold grain"
              />
              <Button
                onClick={generateTextureFromPrompt}
                disabled={!hasModel || !uvMapUrl || isGeneratingTexture}
              >
                <Sparkles className="w-4 h-4 mr-2" />
                {isGeneratingTexture ? "Generating Texture..." : "Generate + Apply"}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              UV is extracted internally and sent to AI. Resulting texture is applied directly to the model.
            </p>
          </div>

          {hasModel && (
            <p className="text-xs text-muted-foreground">
              UV extraction status: {isGeneratingUv ? "processing..." : uvMapUrl ? "ready" : "not ready"}
            </p>
          )}

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
      </Card>

      <div className="grid lg:grid-cols-2 gap-5">
        <Card className="h-[420px] overflow-hidden border-primary/10 lg:col-span-1 p-3">
          {generatedTextureUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={generatedTextureUrl}
              alt="Generated Texture"
              className="w-full h-full object-cover rounded-md"
            />
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-sm text-muted-foreground gap-2">
              <Sparkles className="w-5 h-5" />
              AI texture preview appears here.
            </div>
          )}
        </Card>

        <Card className="h-[420px] overflow-hidden border-primary/10 lg:col-span-1">
          {modelUrl ? (
            <BabylonViewer
              ref={viewerRef}
              modelUrl={modelUrl}
              pluginExtension={pluginExtension}
              className="w-full h-full"
              autoRotate
              textureUrl={appliedTextureUrl || undefined}
            />
          ) : (
            <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
              Upload a model to preview it in 3D.
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
