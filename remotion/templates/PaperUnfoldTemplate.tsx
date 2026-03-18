import {
    AbsoluteFill,
    useCurrentFrame,
    useVideoConfig,
    interpolate,
    spring,
} from "remotion";
import { FONT_MAP } from "../fonts";

// ─── Props ───────────────────────────────────────────────────────────────────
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
    paperTexture?: "lined" | "grid" | "plain" | "aged";
    unfoldStyle?: "smooth" | "snap" | "bounce";
    shadowIntensity?: number;
    paperColor?: string;
    showWrinkles?: boolean;
}

// ─── Wrinkle SVG overlay ──────────────────────────────────────────────────────
const Wrinkles: React.FC<{ opacity: number; paperColor: string }> = ({ opacity, paperColor }) => {
    const creaseColor =
        paperColor === "#f5f0e8" || paperColor === "#fff8dc"
            ? "rgba(160,130,90,0.25)"
            : "rgba(0,0,0,0.18)";

    const lines = [
        "M 120 200 Q 340 240 560 180 Q 780 120 960 230",
        "M 80 480 Q 300 420 520 500 Q 740 560 960 480",
        "M 200 720 Q 420 680 620 760 Q 820 820 1000 740",
        "M 60 920 Q 280 870 520 940 Q 740 1000 940 900",
        "M 140 1120 Q 360 1060 580 1140 Q 780 1200 980 1100",
        "M 100 1360 Q 320 1300 560 1380 Q 780 1440 960 1340",
        "M 200 1560 Q 440 1500 660 1580 Q 860 1640 1040 1540",
        "M 80 1760 Q 300 1700 560 1780 Q 780 1840 1000 1740",
        "M 0 400 Q 200 600 400 500 Q 600 400 800 600",
        "M 880 200 Q 700 500 800 900 Q 900 1200 740 1600",
        "M 160 800 Q 360 1000 280 1300 Q 200 1600 400 1800",
    ];

    return (
        <svg
            viewBox="0 0 1080 1920"
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity, pointerEvents: "none" }}
            preserveAspectRatio="none"
        >
            {lines.map((d, i) => (
                <path key={i} d={d} stroke={creaseColor} strokeWidth={i < 8 ? 1.5 : 1} fill="none" strokeLinecap="round" />
            ))}
            <path
                d="M 120 200 Q 340 240 560 180 Q 780 120 960 230"
                stroke="rgba(255,255,255,0.18)"
                strokeWidth={0.8}
                fill="none"
                strokeLinecap="round"
            />
        </svg>
    );
};

// ─── Paper grain texture ──────────────────────────────────────────────────────
const PaperGrain: React.FC<{ texture?: string }> = ({ texture }) => {
    const freq = texture === "aged" ? "0.85" : "0.65";
    const op = texture === "aged" ? "0.18" : "0.10";
    const url = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)' opacity='${op}'/%3E%3C/svg%3E")`;
    return (
        <div
            style={{
                position: "absolute",
                inset: 0,
                backgroundImage: url,
                backgroundSize: "200px 200px",
                mixBlendMode: "multiply",
                opacity: 0.7,
                pointerEvents: "none",
            }}
        />
    );
};

// ─── Ruled / grid lines ───────────────────────────────────────────────────────
const PaperLines: React.FC<{ texture: string; paperColor: string }> = ({ texture, paperColor }) => {
    if (texture === "plain" || texture === "aged") return null;
    const lineColor =
        paperColor === "#f0fff4" || paperColor === "#e8f4f8"
            ? "rgba(0,80,180,0.12)"
            : "rgba(100,80,60,0.12)";
    const bgImg =
        texture === "grid"
            ? `linear-gradient(${lineColor} 1px, transparent 1px), linear-gradient(90deg, ${lineColor} 1px, transparent 1px)`
            : `repeating-linear-gradient(0deg, transparent, transparent 39px, ${lineColor} 39px, ${lineColor} 40px)`;
    return (
        <div
            style={{
                position: "absolute",
                inset: 0,
                backgroundImage: bgImg,
                backgroundSize: texture === "grid" ? "60px 60px" : "100% 40px",
                pointerEvents: "none",
            }}
        />
    );
};

