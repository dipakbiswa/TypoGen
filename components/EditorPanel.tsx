"use client";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Type, Palette, Settings, Maximize2, Minimize2, X } from "lucide-react";
import { useState, useEffect, useCallback } from "react";

export interface VideoConfig {
  selectedTemplate: string;
  text: string;
  bgColor: string;
  textColor: string;
  width: number;
  height: number;
  durationInFrames: number;
}

interface EditorPanelProps {
  config: VideoConfig;
  onChange: (updates: Partial<VideoConfig>) => void;
  /** Pass your Remotion <Player /> or preview JSX here */
  previewSlot?: React.ReactNode;
}

// ─── Resolution aspect ratio helper ──────────────────────────────────────────
function getPreviewDimensions(
  width: number,
  height: number,
  maxW: number,
  maxH: number,
): { w: number; h: number } {
  const aspect = width / height;
  let w = maxW;
  let h = w / aspect;
  if (h > maxH) {
    h = maxH;
    w = h * aspect;
  }
  return { w: Math.round(w), h: Math.round(h) };
}

// ─── Color swatch ─────────────────────────────────────────────────────────────
const ColorSwatch: React.FC<{
  colors: string[];
  currentColor: string;
  onChange: (color: string) => void;
}> = ({ colors, currentColor, onChange }) => (
  <div className="flex flex-wrap gap-2">
    {colors.map((color) => (
      <button
        key={color}
        onClick={() => onChange(color)}
        className="w-7 h-7 rounded-md border-2 transition-all hover:scale-110"
        style={{
          backgroundColor: color,
          borderColor:
            currentColor === color ? "hsl(var(--primary))" : "transparent",
          boxShadow:
            currentColor === color ? "0 0 0 1px hsl(var(--primary))" : "none",
        }}
        title={color}
      />
    ))}
  </div>
);

const BG_PRESETS = [
  "#0a0a0a",
  "#0f0f23",
  "#1a0a00",
  "#001a0f",
  "#0a001a",
  "#1a1a00",
  "#ffffff",
  "#f0f0f0",
  "#1c1917",
  "#0c1445",
  "#0d1b2a",
  "#1a1a2e",
];

const TEXT_PRESETS = [
  "#ffffff",
  "#f5f5f5",
  "#eeff41",
  "#ff6b35",
  "#00ff87",
  "#60efff",
  "#ff61a6",
  "#ffd700",
  "#c8fb50",
  "#ff4444",
  "#44aaff",
  "#aa44ff",
];

const RESOLUTION_OPTIONS = [
  { label: "Portrait 9:16", sublabel: "1080×1920", width: 1080, height: 1920 },
  { label: "Square 1:1", sublabel: "1080×1080", width: 1080, height: 1080 },
  { label: "Landscape 16:9", sublabel: "1920×1080", width: 1920, height: 1080 },
  { label: "Story 4:5", sublabel: "1080×1350", width: 1080, height: 1350 },
];

// ─── Aspect ratio preview pill ────────────────────────────────────────────────
const AspectPreview: React.FC<{
  width: number;
  height: number;
  active: boolean;
}> = ({ width, height, active }) => {
  const MAX = 28;
  const aspect = width / height;
  let w: number, h: number;
  if (aspect >= 1) {
    w = MAX;
    h = Math.round(MAX / aspect);
  } else {
    h = MAX;
    w = Math.round(MAX * aspect);
  }
  return (
    <div
      className="rounded-sm border-2 transition-colors shrink-0"
      style={{
        width: w,
        height: h,
        borderColor: active ? "hsl(var(--primary))" : "hsl(var(--border))",
        backgroundColor: active
          ? "hsl(var(--primary) / 0.15)"
          : "hsl(var(--secondary))",
      }}
    />
  );
};

// ─── Maximized overlay ────────────────────────────────────────────────────────
const MaximizedPreview: React.FC<{
  config: VideoConfig;
  previewSlot?: React.ReactNode;
  onClose: () => void;
}> = ({ config, previewSlot, onClose }) => {
  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const aspect = config.width / config.height;
  // Fill 90% of the viewport while respecting aspect ratio
  const vw = window.innerWidth * 0.9;
  const vh = window.innerHeight * 0.9;
  const { w, h } = getPreviewDimensions(config.width, config.height, vw, vh);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative rounded-xl overflow-hidden shadow-2xl ring-1 ring-white/10"
        style={{ width: w, height: h }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Aspect-ratio container for the preview slot */}
        <div
          className="w-full h-full bg-black"
          style={{ aspectRatio: `${config.width} / ${config.height}` }}
        >
          {previewSlot ?? (
            <div
              className="w-full h-full flex items-center justify-center text-white/30 text-sm"
              style={{ backgroundColor: config.bgColor }}
            >
              Preview not provided
            </div>
          )}
        </div>

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/60 hover:bg-black/90 flex items-center justify-center text-white transition-colors border border-white/10"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Resolution badge */}
        <div className="absolute bottom-3 left-3 px-2 py-1 rounded-md bg-black/60 text-white/60 text-xs font-mono border border-white/10">
          {config.width} × {config.height}
        </div>
      </div>
    </div>
  );
};

