"use client";

import { FadeIn } from "@/components/ui/motion-wrapper";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const URLS = [
    "https://besu-customs.vercel.app",
    "https://poster-configurator.vercel.app",
    "https://project-mimic-nine.vercel.app",
    "https://roomi-space-v3.vercel.app",
    "https://3d-wearing-configurator.vercel.app",
    "https://3d-jewelry-configurator.vercel.app",
    "https://cuban-chain-customizer.vercel.app/",
    "https://box-customization-tool.vercel.app",
    "https://svg-to-3d-one.vercel.app",
    "https://diva-sofa-3d.vercel.app/",
    "https://pergola-beige.vercel.app/",
    "https://tooth-dental.vercel.app/",
    "https://v0-3d-model-texture-upload.vercel.app/",
    "https://3d-solar-planner-web-app.vercel.app/",
    "https://virtual-room-designer.vercel.app/",
    "https://for-dive-pro-pre-final.vercel.app/",
    "https://ar-js-prototype.vercel.app/",
    "https://ac-configurator.vercel.app/",
    "https://thread-craft-one.vercel.app/config",
    "https://design-your-cap.vercel.app/",
    "https://3d-text-ufc-generator.vercel.app/",
    "https://baresha-web.vercel.app/",
    "https://v0-30-70-split-layout.vercel.app/",
];

export default function IframeShowcase() {
    return (
        <div className="min-h-screen bg-background py-12 px-4">
            <FadeIn>
                <h1 className="text-4xl font-bold text-center mb-8">Live Demo Gallery</h1>
            </FadeIn>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {URLS.map((url, idx) => (
                    <Card key={idx} className="overflow-hidden border-primary/10">
                        <CardHeader className="p-2 bg-muted/20">
                            <CardTitle className="text-sm truncate" title={url}>
                                {url}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            <iframe
                                src={url}
                                className="w-full h-64 border-0"
                                loading="lazy"
                                sandbox="allow-scripts allow-same-origin allow-forms"
                            />
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
