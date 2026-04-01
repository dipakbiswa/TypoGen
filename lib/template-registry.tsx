/**
 * ============================================================
 *  TEMPLATE REGISTRY
 *  Add a new template in 3 steps:
 *
 *  1. Create your component in /remotion/templates/MyTemplate.tsx
 *     It must accept: { text, bgColor, textColor, ...customProps }
 *
 *  2. Register it in the TEMPLATE_REGISTRY array below
 *     - Implement `previewAnimator` to drive the live canvas preview.
 *       It receives { progress, props } and returns a React.ReactNode.
 *       `progress` is 0→1 looping. `props` has ALL inputProps + width/height.
 *
 *  3. Register the Remotion <Composition /> in /remotion/Root.tsx
 * ============================================================
 */

import type { ComponentType } from "react";

// ─── Base props every template receives ────────────────────────────────────
export interface BaseTemplateProps {
  text: string;
  bgColor: string;
  textColor: string;
  // ── Typography ──────────────────────────────────────────────────────────
  /** Key into FONT_MAP — controls the font family for all text */
  fontFace?: string;
  /** Multiplier applied to the template's base font size (0.6 – 1.8) */
  fontSize?: number;
  /** CSS font-weight string: "300" | "400" | "600" | "700" | "900" */
  fontWeight?: string;
  /** Em-based letter-spacing offset (-0.05 to 0.15) */
  letterSpacing?: number;
  /** CSS text-transform value */
  textTransform?: string;
  /** Line-height multiplier (0.9 – 2.0) */
  lineHeight?: number;
}

// ─── Font map — keys used in editor controls, values used in CSS ─────────────
export const FONT_MAP: Record<string, string> = {
  helvetica: "'Helvetica Neue', Helvetica, Arial, sans-serif",
  inter: "'Inter', sans-serif",
  oswald: "'Oswald', sans-serif",
  roboto: "'Roboto', sans-serif",
  playfair: "'Playfair Display', serif",
  merriweather: "'Merriweather', serif",
  bebas: "'Bebas Neue', sans-serif",
  rajdhani: "'Rajdhani', sans-serif",
  spacemono: "'Space Mono', monospace",
  courier: "'Courier New', Courier, monospace",
};

export const FONT_LABELS: Record<string, { label: string; category: string }> = {
  helvetica: { label: "Helvetica", category: "Sans" },
  inter: { label: "Inter", category: "Sans" },
  oswald: { label: "Oswald", category: "Display" },
  roboto: { label: "Roboto", category: "Sans" },
  playfair: { label: "Playfair", category: "Serif" },
  merriweather: { label: "Merriweather", category: "Serif" },
  bebas: { label: "Bebas Neue", category: "Display" },
  rajdhani: { label: "Rajdhani", category: "Display" },
  spacemono: { label: "Space Mono", category: "Mono" },
  courier: { label: "Courier", category: "Mono" },
};

// ─── A single custom control definition ────────────────────────────────────
export type ControlType =
  | { type: "text"; placeholder?: string }
  | { type: "textarea"; rows?: number; placeholder?: string }
  | { type: "color" }
  | { type: "select"; options: { label: string; value: string }[] }
  | { type: "slider"; min: number; max: number; step: number; unit?: string }
  | { type: "toggle" };

export interface CustomControl {
  key: string;
  label: string;
  description?: string;
  control: ControlType;
  defaultValue: string | number | boolean;
}

// ─── Preview renderer — static card thumbnail ──────────────────────────────
export type PreviewRenderer = (props: {
  bgColor: string;
  textColor: string;
  accent: string;
}) => React.ReactNode;

// ─── Live preview animator — drives the animated canvas in VideoPreview ────
//
//  progress       : 0 → 1, loops every ~5s (150 frames @ 30fps)
//  props          : all inputProps merged with width/height — fully typed as unknown
//                   so each animator casts what it needs
//  containerWidth : actual pixel width of the preview DOM element
//  containerHeight: actual pixel height of the preview DOM element
//
//  Use containerWidth / props.width (render width) as a scale factor so that
//  font sizes calculated in render pixels map correctly to preview pixels.
//
export type PreviewAnimator = (opts: {
  progress: number;
  props: Record<string, unknown>;
  containerWidth: number;
  containerHeight: number;
}) => React.ReactNode;

// ─── Full template definition ───────────────────────────────────────────────
export interface TemplateDefinition {
  /** Must match the Remotion <Composition id="..."> */
  id: string;
  name: string;
  description: string;
  tags: string[];
  defaultColors: {
    bgColor: string;
    textColor: string;
    accent: string;
  };
  defaults: {
    width: number;
    height: number;
    durationInFrames: number;
    fps: number;
  };
  customControls?: CustomControl[];
  /** Static card thumbnail */
  previewRenderer: PreviewRenderer;
  /**
   * Live animated preview — rendered inside VideoPreview's canvas.
   * Implement this to reflect your custom controls in real-time.
   * The outer <div> with bgColor is provided by LivePreview; render only
   * the inner content here.
   */
  previewAnimator: PreviewAnimator;
}

