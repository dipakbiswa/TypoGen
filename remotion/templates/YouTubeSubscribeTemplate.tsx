import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONT_MAP } from "../fonts";

/* ═══════════════════════════════════════════════════════════════════════════
   ANIMATION TIMELINE  (all times in frames @ 30fps)
   ─────────────────────────────────────────────────────────────────────────
   0          – mount
   24         – popup ENTERS  (spring slide-up from bottom)
   39         – cursor fades in at bottom-right
   42→81      – cursor glides to Subscribe button (easeInOutCubic)
   81         – cursor hover: button darkens
   92         – cursor CLICKS: press + ripple
   97         – release: button → "✓ 🔔 Subscribed" pop
   123        – cursor fades out
   144        – popup pauses on subscribed state
   168        – popup EXITS: shrinks + slides down + blurs out
   185        – unmount / end
   ═══════════════════════════════════════════════════════════════════════════ */

const F_POPUP_IN = 24;
const F_CURSOR_APPEAR = 39;
const F_MOVE_START = 42;
const F_MOVE_END = 81;
const F_HOVER = 81;
const F_CLICK_DOWN = 92;
const F_CLICK_UP = 97;
const F_CURSOR_FADE = 123;
const F_CURSOR_GONE = 136;
const F_EXIT_START = 144;
const F_EXIT_END = 168;

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
function easeInBack(t: number) {
  const c1 = 1.5, c3 = c1 + 1;
  return c3 * t * t * t - c1 * t * t;
}
function clamp(v: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, v));
}
function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

const CursorSVG: React.FC<{ pressing: boolean; s: number }> = ({ pressing, s }) => (
  <svg
    width={28 * s}
    height={34 * s}
    viewBox="0 0 28 34"
    fill="none"
    style={{
      filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.7))",
      transform: pressing ? "scale(0.82)" : "scale(1)",
    }}
  >
    <path
      d="M4 2L4 26L9.5 20.5L14 30L17 28.5L12.5 19L20 19L4 2Z"
      fill="white"
      stroke="#1a1a1a"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </svg>
);

export interface YouTubeSubscribeProps {
  text: string;
  bgColor: string;
  textColor: string;
  // Typography globals (accepted but UI template ignores most, bgColor controls bg)
  fontFace?: string;
  fontSize?: number;
  fontWeight?: string;
  letterSpacing?: number;
  textTransform?: string;
  lineHeight?: number;
  channelName: string;
  channelDescription: string;
  channelIconUrl: string;
  subscriberCount: string;
  videoCount: string;
  viewCount: string;
  [key: string]: unknown;
}

