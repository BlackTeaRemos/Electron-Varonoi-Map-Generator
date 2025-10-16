/**
 * Analyze raw image data to find dominant colors using quantization.
 */
export function analyzeImageColors(imageData: ImageData, totalPixels: number): string[] {
    const data = imageData.data;
    const colorMap = new Map<string, number>();

    const sampleStep = Math.max(4, Math.floor(Math.sqrt(totalPixels) / 20));
    const step = sampleStep * 4;

    for (let i = 0; i < data.length; i += step) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const alpha = data[i + 3];

        let finalR = r;
        let finalG = g;
        let finalB = b;

        if (alpha < 255) {
            const alphaNorm = alpha / 255;
            finalR = Math.round(r * alphaNorm + 255 * (1 - alphaNorm));
            finalG = Math.round(g * alphaNorm + 255 * (1 - alphaNorm));
            finalB = Math.round(b * alphaNorm + 255 * (1 - alphaNorm));
        }

        const quantizeLevel = totalPixels < 10000 ? 16 : 32;
        const quantizedR = Math.round(finalR / quantizeLevel) * quantizeLevel;
        const quantizedG = Math.round(finalG / quantizeLevel) * quantizeLevel;
        const quantizedB = Math.round(finalB / quantizeLevel) * quantizeLevel;

        const key = `${quantizedR},${quantizedG},${quantizedB}`;
        colorMap.set(key, (colorMap.get(key) || 0) + 1);
    }

    const sorted = Array.from(colorMap.entries())
    .sort((a, b) => {
        return b[1] - a[1];
    })
    .slice(0, 8)
    .map(([k]) => {
        const [r, g, b] = k.split(`,`).map(Number);
        return `rgb(${r}, ${g}, ${b})`;
    });

    if (sorted.length < 3) {
        const fallback = [`#ff0000`, `#00ff00`, `#0000ff`, `#ffff00`, `#ff00ff`, `#00ffff`];
        return [...sorted, ...fallback].slice(0, 6);
    }

    return sorted;
}

export async function extractColorsFromImageFile(imageFile: File): Promise<string[]> {
    return new Promise((resolve, reject) => {
        const canvas = typeof document !== `undefined` ? document.createElement(`canvas`) : null;

        if (!canvas) {
            return reject(new Error(`Canvas not supported in this environment`));
        }
        const ctx = canvas.getContext(`2d`);

        if (!ctx) {
            return reject(new Error(`Canvas 2D not available`));
        }

        const img = new Image();
        img.onload = () => {
            try {
                const minSize = 50;
                const maxSize = 300;
                let targetWidth = img.width;
                let targetHeight = img.height;

                if (img.width < minSize || img.height < minSize) {
                    targetWidth = Math.max(img.width, minSize);
                    targetHeight = Math.max(img.height, minSize);
                } else {
                    const ratio = Math.min(maxSize / img.width, maxSize / img.height);

                    if (ratio < 1) {
                        targetWidth = Math.max(Math.round(img.width * ratio), minSize);
                        targetHeight = Math.max(Math.round(img.height * ratio), minSize);
                    }
                }

                canvas.width = targetWidth;
                canvas.height = targetHeight;
                ctx.fillStyle = `#ffffff`;
                ctx.fillRect(0, 0, targetWidth, targetHeight);
                const x = Math.max(0, (targetWidth - img.width) / 2);
                const y = Math.max(0, (targetHeight - img.height) / 2);
                ctx.drawImage(
                    img,
                    x,
                    y,
                    Math.min(img.width, targetWidth),
                    Math.min(img.height, targetHeight),
                );

                const imageData = ctx.getImageData(0, 0, targetWidth, targetHeight);
                resolve(analyzeImageColors(imageData, targetWidth * targetHeight));
            } catch(error) {
                reject(new Error(`Failed to process image data`));
            }
        };
        img.onerror = () => {
            return reject(new Error(`Failed to load image`));
        };
        img.src = URL.createObjectURL(imageFile);
    });
}
