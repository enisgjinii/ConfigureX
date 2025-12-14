"use client";

import { useState } from "react";
import { AdminHeader } from "@/components/admin/admin-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { DielineRenderer } from "@/components/packaging/dieline-renderer";
import { Download, Box, Printer } from "lucide-react";

export default function PackagingStudioPage() {
  const [dimensions, setDimensions] = useState({
    width: 100,
    height: 150,
    depth: 50,
  });

  return (
    <div className="space-y-6 h-[calc(100vh-100px)] flex flex-col">
      <AdminHeader
        title="Packaging Studio"
        description="Design custom packaging die-lines and mockups."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 min-h-0">
        {/* Left Control Panel */}
        <Card className="lg:col-span-3 h-full flex flex-col border-border/60 shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Box className="w-5 h-5 text-primary" />
              Box Properties
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-8 flex-1">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <Label>Width (mm)</Label>
                  <span className="text-xs text-muted-foreground">
                    {dimensions.width}mm
                  </span>
                </div>
                <Slider
                  value={[dimensions.width]}
                  min={20}
                  max={300}
                  step={1}
                  onValueChange={(v: number[]) =>
                    setDimensions((prev) => ({ ...prev, width: v[0] }))
                  }
                />
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <Label>Height (mm)</Label>
                  <span className="text-xs text-muted-foreground">
                    {dimensions.height}mm
                  </span>
                </div>
                <Slider
                  value={[dimensions.height]}
                  min={20}
                  max={400}
                  step={1}
                  onValueChange={(v: number[]) =>
                    setDimensions((prev) => ({ ...prev, height: v[0] }))
                  }
                />
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <Label>Depth (mm)</Label>
                  <span className="text-xs text-muted-foreground">
                    {dimensions.depth}mm
                  </span>
                </div>
                <Slider
                  value={[dimensions.depth]}
                  min={20}
                  max={200}
                  step={1}
                  onValueChange={(v: number[]) =>
                    setDimensions((prev) => ({ ...prev, depth: v[0] }))
                  }
                />
              </div>
            </div>

            <div className="pt-4 border-t border-border">
              <Button className="w-full gap-2" variant="outline">
                <Printer className="w-4 h-4" />
                Export PDF (Die-line)
              </Button>
              <p className="text-xs text-muted-foreground mt-2 text-center">
                Export available in Pro Plan
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Main Viewport */}
        <Card className="lg:col-span-9 h-full flex flex-col overflow-hidden border-border/60 shadow-md bg-muted/20">
          <div className="flex-1 p-6 flex items-center justify-center overflow-auto">
            <DielineRenderer
              width={dimensions.width}
              height={dimensions.height}
              depth={dimensions.depth}
            />
          </div>
          <div className="p-4 bg-background border-t flex justify-between items-center text-sm text-muted-foreground">
            <span>View: Flat Die-line (Pre-fold)</span>
            <div className="flex gap-2">
              <span className="flex items-center gap-1">
                <span className="w-3 h-0.5 bg-black inline-block" /> Cut Line
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-0.5 border-t border-red-500 border-dashed inline-block" />{" "}
                Fold Line
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
