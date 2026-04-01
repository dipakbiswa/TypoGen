"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import {
  Play,
  Pause,
  Download,
  RefreshCw,
  Maximize2,
  X,
  SkipBack,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getTemplate } from "@/lib/template-registry";

type ExportFormat = "mp4" | "gif";

interface VideoPreviewProps {
  videoUrl: string | null;
  videoFilename?: string | null;
  isRendering: boolean;
  renderProgress?: number;
  renderedFormat?: ExportFormat;
  config: {
    selectedTemplate: string;
    text: string;
    bgColor: string;
    textColor: string;
    width: number;
    height: number;
    [key: string]: unknown;
  };
}

// ─── Live animated preview ────────────────────────────────────────────────
// Injects containerWidth/containerHeight into previewAnimator so templates
// can scale their font sizes proportionally to match the actual render output.
const LivePreview: React.FC<{
  config: VideoPreviewProps["config"];
  containerRef: React.RefObject<HTMLDivElement | null>;
}> = ({ config, containerRef }) => {
  const [frame, setFrame] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [containerSize, setContainerSize] = useState({ w: 220, h: 390 });
  const animRef = useRef<number | undefined>(undefined);
  const startRef = useRef<number | undefined>(undefined);
  const pausedFrameRef = useRef<number>(0);

  const totalFrames =
    (config as Record<string, unknown>).durationInFrames as
      | number
      | undefined ?? 150;

  // Measure the actual container so we can pass it to animators
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      if (width > 0 && height > 0) setContainerSize({ w: width, h: height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [containerRef]);

  // Reset animation when config changes (so frame counter stays in sync)
  useEffect(() => {
    startRef.current = undefined;
    pausedFrameRef.current = 0;
    setFrame(0);
  }, [config.selectedTemplate, totalFrames]);

  const animate = useCallback(
    (timestamp: number) => {
      if (!isPlaying) return;
      if (!startRef.current) startRef.current = timestamp;
      const elapsed = timestamp - startRef.current;
      const currentFrame = Math.floor((elapsed / 1000) * 30) % totalFrames;
      setFrame(currentFrame);
      animRef.current = requestAnimationFrame(animate);
    },
    [isPlaying, totalFrames]
  );

  useEffect(() => {
    if (isPlaying) {
      // Resume from paused frame position
      const offsetMs = (pausedFrameRef.current / 30) * 1000;
      startRef.current = performance.now() - offsetMs;
      animRef.current = requestAnimationFrame(animate);
    } else {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      pausedFrameRef.current = frame;
    }
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isPlaying, animate]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = parseInt(e.target.value);
    setIsPlaying(false);
    setFrame(f);
    pausedFrameRef.current = f;
  };

  const progress = frame / totalFrames;
  const template = getTemplate(config.selectedTemplate);

  const durationSecs = (totalFrames / 30).toFixed(1);
  const currentTimeSecs = (frame / 30).toFixed(1);

  return (
    <div className="relative w-full h-full flex flex-col">
      {/* Animated canvas */}
      <div
        className="relative flex-1 flex items-center justify-center overflow-hidden"
        style={{ backgroundColor: config.bgColor }}
      >
        {template?.previewAnimator({
          progress,
          props: config,
          containerWidth: containerSize.w,
          containerHeight: containerSize.h,
        }) ?? (
          <div
            style={{ color: config.textColor, opacity: 0.4, fontSize: "12px" }}
          >
            {config.text || "Preview unavailable"}
          </div>
        )}
      </div>

      {/* Timeline bar */}
      <div className="absolute bottom-0 left-0 right-0 px-2 pb-1.5 pt-1 bg-gradient-to-t from-black/70 to-transparent">
        <input
          type="range"
          min={0}
          max={totalFrames - 1}
          value={frame}
          onChange={handleScrub}
          className="w-full h-1 appearance-none cursor-pointer"
          style={{
            accentColor: String(config.textColor ?? "#ffffff"),
          }}
        />
        <div className="flex items-center justify-between mt-0.5">
          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                setIsPlaying(false);
                setFrame(0);
                pausedFrameRef.current = 0;
                startRef.current = undefined;
              }}
              className="text-white/50 hover:text-white/90 transition-colors"
            >
              <SkipBack className="w-2.5 h-2.5" />
            </button>
            <button
              onClick={() => setIsPlaying((p) => !p)}
              className="text-white/70 hover:text-white/100 transition-colors"
            >
              {isPlaying ? (
                <Pause className="w-2.5 h-2.5" />
              ) : (
                <Play className="w-2.5 h-2.5" />
              )}
            </button>
          </div>
          <span className="text-[8px] font-mono text-white/40 tabular-nums">
            {currentTimeSecs}s / {durationSecs}s
          </span>
          <span className="text-[8px] font-mono text-white/25 tabular-nums">
            f{String(frame).padStart(3, "0")}
          </span>
        </div>
      </div>
    </div>
  );
};

