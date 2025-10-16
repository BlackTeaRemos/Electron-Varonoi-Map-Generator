/**
 * Computes width-to-height ratio from a DOMRect, defaulting to 1 when height is zero.
 */
export function viewportRatio(rect: DOMRect): number {
    if (!rect || rect.height === 0) {
        return 1;
    }
    return rect.width / rect.height;
}
