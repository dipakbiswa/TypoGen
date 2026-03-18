import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { FONT_MAP } from "../fonts";

interface Props {
  text: string;
  bgColor: string;
  textColor: string;
  // Typography globals
  fontFace?: string;
  fontSize?: number;
  fontWeight?: string;
  letterSpacing?: number;
  textTransform?: string;
  lineHeight?: number;
  // Custom controls
  accentLineColor?: string;
  showQuoteMark?: boolean;
}

export const MinimalQuoteTemplate: React.FC<Props> = ({
  text, bgColor, textColor,
  fontFace = "helvetica", fontSize = 1, fontWeight = "900",
  letterSpacing = -0.03, textTransform = "uppercase", lineHeight = 1.15,
  accentLineColor, showQuoteMark = true,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width } = useVideoConfig();
  const s = width / 1080;
  const lineColor = accentLineColor || textColor;
  const fontFamily = FONT_MAP[fontFace] ?? FONT_MAP.helvetica;
  const sizeMult = fontSize ?? 1;

  const lineWidth = interpolate(frame, [10, 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textOpacity = interpolate(frame, [30, 60], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textY = interpolate(frame, [30, 60], [40 * s, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const quoteScale = spring({ fps, frame: frame - 5, config: { damping: 12, stiffness: 80 }, durationInFrames: 40 });
  const authorOpacity = interpolate(frame, [70, 100], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exitOpacity = interpolate(frame, [durationInFrames - 20, durationInFrames - 5], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const words = text.split(" ");
  const half = Math.ceil(words.length / 2);
  const line1 = words.slice(0, half).join(" ");
  const line2 = words.slice(half).join(" ");

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: `${80 * s}px`, opacity: exitOpacity }}>
      <div style={{ width: `${lineWidth * 120 * s}px`, height: `${2 * s}px`, backgroundColor: lineColor, opacity: 0.3, marginBottom: `${60 * s}px` }} />

      {showQuoteMark && (
        <div style={{ fontSize: `${200 * s}px`, color: textColor, opacity: 0.08, lineHeight: 1, fontFamily: "Georgia, serif", transform: `scale(${quoteScale})`, position: "absolute", top: `${160 * s}px`, left: `${80 * s}px` }}>
          "
        </div>
      )}

      <div style={{ opacity: textOpacity, transform: `translateY(${textY}px)`, textAlign: "center", position: "relative", zIndex: 1 }}>
        <div style={{
          fontSize: `${72 * s * sizeMult}px`,
          fontWeight,
          color: textColor,
          lineHeight,
          letterSpacing: `${letterSpacing}em`,
          fontFamily,
          textTransform: textTransform as React.CSSProperties["textTransform"],
        }}>
          <div>{line1}</div>
          {line2 && (
            <div style={{ opacity: interpolate(frame, [50, 75], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), transform: `translateY(${interpolate(frame, [50, 75], [20 * s, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)` }}>
              {line2}
            </div>
          )}
        </div>
      </div>

      <div style={{ opacity: authorOpacity, marginTop: `${80 * s}px`, display: "flex", alignItems: "center", gap: `${20 * s}px` }}>
        <div style={{ width: `${40 * s}px`, height: `${1 * s}px`, backgroundColor: lineColor, opacity: 0.4 }} />
        <span style={{ fontSize: `${28 * s}px`, color: textColor, opacity: 0.5, letterSpacing: `${6 * s}px`, textTransform: "uppercase", fontFamily, fontWeight: "300" }}>TYPOGEN</span>
        <div style={{ width: `${40 * s}px`, height: `${1 * s}px`, backgroundColor: lineColor, opacity: 0.4 }} />
      </div>

      <div style={{ width: `${lineWidth * 120 * s}px`, height: `${2 * s}px`, backgroundColor: lineColor, opacity: 0.3, marginTop: `${60 * s}px` }} />
    </AbsoluteFill>
  );
};