// ─── Single crumple/unfold panel ─────────────────────────────────────────────
const CrumplePanel: React.FC<{
    frame: number;
    fps: number;
    delay: number;
    damping: number;
    stiffness: number;
    paperColor: string;
    shadowIntensity: number;
    x: "left" | "right";
    y: "top" | "bottom";
    crumpledClip: string;
    flatClip: string;
}> = ({ frame, fps, delay, damping, stiffness, paperColor, shadowIntensity, x, y, crumpledClip, flatClip }) => {
    const p = spring({ fps, frame: frame - delay, config: { damping, stiffness, mass: 1.0 }, durationInFrames: 50 });
    const progress = Math.min(Math.max(p, 0), 1);

    const rotX = y === "top"
        ? interpolate(progress, [0, 1], [-62, 0])
        : interpolate(progress, [0, 1], [62, 0]);
    const rotY = x === "left"
        ? interpolate(progress, [0, 1], [-45, 0])
        : interpolate(progress, [0, 1], [45, 0]);
    const skewX = interpolate(progress, [0, 0.4, 1], [x === "left" ? 14 : -14, x === "left" ? 6 : -6, 0]);
    const skewY = interpolate(progress, [0, 0.4, 1], [y === "top" ? 10 : -10, y === "top" ? 4 : -4, 0]);
    const scale = interpolate(progress, [0, 0.3, 1], [0.52, 0.78, 1]);
    const shadowOpacity = interpolate(progress, [0, 0.4, 1], [0.55, 0.35, 0]) * (shadowIntensity / 100);

    const transformOrigin =
        x === "left" && y === "top" ? "left top"
            : x === "right" && y === "top" ? "right top"
                : x === "left" && y === "bottom" ? "left bottom"
                    : "right bottom";

    const clipBlended = `polygon(${interpolateClipPath(crumpledClip, flatClip, progress)})`;
    const lightX = x === "left" ? "20% 40%" : "80% 40%";
    const shadowXGrad = x === "left"
        ? `linear-gradient(to right, transparent 60%, rgba(0,0,0,${shadowOpacity}) 100%)`
        : `linear-gradient(to left, transparent 60%, rgba(0,0,0,${shadowOpacity}) 100%)`;
    const shadowYGrad = y === "top"
        ? `linear-gradient(to bottom, transparent 60%, rgba(0,0,0,${shadowOpacity * 0.7}) 100%)`
        : `linear-gradient(to top, transparent 60%, rgba(0,0,0,${shadowOpacity * 0.7}) 100%)`;

    return (
        <div
            style={{
                position: "absolute",
                inset: 0,
                clipPath: clipBlended,
                transformOrigin,
                transform: `perspective(1400px) rotateX(${rotX}deg) rotateY(${rotY}deg) skewX(${skewX}deg) skewY(${skewY}deg) scale(${scale})`,
                backgroundColor: paperColor,
                backgroundImage: `radial-gradient(ellipse at ${lightX}, rgba(255,255,255,0.28) 0%, transparent 70%)`,
            }}
        >
            <div style={{ position: "absolute", inset: 0, background: shadowXGrad }} />
            <div style={{ position: "absolute", inset: 0, background: shadowYGrad }} />
        </div>
    );
};

function interpolateClipPath(from: string, to: string, t: number): string {
    const fromParts = from.trim().split(/\s+/);
    const toParts = to.trim().split(/\s+/);
    return fromParts
        .map((v, i) => {
            const fv = parseFloat(v.replace("%", ""));
            const tv = parseFloat((toParts[i] ?? v).replace("%", ""));
            const blended = fv + (tv - fv) * t;
            return v.includes("%") ? `${blended.toFixed(2)}%` : `${blended.toFixed(2)}`;
        })
        .join(" ");
}

