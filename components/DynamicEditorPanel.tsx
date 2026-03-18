"use client";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Type, Palette, Settings, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import {
  type TemplateDefinition,
  type CustomControl,
  FONT_MAP,
  FONT_LABELS,
} from "@/lib/template-registry";

// ─── Export settings types ───────────────────────────────────────────────
interface ExportSettings {
  width: number;
  height: number;
  durationInFrames: number;
}

interface DynamicEditorPanelProps {
  template: TemplateDefinition;
  inputProps: Record<string, unknown>;
  exportSettings: ExportSettings;
  onPropChange: (key: string, value: unknown) => void;
  onExportChange: (key: string, value: unknown) => void;
}

// ─── Color swatch ────────────────────────────────────────────────────────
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
const COLOR_COMBOS = [
  { bg: "#0a0a0a", text: "#ffffff", label: "Dark" },
  { bg: "#ffffff", text: "#0a0a0a", label: "Light" },
  { bg: "#0f0f23", text: "#eeff41", label: "Neon" },
  { bg: "#1a0a00", text: "#ff6b35", label: "Fire" },
  { bg: "#001a0f", text: "#00ff87", label: "Toxic" },
  { bg: "#0c1445", text: "#60efff", label: "Ice" },
  { bg: "#1a001a", text: "#ff61a6", label: "Vibe" },
  { bg: "#1a1a00", text: "#ffd700", label: "Gold" },
];

const ASPECT_RATIOS = [
  { label: "Portrait", sublabel: "9:16", baseW: 1080, baseH: 1920, shortDim: "w" as const },
  { label: "Square", sublabel: "1:1", baseW: 1080, baseH: 1080, shortDim: "w" as const },
  { label: "Landscape", sublabel: "16:9", baseW: 1920, baseH: 1080, shortDim: "h" as const },
  { label: "Story", sublabel: "4:5", baseW: 1080, baseH: 1350, shortDim: "w" as const },
];

const QUALITY_PRESETS = [
  { label: "480p", shortSide: 480, badge: "SD" },
  { label: "720p", shortSide: 720, badge: "HD" },
  { label: "1080p", shortSide: 1080, badge: "Full HD" },
  { label: "4K", shortSide: 2160, badge: "Ultra HD" },
];

const FONT_WEIGHT_PRESETS = [
  { label: "Thin", value: "300" },
  { label: "Regular", value: "400" },
  { label: "Semi", value: "600" },
  { label: "Bold", value: "700" },
  { label: "Black", value: "900" },
];

const TEXT_TRANSFORM_PRESETS = [
  { label: "Aa", value: "none", title: "Normal" },
  { label: "AA", value: "uppercase", title: "Uppercase" },
  { label: "aa", value: "lowercase", title: "Lowercase" },
];

/** Round to nearest even pixel (H.264 requires even dimensions) */
function evenPx(n: number) { return Math.round(n / 2) * 2; }

/** Compute export width/height from an aspect ratio base + a quality short-side. */
function computeDimensions(ar: typeof ASPECT_RATIOS[0], q: typeof QUALITY_PRESETS[0]) {
  const base = ar.shortDim === "h" ? ar.baseH : ar.baseW;
  const scale = q.shortSide / base;
  return { w: evenPx(ar.baseW * scale), h: evenPx(ar.baseH * scale) };
}

/** Given current width/height, find the closest matching quality preset. */
function guessQuality(ar: typeof ASPECT_RATIOS[0], w: number, h: number): number {
  const shortActual = ar.shortDim === "h" ? h : w;
  let closest = 2;
  let minDelta = Infinity;
  QUALITY_PRESETS.forEach((q, i) => {
    const d = Math.abs(q.shortSide - shortActual);
    if (d < minDelta) { minDelta = d; closest = i; }
  });
  return closest;
}

