import { SiteView } from "@/components/templates/SiteView";
import type { Sample } from "@/content/sample";

// Renders a REAL generated site at desktop width, then shrinks it with CSS transform,
// so the landing page always shows exactly what the product produces.
export function ScaledPreview({ sample, scale = 0.35, height = 560 }: { sample: Sample; scale?: number; height?: number }) {
  const W = 1100;
  return (
    <div className="pointer-events-none select-none overflow-hidden" style={{ width: W * scale, height: height * scale }} aria-hidden>
      <div style={{ width: W, height, transform: `scale(${scale})`, transformOrigin: "top left", overflow: "hidden" }}>
        <SiteView business={sample.business} copy={sample.copy} theme={sample.theme} />
      </div>
    </div>
  );
}
