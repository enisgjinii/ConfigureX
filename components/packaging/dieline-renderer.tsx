"use client";

import React, { useMemo } from "react";

interface DielineRendererProps {
  width: number;
  height: number;
  depth: number;
  strokeColor?: string;
  strokeWidth?: number;
}

export function DielineRenderer({
  width,
  height,
  depth,
  strokeColor = "#000",
  strokeWidth = 1,
}: DielineRendererProps) {
  // Simple Tuck End Box Logic
  // We represent the die-line as a set of SVG paths or polylines.

  const paths = useMemo(() => {
    // Total Canvas Calculation
    // We need enough space for: GlueTab + Left + Front + Right + Back
    // And Flaps top/bottom.

    // Layout (Horizontal):
    // [Glue] [Left] [Front] [Right] [Back]
    // Widths:  15     D       W       D      W
    //
    // Layout (Vertical):
    // [Top Flap]
    // [Main Body (H)]
    // [Bottom Flap]

    const glueTabWidth = 15;
    const dustFlapHeight = width * 0.5 > 30 ? 30 : width * 0.5; // Arbitrary dust flap size
    const tuckFlapHeight = depth * 0.6; // Main top/bottom closure flaps

    // Coordinates
    let cursorX = 0;

    // 1. Glue Tab
    const p1 = { x: cursorX, y: tuckFlapHeight };
    const p2 = { x: cursorX + glueTabWidth, y: tuckFlapHeight }; // Top right of glue tab body
    const p3 = { x: cursorX + glueTabWidth, y: tuckFlapHeight + height }; // Bottom right
    const p4 = { x: cursorX, y: tuckFlapHeight + height - 10 }; // Angled cut
    const p5 = { x: cursorX, y: tuckFlapHeight + 10 }; // Angled cut

    const glueTabPath = `M ${p1.x + 5} ${p1.y + 5} L ${p2.x} ${p2.y} L ${p3.x} ${p3.y} L ${p4.x} ${p4.y} Z`;

    cursorX += glueTabWidth;

    // 2. Left Panel (Depth x Height)
    const leftPanelX = cursorX;
    const dustFlapTopPath = `M ${leftPanelX} ${tuckFlapHeight} L ${leftPanelX} ${tuckFlapHeight - dustFlapHeight} L ${leftPanelX + depth} ${tuckFlapHeight - dustFlapHeight} L ${leftPanelX + depth} ${tuckFlapHeight}`;
    const dustFlapBottomPath = `M ${leftPanelX} ${tuckFlapHeight + height} L ${leftPanelX} ${tuckFlapHeight + height + dustFlapHeight} L ${leftPanelX + depth} ${tuckFlapHeight + height + dustFlapHeight} L ${leftPanelX + depth} ${tuckFlapHeight + height}`;

    cursorX += depth;

    // 3. Front Panel (Width x Height)
    const frontPanelX = cursorX;
    // Top Tuck Flap
    // Complex shape: Base -> Up -> Round corners -> Down
    const topTuckPath = `
      M ${frontPanelX} ${tuckFlapHeight} 
      L ${frontPanelX} ${0 + 15} 
      C ${frontPanelX} 0, ${frontPanelX + width} 0, ${frontPanelX + width} 15
      L ${frontPanelX + width} ${tuckFlapHeight}
    `;
    // Bottom Tuck Flap (Mirrored)
    const totalH = tuckFlapHeight * 2 + height;
    const bottomTuckPath = `
      M ${frontPanelX} ${tuckFlapHeight + height} 
      L ${frontPanelX} ${totalH - 15} 
      C ${frontPanelX} ${totalH}, ${frontPanelX + width} ${totalH}, ${frontPanelX + width} ${totalH - 15}
      L ${frontPanelX + width} ${tuckFlapHeight + height}
    `;

    cursorX += width;

    // 4. Right Panel (Depth x Height)
    const rightPanelX = cursorX;
    const rightDustFlapTopPath = `M ${rightPanelX} ${tuckFlapHeight} L ${rightPanelX} ${tuckFlapHeight - dustFlapHeight} L ${rightPanelX + depth} ${tuckFlapHeight - dustFlapHeight} L ${rightPanelX + depth} ${tuckFlapHeight}`;
    const rightDustFlapBottomPath = `M ${rightPanelX} ${tuckFlapHeight + height} L ${rightPanelX} ${tuckFlapHeight + height + dustFlapHeight} L ${rightPanelX + depth} ${tuckFlapHeight + height + dustFlapHeight} L ${rightPanelX + depth} ${tuckFlapHeight + height}`;

    cursorX += depth;

    // 5. Back Panel (Width x Height)
    const backPanelX = cursorX;
    // Usually simple straight flaps or nothing on back for standard reverse tuck,
    // but for "Straight Tuck End", flaps are on same panel.
    // Let's assume standard Straight Tuck: Flaps on Front and Back?
    // Actually, usually Main Flaps are on Front panel (Top) and Back panel (Bottom) for Reverse Tuck.
    // For simplicity POC, let's put flaps on Front panel (Top) and Front Panel (Bottom) - actually that's not standard.
    // Let's do: Top Flap on Front Panel. Bottom Flap on Front Panel. (Simple box).

    // Main Body Outline (The big rectangle holding everything)
    // We draw the crease lines separately.

    // CREASE LINES (Internal Dashed Lines)
    const creases = [
      // Vertical lines separating panels
      `M ${leftPanelX} ${tuckFlapHeight} L ${leftPanelX} ${tuckFlapHeight + height}`,
      `M ${frontPanelX} ${tuckFlapHeight} L ${frontPanelX} ${tuckFlapHeight + height}`,
      `M ${rightPanelX} ${tuckFlapHeight} L ${rightPanelX} ${tuckFlapHeight + height}`,
      `M ${backPanelX} ${tuckFlapHeight} L ${backPanelX} ${tuckFlapHeight + height}`,

      // Horizontal lines (Top/Bottom scores)
      `M ${leftPanelX} ${tuckFlapHeight} L ${cursorX + width} ${tuckFlapHeight}`, // Top Score
      `M ${leftPanelX} ${tuckFlapHeight + height} L ${cursorX + width} ${tuckFlapHeight + height}`, // Bottom Score
    ];

    // CUT LINES (External Solid Lines)
    const cuts = [
      glueTabPath,
      dustFlapTopPath,
      dustFlapBottomPath,
      topTuckPath,
      bottomTuckPath,
      rightDustFlapTopPath,
      rightDustFlapBottomPath,
      // Back Panel Top/Bottom edges (since no flaps there for this simple version)
      `M ${backPanelX} ${tuckFlapHeight} L ${backPanelX + width} ${tuckFlapHeight}`,
      `M ${backPanelX} ${tuckFlapHeight + height} L ${backPanelX + width} ${tuckFlapHeight + height}`,
      // Right most edge
      `M ${backPanelX + width} ${tuckFlapHeight} L ${backPanelX + width} ${tuckFlapHeight + height}`,
    ];

    return { cuts, creases, totalWidth: cursorX + width, totalHeight: totalH };
  }, [width, height, depth]);

  const viewBox = `-10 -10 ${paths.totalWidth + 20} ${paths.totalHeight + 20}`;

  return (
    <div className="w-full h-full flex items-center justify-center bg-white p-4 rounded-lg border border-border">
      <svg
        width="100%"
        height="100%"
        viewBox={viewBox}
        className="max-h-[600px]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="grid"
            width="10"
            height="10"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 10 0 L 0 0 0 10"
              fill="none"
              stroke="#f0f0f0"
              strokeWidth="0.5"
            />
          </pattern>
        </defs>
        <rect
          x="-10"
          y="-10"
          width={paths.totalWidth + 20}
          height={paths.totalHeight + 20}
          fill="url(#grid)"
        />

        {/* Creases (Dashed Red) */}
        {paths.creases.map((d, i) => (
          <path
            key={`crease-${i}`}
            d={d}
            stroke="red"
            strokeWidth={1}
            strokeDasharray="4 2"
            fill="none"
          />
        ))}

        {/* Cuts (Solid Black) */}
        {paths.cuts.map((d, i) => (
          <path
            key={`cut-${i}`}
            d={d}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            fill="none"
          />
        ))}
      </svg>
    </div>
  );
}
