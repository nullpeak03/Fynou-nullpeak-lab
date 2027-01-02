/**
 * Consistent half-up rounding for displayed physics values.
 * JavaScript's toFixed uses round-half-to-even on the binary representation,
 * which turns textbook values like 0.4225 into "0.422". NEB solution guides
 * expect half-up (0.4225 -> 0.423), so all authoritative readouts/cards use
 * these helpers instead of raw toFixed.
 */

export function roundHalfUp(value: number, decimals: number): number {
  if (!Number.isFinite(value)) return value;
  const factor = 10 ** decimals;
  // Number.EPSILON corrects binary representation drift (e.g. 1.005).
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

/** Format with fixed decimals using half-up rounding. */
export function fmt(value: number, decimals = 2): string {
  return roundHalfUp(value, decimals).toFixed(decimals);
}

/** Format a value with a sensible number of decimals based on magnitude. */
export function fmtAuto(value: number): string {
  if (!Number.isFinite(value)) return "—";
  const abs = Math.abs(value);
  if (abs !== 0 && (abs < 0.01 || abs >= 10000)) return value.toExponential(2);
  if (abs >= 100) return fmt(value, 1);
  if (abs >= 10) return fmt(value, 2);
  return fmt(value, 3).replace(/0+$/, "").replace(/\.$/, "");
}
