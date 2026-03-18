import {
  AbsoluteFill,
  useCurrentFrame,
  interpolate,
  useVideoConfig,
  Easing,
} from "remotion";
import { FONT_MAP } from "../fonts";

export interface BarData {
  label: string;
  value: number;
  color?: string;
}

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
  subtitle?: string;
  defaultBarColor?: string;
  negativeColor?: string;
  valueUnit?: string;
  showGridLines?: boolean;
  bar1Value?: number; bar1Color?: string;
  bar2Value?: number; bar2Color?: string;
  bar3Value?: number; bar3Color?: string;
  bar4Value?: number; bar4Color?: string;
  bar5Value?: number; bar5Color?: string;
  bar6Value?: number; bar6Color?: string;
  bar7Value?: number; bar7Color?: string;
  bar8Value?: number; bar8Color?: string;
  bar9Value?: number; bar9Color?: string;
  bar10Value?: number; bar10Color?: string;
  bar11Value?: number; bar11Color?: string;
  bar12Value?: number; bar12Color?: string;
  [key: string]: unknown;
}

const MONTH_LABELS = ["Jan.", "Feb.", "Mar.", "Apr.", "May", "June", "July", "Aug.", "Sep.", "Oct.", "Nov.", "Dec."];
const DEFAULT_VALUES = [0.7, 1.1, 2.5, 0.9, 1.1, 1.2, 2.7, 0.0, -2.2, 2.1, 3.1, 1.4];

const VAL_KEYS = ["bar1Value", "bar2Value", "bar3Value", "bar4Value", "bar5Value", "bar6Value", "bar7Value", "bar8Value", "bar9Value", "bar10Value", "bar11Value", "bar12Value"] as const;
const COL_KEYS = ["bar1Color", "bar2Color", "bar3Color", "bar4Color", "bar5Color", "bar6Color", "bar7Color", "bar8Color", "bar9Color", "bar10Color", "bar11Color", "bar12Color"] as const;

