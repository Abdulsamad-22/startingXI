import { useMemo } from "react";
import { useLineupStore } from "@/lib/store/lineupStore";

export function useDisplaySlots() {
  const slots = useLineupStore((s) => s.slots);
  const flipped = useLineupStore((s) => s.pitchFlipped);

  return useMemo(
    () =>
      flipped
        ? slots.map((s) => ({ ...s, x: 100 - s.x, y: 100 - s.y }))
        : slots,
    [slots, flipped],
  );
}
