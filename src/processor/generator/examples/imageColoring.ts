import { PipelinePresets } from '../pipeline/presets.js';
import { VoronoiPipeline } from '../pipeline/voronoiPipeline.js';

export function exampleImageColoring() {
    // Mock image data for demonstration
    const imageData = new Uint8ClampedArray(800 * 600 * 4);

    for (let i = 0; i < imageData.length; i += 4) {
        const x = (i / 4) % 800;
        const y = Math.floor(i / 4 / 800);
        imageData[i] = Math.floor((x / 800) * 255);
        imageData[i + 1] = Math.floor((y / 600) * 255);
        imageData[i + 2] = 128;
        imageData[i + 3] = 255;
    }

    const image = { width: 800, height: 600, data: imageData };
    const config = PipelinePresets.imageColored(800, 600, 100, image, `image-seed`);
    return VoronoiPipeline.generate(config);
}
