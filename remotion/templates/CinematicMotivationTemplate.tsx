import { AbsoluteFill, useCurrentFrame, interpolate, useVideoConfig } from "remotion";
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
  glowIntensity?: number;
  barColor?: string;
  subtitle?: string;
}

export const CinematicMotivationTemplate: React.FC<Props> = ({
  text, bgColor, textColor,
  fontFace = "helvetica", fontSize = 1, fontWeight = "900",
  letterSpacing = -0.03, textTransform = "uppercase", lineHeight = 1.15,
  glowIntensity = 60, barColor = "#000000", subtitle = "TYPOGEN STUDIO",
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width } = useVideoConfig();
  const s = width / 1080;
  const fontFamily = FONT_MAP[fontFace] ?? FONT_MAP.helvetica;
  const sizeMult = fontSize ?? 1;

  const glow = (glowIntensity / 100) * 40 * s;
  const barHeight = interpolate(frame, [0, 25], [200 * s, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const vignetteOpacity = interpolate(Math.sin((frame / fps) * Math.PI * 0.5), [-1, 1], [0.3, 0.5]);
  const bgScale = interpolate(frame, [0, durationInFrames], [1, 1.08], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const glowAnim = interpolate(Math.sin((frame / fps) * Math.PI), [-1, 1], [glow * 0.5, glow]);
  const exitOpacity = interpolate(frame, [durationInFrames - 20, durationInFrames - 5], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const words = text.split(" ");
  const mid = Math.ceil(words.length / 2);
  const top = words.slice(0, mid).join(" ");
  const bottom = words.slice(mid).join(" ");

  const topOpacity = interpolate(frame, [25, 55], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const topY = interpolate(frame, [25, 55], [30 * s, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bottomOpacity = interpolate(frame, [45, 75], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bottomY = interpolate(frame, [45, 75], [30 * s, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const subtitleOpacity = interpolate(frame, [70, 100], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const subtitleX = interpolate(frame, [70, 100], [-60 * s, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accentWidth = interpolate(frame, [15, 40], [0, 80 * s], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const textStyle: React.CSSProperties = {
    fontWeight,
    color: textColor,
    lineHeight,
    letterSpacing: `${letterSpacing}em`,
    fontFamily,
    textTransform: textTransform as React.CSSProperties["textTransform"],
    textShadow: `0 0 ${glowAnim}px ${textColor}60, 0 0 ${glowAnim * 2}px ${textColor}20`,
  };

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", opacity: exitOpacity }}>
      <div style={{ position: "absolute", inset: 0, backgroundColor: bgColor, transform: `scale(${bgScale})` }} />
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,${vignetteOpacity}) 100%)` }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: `repeating-linear-gradient(0deg, ${textColor}04 0px, ${textColor}04 1px, transparent 1px, transparent ${8 * s}px)`, opacity: 0.5 }} />

      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: `${100 * s}px ${80 * s}px` }}>
        <div style={{ width: `${accentWidth}px`, height: `${3 * s}px`, backgroundColor: textColor, marginBottom: `${50 * s}px`, opacity: 0.6 }} />

        <div style={{ textAlign: "center" }}>
          <div style={{
            opacity: topOpacity,
            transform: `translateY(${topY}px)`,
            fontSize: `${88 * s * sizeMult}px`,
            marginBottom: `${12 * s}px`,
            ...textStyle,
          }}>
            {top}
          </div>
          {bottom && (
            <div style={{
              opacity: bottomOpacity,
              transform: `translateY(${bottomY}px)`,
              fontSize: `${88 * s * sizeMult}px`,
              ...textStyle,
            }}>
              {bottom}
            </div>
          )}
        </div>

        <div style={{ width: `${accentWidth}px`, height: `${3 * s}px`, backgroundColor: textColor, marginTop: `${50 * s}px`, opacity: 0.6 }} />

        {subtitle && (
          <div style={{ marginTop: `${40 * s}px`, opacity: subtitleOpacity, transform: `translateX(${subtitleX}px)`, display: "flex", alignItems: "center", gap: `${16 * s}px` }}>
            <div style={{ width: `${24 * s}px`, height: `${1 * s}px`, backgroundColor: textColor, opacity: 0.4 }} />
            <span style={{ fontSize: `${22 * s}px`, color: textColor, opacity: 0.5, letterSpacing: `${8 * s}px`, textTransform: "uppercase", fontFamily, fontWeight: "300" }}>
              {subtitle}
            </span>
            <div style={{ width: `${24 * s}px`, height: `${1 * s}px`, backgroundColor: textColor, opacity: 0.4 }} />
          </div>
        )}
      </div>

      {/* Cinematic bars */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: `${barHeight}px`, backgroundColor: barColor, zIndex: 10 }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: `${barHeight}px`, backgroundColor: barColor, zIndex: 10 }} />
    </AbsoluteFill>
  );
};
