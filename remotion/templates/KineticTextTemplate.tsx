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
  animationStyle?: "pop" | "slam" | "fadeup";
  showGrid?: boolean;
}

const Word: React.FC<{
  word: string; startFrame: number; textColor: string; bgColor: string;
  fps: number; animationStyle: string; s: number;
  fontFamily: string; fontWeight: string; fontSize: number;
  letterSpacing: number; textTransform: string;
}> = ({ word, startFrame, textColor, bgColor, fps, animationStyle, s, fontFamily, fontWeight, fontSize, letterSpacing, textTransform }) => {
  const frame = useCurrentFrame();

  const scale = animationStyle === "slam"
    ? interpolate(frame, [startFrame, startFrame + 8], [2, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : spring({ fps, frame: frame - startFrame, config: { damping: 10, stiffness: 120, mass: 0.8 }, durationInFrames: 25 });

  const opacity = interpolate(frame, [startFrame, startFrame + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rotate = animationStyle === "pop"
    ? interpolate(frame, [startFrame, startFrame + 20], [-8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 0;
  const translateY = animationStyle === "fadeup"
    ? interpolate(frame, [startFrame, startFrame + 20], [40 * s, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 0;

  const flashProgress = interpolate(frame, [startFrame, startFrame + 5, startFrame + 12], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bg = flashProgress > 0.5 ? textColor : "transparent";
  const color = flashProgress > 0.5 ? bgColor : textColor;

  return (
    <span style={{
      display: "inline-block",
      opacity,
      transform: `scale(${scale}) rotate(${rotate}deg) translateY(${translateY}px)`,
      transformOrigin: "center bottom",
      fontSize: `${96 * s * fontSize}px`,
      fontWeight,
      fontFamily,
      letterSpacing: `${letterSpacing}em`,
      textTransform: textTransform as React.CSSProperties["textTransform"],
      color,
      backgroundColor: bg,
      padding: `0 ${8 * s}px`,
      marginRight: `${16 * s}px`,
      lineHeight: 1,
    }}>
      {word}
    </span>
  );
};

export const KineticTextTemplate: React.FC<Props> = ({
  text, bgColor, textColor,
  fontFace = "helvetica", fontSize = 1, fontWeight = "900",
  letterSpacing = -0.03, textTransform = "uppercase", lineHeight = 1.15,
  animationStyle = "pop", showGrid = true,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width } = useVideoConfig();
  const s = width / 1080;
  const fontFamily = FONT_MAP[fontFace] ?? FONT_MAP.helvetica;
  const words = text.split(" ").filter(Boolean);
  const framesPerWord = Math.min(18, Math.floor(80 / Math.max(words.length, 1)));

  const bgPulse = interpolate(Math.sin((frame / fps) * Math.PI * 2), [-1, 1], [0.97, 1.03]);
  const exitOpacity = interpolate(frame, [durationInFrames - 18, durationInFrames - 3], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const progressWidth = interpolate(frame, [0, durationInFrames], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scanlineY = interpolate(frame, [0, durationInFrames], [-100, 2100]);

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor, transform: `scale(${bgPulse})`, opacity: exitOpacity, overflow: "hidden" }}>
      <div style={{ position: "absolute", top: `${scanlineY}px`, left: 0, right: 0, height: `${2 * s}px`, backgroundColor: textColor, opacity: 0.08 }} />
      {showGrid && (
        <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(${textColor}08 1px, transparent 1px), linear-gradient(90deg, ${textColor}08 1px, transparent 1px)`, backgroundSize: `${60 * s}px ${60 * s}px` }} />
      )}
      <div style={{ position: "absolute", top: `${50 * s}px`, left: "50%", transform: "translateX(-50%)", fontSize: `${22 * s}px`, color: textColor, opacity: 0.2, fontFamily: "monospace", letterSpacing: `${4 * s}px` }}>
        {String(Math.min(words.length, Math.floor(frame / framesPerWord) + 1)).padStart(2, "0")} / {String(words.length).padStart(2, "0")}
      </div>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: `${80 * s}px`, zIndex: 1 }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", maxWidth: `${900 * s}px`, textAlign: "center", lineHeight }}>
          {words.map((word, i) => (
            <Word
              key={i}
              word={word}
              startFrame={10 + i * framesPerWord}
              textColor={textColor}
              bgColor={bgColor}
              fps={fps}
              animationStyle={animationStyle}
              s={s}
              fontFamily={fontFamily}
              fontWeight={fontWeight}
              fontSize={fontSize}
              letterSpacing={letterSpacing}
              textTransform={textTransform}
            />
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", bottom: 0, left: 0, width: `${progressWidth}%`, height: `${4 * s}px`, backgroundColor: textColor, opacity: 0.5 }} />
    </AbsoluteFill>
  );
};
