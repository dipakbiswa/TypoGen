import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_MAP } from "../fonts";

/* ═══════════════════════════════════════════════════════════════════════════
   ANIMATION TIMELINE  (all times in frames @ 30fps)
   ─────────────────────────────────────────────────────────────────────────
   0          – mount / scene bg visible
   20         – card ENTERS
   38         – cursor fades in
   42→88      – cursor glides to Follow button
   88         – cursor arrives: button darkens (hover)
   99         – cursor CLICKS: press + ripple burst
   105        – button → "Following ✓" + effects
   118        – story-ring pulse fires on avatar
   128        – cursor fades out
   168        – card EXITS
   190        – end
   ═══════════════════════════════════════════════════════════════════════════ */

const F_CARD_IN = 20;
const F_CURSOR_APPEAR = 38;
const F_MOVE_START = 42;
const F_MOVE_END = 88;
const F_HOVER = 88;
const F_CLICK_DOWN = 99;
const F_CLICK_UP = 105;
const F_CURSOR_FADE = 128;
const F_CURSOR_GONE = 142;
const F_EXIT_START = 168;
const F_EXIT_END = 188;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
function easeOutBack(t: number): number {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}
function easeInBack(t: number): number {
  const c1 = 1.5, c3 = c1 + 1;
  return c3 * t * t * t - c1 * t * t;
}
function clamp(v: number, lo = 0, hi = 1): number {
  return Math.min(hi, Math.max(lo, v));
}
function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
function progress(frame: number, start: number, end: number): number {
  return clamp((frame - start) / (end - start));
}

const IG_GRADIENT = "linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)";
const IG_GRADIENT_RING = "linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888)";

const CursorSVG: React.FC<{ pressing: boolean; s: number }> = ({ pressing, s }) => (
  <svg width={28 * s} height={34 * s} viewBox="0 0 28 34" fill="none"
    style={{ filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.65))", transform: pressing ? "scale(0.82)" : "scale(1)" }}>
    <path d="M4 2L4 26L9.5 20.5L14 30L17 28.5L12.5 19L20 19L4 2Z" fill="white" stroke="#1a1a1a" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

const AvatarRing: React.FC<{ size: number; ringWidth: number; pulse: boolean; avatarUrl: string; username: string }> = ({ size, ringWidth, pulse, avatarUrl, username }) => {
  const inner = size - ringWidth * 2 - 4;
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: IG_GRADIENT_RING, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: pulse ? "0 0 0 4px rgba(220,39,67,0.35), 0 0 18px rgba(220,39,67,0.25)" : "none", transition: "box-shadow 0.3s ease" }}>
      <div style={{ width: inner + 4, height: inner + 4, borderRadius: "50%", background: "rgba(12,12,12,0.98)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {avatarUrl ? (
          <img src={avatarUrl} alt="" style={{ width: inner, height: inner, borderRadius: "50%", objectFit: "cover", display: "block" }} />
        ) : (
          <div style={{ width: inner, height: inner, borderRadius: "50%", background: IG_GRADIENT, display: "flex", alignItems: "center", justifyContent: "center", fontSize: inner * 0.38, fontWeight: 700, color: "#fff", fontFamily: "'DM Sans', sans-serif" }}>
            {username.charAt(0).toUpperCase()}
          </div>
        )}
      </div>
    </div>
  );
};

export interface InstagramFollowProps {
  text: string;
  bgColor: string;
  textColor: string;
  // Typography globals (accepted; bgColor controls background)
  fontFace?: string;
  fontSize?: number;
  fontWeight?: string;
  letterSpacing?: number;
  textTransform?: string;
  lineHeight?: number;
  username: string;
  displayName: string;
  bio: string;
  avatarUrl: string;
  followerCount: string;
  followingCount: string;
  postCount: string;
  isVerified: boolean;
}

