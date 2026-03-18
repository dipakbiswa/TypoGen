import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Img,
  staticFile,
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
  imageUrl?: string;
  paperColor?: string;
  foldStyle?: "book" | "envelope" | "cross";
  shadowIntensity?: number;
}

// A single paper "panel" that folds open
const FoldPanel: React.FC<{
  frame: number;
  fps: number;
  delay: number;
  origin: "left" | "right" | "top" | "bottom";
  paperColor: string;
  shadowColor: string;
  shadowIntensity: number;
  style?: React.CSSProperties;
}> = ({
  frame,
  fps,
  delay,
  origin,
  paperColor,
  shadowColor,
  shadowIntensity,
  style,
}) => {
    const progress = spring({
      fps,
      frame: frame - delay,
      config: { damping: 18, stiffness: 80, mass: 1.2 },
      durationInFrames: 45,
    });

    const clampedProgress = Math.min(Math.max(progress, 0), 1);

    const rotateAxis =
      origin === "left" || origin === "right" ? "rotateY" : "rotateX";

    const sign = origin === "left" || origin === "top" ? -1 : 1;

    const angle = interpolate(clampedProgress, [0, 1], [0, sign * 90]);

    const transformOriginMap = {
      left: "left center",
      right: "right center",
      top: "center top",
      bottom: "center bottom",
    };

    // Shadow on the inner face of the fold
    const shadowOpacity =
      interpolate(clampedProgress, [0, 0.5, 1], [0.6, 0.3, 0]) *
      (shadowIntensity / 100);

    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: paperColor,
          transformOrigin: transformOriginMap[origin],
          transform: `perspective(1200px) ${rotateAxis}(${angle}deg)`,
          backfaceVisibility: "hidden",
          ...style,
        }}
      >
        {/* Paper texture lines */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `repeating-linear-gradient(
            0deg,
            transparent,
            transparent 28px,
            ${shadowColor}06 28px,
            ${shadowColor}06 29px
          )`,
          }}
        />
        {/* Fold crease shadow */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              origin === "left"
                ? `linear-gradient(to right, transparent 80%, rgba(0,0,0,${shadowOpacity}))`
                : origin === "right"
                  ? `linear-gradient(to left, transparent 80%, rgba(0,0,0,${shadowOpacity}))`
                  : origin === "top"
                    ? `linear-gradient(to bottom, transparent 80%, rgba(0,0,0,${shadowOpacity}))`
                    : `linear-gradient(to top, transparent 80%, rgba(0,0,0,${shadowOpacity}))`,
          }}
        />
      </div>
    );
  };

// Decorative paper edge torn texture
const TornEdge: React.FC<{ color: string; side: "top" | "bottom" }> = ({
  color,
  side,
}) => {
  const points =
    side === "top"
      ? "0,0 60,8 120,2 180,10 240,4 300,12 360,3 420,9 480,1 540,11 600,5 660,10 720,2 780,8 840,0 900,6 960,1 1020,8 1080,0 1080,20 0,20"
      : "0,20 60,12 120,18 180,10 240,16 300,8 360,17 420,11 480,19 540,9 600,15 660,10 720,18 780,12 840,20 900,14 960,19 1020,12 1080,20 1080,0 0,0";

  return (
    <svg
      viewBox="0 0 1080 20"
      style={{
        position: "absolute",
        [side]: 0,
        left: 0,
        width: "100%",
        height: "20px",
        zIndex: 10,
      }}
      preserveAspectRatio="none"
    >
      <polygon points={points} fill={color} />
    </svg>
  );
};

