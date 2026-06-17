/**
 * Technique 3: Cursor-Driven Focus & "Pulse" Highlights
 *
 * The cursor follows velocity-based motion: fast approach → slow landing →
 * a brief 0.1-second scale-down "click" → highlighted row pulses 2-5%.
 *
 * All cursor waypoints and click timings are driven by useCurrentFrame()
 * so the render is fully deterministic.
 */

import { AbsoluteFill, interpolate, Easing, useCurrentFrame, useVideoConfig } from "remotion";

interface CursorWaypoint {
  x: number;
  y: number;
  frame: number;
}

// Waypoints expressed as fractions of width/height so they scale with composition size
const WAYPOINTS_REL: Array<{ x: number; y: number; frame: number }> = [
  { x: 0.1, y: 0.3, frame: 0 },    // start top-left
  { x: 0.55, y: 0.45, frame: 25 }, // fast travel
  { x: 0.63, y: 0.52, frame: 50 }, // decelerate toward row
  { x: 0.65, y: 0.535, frame: 60 }, // settle
];

// Click happens at frame 62 (lands on row 3 — "Scaffolding Sign-off")
const CLICK_FRAME = 62;
const CLICK_DURATION = 3; // ~0.1s at 30fps

// Which row index glows after the click
const HIGHLIGHTED_ROW = 2;

const rows = [
  { label: "Tower Crane Inspection", score: 98 },
  { label: "Electrical Lockout Verify", score: 84 },
  { label: "Scaffolding Sign-off", score: 91 },
  { label: "PPE Compliance Check", score: 72 },
];

export const CursorFocusScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const waypoints: CursorWaypoint[] = WAYPOINTS_REL.map((w) => ({
    x: w.x * width,
    y: w.y * height,
    frame: w.frame,
  }));

  // Interpolate cursor X and Y through waypoints
  const frames = waypoints.map((w) => w.frame);
  const xs = waypoints.map((w) => w.x);
  const ys = waypoints.map((w) => w.y);

  const cursorX = interpolate(frame, frames, xs, {
    easing: Easing.bezier(0.22, 1, 0.36, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cursorY = interpolate(frame, frames, ys, {
    easing: Easing.bezier(0.22, 1, 0.36, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Cursor scale — click squish
  const cursorScale = interpolate(
    frame,
    [CLICK_FRAME, CLICK_FRAME + CLICK_DURATION, CLICK_FRAME + CLICK_DURATION * 2],
    [1, 0.75, 1],
    { easing: Easing.bezier(0.34, 1.56, 0.64, 1), extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Row pulse after click — scale 1 → 1.025 → 1
  const rowPulse = interpolate(
    frame,
    [CLICK_FRAME + CLICK_DURATION, CLICK_FRAME + 12, CLICK_FRAME + 28],
    [1, 1.025, 1],
    { easing: Easing.bezier(0.34, 1.56, 0.64, 1), extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Row glow opacity
  const rowGlow = interpolate(
    frame,
    [CLICK_FRAME, CLICK_FRAME + 8, CLICK_FRAME + 30],
    [0, 1, 0.4],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill style={{ background: "#0d1117", overflow: "hidden" }}>
      {/* Dashboard table */}
      <div
        style={{
          position: "absolute",
          top: height * 0.22,
          left: width * 0.12,
          right: width * 0.12,
        }}
      >
        <div
          style={{
            background: "rgba(22,32,48,0.95)",
            border: "1px solid rgba(99,179,237,0.15)",
            borderRadius: 14,
            overflow: "hidden",
            boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
          }}
        >
          <div
            style={{
              padding: "14px 20px",
              background: "rgba(99,179,237,0.06)",
              borderBottom: "1px solid rgba(99,179,237,0.1)",
              color: "#718096",
              fontSize: 11,
              letterSpacing: 1.5,
              fontFamily: "monospace",
            }}
          >
            ACTIVE SAFETY TASKS
          </div>

          {rows.map((row, i) => {
            const isHighlighted = i === HIGHLIGHTED_ROW;
            return (
              <div
                key={row.label}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "16px 20px",
                  borderBottom: i < rows.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none",
                  background: isHighlighted
                    ? `rgba(99,179,237,${rowGlow * 0.12})`
                    : "transparent",
                  boxShadow: isHighlighted
                    ? `inset 0 0 0 1px rgba(99,179,237,${rowGlow * 0.45})`
                    : "none",
                  transform: isHighlighted ? `scale(${rowPulse})` : "scale(1)",
                  transformOrigin: "center center",
                  transition: "none",
                }}
              >
                <span style={{ color: isHighlighted ? "#e2e8f0" : "#a0aec0", fontSize: 14, fontWeight: isHighlighted ? 600 : 400 }}>
                  {row.label}
                </span>
                <span
                  style={{
                    color: "#63b3ed",
                    fontSize: 14,
                    fontWeight: 700,
                    textShadow: isHighlighted ? `0 0 12px rgba(99,179,237,${rowGlow})` : "none",
                  }}
                >
                  {row.score}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Animated cursor */}
      <div
        style={{
          position: "absolute",
          left: cursorX,
          top: cursorY,
          transform: `translate(-50%, -50%) scale(${cursorScale})`,
          pointerEvents: "none",
          zIndex: 100,
        }}
      >
        {/* Cursor SVG */}
        <svg width="24" height="28" viewBox="0 0 24 28" fill="none">
          <path
            d="M4 2L20 14L12 15L8 24L4 2Z"
            fill="white"
            stroke="#0d1117"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
        {/* Click ripple */}
        {frame >= CLICK_FRAME && frame <= CLICK_FRAME + 20 && (
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              width: 40,
              height: 40,
              borderRadius: "50%",
              border: "2px solid rgba(99,179,237,0.6)",
              transform: `translate(-50%, -50%) scale(${interpolate(frame, [CLICK_FRAME, CLICK_FRAME + 20], [0.2, 2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})`,
              opacity: interpolate(frame, [CLICK_FRAME, CLICK_FRAME + 20], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}
          />
        )}
      </div>
    </AbsoluteFill>
  );
};
