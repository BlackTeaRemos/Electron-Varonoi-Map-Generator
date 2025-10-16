/**
 * Clamps a numeric position within inclusive bounds.
 */
export function clampPosition(value: number, minValue: number, maxValue: number): number {
    return Math.min(maxValue, Math.max(minValue, value));
}
