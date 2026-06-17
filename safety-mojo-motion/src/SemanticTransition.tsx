/**
 * Technique 4: Semantic Masking & Transitions
 *
 * Match-cut from a real-world "crew photo" (simulated with a gradient fill)
 * to the dashboard UI. The UI element grows from 95% → 100% scale
 * ("zooming into the data") while the real-world footage does a blur-dissolve.
 *
 * Uses @remotion/transitions TransitionSeries with a custom blur-scale presentation.
 */

import {
  AbsoluteFill,
  interpolate,
  Easing,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";

// ── Scene A: simulated "crew on site" photo ─────────────────────────────────

const CrewPhotoScene: React.FC = () => {
  const frame = useCurrentFrame();

  // Slight camera drift matching the direction of the UI entrance
  const driftX = interpolate(frame, [0, 90], [0, -16], {
    easing: Easing.inOut(Easing.quad),
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          inset: -20,
          background: "linear-gradient(160deg, #2d3748 0%, #1a202c 40%, #2c3e50 100%)",
          transform: `translateX(${driftX}px)`,
        }}
      />
      {/* Simulated crew silhouettes */}
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 80, gap: 30 }}>
        {[90, 110, 95, 105, 88].map((h, i) => (
          <div
            key={i}
            style={{
              width: 48,
              height: h,
              background: "rgba(0,0,0,0.45)",
              borderRadius: "48px 48px 0 0",
            }}
          />
        ))}
      </div>
      {/* Construction site ground line */}
      <div
        style={{
          position: "absolute",
          bottom: 60,
          left: 0,
          right: 0,
          height: 3,
          background: "rgba(255,255,255,0.08)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 40,
          left: 50,
          color: "rgba(255,255,255,0.25)",
          fontSize: 13,
          fontFamily: "monospace",
          letterSpacing: 2,
        }}
      >
        SITE 4 — TOWER CREW
      </div>
    </AbsoluteFill>
  );
};

// ── Scene B: UI dashboard "grows into position" ──────────────────────────────

const DashboardScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();

  // Scale from 95% → 100% — "zoom into data"
  const scale = interpolate(frame, [0, 35], [0.95, 1], {
    easing: Easing.bezier(0.16, 1, 0.3, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Fade in content slightly after scale starts
  const opacity = interpolate(frame, [0, 20], [0, 1], {
    easing: Easing.out(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ background: "#0d1117", alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          width: width * 0.82,
          opacity,
          transform: `scale(${scale})`,
          transformOrigin: "center center",
        }}
      >
        <div
          style={{
            background: "linear-gradient(135deg, #1a2537 0%, #131e2e 100%)",
            border: "1px solid rgba(99,179,237,0.25)",
            borderRadius: 16,
            overflow: "hidden",
            boxShadow: "0 32px 80px rgba(0,0,0,0.6)",
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: "18px 24px",
              background: "rgba(99,179,237,0.07)",
              borderBottom: "1px solid rgba(99,179,237,0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <span style={{ color: "#e2e8f0", fontWeight: 700, fontSize: 16 }}>Safety Mojo</span>
            <span style={{ color: "#68d391", fontSize: 12, fontWeight: 600, background: "rgba(72,187,120,0.1)", padding: "4px 10px", borderRadius: 20 }}>
              ● Live
            </span>
          </div>

          {/* Stats grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 1, background: "rgba(99,179,237,0.06)" }}>
            {[
              { label: "Inspections", value: "247", delta: "+12%" },
              { label: "AI Score", value: "91", delta: "+3pts" },
              { label: "Incidents", value: "0", delta: "↓ vs last wk" },
            ].map(({ label, value, delta }) => (
              <div
                key={label}
                style={{
                  background: "#131e2e",
                  padding: "22px 20px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                }}
              >
                <span style={{ color: "#718096", fontSize: 11, letterSpacing: 1.5, fontFamily: "monospace" }}>{label}</span>
                <span style={{ color: "#e2e8f0", fontSize: 32, fontWeight: 800, lineHeight: 1 }}>{value}</span>
                <span style={{ color: "#63b3ed", fontSize: 12 }}>{delta}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ── Composed transition ───────────────────────────────────────────────────────

export const SemanticTransitionScene: React.FC = () => {
  return (
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={75}>
        <CrewPhotoScene />
      </TransitionSeries.Sequence>
      {/* blur-dissolve: fade + scale accomplished by the DashboardScene's own
          scale-grow animation so here we just use a standard fade */}
      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: 20 })}
      />
      <TransitionSeries.Sequence durationInFrames={100}>
        <DashboardScene />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