function easeOutBack(t: number): number {
  const c1 = 1.15;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export const BarChartTemplate: React.FC<Props> = (props) => {
  const {
    text = "S&P 500 Monthly Performance",
    bgColor = "#0b0b13",
    textColor = "#f0f0f8",
    fontFace = "helvetica",
    fontSize = 1,
    fontWeight = "900",
    letterSpacing = -0.03,
    textTransform = "uppercase",
    subtitle = "10-Year Median Return",
    defaultBarColor = "#7c3aed",
    negativeColor = "#e91e8c",
    valueUnit = "%",
    showGridLines = true,
  } = props;
  const fontFamily = FONT_MAP[fontFace] ?? FONT_MAP.helvetica;
  const sizeMult = fontSize ?? 1;

  const frame = useCurrentFrame();
  const { durationInFrames, width } = useVideoConfig();
  const s = width / 1080; // scale factor

  const bars: BarData[] = MONTH_LABELS.map((label, i) => {
    const v = (props as Record<string, unknown>)[VAL_KEYS[i]];
    const c = (props as Record<string, unknown>)[COL_KEYS[i]];
    return {
      label,
      value: typeof v === "number" ? Math.max(-100, Math.min(100, v)) : DEFAULT_VALUES[i],
      color: typeof c === "string" && c.startsWith("#") ? c : undefined,
    };
  });

  const globalOpacity = interpolate(frame, [durationInFrames - 18, durationInFrames - 3], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const headingOpacity = interpolate(frame, [0, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const headingY = interpolate(frame, [0, 22], [-38 * s, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const subtitleOpacity = interpolate(frame, [14, 36], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const dividerScale = interpolate(frame, [20, 48], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });

  const values = bars.map((b) => b.value);
  const maxVal = Math.max(...values, 0.01);
  const minVal = Math.min(...values, 0);
  const totalRange = maxVal - minVal;
  const BASELINE_PCT = Math.abs(Math.min(minVal, 0)) / totalRange;

  const STAGGER = 5;
  const BAR_ANIM = 28;

  const gridOpacityAnim = (isZero: boolean) =>
    interpolate(frame, [30, 52], [0, isZero ? 0.45 : 0.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bgColor,
        opacity: globalOpacity,
        fontFamily,
        overflow: "hidden",
      }}
    >
      {/* Ambient top glow */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(ellipse 85% 45% at 50% 0%, ${defaultBarColor}28 0%, transparent 60%)` }} />
      {/* Dot texture */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", backgroundImage: `radial-gradient(circle, ${textColor}0d 1px, transparent 1px)`, backgroundSize: `${44 * s}px ${44 * s}px` }} />
      {/* Bottom vignette */}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: `${240 * s}px`, pointerEvents: "none", background: `linear-gradient(to top, ${bgColor}ee, transparent)` }} />

      {/* TITLE BLOCK */}
      <div
        style={{
          position: "absolute",
          top: `${80 * s}px`,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          opacity: headingOpacity,
          transform: `translateY(${headingY}px)`,
          padding: `0 ${72 * s}px`,
          boxSizing: "border-box",
        }}
      >
        {/* Main title */}
        <div style={{ fontSize: `${78 * s * sizeMult}px`, fontWeight, color: textColor, letterSpacing: `${letterSpacing}em`, lineHeight: 1.05, textTransform: textTransform as React.CSSProperties["textTransform"], fontFamily }}>
          {text}
        </div>

        {/* Subtitle */}
        <div style={{ marginTop: `${20 * s}px`, fontSize: `${30 * s * sizeMult}px`, fontWeight: "300", color: textColor, opacity: subtitleOpacity * 0.5, letterSpacing: `${6 * s}px`, textTransform: "uppercase", fontFamily }}>
          {subtitle}
        </div>

        {/* Animated gradient divider */}
        <div style={{ margin: `${30 * s}px auto 0`, height: `${3 * s}px`, width: `${340 * s}px`, transformOrigin: "center", transform: `scaleX(${dividerScale})`, background: `linear-gradient(90deg, transparent, ${defaultBarColor}dd, ${negativeColor}dd, transparent)`, borderRadius: "999px" }} />
      </div>

      {/* CHART BLOCK */}
      <div
        style={{
          position: "absolute",
          top: `${388 * s}px`,
          bottom: `${80 * s}px`,
          left: `${72 * s}px`,
          right: `${72 * s}px`,
        }}
      >
        {/* Grid lines layer */}
        {showGridLines && (
          <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {[0.25, 0.5, 0.75, 1.0].map((lvl) => {
              const posH = 1 - BASELINE_PCT;
              const yFrac = 1 - (BASELINE_PCT + lvl * posH * (maxVal / totalRange));
              return (
                <div key={`pg-${lvl}`} style={{ position: "absolute", top: `${yFrac * 100}%`, left: 0, right: 0, height: "1px", backgroundColor: textColor, opacity: gridOpacityAnim(false) }} />
              );
            })}
            {/* Zero baseline */}
            <div style={{ position: "absolute", top: `${(1 - BASELINE_PCT) * 100}%`, left: 0, right: 0, height: `${2 * s}px`, backgroundColor: textColor, opacity: gridOpacityAnim(true), zIndex: 3 }} />
            {/* Negative grid lines */}
            {minVal < 0 && [0.5, 1.0].map((lvl) => {
              const negH = BASELINE_PCT;
              const yFrac = 1 - (BASELINE_PCT - lvl * negH);
              return (
                <div key={`ng-${lvl}`} style={{ position: "absolute", top: `${yFrac * 100}%`, left: 0, right: 0, height: "1px", backgroundColor: negativeColor, opacity: gridOpacityAnim(false) * 0.7 }} />
              );
            })}
          </div>
        )}

        {/* Bars row */}
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "flex-end", gap: `${10 * s}px` }}>
          {bars.map((bar, i) => {
            const startF = 40 + i * STAGGER;
            const rawT = Math.min(1, Math.max(0, (frame - startF) / BAR_ANIM));
            const barProgress = easeOutBack(rawT);

            const isNeg = bar.value < 0;
            const barColor = bar.color ?? (isNeg ? negativeColor : defaultBarColor);

            const baselineFrac = BASELINE_PCT;
            const barFrac = (Math.abs(bar.value) / totalRange) * barProgress;

            const labelOpacity = interpolate(frame, [startF + BAR_ANIM, startF + BAR_ANIM + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const monthOpacity = interpolate(frame, [startF + 8, startF + 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

            return (
              <div key={i} style={{ flex: 1, height: "100%", position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", paddingBottom: `${baselineFrac * 100}%` }}>
                {/* Value label */}
                <div
                  style={{
                    position: "absolute",
                    ...(isNeg
                      ? { top: `${(1 - baselineFrac + barFrac) * 100}%`, transform: `translateY(${8 * s}px)` }
                      : { bottom: `${(baselineFrac + barFrac) * 100}%`, transform: `translateY(${-10 * s}px)` }),
                    fontSize: `${22 * s * sizeMult}px`,
                    fontWeight: "800",
                    fontFamily,
                    color: isNeg ? negativeColor : textColor,
                    opacity: labelOpacity,
                    whiteSpace: "nowrap",
                    zIndex: 4,
                    textShadow: `0 0 ${20 * s}px ${barColor}90`,
                    letterSpacing: `${-0.5 * s}px`,
                    textAlign: "center",
                    width: "100%",
                  }}
                >
                  {bar.value.toFixed(1)}{valueUnit}
                </div>

                {/* Bar body */}
                <div
                  style={{
                    width: "100%",
                    height: `${barFrac * 100}%`,
                    background: isNeg
                      ? `linear-gradient(180deg, ${barColor}f0 0%, ${barColor} 100%)`
                      : `linear-gradient(180deg, ${barColor}ff 0%, ${barColor}cc 100%)`,
                    borderRadius: isNeg ? `0 0 ${10 * s}px ${10 * s}px` : `${10 * s}px ${10 * s}px 0 0`,
                    boxShadow: `0 0 ${30 * s}px ${barColor}55, 0 0 ${8 * s}px ${barColor}30`,
                    position: "relative",
                    overflow: "hidden",
                    minHeight: bar.value === 0 ? `${3 * s}px` : 0,
                  }}
                >
                  {/* Gloss sheen */}
                  <div style={{ position: "absolute", top: 0, left: "8%", width: "28%", bottom: 0, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.13), transparent)" }} />
                  {/* Top highlight for positive bars */}
                  {!isNeg && (
                    <div style={{ position: "absolute", top: 0, left: "10%", right: "10%", height: `${2 * s}px`, background: "rgba(255,255,255,0.28)", borderRadius: "999px" }} />
                  )}
                </div>

                {/* Month label */}
                <div
                  style={{
                    position: "absolute",
                    bottom: 0,
                    transform: `translateY(${46 * s}px)`,
                    fontSize: `${20 * s * sizeMult}px`,
                    fontWeight: "500",
                    fontFamily,
                    color: textColor,
                    opacity: monthOpacity * 0.5,
                    whiteSpace: "nowrap",
                    letterSpacing: `${0.3 * s}px`,
                  }}
                >
                  {bar.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