// ─── Drop shadow ellipse ──────────────────────────────────────────────────────
const DropShadow: React.FC<{ progress: number; shadowIntensity: number; s: number }> = ({ progress, shadowIntensity, s }) => {
    const opacity = interpolate(progress, [0, 1], [0, shadowIntensity / 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const blur = interpolate(progress, [0, 1], [4, 40], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const scaleX = interpolate(progress, [0, 1], [0.5, 0.88], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return (
        <div
            style={{
                position: "absolute",
                bottom: `${14 * s}%`,
                left: "50%",
                transform: `translateX(-50%) scaleX(${scaleX})`,
                width: `${82 * s}%`,
                height: `${20 * s}px`,
                background: `radial-gradient(ellipse at center, rgba(0,0,0,${opacity}) 0%, transparent 70%)`,
                filter: `blur(${blur * s}px)`,
                pointerEvents: "none",
            }}
        />
    );
};

// ─── Main template ────────────────────────────────────────────────────────────
export const PaperUnfoldTemplate: React.FC<Props> = ({
    text,
    bgColor,
    textColor,
    fontFace = "helvetica",
    fontSize = 1,
    fontWeight = "700",
    letterSpacing = 0,
    textTransform = "none",
    lineHeight = 1.25,
    subtitle = "",
    paperTexture = "lined",
    unfoldStyle = "smooth",
    shadowIntensity = 70,
    paperColor = "#f5f0e8",
    showWrinkles = true,
}) => {
    const frame = useCurrentFrame();
    const { fps, durationInFrames, width } = useVideoConfig();
    const s = width / 1080;
    const fontFamily = FONT_MAP[fontFace] ?? FONT_MAP.helvetica;
    const sizeMult = fontSize ?? 1;

    const springCfg =
        unfoldStyle === "snap"
            ? { damping: 28, stiffness: 220 }
            : unfoldStyle === "bounce"
                ? { damping: 10, stiffness: 100 }
                : { damping: 18, stiffness: 80 };

    const masterProgress = spring({ fps, frame, config: springCfg, durationInFrames: 60 });
    const clampedMaster = Math.min(Math.max(masterProgress, 0), 1);

    const settleY = interpolate(clampedMaster, [0, 1], [60 * s, 0]);
    const paperScale = interpolate(clampedMaster, [0, 1], [0.88, 1]);

    const wrinkleOpacity = interpolate(clampedMaster, [0, 0.6, 1], [1, 0.55, 0.18], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
    });

    const textSpring = spring({ fps, frame: frame - 58, config: { damping: 14, stiffness: 100, mass: 0.9 }, durationInFrames: 30 });
    const textOpacity = interpolate(frame, [58, 78], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const textY = interpolate(Math.min(Math.max(textSpring, 0), 1), [0, 1], [30 * s, 0]);

    const subtitleOpacity = interpolate(frame, [72, 95], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const subtitleX = interpolate(frame, [72, 95], [-20 * s, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

    const exitOpacity = interpolate(frame, [durationInFrames - 18, durationInFrames - 3], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
    });

    const floatY = interpolate(Math.sin((frame / fps) * Math.PI * 0.35), [-1, 1], [0, 5 * s]);

    const panels = [
        { x: "left" as const, y: "top" as const, delay: 0, crumpled: "0% 0%, 58% 3%, 55% 52%, 3% 50%", flat: "0% 0%, 50% 0%, 50% 50%, 0% 50%" },
        { x: "right" as const, y: "top" as const, delay: 4, crumpled: "42% 2%, 100% 0%, 97% 48%, 45% 52%", flat: "50% 0%, 100% 0%, 100% 50%, 50% 50%" },
        { x: "left" as const, y: "bottom" as const, delay: 8, crumpled: "3% 50%, 55% 48%, 52% 97%, 0% 100%", flat: "0% 50%, 50% 50%, 50% 100%, 0% 100%" },
        { x: "right" as const, y: "bottom" as const, delay: 12, crumpled: "45% 48%, 97% 52%, 100% 100%, 48% 100%", flat: "50% 50%, 100% 50%, 100% 100%, 50% 100%" },
    ];

    // Crease line opacity (appears as panels settle)
    const creaseOpacity = interpolate(clampedMaster, [0.6, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const shadowAmt = shadowIntensity / 100;
    const dropFilterShadow = `drop-shadow(0px ${(6 + floatY * 0.5) * s}px ${28 * s}px rgba(0,0,0,${shadowAmt * 0.55})) drop-shadow(0px ${2 * s}px ${8 * s}px rgba(0,0,0,0.18))`;

    return (
        <AbsoluteFill style={{ backgroundColor: bgColor, opacity: exitOpacity, overflow: "hidden" }}>
            {/* Vignette */}
            <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.35) 100%)" }} />
            {/* Ambient glow */}
            <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 48%, ${paperColor}18 0%, transparent 65%)` }} />
            {/* Drop shadow ellipse */}
            <DropShadow progress={clampedMaster} shadowIntensity={shadowIntensity} s={s} />

            {/* Paper card */}
            <div
                style={{
                    position: "absolute",
                    top: `${8 * s}%`,
                    left: `${8 * s}%`,
                    right: `${8 * s}%`,
                    bottom: `${20 * s}%`,
                    transform: `translateY(${settleY + floatY}px) scale(${paperScale})`,
                    filter: dropFilterShadow,
                }}
            >
                {/* Flat paper base */}
                <div style={{ position: "absolute", inset: 0, backgroundColor: paperColor, borderRadius: `${4 * s}px`, overflow: "hidden" }}>
                    <PaperLines texture={paperTexture ?? "lined"} paperColor={paperColor} />
                    <PaperGrain texture={paperTexture} />
                    {paperTexture === "aged" && (
                        <div
                            style={{
                                position: "absolute",
                                inset: 0,
                                background: "radial-gradient(ellipse at 30% 70%, rgba(160,110,40,0.12) 0%, transparent 60%), radial-gradient(ellipse at 70% 30%, rgba(140,90,20,0.08) 0%, transparent 50%)",
                            }}
                        />
                    )}
                    {(paperTexture === "lined" || paperTexture === "plain") && (
                        <div style={{ position: "absolute", top: 0, bottom: 0, left: `${8 * s}%`, width: `${1.5 * s}px`, backgroundColor: "rgba(220,80,80,0.22)" }} />
                    )}
                </div>

                {/* Wrinkle creases */}
                {showWrinkles && <Wrinkles opacity={wrinkleOpacity} paperColor={paperColor} />}

                {/* 4-quadrant crumple panels */}
                {panels.map((panel, i) => (
                    <CrumplePanel
                        key={i}
                        frame={frame}
                        fps={fps}
                        delay={panel.delay}
                        damping={springCfg.damping}
                        stiffness={springCfg.stiffness}
                        paperColor={paperColor}
                        shadowIntensity={shadowIntensity}
                        x={panel.x}
                        y={panel.y}
                        crumpledClip={panel.crumpled}
                        flatClip={panel.flat}
                    />
                ))}

                {/* Vertical center crease */}
                <div
                    style={{
                        position: "absolute",
                        top: `${5 * s}%`,
                        bottom: `${5 * s}%`,
                        left: "50%",
                        width: `${1 * s}px`,
                        transform: "translateX(-50%)",
                        background: `linear-gradient(to bottom, transparent, rgba(0,0,0,${shadowAmt * 0.15}) 20%, rgba(0,0,0,${shadowAmt * 0.12}) 80%, transparent)`,
                        opacity: creaseOpacity,
                    }}
                />
                {/* Horizontal center crease */}
                <div
                    style={{
                        position: "absolute",
                        left: `${5 * s}%`,
                        right: `${5 * s}%`,
                        top: "50%",
                        height: `${1 * s}px`,
                        transform: "translateY(-50%)",
                        background: `linear-gradient(to right, transparent, rgba(0,0,0,${shadowAmt * 0.12}) 20%, rgba(0,0,0,${shadowAmt * 0.1}) 80%, transparent)`,
                        opacity: creaseOpacity,
                    }}
                />

                {/* Text area */}
                <div
                    style={{
                        position: "absolute",
                        inset: 0,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: `${80 * s}px ${60 * s}px`,
                        opacity: textOpacity,
                        transform: `translateY(${textY}px)`,
                    }}
                >
                    {/* Decorative written lines above text */}
                    {[68, 52, 60].map((pct, i) => (
                        <div
                            key={i}
                            style={{
                                width: `${pct * s}%`,
                                height: `${1.5 * s}px`,
                                backgroundColor: "rgba(100,80,60,0.12)",
                                marginBottom: `${18 * s}px`,
                                borderRadius: "2px",
                                alignSelf: i === 1 ? "flex-start" : i === 2 ? "flex-end" : "center",
                                marginLeft: i === 1 ? `${10 * s}%` : undefined,
                                marginRight: i === 2 ? `${8 * s}%` : undefined,
                            }}
                        />
                    ))}

                    {/* Main text */}
                    <div
                        style={{
                            color: textColor,
                            fontSize: `${68 * s * sizeMult}px`,
                            fontWeight,
                            fontFamily,
                            letterSpacing: `${letterSpacing}em`,
                            textTransform: textTransform as React.CSSProperties["textTransform"],
                            lineHeight,
                            textAlign: "center",
                            textShadow: `0 ${1 * s}px ${6 * s}px rgba(0,0,0,0.15)`,
                            marginBottom: subtitle ? `${24 * s}px` : 0,
                            zIndex: 2,
                        }}
                    >
                        {text}
                    </div>

                    {/* Subtitle / byline */}
                    {subtitle && (
                        <div
                            style={{
                                opacity: subtitleOpacity,
                                transform: `translateX(${subtitleX}px)`,
                                display: "flex",
                                alignItems: "center",
                                gap: `${14 * s}px`,
                            }}
                        >
                            <div style={{ width: `${28 * s}px`, height: `${1.5 * s}px`, backgroundColor: textColor, opacity: 0.35 }} />
                            <span
                                style={{
                                    color: textColor,
                                    fontSize: `${24 * s}px`,
                                    fontFamily,
                                    fontWeight: "400",
                                    letterSpacing: `${6 * s}px`,
                                    textTransform: "uppercase",
                                    opacity: 0.55,
                                }}
                            >
                                {subtitle}
                            </span>
                            <div style={{ width: `${28 * s}px`, height: `${1.5 * s}px`, backgroundColor: textColor, opacity: 0.35 }} />
                        </div>
                    )}

                    {/* Decorative written lines below text */}
                    {[55, 40].map((pct, i) => (
                        <div
                            key={i}
                            style={{
                                width: `${pct * s}%`,
                                height: `${1.5 * s}px`,
                                backgroundColor: "rgba(100,80,60,0.10)",
                                marginTop: `${20 * s}px`,
                                borderRadius: "2px",
                                alignSelf: i === 0 ? "center" : "flex-start",
                                marginLeft: i === 1 ? `${15 * s}%` : undefined,
                            }}
                        />
                    ))}
                </div>
            </div>

            {/* Footer label */}
            <div
                style={{
                    position: "absolute",
                    bottom: `${5 * s}%`,
                    left: 0,
                    right: 0,
                    textAlign: "center",
                    opacity: subtitleOpacity * 0.7,
                    transform: `translateY(${textY * 0.5}px)`,
                }}
            >
                <div
                    style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: `${12 * s}px`,
                        color: textColor,
                        fontSize: `${20 * s}px`,
                        fontFamily,
                        letterSpacing: `${8 * s}px`,
                        textTransform: "uppercase",
                        opacity: 0.4,
                    }}
                >
                    <div style={{ width: `${20 * s}px`, height: `${1 * s}px`, backgroundColor: textColor }} />
                    Paper
                    <div style={{ width: `${20 * s}px`, height: `${1 * s}px`, backgroundColor: textColor }} />
                </div>
            </div>
        </AbsoluteFill>
    );
};
