import type { View } from './types.js';

export function clientToWorld(
    view: View,
    rect: DOMRect,
    clientX: number,
    clientY: number,
): { x: number; y: number } {
    const normalizedX = (clientX - rect.left) / rect.width;
    const normalizedY = (clientY - rect.top) / rect.height;
    return { x: view.x + normalizedX * view.w, y: view.y + normalizedY * view.h };
}