export const PaperCutOutTemplate: React.FC<Props> = ({
  text,
  bgColor,
  textColor,
  fontFace = "helvetica", fontSize = 1, fontWeight = "900",
  letterSpacing = -0.03, textTransform = "uppercase", lineHeight = 1.1,
  imageUrl,
  paperColor = "#f5f0e8",
  foldStyle = "book",
  shadowIntensity = 70,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width } = useVideoConfig();
  const s = width / 1080;
  const fontFamily = FONT_MAP[fontFace] ?? FONT_MAP.helvetica;

  // Overall scene fade-out
  const exitOpacity = interpolate(
    frame,
    [durationInFrames - 18, durationInFrames - 3],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Image reveal (fades in as panels fold away)
  const imageReveal = interpolate(frame, [20, 55], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Subtle zoom on revealed image
  const imageScale = interpolate(
    frame,
    [55, durationInFrames - 20],
    [1, 1.05],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  // Text entrance
  const textY = spring({
    fps,
    frame: frame - 65,
    config: { damping: 14, stiffness: 100, mass: 0.9 },
    durationInFrames: 30,
  });
  const textTranslateY = interpolate(textY, [0, 1], [60 * s, 0]);
  const textOpacity = interpolate(frame, [65, 80], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Drop shadow for floating paper
  const shadowY = interpolate(frame, [0, 30], [0, 8], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const shadowColor = "#000000";

  // Fold delays and panel config per style
  const panelConfig: {
    origin: "left" | "right" | "top" | "bottom";
    delay: number;
    clipPath: string;
  }[] =
    foldStyle === "book"
      ? [
        { origin: "left", delay: 8, clipPath: "inset(0 50% 0 0)" },
        { origin: "right", delay: 8, clipPath: "inset(0 0 0 50%)" },
      ]
      : foldStyle === "envelope"
        ? [
          { origin: "top", delay: 5, clipPath: "inset(0 0 50% 0)" },
          { origin: "bottom", delay: 15, clipPath: "inset(50% 0 0 0)" },
          { origin: "left", delay: 28, clipPath: "inset(0 50% 0 0)" },
          { origin: "right", delay: 28, clipPath: "inset(0 0 0 50%)" },
        ]
        : [
          // "cross" — 4-quadrant unfold
          { origin: "left", delay: 5, clipPath: "inset(0 50% 50% 0)" },
          { origin: "right", delay: 5, clipPath: "inset(0 0 50% 50%)" },
          { origin: "top", delay: 18, clipPath: "inset(50% 50% 0 0)" },
          { origin: "bottom", delay: 18, clipPath: "inset(50% 0 0 50%)" },
        ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bgColor,
        opacity: exitOpacity,
        overflow: "hidden",
      }}
    >
      {/* Background texture */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `radial-gradient(${paperColor}22 1px, transparent 1px)`,
          backgroundSize: "32px 32px",
        }}
      />

      {/* Main paper card */}
      <div
        style={{
          position: "absolute",
          top: "10%",
          left: "8%",
          right: "8%",
          bottom: "18%",
          borderRadius: "6px",
          filter: `drop-shadow(0px ${shadowY + 4}px 24px rgba(0,0,0,${shadowIntensity / 200})) drop-shadow(0px 2px 6px rgba(0,0,0,0.2))`,
        }}
      >
        {/* Revealed image underneath */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "6px",
            overflow: "hidden",
            opacity: imageReveal,
            transform: `scale(${imageScale})`,
          }}
        >
          {imageUrl ? (
            <Img
              src={imageUrl}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            // Placeholder: geometric paper-cut illustration (mirrors the GIF style)
            <div
              style={{
                width: "100%",
                height: "100%",
                backgroundColor: "#eeff41",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
              }}
            >
              {/* Dog shape */}
              <div style={{ position: "relative", marginRight: "60px" }}>
                <div
                  style={{
                    width: 120,
                    height: 110,
                    backgroundColor: "#3355cc",
                    clipPath:
                      "polygon(15% 0%, 85% 0%, 100% 30%, 100% 100%, 0% 100%, 0% 30%)",
                    position: "absolute",
                    top: 0,
                    left: 0,
                  }}
                />
                <div
                  style={{
                    width: 80,
                    height: 80,
                    backgroundColor: "#2244bb",
                    clipPath:
                      "polygon(30% 0%, 80% 10%, 100% 60%, 70% 100%, 10% 100%, 0% 50%)",
                    position: "absolute",
                    top: -50,
                    left: 10,
                  }}
                />
                <div
                  style={{
                    width: 30,
                    height: 16,
                    backgroundColor: "#e86c2c",
                    position: "absolute",
                    top: 55,
                    left: 20,
                    borderRadius: "2px",
                  }}
                />
              </div>
              {/* Cat shape */}
              <div style={{ position: "relative" }}>
                <div
                  style={{
                    width: 100,
                    height: 90,
                    backgroundColor: "#223399",
                    clipPath:
                      "polygon(20% 0%, 80% 0%, 100% 40%, 100% 100%, 0% 100%, 0% 40%)",
                    position: "absolute",
                    top: 0,
                    left: 0,
                  }}
                />
                <div
                  style={{
                    width: 70,
                    height: 70,
                    backgroundColor: "#1a2d88",
                    clipPath:
                      "polygon(20% 0%, 80% 0%, 100% 60%, 50% 100%, 0% 60%)",
                    position: "absolute",
                    top: -45,
                    left: 15,
                  }}
                />
                {/* Ears */}
                <div
                  style={{
                    width: 18,
                    height: 22,
                    backgroundColor: "#223399",
                    clipPath: "polygon(50% 0%, 100% 100%, 0% 100%)",
                    position: "absolute",
                    top: -65,
                    left: 8,
                  }}
                />
                <div
                  style={{
                    width: 18,
                    height: 22,
                    backgroundColor: "#223399",
                    clipPath: "polygon(50% 0%, 100% 100%, 0% 100%)",
                    position: "absolute",
                    top: -65,
                    right: 8,
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Torn paper edges on top and bottom of card */}
        <TornEdge color={paperColor} side="top" />
        <TornEdge color={paperColor} side="bottom" />

        {/* Folding panels */}
        {panelConfig.map((panel, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              inset: 0,
              clipPath: panel.clipPath,
              borderRadius: "6px",
            }}
          >
            <FoldPanel
              frame={frame}
              fps={fps}
              delay={panel.delay}
              origin={panel.origin}
              paperColor={paperColor}
              shadowColor={shadowColor}
              shadowIntensity={shadowIntensity}
            />
          </div>
        ))}
      </div>

      {/* Text label — appears after image is revealed */}
      <div
        style={{
          position: "absolute",
          bottom: "6%",
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: textOpacity,
          transform: `translateY(${textTranslateY}px)`,
          padding: `0 ${80 * s}px`,
        }}
      >
        <div
          style={{
            display: "inline-block",
            color: textColor,
            fontSize: `${52 * s * fontSize}px`,
            fontWeight,
            fontFamily,
            letterSpacing: `${letterSpacing}em`,
            textTransform: textTransform as React.CSSProperties["textTransform"],
            lineHeight,
            textShadow: `0 ${2 * s}px ${12 * s}px rgba(0,0,0,0.25)`,
          }}
        >
          {text}
        </div>
        {/* Decorative underline */}
        <div
          style={{
            width: `${60 * s}px`,
            height: `${3 * s}px`,
            backgroundColor: textColor,
            margin: `${14 * s}px auto 0`,
            opacity: 0.5,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
