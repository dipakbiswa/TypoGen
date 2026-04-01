"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  Film,
  ArrowLeft,
  Wand2,
  Loader2,
  ChevronRight,
  Eye,
  Settings2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { VideoPreview } from "@/components/VideoPreview";
import { DynamicEditorPanel } from "@/components/DynamicEditorPanel";
import toast from "react-hot-toast";
import {
  getTemplate,
  buildDefaultProps,
  type TemplateDefinition,
} from "@/lib/template-registry";
import { cn } from "@/lib/utils";

type ExportFormat = "mp4" | "gif";

interface ExportSettings {
  width: number;
  height: number;
  durationInFrames: number;
}

export default function EditorPage() {
  const router = useRouter();
  const params = useParams();
  const templateId = params.templateId as string;

  const [template, setTemplate] = useState<TemplateDefinition | null>(null);
  const [inputProps, setInputProps] = useState<Record<string, unknown>>({});
  const [exportSettings, setExportSettings] = useState<ExportSettings>({
    width: 1080,
    height: 1920,
    durationInFrames: 150,
  });
  const [exportFormat, setExportFormat] = useState<ExportFormat>("mp4");
  const [isRendering, setIsRendering] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoFilename, setVideoFilename] = useState<string | null>(null);
  const [renderedFormat, setRenderedFormat] = useState<ExportFormat>("mp4");
  // Mobile: "editor" shows the left panel, "preview" shows the right panel
  const [activePanel, setActivePanel] = useState<"editor" | "preview">(
    "editor"
  );

  useEffect(() => {
    const t = getTemplate(templateId);
    if (!t) {
      router.push("/");
      return;
    }
    setTemplate(t);
    setInputProps(buildDefaultProps(t));
    setExportSettings({
      width: t.defaults.width,
      height: t.defaults.height,
      durationInFrames: t.defaults.durationInFrames,
    });
  }, [templateId, router]);

  const updateProp = (key: string, value: unknown) =>
    setInputProps((prev) => ({ ...prev, [key]: value }));

  const handleGenerate = async () => {
    if (!String(inputProps.text ?? "").trim()) {
      toast.error("Enter some text first.");
      return;
    }
    setIsRendering(true);
    setRenderProgress(0);
    setVideoUrl(null);

    const interval = setInterval(() => {
      setRenderProgress((p) => (p >= 90 ? p : p + Math.random() * 7));
    }, 700);

    try {
      const payload = {
        templateId,
        ...inputProps,
        ...exportSettings,
        format: exportFormat,
      };

      const res = await fetch("/api/render", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      clearInterval(interval);

      if (!res.ok) {
        const e = await res.json();
        throw new Error(e.error || "Render failed");
      }

      const data = await res.json();
      const fmt = (data.format ?? exportFormat) as ExportFormat;
      setRenderProgress(100);
      setTimeout(() => {
        setVideoUrl(data.videoUrl);
        setVideoFilename(data.filename ?? null);
        setRenderedFormat(fmt);
        setIsRendering(false);
        // Switch to preview panel on mobile so user can see the result
        setActivePanel("preview");
        toast.success(
          fmt === "gif"
            ? "GIF ready — tap Download to save."
            : "MP4 ready — tap Download to save."
        );
      }, 400);
    } catch (err) {
      clearInterval(interval);
      setIsRendering(false);
      setRenderProgress(0);
      toast.error(err instanceof Error ? err.message : "Unknown error");
    }
  };

  if (!template) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const previewConfig = {
    ...inputProps,
    selectedTemplate: templateId,
    text: String(inputProps.text ?? ""),
    bgColor: String(inputProps.bgColor ?? "#000000"),
    textColor: String(inputProps.textColor ?? "#ffffff"),
    width: exportSettings.width,
    height: exportSettings.height,
    durationInFrames: exportSettings.durationInFrames,
  };

  return (
    <div className="min-h-screen bg-background grain flex flex-col">
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl shrink-0">
        <div className="max-w-screen-2xl mx-auto px-4 h-14 flex items-center gap-3">
          {/* Back */}
          <button
            onClick={() => router.push("/")}
            className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors text-xs shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Templates</span>
          </button>

          <div className="w-px h-4 bg-border" />

          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
              <Film className="w-3.5 h-3.5 text-primary-foreground" />
            </div>
            <span className="font-black text-sm tracking-tight hidden sm:block">
              TypoGen
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ChevronRight className="w-3 h-3" />
            <span className="font-semibold text-foreground">{template.name}</span>
          </div>

          {/* Desktop controls */}
          <div className="hidden md:flex items-center gap-2 ml-auto">
            {/* Format selector */}
            <div className="flex items-center gap-1 bg-secondary/50 rounded-lg p-1">
              {(["mp4", "gif"] as ExportFormat[]).map((fmt) => (
                <button
                  key={fmt}
                  onClick={() => setExportFormat(fmt)}
                  disabled={isRendering}
                  className={cn(
                    "px-3 py-1 rounded-md text-xs font-semibold uppercase tracking-wider transition-all",
                    exportFormat === fmt
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {fmt}
                </button>
              ))}
            </div>

            <Button
              onClick={handleGenerate}
              disabled={isRendering}
              size="sm"
              className="gap-2 text-xs h-9 px-4 font-bold animated-border"
            >
              {isRendering ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  {Math.round(renderProgress)}%
                </>
              ) : (
                <>
                  <Wand2 className="w-3.5 h-3.5" />
                  Generate {exportFormat.toUpperCase()}
                </>
              )}
            </Button>
          </div>

          {/* Mobile tab switcher */}
          <div className="flex md:hidden items-center gap-1 ml-auto bg-secondary/50 rounded-lg p-1">
            {(["editor", "preview"] as const).map((panel) => (
              <button
                key={panel}
                onClick={() => setActivePanel(panel)}
                className={cn(
                  "flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold capitalize transition-all",
                  activePanel === panel
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground"
                )}
              >
                {panel === "editor" ? (
                  <Settings2 className="w-3 h-3" />
                ) : (
                  <Eye className="w-3 h-3" />
                )}
                {panel}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* ── Body ───────────────────────────────────────────────────────── */}
      <div className="flex-1 max-w-screen-2xl mx-auto w-full px-4 py-5">
        <div className="flex gap-5">
          {/* ── Editor column ───────────────────────────────────────── */}
          <div
            className={cn(
              "w-full md:w-[360px] shrink-0 space-y-3",
              activePanel === "editor" ? "block" : "hidden md:block"
            )}
          >
            <DynamicEditorPanel
              template={template}
              inputProps={inputProps}
              exportSettings={exportSettings}
              onPropChange={updateProp}
              onExportChange={(k, v) =>
                setExportSettings((prev) => ({ ...prev, [k]: v }))
              }
            />

            {/* Mobile: format + generate */}
            <div className="md:hidden space-y-2">
              <div className="flex items-center gap-1 bg-secondary/50 rounded-lg p-1">
                <span className="text-xs text-muted-foreground px-2">
                  Format:
                </span>
                {(["mp4", "gif"] as ExportFormat[]).map((fmt) => (
                  <button
                    key={fmt}
                    onClick={() => setExportFormat(fmt)}
                    disabled={isRendering}
                    className={cn(
                      "flex-1 py-1.5 rounded-md text-xs font-semibold uppercase tracking-wider transition-all",
                      exportFormat === fmt
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground"
                    )}
                  >
                    {fmt}
                  </button>
                ))}
              </div>

              <Button
                onClick={handleGenerate}
                disabled={isRendering}
                size="lg"
                className="w-full gap-2 font-bold h-12 animated-border"
              >
                {isRendering ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Rendering… {Math.round(renderProgress)}%
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    Generate {exportFormat.toUpperCase()}
                  </>
                )}
              </Button>
            </div>

            {/* Desktop generate button below panel */}
            <Button
              onClick={handleGenerate}
              disabled={isRendering}
              size="lg"
              className="w-full gap-2 font-bold h-12 hidden md:flex items-center justify-center animated-border"
            >
              {isRendering ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Rendering… {Math.round(renderProgress)}%
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4" />
                  Generate {exportFormat.toUpperCase()}
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </div>

          {/* ── Preview column ──────────────────────────────────────── */}
          <div
            className={cn(
              "flex-1 min-w-0",
              activePanel === "preview" ? "block" : "hidden md:block"
            )}
          >
            <div className="rounded-xl border border-border bg-card p-5 sticky top-20">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-muted-foreground" />
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Preview
                  </span>
                </div>
                <span className="text-[10px] font-mono text-muted-foreground">
                  {exportSettings.width}×{exportSettings.height} ·{" "}
                  {(exportSettings.durationInFrames / 30).toFixed(1)}s
                </span>
              </div>
              <VideoPreview
                videoUrl={videoUrl}
                videoFilename={videoFilename}
                isRendering={isRendering}
                renderProgress={renderProgress}
                config={previewConfig}
                renderedFormat={renderedFormat}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
