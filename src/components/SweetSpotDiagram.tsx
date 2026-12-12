import { CricketBat } from '../types/creasefit';

interface SweetSpotDiagramProps {
  bat: CricketBat;
}

export function SweetSpotDiagram({ bat }: SweetSpotDiagramProps) {
  // Blade spans x=58 to x=292 (234px width). Toe is at x=58, shoulder at x=292.
  // sweetSpotCenterPct: 30 (Low) -> ~30% from toe along blade; 52 (Mid-High) -> ~52% from toe.
  const bladeStart = 58;
  const bladeLength = 234;
  const sweetCenterX = bladeStart + (bat.sweetSpotCenterPct / 100) * bladeLength;
  const zoneWidth = 68;
  const zoneStartX = Math.max(bladeStart + 8, sweetCenterX - zoneWidth / 2);

  return (
    <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
        <div>
          <p className="text-xs font-semibold text-slate-900">Sweet-Spot Profile Diagram</p>
          <p className="text-xs text-slate-500">
            {bat.sweetSpot} Swell · {bat.sweetSpotRangeMm}
          </p>
        </div>
        <p className="font-mono text-xs text-slate-600 tabular-nums">
          Edge {bat.edgeThicknessMm}mm · Spine {bat.spineHeightMm}mm · Bow: {bat.bowCurve}
        </p>
      </div>

      <svg
        viewBox="0 0 420 112"
        className="w-full h-auto"
        role="img"
        aria-label={`Cricket bat sweet spot diagram showing ${bat.sweetSpot} profile at ${bat.sweetSpotRangeMm}`}
      >
        {/* Measurement reference grid */}
        <line x1="58" y1="90" x2="292" y2="90" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3 3" />
        <text x="58" y="104" fontSize="9" fill="#64748B" fontFamily="IBM Plex Mono, monospace">
          TOE (0mm)
        </text>
        <text
          x="175"
          y="104"
          fontSize="9"
          fill="#64748B"
          fontFamily="IBM Plex Mono, monospace"
          textAnchor="middle"
        >
          MID BLADE
        </text>
        <text
          x="292"
          y="104"
          fontSize="9"
          fill="#64748B"
          fontFamily="IBM Plex Mono, monospace"
          textAnchor="end"
        >
          SHOULDER
        </text>

        {/* Handle */}
        <rect x="292" y="45" width="96" height="14" rx="4" fill="#1E293B" />
        {/* Grip texture stripes */}
        <line x1="312" y1="45" x2="312" y2="59" stroke="#15803D" strokeWidth="2.5" />
        <line x1="322" y1="45" x2="322" y2="59" stroke="#15803D" strokeWidth="2.5" />
        <line x1="332" y1="45" x2="332" y2="59" stroke="#15803D" strokeWidth="2.5" />
        <line x1="372" y1="45" x2="372" y2="59" stroke="#334155" strokeWidth="2" />
        <rect x="384" y="44" width="6" height="16" rx="2" fill="#0F172A" />

        {/* Blade Side-Profile Silhouette (curved spine peaking at sweet spot) */}
        <path
          d={`M 58 64 L 292 64 L 292 42 Q ${sweetCenterX + 45} 30 ${sweetCenterX} 26 Q ${sweetCenterX - 55} 28 58 46 Z`}
          fill="#F5E6C8"
          stroke="#B45309"
          strokeWidth="1.5"
        />

        {/* Wood grain lines */}
        <line x1="62" y1="53" x2="290" y2="53" stroke="#D97706" strokeOpacity="0.28" strokeWidth="1" />
        <line x1="62" y1="59" x2="290" y2="59" stroke="#D97706" strokeOpacity="0.22" strokeWidth="1" />

        {/* Sweet-Spot Highlight Band */}
        <rect
          x={zoneStartX}
          y="25"
          width={zoneWidth}
          height="40"
          rx="4"
          fill="#15803D"
          fillOpacity="0.22"
          stroke="#15803D"
          strokeWidth="1.5"
        />

        {/* Spine Peak Marker */}
        <circle cx={sweetCenterX} cy="26" r="4" fill="#15803D" stroke="#FFFFFF" strokeWidth="1.5" />
        <line
          x1={sweetCenterX}
          y1="26"
          x2={sweetCenterX}
          y2="13"
          stroke="#15803D"
          strokeWidth="1.2"
        />
        <text
          x={sweetCenterX}
          y="10"
          fontSize="9.5"
          fontWeight="600"
          fill="#15803D"
          fontFamily="Plus Jakarta Sans, sans-serif"
          textAnchor="middle"
        >
          Peak Sweet Spot ({bat.sweetSpot})
        </text>

        {/* Bottom edge bracket */}
        <line
          x1={zoneStartX}
          y1="74"
          x2={zoneStartX + zoneWidth}
          y2="74"
          stroke="#15803D"
          strokeWidth="1.5"
        />
        <line x1={zoneStartX} y1="70" x2={zoneStartX} y2="78" stroke="#15803D" strokeWidth="1.5" />
        <line
          x1={zoneStartX + zoneWidth}
          y1="70"
          x2={zoneStartX + zoneWidth}
          y2="78"
          stroke="#15803D"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
}
