"use client";

import { ArrowUp, ArrowDown } from "lucide-react";
import { useLineupStore } from "@/lib/store/lineupStore";

const OPTIONS = [
  { flipped: false, label: "Attack up", sub: "GK at bottom", Icon: ArrowUp },
  { flipped: true, label: "Attack down", sub: "GK at top", Icon: ArrowDown },
];

export function PitchDirectionSelect() {
  const pitchFlipped = useLineupStore((s) => s.pitchFlipped);
  const setCustomization = useLineupStore((s) => s.setCustomization);

  return (
    <div className="flex gap-2">
      {OPTIONS.map(({ flipped, label, sub, Icon }) => (
        <button
          key={label}
          type="button"
          onClick={() => setCustomization({ pitchFlipped: flipped })}
          className={`flex-1 flex flex-col items-center gap-1 py-2.5 rounded-lg border transition-colors ${
            pitchFlipped === flipped
              ? "border-[#3CEFA1] bg-[#3CEFA1]/10 text-[#3CEFA1]"
              : "border-white/10 text-white/50 hover:border-white/20"
          }`}
        >
          <Icon size={16} />
          <span className="text-[11px] font-medium">{label}</span>
          <span className="text-[9px] opacity-70">{sub}</span>
        </button>
      ))}
    </div>
  );
}