export const InstagramFollowTemplate: React.FC<InstagramFollowProps> = ({
  bgColor = "#0a0a0a",
  username = "natgeo",
  displayName = "National Geographic",
  bio = "See the world through the eyes of the greatest photographers.",
  avatarUrl = "",
  followerCount = "283M",
  followingCount = "167",
  postCount = "29.4K",
  isVerified = true,
  fontFace = "helvetica",
  fontSize = 1,
  fontWeight = "700",
  letterSpacing = 0,
  textTransform = "none",
  lineHeight = 1.2,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const s = width / 1080; // scale factor
  const fontFamily = FONT_MAP[fontFace] ?? FONT_MAP.helvetica;
  const sizeMult = fontSize ?? 1;

  const enterP = easeOutBack(clamp(progress(frame, F_CARD_IN, F_CARD_IN + 22)));
  const isExiting = frame >= F_EXIT_START;
  const exitP = easeInBack(progress(frame, F_EXIT_START, F_EXIT_END));

  const cardTranslateY = isExiting ? exitP * 130 : lerp(120, 0, enterP);
  const cardScale = isExiting ? 1 - exitP * 0.07 : 1;
  const cardOpacity = isExiting ? 1 - exitP * 0.92 : enterP;
  const cardBlur = isExiting ? exitP * 12 : 0;

  // Cursor
  const cardW = Math.min(560 * s, width - 32 * s);
  const cardLeft = (width - cardW) / 2;
  const btnCentreX = cardLeft + cardW - 90 * s;
  const btnCentreY = height - 32 * s - 52 * s;

  const startX = width - 72 * s;
  const startY = height - 72 * s;

  const glideP = easeInOutCubic(progress(frame, F_MOVE_START, F_MOVE_END));
  const cursorX = frame < F_MOVE_START ? startX : frame <= F_MOVE_END ? lerp(startX, btnCentreX, glideP) : btnCentreX;
  const cursorY = frame < F_MOVE_START ? startY : frame <= F_MOVE_END ? lerp(startY, btnCentreY, glideP) : btnCentreY;

  const cursorOpacity = frame < F_CURSOR_APPEAR ? 0
    : frame < F_MOVE_START ? clamp((frame - F_CURSOR_APPEAR) / 5)
      : frame >= F_CURSOR_FADE ? 1 - clamp((frame - F_CURSOR_FADE) / (F_CURSOR_GONE - F_CURSOR_FADE))
        : 1;

  const isHovered = frame >= F_HOVER && frame < F_CLICK_DOWN;
  const isPressing = frame >= F_CLICK_DOWN && frame < F_CLICK_UP;
  const isFollowing = frame >= F_CLICK_UP;
  const showPulse = frame >= F_CLICK_UP && frame < F_CLICK_UP + 40;

  const rippleActive = frame >= F_CLICK_DOWN && frame < F_CLICK_DOWN + 18;
  const rippleP = progress(frame, F_CLICK_DOWN, F_CLICK_DOWN + 18);

  const btnPopP = clamp((frame - F_CLICK_UP) / 14);
  const btnScale = isFollowing
    ? btnPopP < 0.4 ? 1 + btnPopP * 0.2 : btnPopP < 0.7 ? 1.08 - (btnPopP - 0.4) * 0.4 : 0.96 + (btnPopP - 0.7) * 0.133
    : isPressing ? 0.91 : 1;

  const showHearts = isFollowing && frame < F_CLICK_UP + 30;

  const btnBg = isFollowing ? "rgba(255,255,255,0.08)" : isHovered || isPressing ? "rgba(225,48,108,0.75)" : IG_GRADIENT;
  const btnBorder = isFollowing ? "1px solid rgba(255,255,255,0.18)" : "1px solid transparent";

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor, overflow: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=DM+Mono:wght@500&display=swap');
        @keyframes ig-shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
        @keyframes ig-checkmark { 0%{stroke-dashoffset:28;opacity:0} 25%{opacity:1} 100%{stroke-dashoffset:0;opacity:1} }
        @keyframes ig-heart-1 { 0%{transform:translate(0,0) scale(1) rotate(-15deg);opacity:1} 100%{transform:translate(${-26 * s}px,${-38 * s}px) scale(0) rotate(-40deg);opacity:0} }
        @keyframes ig-heart-2 { 0%{transform:translate(0,0) scale(1) rotate(10deg);opacity:1}  100%{transform:translate(${24 * s}px,${-42 * s}px) scale(0) rotate(35deg);opacity:0} }
        @keyframes ig-heart-3 { 0%{transform:translate(0,0) scale(1) rotate(-5deg);opacity:1}  100%{transform:translate(0px,${-48 * s}px) scale(0) rotate(15deg);opacity:0} }
        @keyframes ig-spark-a { 0%{transform:translate(0,0) scale(1);opacity:1} 100%{transform:translate(${-32 * s}px,${-18 * s}px) scale(0);opacity:0} }
        @keyframes ig-spark-b { 0%{transform:translate(0,0) scale(1);opacity:1} 100%{transform:translate(${30 * s}px,${-22 * s}px) scale(0);opacity:0} }
        @keyframes ig-spark-c { 0%{transform:translate(0,0) scale(1);opacity:1} 100%{transform:translate(${-14 * s}px,${-40 * s}px) scale(0);opacity:0} }
        @keyframes ig-spark-d { 0%{transform:translate(0,0) scale(1);opacity:1} 100%{transform:translate(${18 * s}px,${-36 * s}px) scale(0);opacity:0} }
        @keyframes ig-spark-e { 0%{transform:translate(0,0) scale(1);opacity:1} 100%{transform:translate(${36 * s}px,${-8 * s}px) scale(0);opacity:0} }
        .ig-heart { position:absolute; pointer-events:none; font-size:${14 * s}px; top:50%; left:50%; }
        .ig-heart-1 { animation: ig-heart-1 0.55s ease-out forwards; }
        .ig-heart-2 { animation: ig-heart-2 0.6s ease-out forwards 0.04s; }
        .ig-heart-3 { animation: ig-heart-3 0.5s ease-out forwards 0.02s; }
        .ig-spark { position:absolute; width:${5 * s}px; height:${5 * s}px; border-radius:50%; pointer-events:none; top:50%; left:50%; }
        .ig-spark-a { background:#e1306c; animation: ig-spark-a 0.5s ease-out forwards; }
        .ig-spark-b { background:#f77737; animation: ig-spark-b 0.55s ease-out forwards 0.03s; }
        .ig-spark-c { background:#ffffff; animation: ig-spark-c 0.6s ease-out forwards 0.01s; }
        .ig-spark-d { background:#c13584; animation: ig-spark-d 0.5s ease-out forwards 0.05s; }
        .ig-spark-e { background:#fd5949; animation: ig-spark-e 0.55s ease-out forwards 0.02s; }
        .ig-checkmark-path { stroke-dasharray:28; stroke-dashoffset:28; animation: ig-checkmark 0.38s ease forwards 0.06s; }
        .ig-shimmer-bar { animation: ig-shimmer 3s linear infinite; }
      `}</style>

      {/* POPUP CARD */}
      <div style={{ position: "absolute", bottom: `${32 * s}px`, left: "50%", transform: "translateX(-50%)", width: `min(${560 * s}px, calc(100% - ${32 * s}px))`, pointerEvents: "none" }}>
        <div style={{ transform: `translateY(${cardTranslateY}%) scale(${cardScale})`, opacity: cardOpacity, filter: `blur(${cardBlur}px)`, transformOrigin: "center bottom", background: "rgba(12,12,12,0.97)", backdropFilter: "blur(32px) saturate(180%)", WebkitBackdropFilter: "blur(32px) saturate(180%)", borderRadius: `${22 * s}px`, border: "1px solid rgba(255,255,255,0.06)", boxShadow: `0 ${28 * s}px ${72 * s}px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.04)`, overflow: "hidden", fontFamily, lineHeight, letterSpacing: `${letterSpacing}em`, textTransform: textTransform as React.CSSProperties["textTransform"] }}>

          {/* IG gradient shimmer top bar */}
          <div className="ig-shimmer-bar" style={{ position: "absolute", top: 0, left: 0, right: 0, height: `${2.5 * s}px`, background: "linear-gradient(90deg, transparent, #f09433, #e6683c, #dc2743, #cc2366, #bc1888, transparent)", backgroundSize: "200% 100%", borderRadius: `${22 * s}px ${22 * s}px 0 0` }} />

          {/* Main content */}
          <div style={{ padding: `${22 * s}px ${20 * s}px ${18 * s}px` }}>
            {/* Row: avatar + info + button + close */}
            <div style={{ display: "flex", alignItems: "center", gap: `${14 * s}px` }}>
              <AvatarRing size={58 * s} ringWidth={2.5 * s} pulse={showPulse} avatarUrl={avatarUrl} username={username} />

              {/* Text block */}
              <div style={{ flex: 1, minWidth: 0 }}>
                {/* Instagram label */}
                <div style={{ fontSize: `${9.5 * s}px`, fontWeight: 600, letterSpacing: `${1.5 * s}px`, textTransform: "uppercase", marginBottom: `${2 * s}px`, fontFamily: "'DM Mono', monospace", background: IG_GRADIENT, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                  Instagram
                </div>

                {/* Username row */}
                <div style={{ display: "flex", alignItems: "center", gap: `${5 * s}px` }}>
                  <span style={{ fontSize: `${15 * s * sizeMult}px`, fontWeight, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: `${160 * s}px` }}>
                    {username}
                  </span>
                  {isVerified && (
                    <svg width={15 * s} height={15 * s} viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
                      <circle cx="12" cy="12" r="12" fill="#3897f0" />
                      <path d="M7 12.5l3.5 3.5 6.5-7" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>

                {/* Display name */}
                <div style={{ fontSize: `${11.5 * s * sizeMult}px`, fontWeight: "400", color: "rgba(255,255,255,0.42)", marginTop: `${1 * s}px`, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {displayName}
                </div>
              </div>

              {/* Follow button */}
              <button style={{ flexShrink: 0, position: "relative", display: "flex", alignItems: "center", gap: `${6 * s}px`, padding: `${10 * s}px ${18 * s}px`, borderRadius: `${10 * s}px`, border: btnBorder, cursor: "default", fontSize: `${13 * s * sizeMult}px`, fontWeight, fontFamily, letterSpacing: `${letterSpacing}em`, textTransform: textTransform as React.CSSProperties["textTransform"], background: btnBg, color: isFollowing ? "rgba(255,255,255,0.7)" : "#fff", outline: "none", whiteSpace: "nowrap", overflow: "visible", transform: `scale(${btnScale})`, transition: isFollowing ? "none" : "background 0.2s ease" }}>
                {/* Ripple */}
                <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: rippleActive ? `${rippleP * 100 * s}px` : "0px", height: rippleActive ? `${rippleP * 100 * s}px` : "0px", borderRadius: "50%", background: "rgba(255,255,255,0.2)", opacity: rippleActive ? 1 - rippleP : 0, pointerEvents: "none", zIndex: 10 }} />

                {/* Heart burst */}
                {showHearts && (
                  <>
                    <span className="ig-heart ig-heart-1">♥</span>
                    <span className="ig-heart ig-heart-2">♥</span>
                    <span className="ig-heart ig-heart-3">♥</span>
                    <div className="ig-spark ig-spark-a" />
                    <div className="ig-spark ig-spark-b" />
                    <div className="ig-spark ig-spark-c" />
                    <div className="ig-spark ig-spark-d" />
                    <div className="ig-spark ig-spark-e" />
                  </>
                )}

                {isFollowing ? (
                  <>
                    <svg width={14 * s} height={14 * s} viewBox="0 0 14 14" fill="none">
                      <path className="ig-checkmark-path" d="M2 7L5.5 10.5L12 3.5" stroke="rgba(255,255,255,0.8)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Following
                  </>
                ) : (
                  <>
                    <svg width={14 * s} height={14 * s} viewBox="0 0 24 24" fill="none">
                      <circle cx="10" cy="8" r="4" stroke="currentColor" strokeWidth="2" />
                      <path d="M2 20c0-4 3.6-7 8-7s8 3 8 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                      <line x1="19" y1="11" x2="19" y2="17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                      <line x1="16" y1="14" x2="22" y2="14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                    Follow
                  </>
                )}
              </button>

              {/* Close × */}
              <div style={{ flexShrink: 0, width: `${28 * s}px`, height: `${28 * s}px`, borderRadius: "50%", background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.28)", fontSize: `${16 * s}px`, display: "flex", alignItems: "center", justifyContent: "center", lineHeight: 1 }}>
                ×
              </div>
            </div>

            {/* Bio line */}
            <div style={{ marginTop: `${12 * s}px`, fontSize: `${12 * s * sizeMult}px`, fontWeight: "400", color: "rgba(255,255,255,0.45)", overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
              {bio}
            </div>
          </div>

          {/* Stats strip */}
          <div style={{ borderTop: "1px solid rgba(255,255,255,0.05)", padding: `${10 * s}px ${24 * s}px`, display: "flex", gap: "0", alignItems: "center", justifyContent: "space-around" }}>
            {[
              { label: "Posts", value: postCount },
              { label: "Followers", value: followerCount },
              { label: "Following", value: followingCount },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: `${1 * s}px` }}>
                <span style={{ fontSize: `${13 * s * sizeMult}px`, fontWeight: "700", color: "rgba(255,255,255,0.82)", letterSpacing: `${-0.3 * s}px` }}>{value}</span>
                <span style={{ fontSize: `${10 * s * sizeMult}px`, fontWeight: "400", color: "rgba(255,255,255,0.28)", letterSpacing: `${0.2 * s}px` }}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FAKE CURSOR */}
      <div style={{ position: "absolute", left: cursorX, top: cursorY, transform: "translate(-4px, -3px)", zIndex: 99999, opacity: cursorOpacity, pointerEvents: "none" }}>
        <CursorSVG pressing={isPressing} s={s} />
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: `${42 * s}px`, height: `${42 * s}px`, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,255,255,0.13) 0%, transparent 70%)", pointerEvents: "none" }} />
      </div>
    </AbsoluteFill>
  );
};