// ─── Shared preview shell ─────────────────────────────────────────────────
const PreviewShell: React.FC<{
  config: VideoPreviewProps["config"];
  className?: string;
  children: React.ReactNode;
}> = ({ config, className, children }) => (
  <div
    className={cn(
      "relative overflow-hidden rounded-xl border border-border/50 bg-black shadow-2xl shadow-black/50",
      className
    )}
    style={{ aspectRatio: `${config.width} / ${config.height}` }}
  >
    {children}
  </div>
);

// ─── Rendering spinner ────────────────────────────────────────────────────
const RenderingSpinner: React.FC<{
  config: VideoPreviewProps["config"];
  renderProgress: number;
}> = ({ config, renderProgress }) => (
  <>
    <div className="relative w-16 h-16">
      <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
        <circle
          cx="32"
          cy="32"
          r="28"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          className="text-border"
        />
        <circle
          cx="32"
          cy="32"
          r="28"
          fill="none"
          stroke={config.textColor}
          strokeWidth="3"
          strokeDasharray={`${2 * Math.PI * 28}`}
          strokeDashoffset={`${2 * Math.PI * 28 * (1 - renderProgress / 100)}`}
          strokeLinecap="round"
          className="transition-all duration-300"
        />
      </svg>
      <div
        className="absolute inset-0 flex items-center justify-center text-xs font-bold font-mono"
        style={{ color: config.textColor }}
      >
        {Math.round(renderProgress)}%
      </div>
    </div>
    <div className="text-center space-y-1">
      <p
        className="text-xs font-semibold uppercase tracking-widest"
        style={{ color: config.textColor }}
      >
        Rendering
      </p>
      <p className="text-xs text-muted-foreground">Processing frames…</p>
    </div>
  </>
);

// ─── Maximize modal ───────────────────────────────────────────────────────
const MaximizeModal: React.FC<{
  config: VideoPreviewProps["config"];
  videoUrl: string | null;
  isRendering: boolean;
  renderProgress: number;
  showLive: boolean;
  renderedFormat: ExportFormat;
  onClose: () => void;
}> = ({
  config,
  videoUrl,
  isRendering,
  renderProgress,
  showLive,
  renderedFormat,
  onClose,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const ratio = config.width / config.height;

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  const togglePlay = () => {
    if (!videoRef.current) return;
    isPlaying ? videoRef.current.pause() : videoRef.current.play();
    setIsPlaying(!isPlaying);
  };

  const modalContentStyle: React.CSSProperties = {
    width: `min(92vw, calc(88vh * ${ratio}))`,
    height: `min(88vh, calc(92vw / ${ratio}))`,
    aspectRatio: `${config.width} / ${config.height}`,
  };

  const isGif = renderedFormat === "gif";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 backdrop-blur-md"
      onClick={onClose}
    >
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-5 py-4 pointer-events-none">
        <span className="text-[11px] font-mono text-white/40 bg-white/5 border border-white/10 px-3 py-1 rounded-full">
          {config.width}×{config.height} ·{" "}
          {config.selectedTemplate.replace(/([A-Z])/g, " $1").trim()}
        </span>
        <button
          className="pointer-events-auto p-2 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/10 transition-colors"
          onClick={onClose}
          title="Close (Esc)"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div
        ref={containerRef}
        style={modalContentStyle}
        className="relative overflow-hidden rounded-2xl border border-white/10 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {showLive && !isRendering && (
          <LivePreview config={config} containerRef={containerRef} />
        )}

        {isRendering && (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-4"
            style={{ backgroundColor: config.bgColor }}
          >
            <RenderingSpinner config={config} renderProgress={renderProgress} />
          </div>
        )}

        {videoUrl && !showLive && (
          <>
            {isGif ? (
              <img
                src={videoUrl}
                alt="Rendered GIF"
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <>
                <video
                  ref={videoRef}
                  src={videoUrl}
                  className="absolute inset-0 w-full h-full object-cover"
                  loop
                  autoPlay
                  muted
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                />
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-9 w-9 p-0 rounded-full bg-black/60 border-white/20 text-white hover:bg-black/80"
                    onClick={togglePlay}
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </>
            )}
          </>
        )}

        {showLive && !isRendering && (
          <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/50 rounded-full px-2.5 py-1 z-10">
            <div
              className="w-1.5 h-1.5 rounded-full animate-pulse"
              style={{ backgroundColor: "#ef4444" }}
            />
            <span className="text-[9px] font-mono text-white/70 uppercase tracking-wider">
              Live
            </span>
          </div>
        )}
      </div>

      <p className="absolute bottom-4 text-[11px] text-white/25 font-mono">
        Press Esc or click outside to close
      </p>
    </div>
  );
};