// ─── Shared easing helpers (used inside animators) ─────────────────────────
export const ease = {
  out: (t: number) => 1 - Math.pow(1 - t, 3),
  inOut: (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
};

/** Fade a value in over a frame window (frame numbers within 0–150 range) */
export function fadeIn(
  progress: number,
  startFrame: number,
  endFrame: number,
): number {
  const t = (progress * 150 - startFrame) / (endFrame - startFrame);
  return Math.min(1, Math.max(0, ease.out(t)));
}

// ─── REGISTRY ──────────────────────────────────────────────────────────────

export const TEMPLATE_REGISTRY: TemplateDefinition[] = [
  // ── 1. Minimal Quote ─────────────────────────────────────────────────────
  {
    id: "MinimalQuote",
    name: "Minimal Quote",
    description: "Clean line reveal with staggered bold uppercase text",
    tags: ["Minimal", "Quote", "Elegant"],
    defaultColors: {
      bgColor: "#0a0a0a",
      textColor: "#ffffff",
      accent: "#ffffff",
    },
    defaults: { width: 1080, height: 1920, durationInFrames: 150, fps: 30 },
    customControls: [
      {
        key: "accentLineColor",
        label: "Accent Line Color",
        description: "Color of the decorative lines above and below the text",
        control: { type: "color" },
        defaultValue: "#ffffff",
      },
      {
        key: "showQuoteMark",
        label: "Show Quote Mark",
        description: "Display the large decorative quotation mark",
        control: { type: "toggle" },
        defaultValue: true,
      },
    ],

    previewAnimator: ({ progress, props, containerWidth, containerHeight }) => {
      const text = String(props.text || "Your text here");
      const textColor = String(props.textColor ?? "#ffffff");
      const accentLineColor = String(props.accentLineColor ?? textColor);
      const showQuoteMark = props.showQuoteMark !== false;
      const fontFamily = FONT_MAP[String(props.fontFace ?? "helvetica")] ?? FONT_MAP.helvetica;
      const sizeMult = Number(props.fontSize ?? 1);
      const fontWeight = String(props.fontWeight ?? "900");
      const letterSpacing = String((Number(props.letterSpacing ?? -0.03) * 100) / 100) + "em";
      const textTransform = String(props.textTransform ?? "uppercase") as React.CSSProperties["textTransform"];
      const lineHeight = Number(props.lineHeight ?? 1.2);

      // Scale factor: maps render-space px → preview-space px
      const rw = Number(props.width) || 1080;
      const scale = containerWidth / rw;
      const baseFontPx = 72 * sizeMult * scale;
      const quoteMarkPx = 220 * scale;

      const fi = (s: number, e: number) => fadeIn(progress, s, e);
      const textOpacity = fi(25, 60);
      const textY = (1 - fi(25, 60)) * 20;
      const lineW = fi(5, 35) * (containerWidth * 0.45);

      return (
        <>
          {showQuoteMark && (
            <div
              style={{
                position: "absolute",
                top: "8%",
                left: "50%",
                transform: "translateX(-50%)",
                fontSize: `${quoteMarkPx}px`,
                fontWeight: 900,
                color: accentLineColor,
                opacity: fi(0, 20) * 0.15,
                lineHeight: 1,
              }}
            >
              "
            </div>
          )}
          <div
            style={{
              position: "absolute",
              top: "20%",
              left: "50%",
              transform: "translateX(-50%)",
              width: `${lineW}px`,
              height: "1px",
              backgroundColor: accentLineColor,
              opacity: 0.5,
            }}
          />
          <div
            style={{
              opacity: textOpacity,
              transform: `translateY(${textY}px)`,
              textAlign: "center",
              padding: "0 16px",
            }}
          >
            <div
              style={{
                fontSize: `${baseFontPx}px`,
                fontWeight,
                fontFamily,
                color: textColor,
                textTransform,
                letterSpacing,
                lineHeight,
              }}
            >
              {text}
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              bottom: "20%",
              left: "50%",
              transform: "translateX(-50%)",
              width: `${lineW}px`,
              height: "1px",
              backgroundColor: accentLineColor,
              opacity: 0.5,
            }}
          />
        </>
      );
    },

    previewRenderer: ({ bgColor, textColor }) => (
      <div
        className="absolute inset-0 flex flex-col items-center justify-center p-3"
        style={{ backgroundColor: bgColor }}
      >
        <div
          className="w-8 h-px mb-3"
          style={{ backgroundColor: textColor, opacity: 0.3 }}
        />
        <div
          className="text-center font-black uppercase tracking-tighter leading-tight"
          style={{ color: textColor, fontSize: "11px" }}
        >
          MINIMAL
          <br />
          QUOTE
        </div>
        <div
          className="w-8 h-px mt-3"
          style={{ backgroundColor: textColor, opacity: 0.3 }}
        />
      </div>
    ),
  },

  // ── 2. Kinetic Text ──────────────────────────────────────────────────────
  {
    id: "KineticText",
    name: "Kinetic Text",
    description: "Word-by-word explosive kinetic animation with flash effects",
    tags: ["Kinetic", "Dynamic", "Bold"],
    defaultColors: {
      bgColor: "#0f0f23",
      textColor: "#eeff41",
      accent: "#eeff41",
    },
    defaults: { width: 1080, height: 1920, durationInFrames: 150, fps: 30 },
    customControls: [
      {
        key: "animationStyle",
        label: "Animation Style",
        description: "How each word enters the screen",
        control: {
          type: "select",
          options: [
            { label: "Pop & Rotate", value: "pop" },
            { label: "Slam Down", value: "slam" },
            { label: "Fade Up", value: "fadeup" },
          ],
        },
        defaultValue: "pop",
      },
      {
        key: "showGrid",
        label: "Background Grid",
        description: "Show the subtle grid overlay",
        control: { type: "toggle" },
        defaultValue: true,
      },
    ],

    previewAnimator: ({ progress, props, containerWidth }) => {
      const text = String(props.text || "Your text here");
      const textColor = String(props.textColor ?? "#eeff41");
      const animationStyle = String(props.animationStyle ?? "pop");
      const showGrid = props.showGrid !== false;
      const fontFamily = FONT_MAP[String(props.fontFace ?? "helvetica")] ?? FONT_MAP.helvetica;
      const sizeMult = Number(props.fontSize ?? 1);
      const fontWeight = String(props.fontWeight ?? "900");
      const letterSpacing = String(Number(props.letterSpacing ?? -0.03)) + "em";
      const textTransform = String(props.textTransform ?? "uppercase") as React.CSSProperties["textTransform"];
      const lineHeight = Number(props.lineHeight ?? 1.15);

      const rw = Number(props.width) || 1080;
      const scale = containerWidth / rw;
      const baseFontPx = 80 * sizeMult * scale;

      const fi = (s: number, e: number) => fadeIn(progress, s, e);
      const textOpacity = fi(25, 60);

      const enterTransform =
        animationStyle === "pop"
          ? `scale(${0.85 + 0.15 * textOpacity}) rotate(${(1 - textOpacity) * -4}deg)`
          : animationStyle === "slam"
            ? `translateY(${(1 - textOpacity) * -40}px)`
            : `translateY(${(1 - textOpacity) * 20}px)`;

      return (
        <>
          {showGrid && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage: `linear-gradient(${textColor}08 1px, transparent 1px), linear-gradient(90deg, ${textColor}08 1px, transparent 1px)`,
                backgroundSize: `${20 * scale}px ${20 * scale}px`,
              }}
            />
          )}
          <div
            style={{
              fontSize: `${baseFontPx}px`,
              fontWeight,
              fontFamily,
              color: textColor,
              textTransform,
              letterSpacing,
              lineHeight,
              textAlign: "center",
              padding: "0 16px",
              opacity: textOpacity,
              transform: enterTransform,
            }}
          >
            {text}
          </div>
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              height: "2px",
              width: `${progress * 100}%`,
              backgroundColor: textColor,
              opacity: 0.5,
            }}
          />
        </>
      );
    },

    previewRenderer: ({ bgColor, textColor }) => (
      <div
        className="absolute inset-0 flex flex-col items-center justify-center p-3"
        style={{
          backgroundColor: bgColor,
          backgroundImage: `linear-gradient(${textColor}08 1px, transparent 1px), linear-gradient(90deg, ${textColor}08 1px, transparent 1px)`,
          backgroundSize: "12px 12px",
        }}
      >
        {["KINETIC", "TEXT", "FX"].map((word, i) => (
          <div
            key={i}
            className="font-black uppercase leading-none"
            style={{
              color: i === 1 ? bgColor : textColor,
              backgroundColor: i === 1 ? textColor : "transparent",
              fontSize: "13px",
              letterSpacing: "-0.5px",
              padding: "0 3px",
              marginBottom: "2px",
            }}
          >
            {word}
          </div>
        ))}
        <div
          className="absolute bottom-0 left-0 h-0.5 w-1/2"
          style={{ backgroundColor: textColor, opacity: 0.5 }}
        />
      </div>
    ),
  },

  // ── 3. Cinematic Motivation ───────────────────────────────────────────────
  {
    id: "CinematicMotivation",
    name: "Cinematic",
    description: "Letterbox bars with dramatic glow text and slow zoom",
    tags: ["Cinematic", "Epic", "Dramatic"],
    defaultColors: {
      bgColor: "#1a0a00",
      textColor: "#ff6b35",
      accent: "#ff6b35",
    },
    defaults: { width: 1080, height: 1920, durationInFrames: 150, fps: 30 },
    customControls: [
      {
        key: "glowIntensity",
        label: "Glow Intensity",
        description: "How strong the text glow effect is",
        control: { type: "slider", min: 0, max: 100, step: 5, unit: "%" },
        defaultValue: 60,
      },
      {
        key: "barColor",
        label: "Letterbox Color",
        description: "Color of the cinematic bars",
        control: { type: "color" },
        defaultValue: "#000000",
      },
      {
        key: "subtitle",
        label: "Subtitle Text",
        description: "Small text shown below the main quote",
        control: { type: "text", placeholder: "e.g. TYPOGEN STUDIO" },
        defaultValue: "TYPOGEN STUDIO",
      },
    ],

    previewAnimator: ({ progress, props, containerWidth }) => {
      const text = String(props.text || "Your text here");
      const textColor = String(props.textColor ?? "#ff6b35");
      const glowIntensity = Number(props.glowIntensity ?? 60) / 100;
      const barColor = String(props.barColor ?? "#000000");
      const subtitle = String(props.subtitle ?? "");
      const sizeMult = Number(props.fontSize ?? 1);
      const fontFamily = FONT_MAP[String(props.fontFace ?? "helvetica")] ?? FONT_MAP.helvetica;
      const fontWeight = String(props.fontWeight ?? "900");

      const rw = Number(props.width) || 1080;
      const scale = containerWidth / rw;
      const mainFontPx = 72 * sizeMult * scale;
      const subFontPx = 28 * scale;

      const fi = (s: number, e: number) => fadeIn(progress, s, e);
      const textOpacity = fi(25, 60);
      const barHeight = `${(1 - fi(0, 20)) * 25}%`;
      const glowHex = Math.round(glowIntensity * 153)
        .toString(16)
        .padStart(2, "0");
      const lineW = fi(5, 25) * (containerWidth * 0.3);

      return (
        <>
          {/* Letterbox bars */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: barHeight,
              backgroundColor: barColor,
              zIndex: 1,
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: barHeight,
              backgroundColor: barColor,
              zIndex: 1,
            }}
          />

          <div
            style={{
              textAlign: "center",
              padding: "0 16px",
              opacity: textOpacity,
            }}
          >
            <div
              style={{
                width: `${lineW}px`,
                height: "2px",
                backgroundColor: textColor,
                margin: "0 auto 12px",
                opacity: 0.6,
              }}
            />
            <div
              style={{
                fontSize: `${mainFontPx}px`,
                fontWeight,
                fontFamily,
                color: textColor,
                textTransform: "uppercase",
                letterSpacing: "-0.5px",
                lineHeight: 1.2,
                textShadow: `0 0 ${20 * glowIntensity * scale * 5}px ${textColor}${glowHex}`,
              }}
            >
              {text}
            </div>
            {subtitle && (
              <div
                style={{
                  marginTop: "10px",
                  fontSize: `${subFontPx}px`,
                  color: textColor,
                  letterSpacing: "3px",
                  opacity: fi(40, 70) * 0.7,
                  textTransform: "uppercase",
                }}
              >
                {subtitle}
              </div>
            )}
            <div
              style={{
                width: `${lineW}px`,
                height: "2px",
                backgroundColor: textColor,
                margin: "12px auto 0",
                opacity: 0.6,
              }}
            />
          </div>
        </>
      );
    },

    previewRenderer: ({ bgColor, textColor }) => (
      <div
        className="absolute inset-0 flex flex-col items-center justify-center p-3"
        style={{ backgroundColor: bgColor }}
      >
        <div
          className="absolute top-0 left-0 right-0 h-4"
          style={{ backgroundColor: "#000" }}
        />
        <div
          className="absolute bottom-0 left-0 right-0 h-4"
          style={{ backgroundColor: "#000" }}
        />
        <div
          className="text-center font-black uppercase leading-tight"
          style={{
            color: textColor,
            fontSize: "12px",
            letterSpacing: "-0.5px",
            textShadow: `0 0 12px ${textColor}80`,
          }}
        >
          CINEMATIC
          <br />
          DRAMA
        </div>
        <div className="mt-2 flex items-center gap-1" style={{ opacity: 0.4 }}>
          <div className="w-3 h-px" style={{ backgroundColor: textColor }} />
          <span
            style={{ color: textColor, fontSize: "6px", letterSpacing: "2px" }}
          >
            STUDIO
          </span>
          <div className="w-3 h-px" style={{ backgroundColor: textColor }} />
        </div>
      </div>
    ),
  },

  // ── 4. Paper Cut-Out ──────────────────────────────────────────────────────
  {
    id: "PaperCutOut",
    name: "Paper Cut-Out",
    description:
      "Image revealed by folding paper panels open — tactile origami-style animation",
    tags: ["Paper", "Origami", "Reveal", "Playful"],
    defaultColors: {
      bgColor: "#1a1a2e",
      textColor: "#ffffff",
      accent: "#eeff41",
    },
    defaults: { width: 1080, height: 1920, durationInFrames: 180, fps: 30 },
    customControls: [
      {
        key: "imageUrl",
        label: "Image URL",
        description: "URL of the image to reveal (leave blank for placeholder)",
        control: { type: "text", placeholder: "https://example.com/image.jpg" },
        defaultValue: "",
      },
      {
        key: "paperColor",
        label: "Paper Color",
        description: "Color of the folding paper panels",
        control: { type: "color" },
        defaultValue: "#f5f0e8",
      },
      {
        key: "foldStyle",
        label: "Fold Style",
        description: "How the paper panels open to reveal the image",
        control: {
          type: "select",
          options: [
            { label: "Book (Left & Right)", value: "book" },
            { label: "Envelope (4-flap)", value: "envelope" },
            { label: "Cross (4-quadrant)", value: "cross" },
          ],
        },
        defaultValue: "book",
      },
      {
        key: "shadowIntensity",
        label: "Shadow Intensity",
        description: "Depth of fold shadows for paper realism",
        control: { type: "slider", min: 0, max: 100, step: 5, unit: "%" },
        defaultValue: 70,
      },
    ],

    previewAnimator: ({ progress, props, containerWidth }) => {
      void containerWidth; // PaperCutOut is geometry-based, no text sizing needed
      const text = String(props.text || "Your text here");
      const textColor = String(props.textColor ?? "#ffffff");
      const paperColor = String(props.paperColor ?? "#f5f0e8");
      const foldStyle = String(props.foldStyle ?? "book");
      const shadowIntensity = Number(props.shadowIntensity ?? 70) / 100;
      const imageUrl = String(props.imageUrl ?? "");
      const accent = String(props.accent ?? "#eeff41");

      const fi = (s: number, e: number) => fadeIn(progress, s, e);

      return (
        <>
          {/* Background */}
          {imageUrl ? (
            <img
              src={imageUrl}
              alt=""
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          ) : (
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: `linear-gradient(135deg, ${accent}22, ${accent}08)`,
              }}
            />
          )}

          {foldStyle === "book" && (
            <>
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  right: "50%",
                  backgroundColor: paperColor,
                  transformOrigin: "left center",
                  transform: `perspective(400px) rotateY(${-fi(10, 80) * 110}deg)`,
                  boxShadow: `inset -${shadowIntensity * 8}px 0 ${shadowIntensity * 20}px rgba(0,0,0,${shadowIntensity * 0.5})`,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  left: "50%",
                  backgroundColor: paperColor,
                  transformOrigin: "right center",
                  transform: `perspective(400px) rotateY(${fi(10, 80) * 110}deg)`,
                  boxShadow: `inset ${shadowIntensity * 8}px 0 ${shadowIntensity * 20}px rgba(0,0,0,${shadowIntensity * 0.5})`,
                }}
              />
            </>
          )}

          {foldStyle === "envelope" && (
            <>
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: "50%",
                  backgroundColor: paperColor,
                  transformOrigin: "top center",
                  transform: `perspective(400px) rotateX(${-fi(5, 60) * 110}deg)`,
                  boxShadow: `inset 0 -${shadowIntensity * 8}px ${shadowIntensity * 20}px rgba(0,0,0,${shadowIntensity * 0.4})`,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: "50%",
                  backgroundColor: paperColor,
                  transformOrigin: "bottom center",
                  transform: `perspective(400px) rotateX(${fi(5, 60) * 110}deg)`,
                  boxShadow: `inset 0 ${shadowIntensity * 8}px ${shadowIntensity * 20}px rgba(0,0,0,${shadowIntensity * 0.4})`,
                }}
              />
            </>
          )}

          {foldStyle === "cross" && (
            <>
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "50%",
                  height: "50%",
                  backgroundColor: paperColor,
                  transformOrigin: "top left",
                  transform: `perspective(300px) rotateX(${-fi(5, 70) * 100}deg) rotateY(${-fi(5, 70) * 100}deg)`,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  right: 0,
                  width: "50%",
                  height: "50%",
                  backgroundColor: paperColor,
                  transformOrigin: "top right",
                  transform: `perspective(300px) rotateX(${-fi(5, 70) * 100}deg) rotateY(${fi(5, 70) * 100}deg)`,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  width: "50%",
                  height: "50%",
                  backgroundColor: paperColor,
                  transformOrigin: "bottom left",
                  transform: `perspective(300px) rotateX(${fi(5, 70) * 100}deg) rotateY(${-fi(5, 70) * 100}deg)`,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  right: 0,
                  width: "50%",
                  height: "50%",
                  backgroundColor: paperColor,
                  transformOrigin: "bottom right",
                  transform: `perspective(300px) rotateX(${fi(5, 70) * 100}deg) rotateY(${fi(5, 70) * 100}deg)`,
                }}
              />
            </>
          )}

          <div
            style={{
              position: "absolute",
              bottom: "10%",
              left: 0,
              right: 0,
              textAlign: "center",
              color: textColor,
              fontWeight: 900,
              fontSize: `${50 * containerWidth / (Number(props.width) || 1080)}px`,
              textTransform: "uppercase",
              letterSpacing: "-0.5px",
              opacity: fi(55, 80),
              padding: "0 16px",
              zIndex: 10,
            }}
          >
            {text}
          </div>
        </>
      );
    },

    previewRenderer: ({ bgColor, textColor, accent }) => (
      <div
        className="absolute inset-0 flex items-center justify-center p-3"
        style={{ backgroundColor: bgColor }}
      >
        <div
          className="relative rounded"
          style={{
            width: "70%",
            height: "65%",
            backgroundColor: "#f5f0e8",
            boxShadow: "2px 4px 12px rgba(0,0,0,0.4)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              right: "50%",
              backgroundColor: "#ede8dc",
              borderRight: "1px solid rgba(0,0,0,0.08)",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              left: "50%",
              backgroundColor: "#f5f0e8",
              borderLeft: "1px solid rgba(0,0,0,0.08)",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: "50%",
              width: "1px",
              backgroundColor: "rgba(0,0,0,0.15)",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `linear-gradient(135deg, ${accent}44, ${accent}22)`,
              opacity: 0.6,
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: "6px",
              left: 0,
              right: 0,
              textAlign: "center",
              color: bgColor,
              fontSize: "7px",
              fontWeight: 900,
              letterSpacing: "1px",
              textTransform: "uppercase",
              opacity: 0.7,
            }}
          >
            PAPER REVEAL
          </div>
        </div>
      </div>
    ),
  },

  // ── 5. Typewriter Subtitle ────────────────────────────────────────────────
  {
    id: "TypewriterSubtitle",
    name: "Typewriter",
    description:
      "Character-by-character typewriter reveal with blinking cursor and terminal aesthetic",
    tags: ["Typewriter", "Subtitle", "Terminal", "Minimal"],
    defaultColors: {
      bgColor: "#0d1117",
      textColor: "#e6edf3",
      accent: "#60a5fa",
    },
    defaults: { width: 1080, height: 1920, durationInFrames: 150, fps: 30 },
    customControls: [
      {
        key: "typingSpeed",
        label: "Typing Speed",
        description: "How fast the characters appear",
        control: {
          type: "select",
          options: [
            { label: "Slow", value: "slow" },
            { label: "Normal", value: "normal" },
            { label: "Fast", value: "fast" },
          ],
        },
        defaultValue: "normal",
      },
      {
        key: "cursorColor",
        label: "Cursor Color",
        description: "Color of the blinking cursor and progress bar",
        control: { type: "color" },
        defaultValue: "#60a5fa",
      },
      {
        key: "fontStyle",
        label: "Font Style",
        description: "Typeface for the typed text",
        control: {
          type: "select",
          options: [
            { label: "Monospace", value: "mono" },
            { label: "Serif", value: "serif" },
            { label: "Sans-serif", value: "sans" },
          ],
        },
        defaultValue: "mono",
      },
      {
        key: "showScanlines",
        label: "Scanlines",
        description: "Subtle CRT scanline texture overlay",
        control: { type: "toggle" },
        defaultValue: true,
      },
    ],

    previewAnimator: ({ progress, props, containerWidth }) => {
      const text = String(props.text || "Your text here");
      const textColor = String(props.textColor ?? "#e6edf3");
      const cursorColor = String(props.cursorColor ?? "#60a5fa");
      const showScanlines = props.showScanlines !== false;
      const fontStyle = String(props.fontStyle ?? "mono");
      const typingSpeed = String(props.typingSpeed ?? "normal");

      const fi = (s: number, e: number) => fadeIn(progress, s, e);
      const speedMap: Record<string, number> = {
        slow: 0.4,
        normal: 0.7,
        fast: 1.0,
      };
      const charsVisible = Math.floor(
        text.length * Math.min(1, progress / speedMap[typingSpeed]),
      );
      const visibleText = text.slice(0, charsVisible);
      const cursorVisible =
        Math.sin(progress * (charsVisible < text.length ? 30 : 12)) > 0;

      const fontFamilyMap: Record<string, string> = {
        mono: "'Courier New', monospace",
        serif: "Georgia, serif",
        sans: "Helvetica, Arial, sans-serif",
      };

      return (
        <>
          {showScanlines && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                zIndex: 1,
                backgroundImage:
                  "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.08) 2px, rgba(0,0,0,0.08) 4px)",
              }}
            />
          )}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "12px",
            }}
          >
            {/* Terminal dots */}
            <div style={{ display: "flex", gap: "6px", opacity: fi(0, 15) }}>
              {["#ff5f57", "#febc2e", "#28c840"].map((c, i) => (
                <div
                  key={i}
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    backgroundColor: c,
                  }}
                />
              ))}
            </div>
            {/* Typed text */}
            <div
              style={{
                color: textColor,
                fontFamily: fontFamilyMap[fontStyle],
                fontSize: `${60 * containerWidth / (Number(props.width) || 1080)}px`,
                fontWeight: 700,
                textAlign: "center",
                padding: "0 16px",
                opacity: fi(5, 20),
              }}
            >
              {visibleText}
              <span
                style={{
                  color: cursorColor,
                  opacity: cursorVisible ? 1 : 0,
                  marginLeft: "2px",
                }}
              >
                ▌
              </span>
            </div>
            {/* Progress bar */}
            <div
              style={{
                width: "80px",
                height: "2px",
                backgroundColor: `${textColor}20`,
                borderRadius: "999px",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${(charsVisible / text.length) * 100}%`,
                  height: "100%",
                  backgroundColor: cursorColor,
                }}
              />
            </div>
          </div>
        </>
      );
    },

    previewRenderer: ({ bgColor, textColor, accent }) => (
      <div
        className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden"
        style={{
          backgroundColor: bgColor,
          fontFamily: "'Courier New', Courier, monospace",
        }}
      >
        {/* Fine grid overlay */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `linear-gradient(${textColor}06 1px, transparent 1px), linear-gradient(90deg, ${textColor}06 1px, transparent 1px)`,
            backgroundSize: "12px 12px",
            pointerEvents: "none",
          }}
        />

        {/* Scanlines */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.06) 2px, rgba(0,0,0,0.06) 4px)`,
            pointerEvents: "none",
          }}
        />

        {/* Vignette */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(ellipse 90% 85% at 50% 50%, transparent 40%, ${bgColor}e0 100%)`,
            pointerEvents: "none",
          }}
        />

        {/* Top accent bar */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "2px",
            background: `linear-gradient(90deg, transparent, ${accent}, #f0a500, transparent)`,
            opacity: 0.85,
          }}
        />

        {/* Bottom accent bar */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: "1px",
            background: `linear-gradient(90deg, transparent, ${accent}60, transparent)`,
          }}
        />

        {/* Corner brackets */}
        {[
          { top: 4, left: 5 },
          { top: 4, right: 5 },
          { bottom: 4, left: 5 },
          { bottom: 4, right: 5 },
        ].map((pos, i) => {
          const isRight = "right" in pos;
          const isBottom = "bottom" in pos;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                ...pos,
                width: "8px",
                height: "8px",
                borderTop: isBottom ? "none" : `1.5px solid ${accent}`,
                borderBottom: isBottom ? `1.5px solid ${accent}` : "none",
                borderLeft: isRight ? "none" : `1.5px solid ${accent}`,
                borderRight: isRight ? `1.5px solid ${accent}` : "none",
                opacity: 0.7,
              }}
            />
          );
        })}

        {/* Accent dot — top-left HUD */}
        <div
          style={{
            position: "absolute",
            top: 10,
            left: 16,
            width: 4,
            height: 4,
            borderRadius: "50%",
            backgroundColor: accent,
            boxShadow: `0 0 4px ${accent}`,
            opacity: 0.55,
          }}
        />

        {/* Terminal dots + divider */}
        <div
          className="flex items-center gap-1 mb-2"
          style={{ opacity: 0.5, zIndex: 1 }}
        >
          {["#ff5f57", "#febc2e", "#28c840"].map((c, i) => (
            <div
              key={i}
              style={{
                width: 4,
                height: 4,
                borderRadius: "50%",
                backgroundColor: c,
                boxShadow: `0 0 3px ${c}80`,
              }}
            />
          ))}
          <div
            style={{
              width: "1px",
              height: "10px",
              backgroundColor: `${textColor}20`,
              margin: "0 3px",
            }}
          />
        </div>

        {/* Typed text with cursor */}
        <div
          style={{
            color: textColor,
            fontFamily: "'Courier New', Courier, monospace",
            fontSize: "11px",
            fontWeight: "bold",
            letterSpacing: "0.5px",
            textAlign: "center",
            padding: "0 10px",
            zIndex: 1,
            textShadow: `0 0 10px ${textColor}22`,
          }}
        >
          HELLO WORLD
          <span
            style={{
              color: "#f0a500",
              marginLeft: "2px",
              opacity: 0.9,
              textShadow: `0 0 6px #f0a500cc`,
            }}
          >
            ▌
          </span>
        </div>

        {/* Segmented progress bar */}
        <div
          className="flex items-center mt-2"
          style={{ gap: "4px", zIndex: 1 }}
        >
          <span
            style={{
              color: "#f0a500",
              fontSize: "6px",
              letterSpacing: "1px",
              opacity: 0.8,
              minWidth: "18px",
            }}
          >
            65%
          </span>
          <div style={{ display: "flex", gap: "1px", height: "3px" }}>
            {Array.from({ length: 20 }).map((_, i) => (
              <div
                key={i}
                style={{
                  width: "3px",
                  height: "100%",
                  backgroundColor:
                    i < 13
                      ? i % 5 === 4
                        ? accent
                        : "#f0a500"
                      : `${textColor}14`,
                  borderRadius: "0.5px",
                  opacity: i < 13 ? 0.85 : 1,
                }}
              />
            ))}
          </div>
          <span
            style={{
              color: `${textColor}35`,
              fontSize: "6px",
              letterSpacing: "0.5px",
            }}
          >
            11/17
          </span>
        </div>
      </div>
    ),
  },

  // ── 6. Bar Chart ─────────────────────────────────────────────────────────────
  {
    id: "BarChart",
    name: "Bar Chart",
    description:
      "Animated bar chart with staggered spring entrance, per-bar color/value controls (–100 to 100), gradient fills and glow",
    tags: ["Chart", "Data", "Finance", "Animated"],
    defaultColors: {
      bgColor: "#0b0b13",
      textColor: "#f0f0f8",
      accent: "#7c3aed",
    },
    defaults: { width: 1080, height: 1920, durationInFrames: 180, fps: 30 },

    customControls: [
      // ── Global controls ──────────────────────────────────────────────
      {
        key: "subtitle",
        label: "Subtitle",
        description: "Second heading line shown beneath the title",
        control: { type: "text", placeholder: "e.g. 10-Year Median Return" },
        defaultValue: "10-Year Median Return",
      },
      {
        key: "defaultBarColor",
        label: "Default Bar Color",
        description: "Colour for positive bars with no per-bar override",
        control: { type: "color" },
        defaultValue: "#7c3aed",
      },
      {
        key: "negativeColor",
        label: "Negative Bar Color",
        description: "Colour for negative bars with no per-bar override",
        control: { type: "color" },
        defaultValue: "#e91e8c",
      },
      {
        key: "valueUnit",
        label: "Value Unit",
        description: "Suffix appended to every bar label, e.g. % or $",
        control: { type: "text", placeholder: "%" },
        defaultValue: "%",
      },
      {
        key: "showGridLines",
        label: "Show Grid Lines",
        control: { type: "toggle" },
        defaultValue: true,
      },

      // ── Per-bar VALUE sliders — range -100 to 100 ────────────────────
      {
        key: "bar1Value",
        label: "Jan — Value",
        control: { type: "slider", min: -100, max: 100, step: 0.1, unit: "%" },
        defaultValue: 0.7,
      },
      {
        key: "bar2Value",
        label: "Feb — Value",
        control: { type: "slider", min: -100, max: 100, step: 0.1, unit: "%" },
        defaultValue: 1.1,
      },
      {
        key: "bar3Value",
        label: "Mar — Value",
        control: { type: "slider", min: -100, max: 100, step: 0.1, unit: "%" },
        defaultValue: 2.5,
      },
      {
        key: "bar4Value",
        label: "Apr — Value",
        control: { type: "slider", min: -100, max: 100, step: 0.1, unit: "%" },
        defaultValue: 0.9,
      },
      {
        key: "bar5Value",
        label: "May — Value",
        control: { type: "slider", min: -100, max: 100, step: 0.1, unit: "%" },
        defaultValue: 1.1,
      },
      {
        key: "bar6Value",
        label: "Jun — Value",
        control: { type: "slider", min: -100, max: 100, step: 0.1, unit: "%" },
        defaultValue: 1.2,
      },
      {
        key: "bar7Value",
        label: "Jul — Value",
        control: { type: "slider", min: -100, max: 100, step: 0.1, unit: "%" },
        defaultValue: 2.7,
      },
      {
        key: "bar8Value",
        label: "Aug — Value",
        control: { type: "slider", min: -100, max: 100, step: 0.1, unit: "%" },
        defaultValue: 0.0,
      },
      {
        key: "bar9Value",
        label: "Sep — Value",
        control: { type: "slider", min: -100, max: 100, step: 0.1, unit: "%" },
        defaultValue: -2.2,
      },
      {
        key: "bar10Value",
        label: "Oct — Value",
        control: { type: "slider", min: -100, max: 100, step: 0.1, unit: "%" },
        defaultValue: 2.1,
      },
      {
        key: "bar11Value",
        label: "Nov — Value",
        control: { type: "slider", min: -100, max: 100, step: 0.1, unit: "%" },
        defaultValue: 3.1,
      },
      {
        key: "bar12Value",
        label: "Dec — Value",
        control: { type: "slider", min: -100, max: 100, step: 0.1, unit: "%" },
        defaultValue: 1.4,
      },

      // ── Per-bar COLOR pickers ────────────────────────────────────────
      {
        key: "bar1Color",
        label: "Jan — Color",
        control: { type: "color" },
        defaultValue: "",
      },
      {
        key: "bar2Color",
        label: "Feb — Color",
        control: { type: "color" },
        defaultValue: "",
      },
      {
        key: "bar3Color",
        label: "Mar — Color",
        control: { type: "color" },
        defaultValue: "",
      },
      {
        key: "bar4Color",
        label: "Apr — Color",
        control: { type: "color" },
        defaultValue: "",
      },
      {
        key: "bar5Color",
        label: "May — Color",
        control: { type: "color" },
        defaultValue: "",
      },
      {
        key: "bar6Color",
        label: "Jun — Color",
        control: { type: "color" },
        defaultValue: "",
      },
      {
        key: "bar7Color",
        label: "Jul — Color",
        control: { type: "color" },
        defaultValue: "",
      },
      {
        key: "bar8Color",
        label: "Aug — Color",
        control: { type: "color" },
        defaultValue: "",
      },
      {
        key: "bar9Color",
        label: "Sep — Color",
        control: { type: "color" },
        defaultValue: "#e91e8c",
      },
      {
        key: "bar10Color",
        label: "Oct — Color",
        control: { type: "color" },
        defaultValue: "",
      },
      {
        key: "bar11Color",
        label: "Nov — Color",
        control: { type: "color" },
        defaultValue: "",
      },
      {
        key: "bar12Color",
        label: "Dec — Color",
        control: { type: "color" },
        defaultValue: "",
      },
    ],

    // ── previewAnimator ────────────────────────────────────────────────
    previewAnimator: ({ progress, props, containerWidth }) => {
      const text = String(props.text || "S&P 500 Monthly Performance");
      const textColor = String(props.textColor ?? "#f0f0f8");
      const defaultBarColor = String(props.defaultBarColor ?? "#7c3aed");
      const negativeColor = String(props.negativeColor ?? "#e91e8c");
      const subtitle = String(props.subtitle ?? "10-Year Median Return");
      const valueUnit = String(props.valueUnit ?? "%");

      // Scale progress by actual template duration so timing matches the real render
      const totalFrames = Number(props.durationInFrames) || 180;
      const fi = (s: number, e: number) =>
        Math.min(1, Math.max(0, (progress * totalFrames - s) / (e - s)));

      const DEFAULT_VALS = [
        0.7, 1.1, 2.5, 0.9, 1.1, 1.2, 2.7, 0, -2.2, 2.1, 3.1, 1.4,
      ];
      const MONTH_LABELS_P = [
        "Jan.",
        "Feb.",
        "Mar.",
        "Apr.",
        "May",
        "June",
        "July",
        "Aug.",
        "Sep.",
        "Oct.",
        "Nov.",
        "Dec.",
      ];
      const VAL_KEYS_P = [
        "bar1Value",
        "bar2Value",
        "bar3Value",
        "bar4Value",
        "bar5Value",
        "bar6Value",
        "bar7Value",
        "bar8Value",
        "bar9Value",
        "bar10Value",
        "bar11Value",
        "bar12Value",
      ];
      const COL_KEYS_P = [
        "bar1Color",
        "bar2Color",
        "bar3Color",
        "bar4Color",
        "bar5Color",
        "bar6Color",
        "bar7Color",
        "bar8Color",
        "bar9Color",
        "bar10Color",
        "bar11Color",
        "bar12Color",
      ];

      const bars = MONTH_LABELS_P.map((label, i) => {
        const v = (props as Record<string, unknown>)[VAL_KEYS_P[i]];
        const c = (props as Record<string, unknown>)[COL_KEYS_P[i]];
        return {
          label,
          value:
            typeof v === "number"
              ? Math.max(-100, Math.min(100, v))
              : DEFAULT_VALS[i],
          color: typeof c === "string" && c.startsWith("#") ? c : undefined,
        };
      });

      const maxVal = Math.max(...bars.map((b) => b.value), 0.01);
      const minVal = Math.min(...bars.map((b) => b.value), 0);
      const totalRange = maxVal - minVal;
      const BASELINE_PCT = Math.abs(Math.min(minVal, 0)) / totalRange;
      const CH = 100; // preview chart height in px

      const headingFi = fi(0, 22);

      return (
        <>
          {/* ── Heading — top center ── */}
          <div
            style={{
              width: "100%",
              textAlign: "center",
              marginBottom: "6px",
              opacity: headingFi,
              transform: `translateY(${(1 - headingFi) * -12}px)`,
              flexShrink: 0,
            }}
          >
            <div
              style={{
                fontSize: `${50 * containerWidth / (Number(props.width) || 1080)}px`,
                fontWeight: 900,
                color: textColor,
                letterSpacing: "-0.5px",
                textTransform: "uppercase",
                lineHeight: 1.1,
              }}
            >
              {text}
            </div>
            <div
              style={{
                fontSize: `${28 * containerWidth / (Number(props.width) || 1080)}px`,
                color: textColor,
                opacity: fi(12, 28) * 0.45,
                letterSpacing: "3px",
                textTransform: "uppercase",
                marginTop: "3px",
              }}
            >
              {subtitle}
            </div>
            {/* Divider */}
            <div
              style={{
                margin: "5px auto 0",
                height: "2px",
                width: `${fi(16, 38) * 70}px`,
                background: `linear-gradient(90deg, transparent, ${defaultBarColor}, ${negativeColor}, transparent)`,
                borderRadius: "999px",
              }}
            />
          </div>

          {/* ── Bars ── */}
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: "3px",
              height: `${CH}px`,
              width: "100%",
              padding: "0 4px",
              flexShrink: 0,
            }}
          >
            {bars.map((bar, i) => {
              const STAGGER = 4;
              const barP = Math.min(
                1,
                Math.max(0, (progress * totalFrames - 26 - i * STAGGER) / 20),
              );
              const isNeg = bar.value < 0;
              const barColor =
                bar.color ?? (isNeg ? negativeColor : defaultBarColor);
              const barHFrac = (Math.abs(bar.value) / totalRange) * barP;
              const baselinePx = BASELINE_PCT * CH;

              return (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "flex-end",
                    paddingBottom: `${baselinePx}px`,
                    position: "relative",
                  }}
                >
                  {/* Value label */}
                  <div
                    style={{
                      position: "absolute",
                      ...(isNeg
                        ? { bottom: `${baselinePx + barHFrac * CH + 2}px` }
                        : { top: `${CH - baselinePx - barHFrac * CH - 13}px` }),
                      fontSize: "clamp(4px, 1.3vw, 6px)",
                      fontWeight: 700,
                      color: isNeg ? negativeColor : textColor,
                      whiteSpace: "nowrap",
                      opacity: barP,
                      textAlign: "center",
                      width: "100%",
                    }}
                  >
                    {bar.value.toFixed(1)}
                    {valueUnit}
                  </div>

                  {/* Bar */}
                  <div
                    style={{
                      width: "100%",
                      height: `${barHFrac * CH}px`,
                      background: `linear-gradient(180deg, ${barColor}ff, ${barColor}cc)`,
                      borderRadius: isNeg ? "0 0 3px 3px" : "3px 3px 0 0",
                      boxShadow: `0 0 8px ${barColor}55`,
                      minHeight: bar.value === 0 ? "2px" : 0,
                    }}
                  />

                  {/* Month label */}
                  <div
                    style={{
                      position: "absolute",
                      bottom: 0,
                      transform: "translateY(12px)",
                      fontSize: `${18 * containerWidth / (Number(props.width) || 1080)}px`,
                      color: textColor,
                      opacity: 0.45,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {bar.label}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Zero baseline */}
          <div
            style={{
              position: "absolute",
              bottom: `${BASELINE_PCT * CH + 18}px`,
              left: 4,
              right: 4,
              height: "1px",
              backgroundColor: textColor,
              opacity: fi(22, 42) * 0.38,
            }}
          />
        </>
      );
    },

    // ── previewRenderer (static thumbnail) ────────────────────────────
    previewRenderer: ({ bgColor, textColor, accent }) => (
      <div
        className="absolute inset-0 flex flex-col items-center justify-start p-2 overflow-hidden"
        style={{ backgroundColor: bgColor }}
      >
        {/* Glow */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background: `radial-gradient(ellipse 80% 40% at 50% 0%, ${accent}28, transparent 65%)`,
          }}
        />

        {/* Heading */}
        <div
          style={{
            width: "100%",
            textAlign: "center",
            marginBottom: "4px",
            marginTop: "2px",
            zIndex: 1,
          }}
        >
          <div
            style={{
              color: textColor,
              fontSize: "7px",
              fontWeight: 900,
              textTransform: "uppercase",
              letterSpacing: "-0.2px",
            }}
          >
            BAR CHART
          </div>
          <div
            style={{
              width: "40px",
              height: "1.5px",
              margin: "3px auto 0",
              background: `linear-gradient(90deg, transparent, ${accent}, #e91e8c, transparent)`,
            }}
          />
        </div>

        {/* Bars thumbnail */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            gap: "2px",
            height: "36px",
            width: "100%",
            padding: "0 4px",
            zIndex: 1,
          }}
        >
          {[0.7, 1.1, 2.5, 0.9, 1.1, 1.2, 2.7, 0, -2.2, 2.1, 3.1, 1.4].map(
            (v, i) => {
              const isNeg = v < 0;
              const maxAbs = 3.1;
              const h = (Math.abs(v) / (maxAbs + 2.2)) * 28;
              return (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    height: "100%",
                    display: "flex",
                    alignItems: isNeg ? "flex-start" : "flex-end",
                    paddingTop: isNeg ? "56%" : 0,
                    paddingBottom: isNeg ? 0 : "56%",
                  }}
                >
                  <div
                    style={{
                      width: "100%",
                      height: `${h}px`,
                      background: isNeg ? "#e91e8c" : accent,
                      borderRadius: isNeg ? "0 0 2px 2px" : "2px 2px 0 0",
                      boxShadow: `0 0 4px ${isNeg ? "#e91e8c" : accent}80`,
                    }}
                  />
                </div>
              );
            },
          )}
        </div>
      </div>
    ),
  },

  // ── YouTube Subscribe ─────────────────────────────────────────────────────
  // Paste this object into TEMPLATE_REGISTRY in your registry file.
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "YouTubeSubscribe",
    name: "YouTube Subscribe",
    description:
      "Animated YouTube subscribe popup with cursor, click, ripple, bell, and sparkle effects",
    tags: ["YouTube", "Social", "Subscribe", "Animated"],
    defaultColors: {
      bgColor: "#00B140",
      textColor: "#ffffff",
      accent: "#ff0000",
    },
    defaults: {
      width: 1080,
      height: 1920,
      durationInFrames: 185,
      fps: 30,
    },

    customControls: [
      {
        key: "channelName",
        label: "Channel Name",
        description: "Name displayed on the popup card",
        control: { type: "text", placeholder: "e.g. Veritasium" },
        defaultValue: "Veritasium",
      },
      {
        key: "channelDescription",
        label: "Channel Description",
        description: "Short tagline shown below the channel name",
        control: {
          type: "textarea",
          rows: 2,
          placeholder:
            "e.g. An element of truth — science, curiosity, and big ideas.",
        },
        defaultValue:
          "An element of truth — science, curiosity, and big ideas.",
      },
      {
        key: "channelIconUrl",
        label: "Channel Icon URL",
        description:
          "Paste a direct image URL for the channel avatar (leave blank for initials fallback)",
        control: {
          type: "text",
          placeholder: "https://example.com/avatar.jpg",
        },
        defaultValue: "",
      },
      {
        key: "subscriberCount",
        label: "Subscriber Count",
        description: "Display string shown in the stats strip",
        control: { type: "text", placeholder: "e.g. 15.8M" },
        defaultValue: "15.8M",
      },
      {
        key: "videoCount",
        label: "Video Count",
        description: "Display string for number of videos",
        control: { type: "text", placeholder: "e.g. 1.2K" },
        defaultValue: "1.2K",
      },
      {
        key: "viewCount",
        label: "View Count",
        description: "Display string for total channel views",
        control: { type: "text", placeholder: "e.g. 2.1B" },
        defaultValue: "2.1B",
      },
    ],

    // ── Live preview animator ───────────────────────────────────────────────
    previewAnimator: ({ progress, props, containerWidth }) => {
      const channelName = String(props.channelName ?? "Veritasium");
      const channelDescription = String(
        props.channelDescription ??
        "An element of truth — science, curiosity, and big ideas.",
      );
      const channelIconUrl = String(props.channelIconUrl ?? "");
      const subscriberCount = String(props.subscriberCount ?? "15.8M");
      const videoCount = String(props.videoCount ?? "1.2K");
      const viewCount = String(props.viewCount ?? "2.1B");

      // Scale progress by actual template duration (185 frames) so preview timing matches the real render
      const pf = progress * (Number(props.durationInFrames) || 185); // pseudo-frame

      const eio = (t: number) =>
        t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      const cardIn = Math.min(1, Math.max(0, (pf - 5) / 15));
      const subscribed = pf > 60;
      const exiting = pf > 110;
      const exitP = Math.min(1, Math.max(0, (pf - 110) / 30));

      const eibOut = (t: number) => {
        const c1 = 1.5,
          c3 = c1 + 1;
        return c3 * t * t * t - c1 * t * t;
      };

      const translateY = exiting
        ? `${eibOut(exitP) * 120}%`
        : `${(1 - eio(cardIn)) * 110}%`;
      const opacity = exiting ? 1 - eibOut(exitP) * 0.9 : eio(cardIn);
      const blurPx = exiting ? eibOut(exitP) * 10 : 0;

      const btnBg = subscribed
        ? "rgba(255,255,255,0.09)"
        : pf > 50 && pf < 60
          ? "#c00000"
          : "#ff0000";

      return (
        <div
          style={{
            position: "absolute",
            bottom: "16px",
            left: "50%",
            transform: `translateX(-50%) translateY(${translateY})`,
            width: "calc(100% - 16px)",
            opacity,
            filter: `blur(${blurPx}px)`,
            transformOrigin: "center bottom",
          }}
        >
          <div
            style={{
              background: "rgba(10,10,10,0.98)",
              borderRadius: "12px",
              border: "1px solid rgba(255,255,255,0.07)",
              boxShadow: "0 12px 32px rgba(0,0,0,0.75)",
              overflow: "hidden",
              fontFamily: "sans-serif",
            }}
          >
            {/* Shimmer */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: "2px",
                background:
                  "linear-gradient(90deg,transparent,#ff0000,#ff6644,#ff0000,transparent)",
                backgroundSize: "200% 100%",
                animation: "none",
              }}
            />

            {/* Row */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "10px 10px 8px",
              }}
            >
              {/* Avatar */}
              <div style={{ position: "relative", flexShrink: 0 }}>
                {channelIconUrl ? (
                  <img
                    src={channelIconUrl}
                    alt=""
                    style={{
                      width: "30px",
                      height: "30px",
                      borderRadius: "50%",
                      objectFit: "cover",
                      border: "1.5px solid rgba(255,30,30,0.55)",
                      display: "block",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: "30px",
                      height: "30px",
                      borderRadius: "50%",
                      background: "linear-gradient(135deg,#ff0000,#990000)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#fff",
                      fontSize: "11px",
                      fontWeight: 700,
                      border: "1.5px solid rgba(255,30,30,0.55)",
                    }}
                  >
                    {channelName.charAt(0).toUpperCase()}
                  </div>
                )}
                <div
                  style={{
                    position: "absolute",
                    bottom: 0,
                    right: 0,
                    width: "7px",
                    height: "7px",
                    background: "#ff0000",
                    borderRadius: "50%",
                    border: "1.5px solid rgba(10,10,10,0.98)",
                  }}
                />
              </div>

              {/* Text */}
              <div style={{ flex: 1, minWidth: 0 }}>
                {/* <div
                  style={{
                    fontSize: "6px",
                    fontWeight: 600,
                    letterSpacing: "1px",
                    textTransform: "uppercase",
                    color: "#ff4444",
                    marginBottom: "1px",
                  }}
                >
                  YouTube Channel
                </div> */}
                <div
                  style={{
                    fontSize: "8px",
                    fontWeight: 700,
                    color: "#fff",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {channelName}
                </div>
                <div
                  style={{
                    fontSize: "6px",
                    color: "rgba(255,255,255,0.38)",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {channelDescription}
                </div>
              </div>

              {/* Button */}
              <div
                style={{
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                  padding: "5px 10px",
                  borderRadius: "50px",
                  background: btnBg,
                  color: subscribed ? "rgba(255,255,255,0.75)" : "#fff",
                  fontSize: "7px",
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                }}
              >
                {subscribed ? "✓ 🔔 Subscribed" : "▶ Subscribe"}
              </div>

              {/* × */}
              <div
                style={{
                  width: "16px",
                  height: "16px",
                  borderRadius: "50%",
                  background: "rgba(255,255,255,0.05)",
                  color: "rgba(255,255,255,0.3)",
                  fontSize: "10px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                ×
              </div>
            </div>

            {/* Stats strip */}
            <div
              style={{
                borderTop: "1px solid rgba(255,255,255,0.05)",
                padding: "5px 12px",
                display: "flex",
                gap: "12px",
                alignItems: "center",
              }}
            >
              {[
                { icon: "▶", label: "Videos", value: videoCount },
                { icon: "👥", label: "Subs", value: subscriberCount },
                { icon: "👁", label: "Views", value: viewCount },
              ].map(({ icon, label, value }) => (
                <div
                  key={label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "3px",
                  }}
                >
                  <span style={{ fontSize: "5px", opacity: 0.35 }}>{icon}</span>
                  <span
                    style={{
                      fontSize: "6px",
                      fontWeight: 600,
                      color: "rgba(255,255,255,0.6)",
                    }}
                  >
                    {value}
                  </span>
                  <span
                    style={{ fontSize: "6px", color: "rgba(255,255,255,0.25)" }}
                  >
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    },

    // ── Static thumbnail ────────────────────────────────────────────────────
    previewRenderer: ({ bgColor, accent }) => (
      <div
        className="absolute inset-0 flex flex-col items-end justify-end p-2"
        style={{ backgroundColor: bgColor }}
      >
        <div
          style={{
            width: "100%",
            background: "rgba(10,10,10,0.98)",
            borderRadius: "8px",
            border: "1px solid rgba(255,255,255,0.07)",
            overflow: "hidden",
          }}
        >
          {/* Shimmer bar */}
          <div
            style={{
              height: "2px",
              background:
                "linear-gradient(90deg,transparent,#ff0000,#ff6644,transparent)",
            }}
          />
          {/* Row */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "6px 8px 5px",
            }}
          >
            {/* Avatar circle */}
            <div
              style={{
                width: "22px",
                height: "22px",
                borderRadius: "50%",
                background: "linear-gradient(135deg,#ff0000,#990000)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontSize: "9px",
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              V
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              {/* <div
                style={{
                  fontSize: "5px",
                  color: "#ff4444",
                  fontWeight: 600,
                  letterSpacing: "0.8px",
                  textTransform: "uppercase",
                }}
              >
                YouTube Channel
              </div> */}
              <div
                style={{
                  fontSize: "7px",
                  color: "#fff",
                  fontWeight: 700,
                }}
              >
                Veritasium
              </div>
            </div>
            {/* Sub button */}
            <div
              style={{
                padding: "3px 8px",
                borderRadius: "50px",
                background: accent ?? "#ff0000",
                color: "#fff",
                fontSize: "6px",
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              Subscribe
            </div>
          </div>
          {/* Stats */}
          <div
            style={{
              borderTop: "1px solid rgba(255,255,255,0.05)",
              padding: "3px 8px",
              display: "flex",
              gap: "8px",
            }}
          >
            {["1.2K Videos", "15.8M Subs", "2.1B Views"].map((s) => (
              <span
                key={s}
                style={{ fontSize: "5px", color: "rgba(255,255,255,0.4)" }}
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>
    ),
  },

  // ── Instagram Follow ──────────────────────────────────────────────────────
  // Paste this object into TEMPLATE_REGISTRY in your registry file.
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: "InstagramFollow",
    name: "Instagram Follow",
    description:
      "Animated Instagram follow popup — story-ring avatar, IG gradient button, cursor click, heart burst & Following state",
    tags: ["Instagram", "Social", "Follow", "Animated"],
    defaultColors: {
      bgColor: "#0a0a0a",
      textColor: "#ffffff",
      accent: "#e1306c",
    },
    defaults: {
      width: 1080,
      height: 1920,
      durationInFrames: 190,
      fps: 30,
    },

    customControls: [
      {
        key: "username",
        label: "Username",
        description: "Instagram handle (without @)",
        control: { type: "text", placeholder: "e.g. natgeo" },
        defaultValue: "natgeo",
      },
      {
        key: "displayName",
        label: "Display Name",
        description: "Full name shown below the handle",
        control: { type: "text", placeholder: "e.g. National Geographic" },
        defaultValue: "National Geographic",
      },
      {
        key: "bio",
        label: "Bio",
        description: "Short bio line shown on the card (max ~120 chars)",
        control: {
          type: "textarea",
          rows: 2,
          placeholder:
            "e.g. See the world through the eyes of the greatest photographers.",
        },
        defaultValue:
          "See the world through the eyes of the greatest photographers.",
      },
      {
        key: "avatarUrl",
        label: "Avatar URL",
        description:
          "Direct image URL for the profile photo (leave blank for initials fallback)",
        control: {
          type: "text",
          placeholder: "https://example.com/avatar.jpg",
        },
        defaultValue: "",
      },
      {
        key: "followerCount",
        label: "Followers",
        description: "Display string for follower count",
        control: { type: "text", placeholder: "e.g. 283M" },
        defaultValue: "283M",
      },
      {
        key: "followingCount",
        label: "Following",
        description: "Display string for following count",
        control: { type: "text", placeholder: "e.g. 167" },
        defaultValue: "167",
      },
      {
        key: "postCount",
        label: "Posts",
        description: "Display string for post count",
        control: { type: "text", placeholder: "e.g. 29.4K" },
        defaultValue: "29.4K",
      },
      {
        key: "isVerified",
        label: "Verified Badge",
        description: "Show Instagram verified blue tick next to username",
        control: { type: "toggle" },
        defaultValue: true,
      },
    ],

    // ── Live preview animator ─────────────────────────────────────────────────
    previewAnimator: ({ progress, props, containerWidth }) => {
      const username = String(props.username ?? "natgeo");
      const displayName = String(props.displayName ?? "National Geographic");
      const bio = String(
        props.bio ??
        "See the world through the eyes of the greatest photographers.",
      );
      const avatarUrl = String(props.avatarUrl ?? "");
      const followerCount = String(props.followerCount ?? "283M");
      const followingCount = String(props.followingCount ?? "167");
      const postCount = String(props.postCount ?? "29.4K");
      const isVerified = props.isVerified !== false;

      // Scale progress by actual template duration (190 frames) so preview timing matches the real render
      const pf = progress * (Number(props.durationInFrames) || 190); // pseudo-frame

      const eio = (t: number) =>
        t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const eob = (t: number) => {
        const c1 = 1.70158,
          c3 = c1 + 1;
        return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
      };
      const eib = (t: number) => {
        const c1 = 1.5,
          c3 = c1 + 1;
        return c3 * t * t * t - c1 * t * t;
      };
      const clp = (v: number) => Math.min(1, Math.max(0, v));
      const prg = (f: number, s: number, e: number) => clp((f - s) / (e - s));

      const cardIn = eob(prg(pf, 5, 22));
      const isFollowing = pf > 62;
      const isExiting = pf > 112;
      const exitP = eib(prg(pf, 112, 138));

      const translateY = isExiting
        ? `${exitP * 120}%`
        : `${(1 - cardIn) * 115}%`;
      const opacity = isExiting ? 1 - exitP * 0.9 : cardIn;
      const blurPx = isExiting ? exitP * 10 : 0;

      const IG_GRADIENT =
        "linear-gradient(45deg,#f09433 0%,#e6683c 25%,#dc2743 50%,#cc2366 75%,#bc1888 100%)";
      const IG_GRADIENT_RING =
        "linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)";

      const btnBg = isFollowing
        ? "rgba(255,255,255,0.08)"
        : pf > 54 && pf < 62
          ? "rgba(225,48,108,0.75)"
          : IG_GRADIENT;
      const btnBorder = isFollowing
        ? "1px solid rgba(255,255,255,0.18)"
        : "1px solid transparent";

      const ringSize = 32;
      const ringInner = ringSize - 6;

      return (
        <div
          style={{
            position: "absolute",
            bottom: "12px",
            left: "50%",
            transform: `translateX(-50%) translateY(${translateY})`,
            width: "calc(100% - 12px)",
            opacity,
            filter: `blur(${blurPx}px)`,
            transformOrigin: "center bottom",
          }}
        >
          <div
            style={{
              background: "rgba(12,12,12,0.97)",
              borderRadius: "14px",
              border: "1px solid rgba(255,255,255,0.06)",
              boxShadow: "0 12px 36px rgba(0,0,0,0.75)",
              overflow: "hidden",
              fontFamily: "sans-serif",
            }}
          >
            {/* Shimmer top bar */}
            <div
              style={{
                height: "2px",
                background:
                  "linear-gradient(90deg,transparent,#f09433,#dc2743,#bc1888,transparent)",
              }}
            />

            {/* Main row */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "10px 10px 8px",
              }}
            >
              {/* Avatar ring */}
              <div
                style={{
                  width: ringSize,
                  height: ringSize,
                  borderRadius: "50%",
                  background: IG_GRADIENT_RING,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    width: ringInner + 2,
                    height: ringInner + 2,
                    borderRadius: "50%",
                    background: "rgba(12,12,12,0.97)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt=""
                      style={{
                        width: ringInner,
                        height: ringInner,
                        borderRadius: "50%",
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: ringInner,
                        height: ringInner,
                        borderRadius: "50%",
                        background: IG_GRADIENT,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#fff",
                        fontSize: "9px",
                        fontWeight: 700,
                      }}
                    >
                      {username.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
              </div>

              {/* Text */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: "5.5px",
                    fontWeight: 600,
                    letterSpacing: "1px",
                    textTransform: "uppercase",
                    background: IG_GRADIENT,
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                    marginBottom: "1px",
                  }}
                >
                  Instagram
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "3px",
                  }}
                >
                  <span
                    style={{
                      fontSize: "8px",
                      fontWeight: 700,
                      color: "#fff",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      maxWidth: "70px",
                    }}
                  >
                    {username}
                  </span>
                  {isVerified && (
                    <svg width="8" height="8" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="12" fill="#3897f0" />
                      <path
                        d="M7 12.5l3.5 3.5 6.5-7"
                        stroke="#fff"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </div>
                <div
                  style={{
                    fontSize: "6px",
                    color: "rgba(255,255,255,0.4)",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {displayName}
                </div>
              </div>

              {/* Follow / Following button */}
              <div
                style={{
                  flexShrink: 0,
                  padding: "4px 9px",
                  borderRadius: "7px",
                  background: btnBg,
                  border: btnBorder,
                  color: isFollowing ? "rgba(255,255,255,0.7)" : "#fff",
                  fontSize: "7px",
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                  display: "flex",
                  alignItems: "center",
                  gap: "3px",
                }}
              >
                {isFollowing ? "✓ Following" : "+ Follow"}
              </div>

              {/* × */}
              <div
                style={{
                  width: "14px",
                  height: "14px",
                  borderRadius: "50%",
                  background: "rgba(255,255,255,0.05)",
                  color: "rgba(255,255,255,0.3)",
                  fontSize: "9px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                ×
              </div>
            </div>

            {/* Bio */}
            <div
              style={{
                padding: "0 10px 8px",
                fontSize: "6px",
                color: "rgba(255,255,255,0.38)",
                lineHeight: 1.5,
                overflow: "hidden",
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
              }}
            >
              {bio}
            </div>

            {/* Stats strip */}
            <div
              style={{
                borderTop: "1px solid rgba(255,255,255,0.05)",
                padding: "5px 12px",
                display: "flex",
                justifyContent: "space-around",
                alignItems: "center",
              }}
            >
              {[
                { label: "Posts", value: postCount },
                { label: "Followers", value: followerCount },
                { label: "Following", value: followingCount },
              ].map(({ label, value }) => (
                <div
                  key={label}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "1px",
                  }}
                >
                  <span
                    style={{
                      fontSize: "7px",
                      fontWeight: 700,
                      color: "rgba(255,255,255,0.8)",
                    }}
                  >
                    {value}
                  </span>
                  <span
                    style={{
                      fontSize: "5.5px",
                      color: "rgba(255,255,255,0.28)",
                    }}
                  >
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    },

    // ── Static thumbnail ──────────────────────────────────────────────────────
    previewRenderer: ({ bgColor }) => {
      const IG_GRADIENT =
        "linear-gradient(45deg,#f09433 0%,#e6683c 25%,#dc2743 50%,#cc2366 75%,#bc1888 100%)";
      const IG_RING =
        "linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)";
      return (
        <div
          className="absolute inset-0 flex flex-col items-end justify-end p-2"
          style={{ backgroundColor: bgColor }}
        >
          <div
            style={{
              width: "100%",
              background: "rgba(12,12,12,0.97)",
              borderRadius: "9px",
              border: "1px solid rgba(255,255,255,0.06)",
              overflow: "hidden",
            }}
          >
            {/* IG shimmer bar */}
            <div style={{ height: "2px", background: IG_GRADIENT }} />

            {/* Row */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "7px 8px 5px",
              }}
            >
              {/* Story-ring avatar */}
              <div
                style={{
                  width: "26px",
                  height: "26px",
                  borderRadius: "50%",
                  background: IG_RING,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    width: "22px",
                    height: "22px",
                    borderRadius: "50%",
                    background: "rgba(12,12,12,0.97)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <div
                    style={{
                      width: "19px",
                      height: "19px",
                      borderRadius: "50%",
                      background: IG_GRADIENT,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#fff",
                      fontSize: "8px",
                      fontWeight: 700,
                    }}
                  >
                    N
                  </div>
                </div>
              </div>

              {/* Text */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: "4.5px",
                    fontWeight: 600,
                    letterSpacing: "0.8px",
                    textTransform: "uppercase",
                    background: IG_GRADIENT,
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  Instagram
                </div>
                <div
                  style={{
                    fontSize: "7.5px",
                    fontWeight: 700,
                    color: "#fff",
                    display: "flex",
                    alignItems: "center",
                    gap: "2px",
                  }}
                >
                  natgeo
                  <svg width="7" height="7" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="12" fill="#3897f0" />
                    <path
                      d="M7 12.5l3.5 3.5 6.5-7"
                      stroke="#fff"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>

              {/* Follow button */}
              <div
                style={{
                  padding: "3px 9px",
                  borderRadius: "6px",
                  background: IG_GRADIENT,
                  color: "#fff",
                  fontSize: "6.5px",
                  fontWeight: 700,
                  flexShrink: 0,
                }}
              >
                Follow
              </div>
            </div>

            {/* Stats */}
            <div
              style={{
                borderTop: "1px solid rgba(255,255,255,0.05)",
                padding: "4px 8px",
                display: "flex",
                justifyContent: "space-around",
              }}
            >
              {["29.4K Posts", "283M Followers", "167 Following"].map((s) => (
                <span
                  key={s}
                  style={{ fontSize: "4.5px", color: "rgba(255,255,255,0.38)" }}
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>
      );
    },
  },

  // ── ADD MORE TEMPLATES HERE ───────────────────────────────────────────────
  // {
  //   id: "GlitchText",
  //   name: "Glitch Text",
  //   ...
  //   previewAnimator: ({ progress, props }) => {
  //     // Read your custom controls from props, return JSX
  //     const glitchIntensity = Number(props.glitchIntensity ?? 50) / 100;
  //     return <> ... </>;
  //   },
  //   previewRenderer: ({ bgColor, textColor }) => <div ... />,
  // },
];

// ── 9. Paper Unfold (registered separately to keep this block readable) ──────
// The PaperUnfold entry is appended below the array declaration.
TEMPLATE_REGISTRY.push({
  id: "PaperUnfold",
  name: "Paper Unfold",
  description: "A crumpled paper that springs open and flattens, revealing customizable text with cinematic depth",
  tags: ["Paper", "Reveal", "Cinematic", "Texture"],
  defaultColors: { bgColor: "#111111", textColor: "#2c1a0e", accent: "#d4a017" },
  defaults: { width: 1080, height: 1920, durationInFrames: 210, fps: 30 },
  customControls: [
    { key: "subtitle", label: "Subtitle / Byline", description: "Small caption below the main message", control: { type: "text", placeholder: "e.g. A handwritten note" }, defaultValue: "A handwritten note" },
    { key: "paperColor", label: "Paper Color", description: "Color of the paper sheet", control: { type: "color" }, defaultValue: "#f5f0e8" },
    {
      key: "paperTexture", label: "Paper Texture", description: "Surface pattern on the paper",
      control: { type: "select", options: [{ label: "Lined (notebook)", value: "lined" }, { label: "Grid (graph)", value: "grid" }, { label: "Plain (blank)", value: "plain" }, { label: "Aged (worn)", value: "aged" }] },
      defaultValue: "lined",
    },
    {
      key: "unfoldStyle", label: "Unfold Style", description: "Physics feel of the animation",
      control: { type: "select", options: [{ label: "Smooth (elegant)", value: "smooth" }, { label: "Snap (quick)", value: "snap" }, { label: "Bounce (playful)", value: "bounce" }] },
      defaultValue: "smooth",
    },
    { key: "shadowIntensity", label: "Shadow Depth", description: "Intensity of drop shadows and fold creases", control: { type: "slider", min: 0, max: 100, step: 5, unit: "%" }, defaultValue: 70 },
    { key: "showWrinkles", label: "Show Crumple Creases", description: "Procedural wrinkle lines that fade as paper flattens", control: { type: "toggle" }, defaultValue: true },
  ],

  previewAnimator: ({ progress, props }) => {
    const text = String(props.text || "Your text here");
    const textColor = String(props.textColor ?? "#2c1a0e");
    const paperColor = String(props.paperColor ?? "#f5f0e8");
    const paperTexture = String(props.paperTexture ?? "lined");
    const shadowIntensity = Number(props.shadowIntensity ?? 70) / 100;
    const subtitle = String(props.subtitle ?? "");
    const showWrinkles = props.showWrinkles !== false;

    const fi = (s: number, e: number) => fadeIn(progress, s, e);
    const unfoldProg = Math.min(1, progress * 2.5);
    const easedUnfold = ease.inOut(unfoldProg);
    const paperScale = 0.5 + easedUnfold * 0.5;
    const rotX = 55 - easedUnfold * 55; // interpolate(unfoldProg, [0,1], [55, 0])
    const rotY = 40 - easedUnfold * 40; // interpolate(unfoldProg, [0,1], [40, 0])
    const wrinkleOp = Math.max(0, 1 - unfoldProg * 1.4) * (showWrinkles ? 1 : 0);
    const textOp = fi(65, 100);
    const lineColor = "rgba(100,80,60,0.12)";
    const lineStyle: React.CSSProperties =
      paperTexture === "grid"
        ? { backgroundImage: `linear-gradient(${lineColor} 1px, transparent 1px), linear-gradient(90deg, ${lineColor} 1px, transparent 1px)`, backgroundSize: "12px 12px" }
        : paperTexture === "lined"
          ? { backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 9px, ${lineColor} 9px, ${lineColor} 10px)` }
          : {};

    const insetMap = ["0 50% 50% 0", "0 0 50% 50%", "50% 50% 0 0", "50% 0 0 50%"] as const;
    const panelDefs = [
      { origin: "left top", rx: -rotX, ry: -rotY, lx: "25% 30%" },
      { origin: "right top", rx: -rotX * 0.9, ry: rotY * 0.9, lx: "75% 30%" },
      { origin: "left bottom", rx: rotX * 0.8, ry: -rotY * 0.8, lx: "25% 70%" },
      { origin: "right bottom", rx: rotX * 0.85, ry: rotY * 0.85, lx: "75% 70%" },
    ];

    return (
      <>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.4) 100%)" }} />
        <div style={{ position: "absolute", bottom: "14%", left: "50%", transform: `translateX(-50%) scaleX(${0.5 + easedUnfold * 0.4})`, width: "75%", height: "8px", background: `radial-gradient(ellipse at center, rgba(0,0,0,${shadowIntensity * 0.5}) 0%, transparent 70%)`, filter: `blur(${4 + easedUnfold * 8}px)` }} />
        <div style={{ position: "absolute", top: "8%", left: "10%", right: "10%", bottom: "22%", transform: `scale(${paperScale})`, filter: `drop-shadow(0px 4px 12px rgba(0,0,0,${shadowIntensity * 0.5}))` }}>
          <div style={{ position: "absolute", inset: 0, backgroundColor: paperColor, borderRadius: "3px", overflow: "hidden", ...lineStyle }} />
          {wrinkleOp > 0.05 && (<div style={{ position: "absolute", inset: 0, opacity: wrinkleOp, backgroundImage: "repeating-linear-gradient(37deg, transparent, transparent 18px, rgba(120,90,50,0.08) 18px, rgba(120,90,50,0.08) 19px)", pointerEvents: "none" }} />)}
          {panelDefs.map((p, i) => (
            <div key={i} style={{ position: "absolute", inset: 0, clipPath: `inset(${insetMap[i]})`, backgroundColor: paperColor, backgroundImage: `radial-gradient(ellipse at ${p.lx}, rgba(255,255,255,0.3) 0%, transparent 60%)`, transformOrigin: p.origin, transform: `perspective(300px) rotateX(${p.rx}deg) rotateY(${p.ry}deg) scale(${0.55 + easedUnfold * 0.45})` }} />
          ))}
          <div style={{ position: "absolute", top: "5%", bottom: "5%", left: "50%", width: "1px", transform: "translateX(-50%)", background: "rgba(0,0,0,0.08)", opacity: easedUnfold }} />
          <div style={{ position: "absolute", left: "5%", right: "5%", top: "50%", height: "1px", transform: "translateY(-50%)", background: "rgba(0,0,0,0.08)", opacity: easedUnfold }} />
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "16px", opacity: textOp }}>
            <div style={{ color: textColor, fontSize: "clamp(10px, 3.5vw, 16px)", fontWeight: 700, textAlign: "center", lineHeight: 1.25, marginBottom: subtitle ? "6px" : 0 }}>{text}</div>
            {subtitle && (<div style={{ color: textColor, fontSize: "clamp(6px, 2vw, 9px)", letterSpacing: "2px", textTransform: "uppercase", opacity: 0.5 }}>{subtitle}</div>)}
          </div>
        </div>
      </>
    );
  },

  previewRenderer: ({ bgColor, textColor }) => (
    <div className="absolute inset-0 flex items-center justify-center" style={{ backgroundColor: bgColor }}>
      <div style={{ position: "absolute", inset: "12% 14% 24%", backgroundColor: "#f5f0e8", borderRadius: "3px", boxShadow: "0 6px 24px rgba(0,0,0,0.5)", backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 9px, rgba(100,80,60,0.1) 9px, rgba(100,80,60,0.1) 10px)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "12px", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: 0, bottom: 0, left: "12%", width: "1px", backgroundColor: "rgba(220,80,80,0.2)" }} />
        <div style={{ position: "absolute", top: "5%", bottom: "5%", left: "50%", width: "1px", background: "rgba(0,0,0,0.06)", transform: "translateX(-50%)" }} />
        <div style={{ position: "absolute", left: "5%", right: "5%", top: "50%", height: "1px", background: "rgba(0,0,0,0.06)", transform: "translateY(-50%)" }} />
        <div style={{ position: "absolute", inset: 0, clipPath: "inset(0 50% 50% 0)", backgroundColor: "#f5f0e8", backgroundImage: "radial-gradient(ellipse, rgba(255,255,255,0.3) 0%, transparent 60%)", transform: "perspective(200px) rotateX(-12deg) rotateY(-12deg)", transformOrigin: "left top" }} />
        <div style={{ position: "absolute", inset: 0, clipPath: "inset(0 0 50% 50%)", backgroundColor: "#f5f0e8", backgroundImage: "radial-gradient(ellipse, rgba(255,255,255,0.2) 0%, transparent 60%)", transform: "perspective(200px) rotateX(-10deg) rotateY(12deg)", transformOrigin: "right top" }} />
        <div className="text-center font-bold" style={{ color: textColor, fontSize: "9px", lineHeight: 1.3, zIndex: 2 }}>PAPER<br />UNFOLD</div>
      </div>
    </div>
  ),
});

// ─── Helpers ────────────────────────────────────────────────────────────────

export function getTemplate(id: string): TemplateDefinition | undefined {
  return TEMPLATE_REGISTRY.find((t) => t.id === id);
}

export function buildDefaultProps(
  template: TemplateDefinition,
  overrides: Record<string, unknown> = {},
): Record<string, unknown> {
  const base: Record<string, unknown> = {
    text: "Create something the world has never seen",
    bgColor: template.defaultColors.bgColor,
    textColor: template.defaultColors.textColor,
    // Typography defaults
    fontFace: "helvetica",
    fontSize: 1,
    fontWeight: "900",
    letterSpacing: -0.03,
    textTransform: "uppercase",
    lineHeight: 1.15,
  };
  for (const ctrl of template.customControls ?? []) {
    base[ctrl.key] = ctrl.defaultValue;
  }
  return { ...base, ...overrides };
}
