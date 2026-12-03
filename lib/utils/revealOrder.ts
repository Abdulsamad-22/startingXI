type Slot = { slot_index: number; x: number; y: number; label: string };

const DEFENCE_LABELS = new Set(["CB", "LB", "RB"]);
const MID_ATTACK_SPLIT_Y = 38; // slots higher up the pitch than this count as attack
const BAND_GAP = 6; // attackers closer than this in y are treated as one line

// 0 = keeper, 1 = defence, 2 = midfield, 3 = attack
function zoneOf(slot: Slot): 0 | 1 | 2 | 3 {
  if (slot.label === "GK") return 0;
  if (DEFENCE_LABELS.has(slot.label)) return 1;
  return slot.y >= MID_ATTACK_SPLIT_Y ? 2 : 3;
}

export function sortForReveal<T extends { slot_index: number | null }>(
  players: T[],
  slots: Slot[],
): T[] {
  const entries = players.map((p) => ({
    p,
    slot: slots.find((s) => s.slot_index === p.slot_index),
  }));
  const placed = entries.filter((e): e is { p: T; slot: Slot } => !!e.slot);
  const unplaced = entries.filter((e) => !e.slot).map((e) => e.p);

  // split attackers into lines, deepest first, so a playmaker behind the strikers
  // is revealed before the wingers, and the striker last
  const attackers = placed
    .filter((e) => zoneOf(e.slot) === 3)
    .sort((a, b) => b.slot.y - a.slot.y);
  const bandOf = new Map<number, number>();
  let band = 0;
  attackers.forEach((e, i) => {
    if (i > 0 && attackers[i - 1].slot.y - e.slot.y > BAND_GAP) band++;
    bandOf.set(e.slot.slot_index, band);
  });

  const sorted = [...placed].sort((a, b) => {
    const za = zoneOf(a.slot);
    const zb = zoneOf(b.slot);
    if (za !== zb) return za - zb;

    if (za === 2) {
      // defensive midfielders first
      const da = a.slot.label === "DMF" ? 0 : 1;
      const db = b.slot.label === "DMF" ? 0 : 1;
      if (da !== db) return da - db;
    }
    if (za === 3) {
      const ba = bandOf.get(a.slot.slot_index) ?? 0;
      const bb = bandOf.get(b.slot.slot_index) ?? 0;
      if (ba !== bb) return ba - bb;
    }

    if (b.slot.x !== a.slot.x) return b.slot.x - a.slot.x; // right to left
    return b.slot.y - a.slot.y; // same x: deeper player first
  });

  return [...sorted.map((e) => e.p), ...unplaced];
}
