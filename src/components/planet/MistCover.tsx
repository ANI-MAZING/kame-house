"use client";

import { useEffect, useRef } from "react";

// Layered fractal density: soft, irregular vapor, with no drawn cloud silhouettes.
export default function MistCover() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelectorAll("canvas").forEach((canvas, layer) => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const width = canvas.width = 384, height = canvas.height = 256;
      const pixels = ctx.createImageData(width, height);
      const hash = (x: number, y: number) => {
        const n = Math.sin(x * 127.1 + y * 311.7 + layer * 91.3) * 43758.5453;
        return n - Math.floor(n);
      };
      const noise = (x: number, y: number) => {
        const ix = Math.floor(x), iy = Math.floor(y);
        let u = x - ix, v = y - iy;
        u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
        return (hash(ix, iy) * (1 - u) + hash(ix + 1, iy) * u) * (1 - v)
          + (hash(ix, iy + 1) * (1 - u) + hash(ix + 1, iy + 1) * u) * v;
      };
      for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
        let density = 0, amplitude = .55, frequency = 1;
        for (let octave = 0; octave < 5; octave++) {
          density += amplitude * noise(x / 110 * frequency, y / 75 * frequency);
          amplitude *= .5; frequency *= 2;
        }
        const i = (y * width + x) * 4;
        pixels.data[i] = 249; pixels.data[i + 1] = 252; pixels.data[i + 2] = 254;
        pixels.data[i + 3] = Math.min(255, Math.max(0, (density - .23) * 430));
      }
      ctx.putImageData(pixels, 0, 0);
    });
  }, []);
  return <div ref={ref} className="mist-cover" aria-hidden="true"><div className="mist-haze" />{[0, 1, 2].map(layer => <canvas className={`mist-layer mist-layer-${layer}`} key={layer} />)}</div>;
}
