import "./index.css";
import { Composition } from "remotion";
import { FloatingUIScene } from "./FloatingUI";
import { ParallaxScene } from "./ParallaxLayers";
import { CursorFocusScene } from "./CursorFocus";
import { SemanticTransitionScene } from "./SemanticTransition";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Technique 1 — Floating UI-in-Space (3D card entrance + Z-drift bg) */}
      <Composition
        id="FloatingUI"
        component={FloatingUIScene}
        durationInFrames={120}
        fps={30}
        width={1280}
        height={720}
      />

      {/* Technique 2 — Parallax Layering (multi-speed camera push) */}
      <Composition
        id="ParallaxLayers"
        component={ParallaxScene}
        durationInFrames={120}
        fps={30}
        width={1280}
        height={720}
      />

      {/* Technique 3 — Cursor-Driven Focus & Pulse Highlights */}
      <Composition
        id="CursorFocus"
        component={CursorFocusScene}
        durationInFrames={110}
        fps={30}
        width={1280}
        height={720}
      />

      {/* Technique 4 — Semantic Masking & Blur-Dissolve Transition */}
      <Composition
        id="SemanticTransition"
        component={SemanticTransitionScene}
        durationInFrames={155}
        fps={30}
        width={1280}
        height={720}
      />
    </>
  );
};