// ─── Main export ──────────────────────────────────────────────────────────
export const VideoPreview: React.FC<VideoPreviewProps> = ({
  videoUrl,
  videoFilename,
  isRendering,
  renderProgress = 0,
  renderedFormat = "mp4",
  config,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showLive, setShowLive] = useState(true);
  const [isMaximized, setIsMaximized] = useState(false);

  useEffect(() => {
    if (videoUrl) {
      setShowLive(false);
      setIsPlaying(true);
    }
  }, [videoUrl]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    isPlaying ? videoRef.current.pause() : videoRef.current.play();
    setIsPlaying(!isPlaying);
  };

  const isPortrait = config.height > config.width;
  const isGif = renderedFormat === "gif";

  const handleDownload = () => {
    const rawName =
      videoFilename ?? videoUrl?.split("/").pop() ?? `video.${renderedFormat}`;
    const ext = isGif ? "gif" : "mp4";
    const safeName = rawName.endsWith(`.${ext}`)
      ? rawName
      : rawName.replace(/\.[^.]*$/, "") + `.${ext}`;
    const downloadUrl = `${window.location.origin}/api/download/${encodeURIComponent(safeName)}`;
    window.location.href = downloadUrl;
  };

  return (
    <>
      <div className="space-y-3">
        <div
          className={cn(
            "relative mx-auto group",
            isPortrait ? "max-w-[240px]" : "w-full"
          )}
        >
          <PreviewShell config={config}>
            {showLive && !isRendering && (
              <div className="absolute inset-0" ref={containerRef}>
                <LivePreview config={config} containerRef={containerRef} />
              </div>
            )}

            {isRendering && (
              <div
                className="absolute inset-0 flex flex-col items-center justify-center gap-4"
                style={{ backgroundColor: config.bgColor }}
              >
                <RenderingSpinner
                  config={config}
                  renderProgress={renderProgress}
                />
              </div>
            )}

            {videoUrl && !showLive && (
              <>
                {isGif ? (
                  <img
                    src={videoUrl}
                    alt="Rendered GIF"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : (
                  <>
                    <video
                      ref={videoRef}
                      src={videoUrl}
                      className="absolute inset-0 w-full h-full object-cover"
                      loop
                      autoPlay
                      muted
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                    />
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 w-8 p-0 rounded-full bg-black/60 border-white/20 text-white hover:bg-black/80"
                        onClick={togglePlay}
                      >
                        {isPlaying ? (
                          <Pause className="w-3 h-3" />
                        ) : (
                          <Play className="w-3 h-3" />
                        )}
                      </Button>
                    </div>
                  </>
                )}
              </>
            )}

            {showLive && !isRendering && (
              <div className="absolute top-2 left-2 flex items-center gap-1.5 bg-black/50 rounded-full px-2 py-1 z-10">
                <div
                  className="w-1.5 h-1.5 rounded-full animate-pulse"
                  style={{ backgroundColor: "#ef4444" }}
                />
                <span className="text-[9px] font-mono text-white/70 uppercase tracking-wider">
                  Live
                </span>
              </div>
            )}

            {!isRendering && (
              <button
                onClick={() => setIsMaximized(true)}
                className="absolute top-2 right-2 z-10 p-1.5 rounded-md bg-black/55 hover:bg-black/80 text-white opacity-0 group-hover:opacity-100 transition-all duration-200 backdrop-blur-sm border border-white/10"
                title="Maximize preview"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            )}
          </PreviewShell>
        </div>

        {/* Action buttons */}
        {videoUrl ? (
          <div className="flex flex-col gap-2">
            <Button
              className="w-full gap-2 h-10 font-semibold"
              size="sm"
              onClick={handleDownload}
            >
              <Download className="w-4 h-4" />
              Download {isGif ? "GIF" : "MP4"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="w-full gap-2 h-9 text-xs"
              onClick={() => {
                setShowLive(true);
                setIsPlaying(false);
              }}
            >
              <RefreshCw className="w-3 h-3" />
              Back to Live Preview
            </Button>
          </div>
        ) : !isRendering ? (
          <p className="text-center text-[10px] text-muted-foreground font-mono">
            {config.width}×{config.height} ·{" "}
            {((config as Record<string, unknown>).durationInFrames as number ?? 150) / 30}s ·{" "}
            {config.selectedTemplate.replace(/([A-Z])/g, " $1").trim()}
          </p>
        ) : null}

        <div className="grid grid-cols-3 gap-2">
          {[
            {
              label: "Template",
              value: config.selectedTemplate.replace(/([A-Z])/g, " $1").trim(),
            },
            { label: "Size", value: `${config.width}×${config.height}` },
            { label: "Format", value: isGif ? "GIF" : "H.264" },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="rounded-lg bg-secondary/40 border border-border/40 p-2 text-center"
            >
              <div className="text-[9px] text-muted-foreground uppercase tracking-wider mb-0.5">
                {label}
              </div>
              <div className="text-[10px] font-semibold font-mono truncate">
                {value}
              </div>
            </div>
          ))}
        </div>
      </div>

      {isMaximized && (
        <MaximizeModal
          config={config}
          videoUrl={videoUrl}
          isRendering={isRendering}
          renderProgress={renderProgress}
          showLive={showLive}
          renderedFormat={renderedFormat}
          onClose={() => setIsMaximized(false)}
        />
      )}
    </>
  );
};
