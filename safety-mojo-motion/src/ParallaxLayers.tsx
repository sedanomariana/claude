/**
 * Technique 2: Strategic Parallax Layering
 *
 * Background, mid-ground (table), and foreground (highlight) move at
 * different speeds as the "camera" pushes in — closer layers travel faster.
 */

import { AbsoluteFill, interpolate, Easing, useCurrentFrame, useVideoConfig } from "remotion";

const PUSH_DURATION = 90; // frame window for the camera push

const rows = [
  { label: "Tower Crane Inspection", status: "Complete", score: 98 },
  { label: "Electrical Lockout Verify", status: "In Review", score: 84 },
  { label: "Scaffolding Sign-off", status: "Complete", score: 91 },
  { label: "PPE Compliance Check", status: "Pending", score: 72 },
  { label: "Hot Work Permit #114", status: "Complete", score: 95 },
];

const statusColor = (s: string) =>
  s === "Complete" ? "#68d391" : s === "In Review" ? "#f6c90e" : "#fc8181";

export const ParallaxScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // Shared "camera push" progress — ease-in-out over PUSH_DURATION frames
  const push = interpolate(frame, [0, PUSH_DURATION], [0, 1], {
    easing: Easing.bezier(0.45, 0, 0.55, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Background moves slowest (parallax depth = 0.15)
  const bgX = interpolate(push, [0, 1], [0, -width * 0.04]);
  const bgScale = interpolate(push, [0, 1], [1, 1.04]);

  // Mid-ground table slides at medium speed (depth = 0.5)
  const tableX = interpolate(push, [0, 1], [width * 0.06, 0], {
    easing: Easing.bezier(0.16, 1, 0.3, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tableOpacity = interpolate(push, [0, 0.35], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Foreground highlight moves fastest (depth = 1.0)
  const fgX = interpolate(push, [0, 1], [width * 0.12, 0], {
    easing: Easing.bezier(0.16, 1, 0.3, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fgOpacity = interpolate(push, [0.45, 0.75], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ background: "#0d1117", overflow: "hidden" }}>
      {/* Layer 0 — deep background (slowest) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translateX(${bgX}px) scale(${bgScale})`,
          transformOrigin: "left center",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "radial-gradient(ellipse at 30% 50%, rgba(99,179,237,0.06) 0%, transparent 60%)",
          }}
        />
        <div style={{ position: "absolute", top: 40, left: 60, color: "rgba(255,255,255,0.04)", fontSize: 120, fontWeight: 900 }}>
          SAFETY
        </div>
      </div>

      {/* Layer 1 — main dashboard table (mid-speed) */}
      <div
        style={{
          position: "absolute",
          top: height * 0.12,
          left: width * 0.06,
          right: width * 0.06,
          opacity: tableOpacity,
          transform: `translateX(${tableX}px)`,
          willChange: "transform, opacity",
        }}
      >
        <div
          style={{
            background: "rgba(22,32,48,0.9)",
            border: "1px solid rgba(99,179,237,0.15)",
            borderRadius: 14,
            overflow: "hidden",
            boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
          }}
        >
          {/* Table header */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 140px 80px",
              padding: "14px 20px",
              background: "rgba(99,179,237,0.06)",
              borderBottom: "1px solid rgba(99,179,237,0.1)",
              color: "#718096",
              fontSize: 11,
              letterSpacing: 1.5,
              fontFamily: "monospace",
            }}
          >
            <span>TASK</span>
            <span>STATUS</span>
            <span style={{ textAlign: "right" }}>SCORE</span>
          </div>

          {/* Rows — each slides in with a staggered delay driven by push */}
          {rows.map((row, i) => {
            const rowDelay = i * 0.08;
            const rowOpacity = interpolate(push, [0.2 + rowDelay, 0.5 + rowDelay], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const rowX = interpolate(push, [0.2 + rowDelay, 0.5 + rowDelay], [40, 0], {
              easing: Easing.out(Easing.cubic),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });

            return (
              <div
                key={row.label}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 140px 80px",
                  padding: "14px 20px",
                  borderBottom: i < rows.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none",
                  opacity: rowOpacity,
                  transform: `translateX(${rowX}px)`,
                  alignItems: "center",
                }}
              >
                <span style={{ color: "#e2e8f0", fontSize: 14 }}>{row.label}</span>
                <span style={{ color: statusColor(row.status), fontSize: 12, fontWeight: 600 }}>
                  {row.status}
                </span>
                <span style={{ color: "#63b3ed", fontSize: 14, fontWeight: 700, textAlign: "right" }}>
                  {row.score}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Layer 2 — foreground highlight chip (fastest, closest to viewer) */}
      <div
        style={{
          position: "absolute",
          top: height * 0.78,
          left: width * 0.06,
          opacity: fgOpacity,
          transform: `translateX(${fgX}px)`,
          willChange: "transform, opacity",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            background: "linear-gradient(90deg, rgba(99,179,237,0.15), rgba(99,179,237,0.05))",
            border: "1px solid rgba(99,179,237,0.4)",
            borderRadius: 30,
            padding: "10px 20px",
            color: "#63b3ed",
            fontSize: 13,
            fontWeight: 600,
            boxShadow: "0 0 20px rgba(99,179,237,0.12)",
          }}
        >
          <span style={{ fontSize: 18 }}>📊</span>
          AI Safety Score: 91 / 100
        </div>
      </div>
    </AbsoluteFill>
  );
};