/** Given current width/height, find the closest aspect ratio. */
function guessAspect(w: number, h: number): number {
  const ratio = w / h;
  let closest = 0;
  let minDelta = Infinity;
  ASPECT_RATIOS.forEach((ar, i) => {
    const d = Math.abs(ar.baseW / ar.baseH - ratio);
    if (d < minDelta) { minDelta = d; closest = i; }
  });
  return closest;
}

function ColorSwatch({
  colors,
  current,
  onChange,
}: {
  colors: string[];
  current: string;
  onChange: (c: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {colors.map((c) => (
        <button
          key={c}
          onClick={() => onChange(c)}
          title={c}
          className="w-7 h-7 rounded-md border-2 transition-all hover:scale-110"
          style={{
            backgroundColor: c,
            borderColor: current === c ? "hsl(var(--primary))" : "transparent",
            boxShadow: current === c ? "0 0 0 1px hsl(var(--primary))" : "none",
          }}
        />
      ))}
    </div>
  );
}

// ─── Single custom control renderer ──────────────────────────────────────
function CustomControlField({
  control,
  value,
  onChange,
}: {
  control: CustomControl;
  value: unknown;
  onChange: (v: unknown) => void;
}) {
  const { label, description, control: ctrl } = control;

  return (
    <div className="space-y-2">
      <div>
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          {label}
        </Label>
        {description && (
          <p className="text-[10px] text-muted-foreground mt-0.5">
            {description}
          </p>
        )}
      </div>

      {ctrl.type === "text" && (
        <Input
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
          placeholder={ctrl.placeholder}
          className="h-9 text-sm"
        />
      )}

      {ctrl.type === "textarea" && (
        <textarea
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
          placeholder={ctrl.placeholder}
          rows={ctrl.rows ?? 3}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-none"
        />
      )}

      {ctrl.type === "color" && (
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-md border border-border shrink-0"
            style={{ backgroundColor: String(value ?? "#ffffff") }}
          />
          <Input
            value={String(value ?? "#ffffff")}
            onChange={(e) => onChange(e.target.value)}
            className="h-8 w-28 text-xs font-mono-custom"
          />
          <input
            type="color"
            value={String(value ?? "#ffffff")}
            onChange={(e) => onChange(e.target.value)}
            className="h-8 w-16 rounded cursor-pointer border border-border bg-transparent"
          />
        </div>
      )}

      {ctrl.type === "select" && (
        <div className="flex flex-wrap gap-2">
          {ctrl.options.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onChange(opt.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${value === opt.value
                ? "border-primary/60 bg-primary/10 text-primary"
                : "border-border hover:border-border/80 text-muted-foreground"
                }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}

      {ctrl.type === "slider" && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground font-mono-custom">
              {ctrl.min}{ctrl.unit ?? ""}
            </span>
            <span className="text-xs font-bold text-primary font-mono-custom">
              {Number(value ?? ctrl.min)}{ctrl.unit ?? ""}
            </span>
            <span className="text-xs text-muted-foreground font-mono-custom">
              {ctrl.max}{ctrl.unit ?? ""}
            </span>
          </div>
          <Slider
            min={ctrl.min}
            max={ctrl.max}
            step={ctrl.step}
            value={[Number(value ?? ctrl.min)]}
            onValueChange={([v]) => onChange(v)}
          />
        </div>
      )}

      {ctrl.type === "toggle" && (
        <button
          onClick={() => onChange(!value)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${value ? "bg-primary" : "bg-secondary"
            }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${value ? "translate-x-6" : "translate-x-1"
              }`}
          />
        </button>
      )}
    </div>
  );
}

// ─── Main panel ──────────────────────────────────────────────────────────
export function DynamicEditorPanel({
  template,
  inputProps,
  exportSettings,
  onPropChange,
  onExportChange,
}: DynamicEditorPanelProps) {
  const bgColor = String(inputProps.bgColor ?? "#000000");
  const textColor = String(inputProps.textColor ?? "#ffffff");
  const text = String(inputProps.text ?? "");
  const durationSecs = (exportSettings.durationInFrames / 30).toFixed(1);

  // Typography props
  const fontFace = String(inputProps.fontFace ?? "helvetica");
  const fontSize = Number(inputProps.fontSize ?? 1);
  const fontWeight = String(inputProps.fontWeight ?? "900");
  const letterSpacing = Number(inputProps.letterSpacing ?? -0.03);
  const textTransform = String(inputProps.textTransform ?? "uppercase");
  const lineHeight = Number(inputProps.lineHeight ?? 1.15);

  // Derive initial aspect ratio and quality indices from current export settings
  const initAspect = guessAspect(exportSettings.width, exportSettings.height);
  const initQuality = guessQuality(ASPECT_RATIOS[initAspect], exportSettings.width, exportSettings.height);
  const [selectedAspect, setSelectedAspect] = useState(initAspect);
  const [selectedQuality, setSelectedQuality] = useState(initQuality);

  const handleAspectChange = (idx: number) => {
    setSelectedAspect(idx);
    const { w, h } = computeDimensions(ASPECT_RATIOS[idx], QUALITY_PRESETS[selectedQuality]);
    onExportChange("width", w);
    onExportChange("height", h);
  };

  const handleQualityChange = (idx: number) => {
    setSelectedQuality(idx);
    const { w, h } = computeDimensions(ASPECT_RATIOS[selectedAspect], QUALITY_PRESETS[idx]);
    onExportChange("width", w);
    onExportChange("height", h);
  };

  const hasCustomControls =
    template.customControls && template.customControls.length > 0;

  const tabCount = hasCustomControls ? 4 : 3;

  return (
    <Tabs defaultValue="text" className="w-full">
      <TabsList
        className="w-full h-9 bg-secondary/50"
        style={{
          gridTemplateColumns: `repeat(${tabCount}, 1fr)`,
          display: "grid",
        }}
      >
        <TabsTrigger
          value="text"
          className="text-xs gap-1 data-[state=active]:bg-background"
        >
          <Type className="w-3 h-3" />
          Text
        </TabsTrigger>
        <TabsTrigger
          value="style"
          className="text-xs gap-1 data-[state=active]:bg-background"
        >
          <Palette className="w-3 h-3" />
          Style
        </TabsTrigger>
        {hasCustomControls && (
          <TabsTrigger
            value="custom"
            className="text-xs gap-1 data-[state=active]:bg-background"
          >
            <SlidersHorizontal className="w-3 h-3" />
            Custom
          </TabsTrigger>
        )}
        <TabsTrigger
          value="export"
          className="text-xs gap-1 data-[state=active]:bg-background"
        >
          <Settings className="w-3 h-3" />
          Export
        </TabsTrigger>
      </TabsList>

      {/* ── TEXT ── */}
      <TabsContent value="text" className="mt-4 space-y-5">
        <div className="space-y-2">
          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Video Text
          </Label>
          <textarea
            value={text}
            onChange={(e) => onPropChange("text", e.target.value)}
            placeholder="Enter your message..."
            rows={4}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-none leading-relaxed"
          />
          <p className="text-xs text-muted-foreground font-mono-custom">
            {text.length} chars · {text.split(/\s+/).filter(Boolean).length}{" "}
            words
          </p>
        </div>

        {/* Duration quick-access */}
        <div className="space-y-2 p-3 rounded-lg bg-secondary/30 border border-border/50">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Video Length
            </Label>
            <span className="text-xs font-mono-custom text-primary font-bold">
              {durationSecs}s
            </span>
          </div>
          <Slider
            min={30}
            max={900}
            step={15}
            value={[exportSettings.durationInFrames]}
            onValueChange={([v]) => onExportChange("durationInFrames", v)}
          />
          <div className="flex justify-between text-[10px] text-muted-foreground font-mono-custom">
            <span>1s</span>
            <span>15s</span>
            <span>30s</span>
          </div>
        </div>

        <div className="p-3 rounded-lg bg-secondary/30 border border-border/50 space-y-1">
          <p className="text-xs font-medium text-muted-foreground">
            💡 Tips for {template.name}
          </p>
          <ul className="text-xs text-muted-foreground space-y-0.5 list-disc list-inside">
            <li>Keep text short for maximum impact</li>
            <li>3–8 words work best for kinetic styles</li>
            <li>All-caps text reads well at high contrast</li>
          </ul>
        </div>
      </TabsContent>

      {/* ── STYLE ── */}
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
                style={{ backgroundColor: bgColor }}
              />
              <Input
                value={bgColor}
                onChange={(e) => onPropChange("bgColor", e.target.value)}
                className="h-7 w-24 text-xs font-mono-custom"
                placeholder="#000000"
              />
            </div>
          </div>
          <ColorSwatch
            colors={BG_PRESETS}
            current={bgColor}
            onChange={(c) => onPropChange("bgColor", c)}
          />
          <input
            type="color"
            value={bgColor}
            onChange={(e) => onPropChange("bgColor", e.target.value)}
            className="w-full h-8 rounded cursor-pointer border border-border bg-transparent"
          />
        </div>

        <div className="border-t border-border/50" />

        {/* Text color */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Text Color
            </Label>
            <div className="flex items-center gap-2">
              <div
                className="w-5 h-5 rounded border border-border"
                style={{ backgroundColor: textColor }}
              />
              <Input
                value={textColor}
                onChange={(e) => onPropChange("textColor", e.target.value)}
                className="h-7 w-24 text-xs font-mono-custom"
                placeholder="#ffffff"
              />
            </div>
          </div>
          <ColorSwatch
            colors={TEXT_PRESETS}
            current={textColor}
            onChange={(c) => onPropChange("textColor", c)}
          />
          <input
            type="color"
            value={textColor}
            onChange={(e) => onPropChange("textColor", e.target.value)}
            className="w-full h-8 rounded cursor-pointer border border-border bg-transparent"
          />
        </div>

        <div className="border-t border-border/50" />

        {/* Quick combos */}
        <div className="space-y-2">
          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Quick Combos
          </Label>
          <div className="grid grid-cols-4 gap-2">
            {COLOR_COMBOS.map((combo) => (
              <button
                key={combo.label}
                onClick={() => {
                  onPropChange("bgColor", combo.bg);
                  onPropChange("textColor", combo.text);
                }}
                className="flex flex-col items-center gap-1 p-2 rounded-md border border-border hover:border-primary/50 transition-colors"
                style={{ backgroundColor: combo.bg }}
              >
                <div
                  className="w-4 h-4 rounded-sm"
                  style={{ backgroundColor: combo.text }}
                />
                <span
                  className="text-[9px] font-mono-custom"
                  style={{ color: combo.text, opacity: 0.8 }}
                >
                  {combo.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-border/50" />

        {/* ── TYPOGRAPHY ── */}
        <div className="space-y-5">
          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Typography
          </Label>

          {/* Font Face */}
          <div className="space-y-2">
            <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Font Family</p>
            <div className="grid grid-cols-2 gap-1.5">
              {Object.entries(FONT_LABELS).map(([key, meta]) => (
                <button
                  key={key}
                  onClick={() => onPropChange("fontFace", key)}
                  className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left border transition-all ${fontFace === key
                      ? "border-primary/60 bg-primary/8 text-primary"
                      : "border-border hover:border-border/80 text-muted-foreground"
                    }`}
                >
                  <span
                    className="text-[11px] font-medium truncate"
                    style={{ fontFamily: FONT_MAP[key] }}
                  >
                    {meta.label}
                  </span>
                  <span className={`text-[8px] ml-1 px-1 py-0.5 rounded font-medium shrink-0 ${meta.category === "Serif" ? "bg-amber-500/10 text-amber-500" :
                      meta.category === "Mono" ? "bg-blue-500/10 text-blue-400" :
                        meta.category === "Display" ? "bg-purple-500/10 text-purple-400" :
                          "bg-secondary text-muted-foreground"
                    }`}>
                    {meta.category}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Font Size */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Font Size</p>
              <span className="text-xs font-bold text-primary font-mono-custom">
                {fontSize.toFixed(2)}×
              </span>
            </div>
            <Slider
              min={0.6}
              max={1.8}
              step={0.05}
              value={[fontSize]}
              onValueChange={([v]) => onPropChange("fontSize", v)}
            />
            <div className="flex justify-between text-[10px] text-muted-foreground font-mono-custom">
              <span>0.6×</span>
              <span>1.0×</span>
              <span>1.8×</span>
            </div>
          </div>

          {/* Font Weight */}
          <div className="space-y-2">
            <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Font Weight</p>
            <div className="flex gap-1">
              {FONT_WEIGHT_PRESETS.map((w) => (
                <button
                  key={w.value}
                  onClick={() => onPropChange("fontWeight", w.value)}
                  className={`flex-1 py-1.5 rounded-lg text-center text-[10px] border transition-all ${fontWeight === w.value
                      ? "border-primary/60 bg-primary/10 text-primary"
                      : "border-border hover:border-border/80 text-muted-foreground"
                    }`}
                  style={{ fontWeight: w.value }}
                >
                  {w.label}
                </button>
              ))}
            </div>
          </div>

          {/* Text Transform */}
          <div className="space-y-2">
            <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Text Transform</p>
            <div className="flex gap-2">
              {TEXT_TRANSFORM_PRESETS.map((t) => (
                <button
                  key={t.value}
                  title={t.title}
                  onClick={() => onPropChange("textTransform", t.value)}
                  className={`flex-1 py-2 rounded-lg text-center text-sm font-bold border transition-all ${textTransform === t.value
                      ? "border-primary/60 bg-primary/10 text-primary"
                      : "border-border hover:border-border/80 text-muted-foreground"
                    }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Letter Spacing */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Letter Spacing</p>
              <span className="text-xs font-bold text-primary font-mono-custom">
                {letterSpacing >= 0 ? "+" : ""}{letterSpacing.toFixed(2)}em
              </span>
            </div>
            <Slider
              min={-0.05}
              max={0.15}
              step={0.01}
              value={[letterSpacing]}
              onValueChange={([v]) => onPropChange("letterSpacing", Math.round(v * 100) / 100)}
            />
            <div className="flex justify-between text-[10px] text-muted-foreground font-mono-custom">
              <span>Tight</span>
              <span>Normal</span>
              <span>Wide</span>
            </div>
          </div>

          {/* Line Height */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Line Height</p>
              <span className="text-xs font-bold text-primary font-mono-custom">
                {lineHeight.toFixed(2)}
              </span>
            </div>
            <Slider
              min={0.9}
              max={2.0}
              step={0.05}
              value={[lineHeight]}
              onValueChange={([v]) => onPropChange("lineHeight", Math.round(v * 100) / 100)}
            />
            <div className="flex justify-between text-[10px] text-muted-foreground font-mono-custom">
              <span>Tight</span>
              <span>Normal</span>
              <span>Loose</span>
            </div>
          </div>
        </div>
      </TabsContent>

      {/* ── CUSTOM CONTROLS ── */}
      {hasCustomControls && (
        <TabsContent value="custom" className="mt-4 space-y-6">
          <p className="text-xs text-muted-foreground">
            Template-specific controls for{" "}
            <span className="text-foreground font-medium">{template.name}</span>
          </p>
          {template.customControls!.map((ctrl) => (
            <CustomControlField
              key={ctrl.key}
              control={ctrl}
              value={inputProps[ctrl.key]}
              onChange={(v) => onPropChange(ctrl.key, v)}
            />
          ))}
        </TabsContent>
      )}

      {/* ── EXPORT ── */}
      <TabsContent value="export" className="mt-4 space-y-6">
        {/* Aspect Ratio */}
        <div className="space-y-3">
          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Aspect Ratio
          </Label>
          <div className="grid grid-cols-2 gap-2">
            {ASPECT_RATIOS.map((ar, idx) => {
              const active = selectedAspect === idx;
              return (
                <button
                  key={ar.label}
                  onClick={() => handleAspectChange(idx)}
                  className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-left transition-all ${active
                    ? "border-primary/60 bg-primary/5"
                    : "border-border hover:border-border/80"
                    }`}
                >
                  {/* Mini aspect-ratio shape */}
                  <div className="shrink-0 flex items-center justify-center" style={{ width: 22, height: 22 }}>
                    {(() => {
                      const r = ar.baseW / ar.baseH;
                      const mw = r >= 1 ? 20 : Math.round(20 * r);
                      const mh = r >= 1 ? Math.round(20 / r) : 20;
                      return (
                        <div
                          className="rounded-sm border-2"
                          style={{
                            width: mw, height: mh,
                            borderColor: active ? "hsl(var(--primary))" : "hsl(var(--border))",
                            backgroundColor: active ? "hsl(var(--primary) / 0.15)" : "hsl(var(--secondary))",
                          }}
                        />
                      );
                    })()}
                  </div>
                  <div>
                    <div className="text-xs font-medium">{ar.label}</div>
                    <div className="text-[10px] text-muted-foreground font-mono">{ar.sublabel}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quality */}
        <div className="space-y-3">
          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Quality
          </Label>
          <div className="grid grid-cols-2 gap-2">
            {QUALITY_PRESETS.map((q, idx) => {
              const active = selectedQuality === idx;
              const { w, h } = computeDimensions(ASPECT_RATIOS[selectedAspect], q);
              return (
                <button
                  key={q.label}
                  onClick={() => handleQualityChange(idx)}
                  className={`flex flex-col items-center justify-center gap-0.5 p-2.5 rounded-lg border text-center transition-all h-16 w-full ${active
                    ? "border-primary/60 bg-primary/5"
                    : "border-border hover:border-border/80"
                    }`}
                >
                  <span className={`text-xs font-bold ${active ? "text-primary" : "text-foreground"}`}>{q.label}</span>
                  <span className="text-[9px] text-muted-foreground font-mono">{w}×{h}</span>
                  <span className={`text-[8px] mt-0.5 px-1.5 py-0.5 rounded-full font-medium ${q.label === "4K" ? "bg-purple-500/15 text-purple-400" :
                    q.label === "1080p" ? "bg-blue-500/15 text-blue-400" :
                      q.label === "720p" ? "bg-green-500/15 text-green-400" :
                        "bg-secondary text-muted-foreground"
                    }`}>{q.badge}</span>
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
            <span className="text-xs font-mono-custom text-primary">
              {durationSecs}s ({exportSettings.durationInFrames} frames)
            </span>
          </div>
          <Slider
            min={30}
            max={900}
            step={15}
            value={[exportSettings.durationInFrames]}
            onValueChange={([v]) => onExportChange("durationInFrames", v)}
          />
          <div className="flex justify-between text-xs text-muted-foreground font-mono-custom">
            <span>1s</span>
            <span>15s</span>
            <span>30s</span>
          </div>
        </div>

        {/* Info */}
        <div className="p-3 rounded-lg bg-secondary/30 border border-border/50">
          <p className="text-xs font-medium text-muted-foreground mb-2">
            📦 Export Info
          </p>
          <div className="text-xs text-muted-foreground space-y-1 font-mono-custom">
            {[
              ["Format", "H.264 MP4"],
              ["FPS", String(template.defaults.fps)],
              ["Size", `${exportSettings.width}×${exportSettings.height}`],
              ["Quality", QUALITY_PRESETS[selectedQuality]?.badge ?? "–"],
              ["Duration", `${durationSecs}s`],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between">
                <span>{k}</span>
                <span className="text-foreground">{v}</span>
              </div>
            ))}
          </div>
        </div>
      </TabsContent>
    </Tabs>
  );
}