// ─── Preview box (inline, in panel) ──────────────────────────────────────────
const InlinePreview: React.FC<{
  config: VideoConfig;
  previewSlot?: React.ReactNode;
  onMaximize: () => void;
}> = ({ config, previewSlot, onMaximize }) => {
  // Container is ~full panel width minus padding = ~300px max, max height 220px
  const { w, h } = getPreviewDimensions(config.width, config.height, 300, 220);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Preview
        </Label>
        <button
          onClick={onMaximize}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded-md hover:bg-secondary"
        >
          <Maximize2 className="w-3 h-3" />
          Expand
        </button>
      </div>

      {/* Centered preview with correct aspect */}
      <div className="flex items-center justify-center rounded-lg bg-black/40 border border-border/50 p-3 min-h-[80px]">
        <div
          className="relative overflow-hidden rounded-md shadow-lg ring-1 ring-white/10"
          style={{ width: w, height: h }}
        >
          <div
            className="w-full h-full"
            style={{ backgroundColor: config.bgColor }}
          >
            {previewSlot ?? (
              <div
                className="w-full h-full flex items-center justify-center text-[10px]"
                style={{ color: config.textColor, opacity: 0.4 }}
              >
                {config.width} × {config.height}
              </div>
            )}
          </div>

          {/* Maximize icon overlay */}
          <button
            onClick={onMaximize}
            className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black/40 rounded-md"
          >
            <Maximize2 className="w-6 h-6 text-white drop-shadow" />
          </button>
        </div>
      </div>

      {/* Resolution info below preview */}
      <p className="text-center text-[10px] font-mono text-muted-foreground">
        {config.width} × {config.height} &nbsp;·&nbsp;{" "}
        {(config.width / config.height).toFixed(2)} ratio
      </p>
    </div>
  );
};

