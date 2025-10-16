import polygonClipping from 'polygon-clipping';
import { polygonAreaFromRing } from './geometry.js';

export function intersectAndPickLargest(
    clipPoly: [number, number][][],
    subjectPoly: [number, number][][],
) {
    const inter = polygonClipping.intersection(clipPoly, subjectPoly);

    if (!inter || inter.length === 0) {
        return null;
    }

    let best: [number, number][] | null = null;
    let bestArea = 0;

    for (const polyOut of inter) {
        for (const ring of polyOut) {
            const a = polygonAreaFromRing(ring as [number, number][]);

            if (a > bestArea) {
                bestArea = a;
                best = ring as [number, number][];
            }
        }
    }

    return best;
}
