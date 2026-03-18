import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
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
  typingSpeed?: "slow" | "normal" | "fast";
  cursorColor?: string;
  fontStyle?: "mono" | "serif" | "sans";
  showScanlines?: boolean;
  accentColor?: string;
  showGlitch?: boolean;
}


const SPEED_MAP = {
  slow: 90,
  normal: 55,
  fast: 28,
};

export const TypewriterSubtitleTemplate: React.FC<Props> = ({
  text,
  bgColor = "#08090c",
  textColor = "#e8e4d9",
  fontFace = "helvetica",
  fontSize = 1,
  fontWeight = "700",
  letterSpacing = 0.01,
  textTransform = "none",
  typingSpeed = "normal",
  cursorColor = "#f0a500",
  fontStyle = "mono",
  showScanlines = true,
  accentColor = "#00d4c8",
  showGlitch = true,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, width } = useVideoConfig();
  const s = width / 1080;
  const resolvedFontFamily = FONT_MAP[fontFace] ?? FONT_MAP[fontStyle === "mono" ? "spacemono" : fontStyle === "serif" ? "playfair" : "helvetica"] ?? FONT_MAP.helvetica;

  const typingDuration = SPEED_MAP[typingSpeed];

  const visibleCharacters = Math.floor(
    interpolate(frame, [10, 10 + typingDuration], [0, text.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );

  const isTyping = visibleCharacters < text.length;
  const cursorOpacity = isTyping ? 1 : frame % 18 < 8 ? 1 : 0;

  // Scene fade
  const opacity = interpolate(
    frame,
    [0, 14, durationInFrames - 20, durationInFrames - 4],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Subtle upward drift post-type
  const translateY = interpolate(
    frame,
    [10 + typingDuration, 10 + typingDuration + 40],
    [6 * s, -14 * s],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Progress ratio
  const progress = visibleCharacters / text.length;

  // Glitch offset
  const glitchFrames = [12, 13, 28, 29, 44, 45];
  const isGlitchFrame = showGlitch && glitchFrames.includes(frame % 60);
  const glitchX = isGlitchFrame ? (frame % 2 === 0 ? 3 * s : -3 * s) : 0;
  const glitchOpacity = isGlitchFrame ? 0.7 : 0;

  // Corner bracket animation
  const bracketScale = interpolate(frame, [0, 20], [0.7, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bracketOpacity = interpolate(frame, [0, 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Data readout flicker
  const dataOpacity = interpolate(frame, [20, 36], [0, 0.55], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bgColor,
        opacity,
        overflow: "hidden",
        fontFamily: FONT_MAP.mono,
      }}
    >
      {/* Fine grid overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `
            linear-gradient(${textColor}06 1px, transparent 1px),
            linear-gradient(90deg, ${textColor}06 1px, transparent 1px)
          `,
          backgroundSize: `${48 * s}px ${48 * s}px`,
          zIndex: 1,
          pointerEvents: "none",
        }}
      />

      {/* Scanlines */}
      {showScanlines && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `repeating-linear-gradient(
              0deg,
              transparent,
              transparent ${2 * s}px,
              ${textColor}04 ${2 * s}px,
              ${textColor}04 ${4 * s}px
            )`,
            zIndex: 2,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 90% 85% at 50% 50%, transparent 40%, ${bgColor}e0 100%)`,
          zIndex: 3,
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
          height: `${3 * s}px`,
          background: `linear-gradient(90deg, transparent, ${accentColor}, ${cursorColor}, transparent)`,
          opacity: 0.85,
          zIndex: 10,
        }}
      />

      {/* Bottom accent bar */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: `${2 * s}px`,
          background: `linear-gradient(90deg, transparent, ${accentColor}60, transparent)`,
          zIndex: 10,
        }}
      />

      {/* Glitch ghost layer */}
      {showGlitch && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `translateX(${glitchX * 2}px)`,
            opacity: glitchOpacity,
            color: accentColor,
            fontFamily: FONT_MAP[fontStyle],
            fontSize: `${72 * s}px`,
            fontWeight: "bold",
            textAlign: "center",
            padding: `${80 * s}px`,
            maxWidth: `${880 * s}px`,
            margin: "0 auto",
            zIndex: 4,
            mixBlendMode: "screen",
            letterSpacing: `${2 * s}px`,
            filter: "blur(0.5px)",
          }}
        >
          {text.slice(0, visibleCharacters)}
        </div>
      )}

      {/* Corner brackets */}
      {[
        { top: 48 * s, left: 60 * s },
        { top: 48 * s, right: 60 * s },
        { bottom: 48 * s, left: 60 * s },
        { bottom: 48 * s, right: 60 * s },
      ].map((pos, i) => {
        const isRight = "right" in pos;
        const isBottom = "bottom" in pos;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              ...pos,
              width: `${40 * s}px`,
              height: `${40 * s}px`,
              borderTop: isBottom ? "none" : `${2 * s}px solid ${accentColor}`,
              borderBottom: isBottom ? `${2 * s}px solid ${accentColor}` : "none",
              borderLeft: isRight ? "none" : `${2 * s}px solid ${accentColor}`,
              borderRight: isRight ? `${2 * s}px solid ${accentColor}` : "none",
              opacity: bracketOpacity * 0.7,
              transform: `scale(${bracketScale})`,
              transformOrigin: isRight
                ? isBottom
                  ? "bottom right"
                  : "top right"
                : isBottom
                  ? "bottom left"
                  : "top left",
              zIndex: 8,
            }}
          />
        );
      })}

      {/* HUD: top-left status dot */}
      <div
        style={{
          position: "absolute",
          top: 64 * s,
          left: 112 * s,
          display: "flex",
          alignItems: "center",
          gap: `${10 * s}px`,
          opacity: dataOpacity,
          zIndex: 9,
        }}
      >
        <div
          style={{
            width: `${8 * s}px`,
            height: `${8 * s}px`,
            borderRadius: "50%",
            backgroundColor: accentColor,
            boxShadow: `0 0 ${8 * s}px ${accentColor}`,
          }}
        />
      </div>

      {/* HUD: top-right frame counter (hidden) */}
      <div
        style={{
          position: "absolute",
          top: 64 * s,
          right: 112 * s,
          opacity: dataOpacity,
          zIndex: 9,
          color: `${textColor}40`,
          fontSize: `${18 * s}px`,
          letterSpacing: `${3 * s}px`,
          fontVariantNumeric: "tabular-nums",
        }}
      />

      {/* Main content */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: `${80 * s}px`,
          zIndex: 6,
          transform: `translateY(${translateY}px) translateX(${glitchX}px)`,
        }}
      >
        {/* Terminal dots */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: `${8 * s}px`,
            marginBottom: `${36 * s}px`,
            opacity: bracketOpacity * 0.5,
          }}
        >
          {["#ff5f57", "#febc2e", "#28c840"].map((c, i) => (
            <div
              key={i}
              style={{
                width: `${12 * s}px`,
                height: `${12 * s}px`,
                borderRadius: "50%",
                backgroundColor: c,
                boxShadow: `0 0 ${6 * s}px ${c}80`,
              }}
            />
          ))}
          <div
            style={{
              width: `${1 * s}px`,
              height: `${20 * s}px`,
              backgroundColor: `${textColor}20`,
              margin: `0 ${8 * s}px`,
            }}
          />
        </div>

        {/* Typed text */}
        <div
          style={{
            textAlign: "center",
            maxWidth: `${900 * s}px`,
            lineHeight: 1.35,
            position: "relative",
          }}
        >
          {text
            .slice(0, visibleCharacters)
            .split("")
            .map((char, index) => {
              const charFrame =
                frame - 10 - Math.floor((index / text.length) * typingDuration);
              const charScale = interpolate(charFrame, [0, 5], [1.4, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              const charOpacity = interpolate(charFrame, [0, 3], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });

              return (
                <span
                  key={index}
                  style={{
                    display: "inline-block",
                    fontFamily: resolvedFontFamily,
                    fontSize: `${68 * s * fontSize}px`,
                    fontWeight,
                    color: textColor,
                    transform: `scale(${charScale})`,
                    transformOrigin: "center bottom",
                    opacity: charOpacity,
                    whiteSpace: char === " " ? "pre" : "normal",
                    textShadow: `0 0 ${30 * s}px ${textColor}22`,
                    letterSpacing: `${letterSpacing}em`,
                    textTransform: textTransform as React.CSSProperties["textTransform"],
                  }}
                >
                  {char === " " ? "\u00A0" : char}
                </span>
              );
            })}

          {/* Cursor */}
          <span
            style={{
              display: "inline-block",
              fontSize: `${68 * s}px`,
              color: cursorColor,
              opacity: cursorOpacity,
              marginLeft: `${4 * s}px`,
              verticalAlign: "middle",
              fontFamily: FONT_MAP.mono,
              fontWeight: "bold",
              textShadow: `0 0 ${20 * s}px ${cursorColor}cc, 0 0 ${40 * s}px ${cursorColor}60`,
              filter: "brightness(1.2)",
            }}
          >
            ▌
          </span>
        </div>

        {/* Progress bar — segmented */}
        <div
          style={{
            marginTop: `${52 * s}px`,
            width: `${860 * s}px`,
            maxWidth: "100%",
            display: "flex",
            alignItems: "center",
            gap: `${12 * s}px`,
          }}
        >
          {/* Percentage label */}
          <span
            style={{
              color: cursorColor,
              fontSize: `${18 * s}px`,
              letterSpacing: `${2 * s}px`,
              opacity: 0.8,
              minWidth: `${52 * s}px`,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {String(Math.round(progress * 100)).padStart(3, "\u00A0")}%
          </span>

          {/* Segmented track */}
          <div
            style={{
              flex: 1,
              display: "flex",
              gap: `${3 * s}px`,
              height: `${6 * s}px`,
            }}
          >
            {Array.from({ length: 40 }).map((_, i) => {
              const segmentFilled = i / 40 < progress;
              return (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    height: "100%",
                    backgroundColor: segmentFilled
                      ? i % 5 === 4
                        ? accentColor
                        : cursorColor
                      : `${textColor}14`,
                    borderRadius: `${1 * s}px`,
                    opacity: segmentFilled ? 0.85 : 1,
                    boxShadow: segmentFilled
                      ? `0 0 ${4 * s}px ${cursorColor}80`
                      : "none",
                  }}
                />
              );
            })}
          </div>

          {/* Char count */}
          <span
            style={{
              color: `${textColor}35`,
              fontSize: `${16 * s}px`,
              letterSpacing: `${1 * s}px`,
              minWidth: `${72 * s}px`,
              textAlign: "right",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {visibleCharacters}/{text.length}
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