// ─── Main EditorPanel ─────────────────────────────────────────────────────────
export const EditorPanel: React.FC<EditorPanelProps> = ({
  config,
  onChange,
  previewSlot,
}) => {
  const [maximized, setMaximized] = useState(false);
  const durationSecs = (config.durationInFrames / 30).toFixed(1);

  const handleMaximize = useCallback(() => setMaximized(true), []);
  const handleMinimize = useCallback(() => setMaximized(false), []);

  return (
    <>
      {/* ── Maximized overlay ── */}
      {maximized && (
        <MaximizedPreview
          config={config}
          previewSlot={previewSlot}
          onClose={handleMinimize}
        />
      )}

      <div className="space-y-1">
        {/* ── Inline preview (always visible at top) ── */}
        <div className="px-0 pb-3">
          <InlinePreview
            config={config}
            previewSlot={previewSlot}
            onMaximize={handleMaximize}
          />
        </div>

        <Tabs defaultValue="text" className="w-full">
          <TabsList className="w-full grid grid-cols-3 h-9 bg-secondary/50">
            <TabsTrigger
              value="text"
              className="text-xs gap-1.5 data-[state=active]:bg-background"
            >
              <Type className="w-3 h-3" />
              Text
            </TabsTrigger>
            <TabsTrigger
              value="style"
              className="text-xs gap-1.5 data-[state=active]:bg-background"
            >
              <Palette className="w-3 h-3" />
              Style
            </TabsTrigger>
            <TabsTrigger
              value="settings"
              className="text-xs gap-1.5 data-[state=active]:bg-background"
            >
              <Settings className="w-3 h-3" />
              Export
            </TabsTrigger>
          </TabsList>

          {/* TEXT TAB */}
          <TabsContent value="text" className="mt-4 space-y-5">
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Video Text
              </Label>
              <textarea
                value={config.text}
                onChange={(e) => onChange({ text: e.target.value })}
                placeholder="Enter your message..."
                rows={4}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-none leading-relaxed"
              />
              <p className="text-xs text-muted-foreground font-mono">
                {config.text.length} chars ·{" "}
                {config.text.split(/\s+/).filter(Boolean).length} words
              </p>
            </div>

            <div className="p-3 rounded-lg bg-secondary/30 border border-border/50 space-y-1">
              <p className="text-xs font-medium text-muted-foreground">
                💡 Tips
              </p>
              <ul className="text-xs text-muted-foreground space-y-0.5 list-disc list-inside">
                <li>Keep text short for maximum impact</li>
                <li>3–8 words work best for kinetic style</li>
                <li>Use line breaks for dramatic pauses</li>
              </ul>
            </div>
          </TabsContent>

          {/* STYLE TAB */}
          <TabsContent value="style" className="mt-4 space-y-6">
            {/* Background */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Background
                </Label>
                <div className="flex items-center gap-2">
                  <div
                    className="w-5 h-5 rounded border border-border"
                    style={{ backgroundColor: config.bgColor }}
                  />
                  <Input
                    value={config.bgColor}
                    onChange={(e) => onChange({ bgColor: e.target.value })}
                    className="h-7 w-24 text-xs font-mono"
                    placeholder="#000000"
                  />
                </div>
              </div>
              <ColorSwatch
                colors={BG_PRESETS}
                currentColor={config.bgColor}
                onChange={(color) => onChange({ bgColor: color })}
              />
              <input
                type="color"
                value={config.bgColor}
                onChange={(e) => onChange({ bgColor: e.target.value })}
                className="w-full h-8 rounded cursor-pointer border border-border bg-transparent"
              />
            </div>

            <div className="border-t border-border/50" />

            {/* Text Color */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Text Color
                </Label>
                <div className="flex items-center gap-2">
                  <div
                    className="w-5 h-5 rounded border border-border"
                    style={{ backgroundColor: config.textColor }}
                  />
                  <Input
                    value={config.textColor}
                    onChange={(e) => onChange({ textColor: e.target.value })}
                    className="h-7 w-24 text-xs font-mono"
                    placeholder="#ffffff"
                  />
                </div>
              </div>
              <ColorSwatch
                colors={TEXT_PRESETS}
                currentColor={config.textColor}
                onChange={(color) => onChange({ textColor: color })}
              />
              <input
                type="color"
                value={config.textColor}
                onChange={(e) => onChange({ textColor: e.target.value })}
                className="w-full h-8 rounded cursor-pointer border border-border bg-transparent"
              />
            </div>

            {/* Quick combos */}
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Quick Combos
              </Label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { bg: "#0a0a0a", text: "#ffffff", label: "Dark" },
                  { bg: "#ffffff", text: "#0a0a0a", label: "Light" },
                  { bg: "#0f0f23", text: "#eeff41", label: "Neon" },
                  { bg: "#1a0a00", text: "#ff6b35", label: "Fire" },
                  { bg: "#001a0f", text: "#00ff87", label: "Toxic" },
                  { bg: "#0c1445", text: "#60efff", label: "Ice" },
                  { bg: "#1a001a", text: "#ff61a6", label: "Vibe" },
                  { bg: "#1a1a00", text: "#ffd700", label: "Gold" },
                ].map((combo) => (
                  <button
                    key={combo.label}
                    onClick={() =>
                      onChange({ bgColor: combo.bg, textColor: combo.text })
                    }
                    className="flex flex-col items-center gap-1 p-2 rounded-md border border-border hover:border-primary/50 transition-colors"
                    style={{ backgroundColor: combo.bg }}
                  >
                    <div
                      className="w-4 h-4 rounded-sm"
                      style={{ backgroundColor: combo.text }}
                    />
                    <span
                      className="text-[9px] font-mono"
                      style={{ color: combo.text, opacity: 0.8 }}
                    >
                      {combo.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* SETTINGS / EXPORT TAB */}
          <TabsContent value="settings" className="mt-4 space-y-6">
            {/* Resolution */}
            <div className="space-y-3">
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Resolution
              </Label>
              <div className="grid grid-cols-1 gap-2">
                {RESOLUTION_OPTIONS.map((opt) => {
                  const active =
                    config.width === opt.width && config.height === opt.height;
                  return (
                    <button
                      key={opt.label}
                      onClick={() =>
                        onChange({ width: opt.width, height: opt.height })
                      }
                      className={`flex items-center gap-3 p-3 rounded-lg border text-left transition-all ${
                        active
                          ? "border-primary/60 bg-primary/5"
                          : "border-border hover:border-border/80"
                      }`}
                    >
                      {/* Visual aspect ratio thumbnail */}
                      <AspectPreview
                        width={opt.width}
                        height={opt.height}
                        active={active}
                      />
                      <span className="text-xs font-medium flex-1">
                        {opt.label}
                      </span>
                      <span className="text-xs font-mono text-muted-foreground">
                        {opt.sublabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Duration */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Duration
                </Label>
                <span className="text-xs font-mono text-primary">
                  {durationSecs}s ({config.durationInFrames} frames)
                </span>
              </div>
              <Slider
                min={60}
                max={300}
                step={15}
                value={[config.durationInFrames]}
                onValueChange={([val]) => onChange({ durationInFrames: val })}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground font-mono">
                <span>2s</span>
                <span>5s</span>
                <span>10s</span>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-secondary/30 border border-border/50 space-y-1">
              <p className="text-xs font-medium text-muted-foreground">
                📦 Export Info
              </p>
              <div className="text-xs text-muted-foreground space-y-1 font-mono">
                <div className="flex justify-between">
                  <span>Format</span>
                  <span className="text-foreground">H.264 MP4</span>
                </div>
                <div className="flex justify-between">
                  <span>FPS</span>
                  <span className="text-foreground">30</span>
                </div>
                <div className="flex justify-between">
                  <span>Size</span>
                  <span className="text-foreground">
                    {config.width}×{config.height}
                  </span>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
};