export const YouTubeSubscribeTemplate: React.FC<YouTubeSubscribeProps> = ({
  bgColor = "#00B140",
  channelName = "Veritasium",
  channelDescription = "An element of truth — science, curiosity, and big ideas.",
  channelIconUrl = "",
  subscriberCount = "15.8M",
  videoCount = "1.2K",
  viewCount = "2.1B",
  fontFace = "helvetica",
  fontSize = 1,
  fontWeight = "700",
  letterSpacing = 0,
  textTransform = "none",
  lineHeight = 1.25,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const s = width / 1080; // scale factor
  const fontFamily = FONT_MAP[fontFace] ?? FONT_MAP.helvetica;
  const sizeMult = fontSize ?? 1;

  // Popup enter / exit
  const popupEnterT = clamp((frame - F_POPUP_IN) / 20);
  const popupEnterEased = easeInOutCubic(popupEnterT);

  const isExiting = frame >= F_EXIT_START;
  const exitRaw = clamp((frame - F_EXIT_START) / (F_EXIT_END - F_EXIT_START));
  const exitEased = easeInBack(exitRaw);

  const cardTranslateY = isExiting
    ? exitEased * 140
    : lerp(115, 0, popupEnterEased);

  const cardScale = isExiting ? 1 - exitEased * 0.08 : 1;
  const cardOpacity = isExiting ? 1 - exitEased * 0.9 : popupEnterEased;
  const cardBlur = isExiting ? exitEased * 12 : 0;

  // Cursor position — scaled to canvas
  const cardW = Math.min(540 * s, width - 32 * s);
  const cardLeft = (width - cardW) / 2;
  const btnCentreX = cardLeft + cardW - 100 * s;
  const btnCentreY = height - 32 * s - 44 * s - 28 * s;

  const startX = width - 80 * s;
  const startY = height - 80 * s;

  const glideRaw = clamp((frame - F_MOVE_START) / (F_MOVE_END - F_MOVE_START));
  const glideEased = easeInOutCubic(glideRaw);

  const cursorX = frame < F_MOVE_START ? startX : frame <= F_MOVE_END ? lerp(startX, btnCentreX, glideEased) : btnCentreX;
  const cursorY = frame < F_MOVE_START ? startY : frame <= F_MOVE_END ? lerp(startY, btnCentreY, glideEased) : btnCentreY;

  const cursorOpacity =
    frame < F_CURSOR_APPEAR ? 0
      : frame < F_MOVE_START ? clamp((frame - F_CURSOR_APPEAR) / 6)
        : frame >= F_CURSOR_FADE ? 1 - clamp((frame - F_CURSOR_FADE) / (F_CURSOR_GONE - F_CURSOR_FADE))
          : 1;

  const isHovered = frame >= F_HOVER && frame < F_CLICK_DOWN;
  const isPressing = frame >= F_CLICK_DOWN && frame < F_CLICK_UP;
  const isSubscribed = frame >= F_CLICK_UP;
  const isBellRing = frame >= F_CLICK_UP && frame < F_CLICK_UP + 26;

  const rippleActive = frame >= F_CLICK_DOWN && frame < F_CLICK_DOWN + 15;
  const rippleP = clamp((frame - F_CLICK_DOWN) / 15);

  const subPopP = clamp((frame - F_CLICK_UP) / 12);
  const subScale = isSubscribed
    ? subPopP < 0.4 ? 1 + subPopP * 0.225
      : subPopP < 0.7 ? 1.09 - (subPopP - 0.4) * 0.433
        : 0.96 + (subPopP - 0.7) * 0.133
    : 1;

  const btnBg = isSubscribed ? "rgba(255,255,255,0.09)" : isHovered || isPressing ? "#c00000" : "#ff0000";

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor, overflow: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=DM+Mono:wght@500&display=swap');
        @keyframes yt-shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
        @keyframes yt-avatar-pulse { 0%,100%{box-shadow:0 0 0 0px rgba(255,0,0,0.35)} 50%{box-shadow:0 0 0 ${7 * s}px rgba(255,0,0,0)} }
        @keyframes yt-bell-ring { 0%{transform:rotate(0deg)} 15%{transform:rotate(20deg)} 35%{transform:rotate(-18deg)} 55%{transform:rotate(13deg)} 70%{transform:rotate(-8deg)} 85%{transform:rotate(4deg)} 100%{transform:rotate(0deg)} }
        @keyframes yt-btn-idle-ripple { 0%{box-shadow:0 0 0 0 rgba(255,0,0,0.7)} 70%{box-shadow:0 0 0 ${18 * s}px rgba(255,0,0,0)} 100%{box-shadow:0 0 0 0 rgba(255,0,0,0)} }
        @keyframes yt-checkmark { 0%{stroke-dashoffset:30;opacity:0} 30%{opacity:1} 100%{stroke-dashoffset:0;opacity:1} }
        @keyframes yt-spark-1 { 0%{transform:translate(0,0) scale(1);opacity:1} 100%{transform:translate(${-28 * s}px,${-32 * s}px) scale(0);opacity:0} }
        @keyframes yt-spark-2 { 0%{transform:translate(0,0) scale(1);opacity:1} 100%{transform:translate(${22 * s}px,${-36 * s}px) scale(0);opacity:0} }
        @keyframes yt-spark-3 { 0%{transform:translate(0,0) scale(1);opacity:1} 100%{transform:translate(${30 * s}px,${-12 * s}px) scale(0);opacity:0} }
        @keyframes yt-spark-4 { 0%{transform:translate(0,0) scale(1);opacity:1} 100%{transform:translate(${-18 * s}px,${-38 * s}px) scale(0);opacity:0} }
        @keyframes yt-spark-5 { 0%{transform:translate(0,0) scale(1);opacity:1} 100%{transform:translate(${6 * s}px,${-42 * s}px) scale(0);opacity:0} }
        .yt-avatar-pulse { animation: yt-avatar-pulse 2.6s ease-in-out infinite; }
        .yt-bell.ring    { animation: yt-bell-ring 0.75s ease forwards; display: inline-block; }
        .yt-btn-idle     { animation: yt-btn-idle-ripple 1.9s ease-out infinite; }
        .yt-spark { position:absolute; width:${6 * s}px; height:${6 * s}px; border-radius:50%; pointer-events:none; }
        .yt-spark-1{ background:#ffdd44; top:50%; left:50%; animation: yt-spark-1 0.55s ease-out forwards; }
        .yt-spark-2{ background:#ff4444; top:50%; left:50%; animation: yt-spark-2 0.55s ease-out forwards 0.03s; }
        .yt-spark-3{ background:#ffffff; top:50%; left:50%; animation: yt-spark-3 0.6s  ease-out forwards 0.06s; }
        .yt-spark-4{ background:#ff8844; top:50%; left:50%; animation: yt-spark-4 0.5s  ease-out forwards 0.01s; }
        .yt-spark-5{ background:#44ddff; top:50%; left:50%; animation: yt-spark-5 0.65s ease-out forwards 0.04s; }
      `}</style>

      {/* POPUP CARD */}
      <div
        style={{
          position: "absolute",
          bottom: `${32 * s}px`,
          left: "50%",
          transform: "translateX(-50%)",
          width: `min(${540 * s}px, calc(100% - ${32 * s}px))`,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            transform: `translateY(${cardTranslateY}%) scale(${cardScale})`,
            opacity: cardOpacity,
            filter: `blur(${cardBlur}px)`,
            background: "rgba(10,10,10,0.98)",
            backdropFilter: "blur(28px) saturate(200%)",
            WebkitBackdropFilter: "blur(28px) saturate(200%)",
            borderRadius: `${20 * s}px`,
            border: "1px solid rgba(255,255,255,0.07)",
            boxShadow: `0 ${24 * s}px ${64 * s}px rgba(0,0,0,0.75), inset 0 1px 0 rgba(255,255,255,0.05)`,
            overflow: "hidden",
            fontFamily,
            lineHeight,
            letterSpacing: `${letterSpacing}em`,
            textTransform: textTransform as React.CSSProperties["textTransform"],
            transformOrigin: "center bottom",
          }}
        >
          {/* Shimmer bar */}
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: `${2.5 * s}px`, background: "linear-gradient(90deg, transparent, #ff0000, #ff6644, #ff0000, transparent)", backgroundSize: "200% 100%", animation: "yt-shimmer 2.8s linear infinite", borderRadius: `${20 * s}px ${20 * s}px 0 0` }} />

          {/* Main row */}
          <div style={{ display: "flex", alignItems: "center", gap: `${14 * s}px`, padding: `${20 * s}px ${20 * s}px ${16 * s}px` }}>
            {/* Avatar */}
            <div style={{ flexShrink: 0, position: "relative" }}>
              {channelIconUrl ? (
                <img className="yt-avatar-pulse" src={channelIconUrl} alt="" style={{ width: `${52 * s}px`, height: `${52 * s}px`, borderRadius: "50%", objectFit: "cover", border: `${2.5 * s}px solid rgba(255,30,30,0.55)`, display: "block" }} />
              ) : (
                <div className="yt-avatar-pulse" style={{ width: `${52 * s}px`, height: `${52 * s}px`, borderRadius: "50%", background: "linear-gradient(135deg,#ff0000,#990000)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: `${20 * s * sizeMult}px`, fontWeight, color: "#fff", border: `${2.5 * s}px solid rgba(255,30,30,0.55)` }}>
                  {channelName.charAt(0).toUpperCase()}
                </div>
              )}
              {/* Live dot */}
              <div style={{ position: "absolute", bottom: `${1 * s}px`, right: `${1 * s}px`, width: `${11 * s}px`, height: `${11 * s}px`, background: "#ff0000", borderRadius: "50%", border: `${2 * s}px solid rgba(10,10,10,0.98)` }} />
            </div>

            {/* Text */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: `${15 * s * sizeMult}px`, fontWeight, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {channelName}
              </div>
              <div style={{ fontSize: `${12 * s * sizeMult}px`, fontWeight: "400", color: "rgba(255,255,255,0.38)", marginTop: `${3 * s}px`, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {channelDescription}
              </div>
            </div>

            {/* Subscribe button */}
            <button
              className={isSubscribed ? undefined : "yt-btn-idle"}
              style={{
                flexShrink: 0, position: "relative", display: "flex", alignItems: "center",
                gap: `${7 * s}px`, padding: `${11 * s}px ${20 * s}px`, borderRadius: `${50 * s}px`,
                border: "none", cursor: "default", fontSize: `${13.5 * s * sizeMult}px`, fontWeight,
                fontFamily, letterSpacing: `${letterSpacing}em`, textTransform: textTransform as React.CSSProperties["textTransform"],
                background: btnBg, color: isSubscribed ? "rgba(255,255,255,0.75)" : "#fff",
                outline: "none", whiteSpace: "nowrap", overflow: "visible",
                transform: `scale(${isSubscribed ? subScale : isPressing ? 0.9 : 1})`,
              }}
            >
              {/* Click ripple */}
              <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: rippleActive ? `${rippleP * 90 * s}px` : "0px", height: rippleActive ? `${rippleP * 90 * s}px` : "0px", borderRadius: "50%", background: "rgba(255,255,255,0.22)", opacity: rippleActive ? 1 - rippleP : 0, pointerEvents: "none", zIndex: 10 }} />

              {/* Sparkles */}
              {isSubscribed && (
                <>
                  <div className="yt-spark yt-spark-1" />
                  <div className="yt-spark yt-spark-2" />
                  <div className="yt-spark yt-spark-3" />
                  <div className="yt-spark yt-spark-4" />
                  <div className="yt-spark yt-spark-5" />
                </>
              )}

              {isSubscribed ? (
                <>
                  <svg width={15 * s} height={15 * s} viewBox="0 0 15 15" fill="none">
                    <path className="yt-checkmark-path" style={{ strokeDasharray: 30, strokeDashoffset: 30, animation: "yt-checkmark 0.4s ease forwards 0.05s" }} d="M2.5 7.5 L6 11 L12.5 4" stroke="rgba(255,255,255,0.85)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span className={`yt-bell${isBellRing ? " ring" : ""}`} style={{ fontSize: `${14 * s}px` }}>🔔</span>
                  Subscribed
                </>
              ) : (
                <>
                  <svg width={14 * s} height={14 * s} viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z" />
                  </svg>
                  Subscribe
                </>
              )}
            </button>

            {/* Close × */}
            <div style={{ flexShrink: 0, width: `${30 * s}px`, height: `${30 * s}px`, borderRadius: "50%", background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.3)", fontSize: `${17 * s}px`, display: "flex", alignItems: "center", justifyContent: "center", lineHeight: 1 }}>
              ×
            </div>
          </div>

          {/* Stats strip */}
          <div style={{ borderTop: "1px solid rgba(255,255,255,0.05)", padding: `${9 * s}px ${24 * s}px`, display: "flex", gap: `${22 * s}px`, alignItems: "center" }}>
            {[
              { icon: "▶", label: "Videos", value: videoCount },
              { icon: "👥", label: "Subscribers", value: subscriberCount },
              { icon: "👁", label: "Views", value: viewCount },
            ].map(({ icon, label, value }) => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: `${5 * s}px` }}>
                <span style={{ fontSize: `${10 * s * sizeMult}px`, opacity: 0.35 }}>{icon}</span>
                <span style={{ fontSize: `${11 * s * sizeMult}px`, fontWeight: "600", color: "rgba(255,255,255,0.6)" }}>{value}</span>
                <span style={{ fontSize: `${11 * s * sizeMult}px`, fontWeight: "400", color: "rgba(255,255,255,0.25)" }}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FAKE CURSOR */}
      <div
        style={{
          position: "absolute",
          left: cursorX,
          top: cursorY,
          transform: "translate(-4px, -3px)",
          zIndex: 99999,
          opacity: cursorOpacity,
          pointerEvents: "none",
        }}
      >
        <CursorSVG pressing={isPressing} s={s} />
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: `${40 * s}px`, height: `${40 * s}px`, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,255,255,0.15) 0%, transparent 70%)", pointerEvents: "none" }} />
      </div>
    </AbsoluteFill>
  );
};
