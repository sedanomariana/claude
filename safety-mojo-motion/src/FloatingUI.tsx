/**
 * Technique 1: Floating "UI-in-Space" Environment
 *
 * Elements enter with ease-out interpolation + a slight Y-axis 3D tilt,
 * mimicking a "card flying in from depth." The background drifts slowly
 * on the Z-axis to simulate an infinite 3D workspace.
 */

import { AbsoluteFill, interpolate, Easing, useCurrentFrame, useVideoConfig } from "remotion";

const CARD_ENTRY_DURATION = 40; // frames

interface FloatingCardProps {
  children: React.ReactNode;
  delay?: number;
  style?: React.CSSProperties;
}

export const FloatingCard: React.FC<FloatingCardProps> = ({ children, delay = 0, style }) => {
  const frame = useCurrentFrame();
  const localFrame = Math.max(0, frame - delay);

  // Ease-out entrance on X axis (flies in from right)
  const translateX = interpolate(localFrame, [0, CARD_ENTRY_DURATION], [120, 0], {
    easing: Easing.bezier(0.16, 1, 0.3, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Fade in alongside the slide
  const opacity = interpolate(localFrame, [0, CARD_ENTRY_DURATION * 0.6], [0, 1], {
    easing: Easing.out(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 3D Y-axis tilt: starts at ~8deg, settles to 0
  const rotateY = interpolate(localFrame, [0, CARD_ENTRY_DURATION], [8, 0], {
    easing: Easing.bezier(0.16, 1, 0.3, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Slight curve path: arc on X easing is already baked in, add a Y arc
  const translateY = interpolate(localFrame, [0, CARD_ENTRY_DURATION * 0.5, CARD_ENTRY_DURATION], [30, -10, 0], {
    easing: Easing.bezier(0.16, 1, 0.3, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        opacity,
        transform: `translateX(${translateX}px) translateY(${translateY}px) rotateY(${rotateY}deg)`,
        transformStyle: "preserve-3d",
        perspective: "800px",
        willChange: "transform, opacity",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const FloatingUIScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // Subtle background Z-drift — slow infinite push forward
  const bgScale = interpolate(frame, [0, 300], [1, 1.06], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ background: "#0d1117", overflow: "hidden" }}>
      {/* Background grid drifting on Z */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(99,179,237,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(99,179,237,0.07) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
          transform: `scale(${bgScale})`,
          transformOrigin: "center center",
        }}
      />

      {/* PTP Document card — curves in at frame 0 */}
      <FloatingCard
        delay={0}
        style={{
          position: "absolute",
          top: height * 0.18,
          left: width * 0.1,
          width: 340,
        }}
      >
        <div
          style={{
            background: "linear-gradient(135deg, #1e2a3a 0%, #162032 100%)",
            border: "1px solid rgba(99,179,237,0.3)",
            borderRadius: 12,
            padding: "20px 24px",
            boxShadow: "0 24px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04)",
          }}
        >
          <div style={{ color: "#63b3ed", fontSize: 11, letterSpacing: 2, marginBottom: 8, fontFamily: "monospace" }}>
            PTP DOCUMENT
          </div>
          <div style={{ color: "#e2e8f0", fontSize: 18, fontWeight: 700, marginBottom: 4 }}>
            Pre-Task Plan #2847
          </div>
          <div style={{ color: "#718096", fontSize: 13 }}>Site Inspection • Tower 4</div>
          <div
            style={{
              marginTop: 16,
              padding: "8px 12px",
              background: "rgba(72,187,120,0.12)",
              border: "1px solid rgba(72,187,120,0.3)",
              borderRadius: 6,
              color: "#68d391",
              fontSize: 12,
              display: "inline-block",
            }}
          >
            ✓ Completed
          </div>
        </div>
      </FloatingCard>

      {/* Dashboard card — flies in slightly later */}
      <FloatingCard
        delay={12}
        style={{
          position: "absolute",
          top: height * 0.35,
          left: width * 0.28,
          width: 500,
        }}
      >
        <div
          style={{
            background: "linear-gradient(135deg, #1a2537 0%, #131e2e 100%)",
            border: "1px solid rgba(99,179,237,0.2)",
            borderRadius: 12,
            padding: "20px 24px",
            boxShadow: "0 32px 80px rgba(0,0,0,0.6)",
          }}
        >
          <div style={{ color: "#a0aec0", fontSize: 12, marginBottom: 12 }}>Safety Dashboard</div>
          {["Hazard Reports", "Near Miss", "Observations"].map((label, i) => (
            <div
              key={label}
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "8px 0",
                borderBottom: i < 2 ? "1px solid rgba(255,255,255,0.05)" : "none",
                color: "#e2e8f0",
                fontSize: 14,
              }}
            >
              <span>{label}</span>
              <span style={{ color: "#63b3ed", fontWeight: 700 }}>{[24, 7, 132][i]}</span>
            </div>
          ))}
        </div>
      </FloatingCard>
    </AbsoluteFill>
  );
};
