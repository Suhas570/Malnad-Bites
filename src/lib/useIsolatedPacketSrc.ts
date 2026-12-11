import { useEffect, useState } from 'react';

export type PacketIsolationMode = 'white' | 'neutral-studio';

export interface IsolatedPacketResult {
  src: string;
  aspectRatio?: number;
  isReady: boolean;
}

type CachedPacketResult = Omit<IsolatedPacketResult, 'isReady'>;

const isolatedCache = new Map<string, CachedPacketResult>();
const inFlightCache = new Map<string, Promise<CachedPacketResult>>();

function scheduleIdleWork(task: () => void): void {
  if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(() => task(), { timeout: 250 });
  } else {
    setTimeout(task, 16);
  }
}

function isBackgroundPixel(
  r: number,
  g: number,
  b: number,
  a: number,
  mode: PacketIsolationMode,
): boolean {
  if (a === 0) return false;
  if (mode === 'white') {
    return r > 236 && g > 236 && b > 236;
  }
  const maxChannel = Math.max(r, g, b);
  const minChannel = Math.min(r, g, b);
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return maxChannel - minChannel <= 24 && luminance >= 105;
}

function isolatePacketBackdrop(
  src: string,
  mode: PacketIsolationMode,
): Promise<CachedPacketResult> {
  const cacheKey = `${src}::${mode}`;
  const cached = isolatedCache.get(cacheKey);
  if (cached) return Promise.resolve(cached);

  const existing = inFlightCache.get(cacheKey);
  if (existing) return existing;

  const promise = new Promise<CachedPacketResult>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      scheduleIdleWork(() => {
        try {
        const width = img.naturalWidth;
        const height = img.naturalHeight;
        if (!width || !height) {
          resolve({ src });
          return;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve({ src });
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const imageData = ctx.getImageData(0, 0, width, height);
        const data = imageData.data;
        const total = width * height;

        // For neutral-studio pouches (e.g. Pani Puri with a white center panel reaching
        // the top seal), detect the pouch's outer colored seal bounds so the flood-fill
        // cannot leak through a white center stripe into the packet interior.
        let protectMinX = width;
        let protectMaxX = -1;
        let protectMinY = height;
        let protectMaxY = -1;

        if (mode === 'neutral-studio') {
          const isColoredPacketPixel = (p: number) => {
            const r = data[p];
            const g = data[p + 1];
            const b = data[p + 2];
            const maxC = Math.max(r, g, b);
            const minC = Math.min(r, g, b);
            const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
            return maxC - minC > 28 || lum < 95;
          };

          const rowThreshold = Math.max(20, Math.floor(width * 0.14));
          for (let y = 0; y < height; y++) {
            let count = 0;
            const rowOffset = y * width;
            for (let x = 0; x < width; x++) {
              if (isColoredPacketPixel((rowOffset + x) * 4)) count++;
            }
            if (count >= rowThreshold) {
              if (y < protectMinY) protectMinY = y;
              if (y > protectMaxY) protectMaxY = y;
            }
          }

          if (protectMaxY > protectMinY) {
            const spanHeight = protectMaxY - protectMinY + 1;
            const colThreshold = Math.max(20, Math.floor(spanHeight * 0.14));
            for (let x = 0; x < width; x++) {
              let count = 0;
              for (let y = protectMinY; y <= protectMaxY; y++) {
                if (isColoredPacketPixel((y * width + x) * 4)) count++;
              }
              if (count >= colThreshold) {
                if (x < protectMinX) protectMinX = x;
                if (x > protectMaxX) protectMaxX = x;
              }
            }
          }
          // Inset slightly so outer edge antialiasing is still cleaned, while interior is protected
          protectMinX += 6;
          protectMaxX -= 6;
          protectMinY += 6;
          protectMaxY -= 6;
        }

        const isProtectedInterior = (x: number, y: number) =>
          mode === 'neutral-studio' &&
          protectMaxX > protectMinX &&
          protectMaxY > protectMinY &&
          x >= protectMinX &&
          x <= protectMaxX &&
          y >= protectMinY &&
          y <= protectMaxY;

        const visited = new Uint8Array(total);
        const isBg = new Uint8Array(total);
        const queue = new Int32Array(total);
        let head = 0;
        let tail = 0;

        const trySeed = (x: number, y: number) => {
          const idx = y * width + x;
          if (visited[idx]) return;
          visited[idx] = 1;
          if (isProtectedInterior(x, y)) return;
          const p = idx * 4;
          if (isBackgroundPixel(data[p], data[p + 1], data[p + 2], data[p + 3], mode)) {
            isBg[idx] = 1;
            queue[tail++] = idx;
          }
        };

        // Seed BFS from all 4 outer edges
        for (let x = 0; x < width; x++) {
          trySeed(x, 0);
          trySeed(x, height - 1);
        }
        for (let y = 1; y < height - 1; y++) {
          trySeed(0, y);
          trySeed(width - 1, y);
        }

        // 4-connected flood fill for exterior studio backdrop only
        while (head < tail) {
          const idx = queue[head++];
          const x = idx % width;
          const y = (idx - x) / width;

          if (x > 0) {
            const n = idx - 1;
            if (!visited[n]) {
              visited[n] = 1;
              if (!isProtectedInterior(x - 1, y)) {
                const p = n * 4;
                if (isBackgroundPixel(data[p], data[p + 1], data[p + 2], data[p + 3], mode)) {
                  isBg[n] = 1;
                  queue[tail++] = n;
                }
              }
            }
          }
          if (x < width - 1) {
            const n = idx + 1;
            if (!visited[n]) {
              visited[n] = 1;
              if (!isProtectedInterior(x + 1, y)) {
                const p = n * 4;
                if (isBackgroundPixel(data[p], data[p + 1], data[p + 2], data[p + 3], mode)) {
                  isBg[n] = 1;
                  queue[tail++] = n;
                }
              }
            }
          }
          if (y > 0) {
            const n = idx - width;
            if (!visited[n]) {
              visited[n] = 1;
              if (!isProtectedInterior(x, y - 1)) {
                const p = n * 4;
                if (isBackgroundPixel(data[p], data[p + 1], data[p + 2], data[p + 3], mode)) {
                  isBg[n] = 1;
                  queue[tail++] = n;
                }
              }
            }
          }
          if (y < height - 1) {
            const n = idx + width;
            if (!visited[n]) {
              visited[n] = 1;
              if (!isProtectedInterior(x, y + 1)) {
                const p = n * 4;
                if (isBackgroundPixel(data[p], data[p + 1], data[p + 2], data[p + 3], mode)) {
                  isBg[n] = 1;
                  queue[tail++] = n;
                }
              }
            }
          }
        }

        // Apply transparency to exterior background + 1.5px soft edge alpha feather
        let minX = width;
        let minY = height;
        let maxX = -1;
        let maxY = -1;

        for (let y = 0; y < height; y++) {
          for (let x = 0; x < width; x++) {
            const idx = y * width + x;
            const p = idx * 4;

            if (isBg[idx]) {
              data[p + 3] = 0;
              continue;
            }

            // Check 4-connected neighbors (distance 1.0px <= 1.5px)
            const hasCardinalBg =
              (x > 0 && isBg[idx - 1] === 1) ||
              (x < width - 1 && isBg[idx + 1] === 1) ||
              (y > 0 && isBg[idx - width] === 1) ||
              (y < height - 1 && isBg[idx + width] === 1);

            if (hasCardinalBg) {
              const luma = (data[p] + data[p + 1] + data[p + 2]) / 3;
              const factor =
                mode === 'neutral-studio'
                  ? luma > 160
                    ? 0.25
                    : 0.45
                  : luma > 215
                    ? 0.25
                    : 0.48;
              data[p + 3] = Math.round(data[p + 3] * factor);
            } else {
              // Check diagonal neighbors (distance ~1.414px <= 1.5px)
              const hasDiagBg =
                (x > 0 && y > 0 && isBg[idx - width - 1] === 1) ||
                (x < width - 1 && y > 0 && isBg[idx - width + 1] === 1) ||
                (x > 0 && y < height - 1 && isBg[idx + width - 1] === 1) ||
                (x < width - 1 && y < height - 1 && isBg[idx + width + 1] === 1);

              if (hasDiagBg) {
                const luma = (data[p] + data[p + 1] + data[p + 2]) / 3;
                const factor =
                  mode === 'neutral-studio'
                    ? luma > 165
                      ? 0.62
                      : 0.82
                    : luma > 220
                      ? 0.65
                      : 0.85;
                data[p + 3] = Math.round(data[p + 3] * factor);
              }
            }

            if (data[p + 3] > 12) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        ctx.putImageData(imageData, 0, 0);

        let outputCanvas = canvas;
        let outWidth = width;
        let outHeight = height;

        if (maxX >= minX && maxY >= minY) {
          const pad = 4;
          const cropX = Math.max(0, minX - pad);
          const cropY = Math.max(0, minY - pad);
          const cropW = Math.min(width, maxX + 1 + pad) - cropX;
          const cropH = Math.min(height, maxY + 1 + pad) - cropY;

          if (cropW > 0 && cropH > 0 && (cropW < width || cropH < height)) {
            const cropped = document.createElement('canvas');
            cropped.width = cropW;
            cropped.height = cropH;
            const cropCtx = cropped.getContext('2d');
            if (cropCtx) {
              cropCtx.drawImage(canvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
              outputCanvas = cropped;
              outWidth = cropW;
              outHeight = cropH;
            }
          }
        }

        const aspectRatio = Number((outWidth / outHeight).toFixed(4));

        outputCanvas.toBlob((blob) => {
          if (blob) {
            const objectUrl = URL.createObjectURL(blob);
            const result: CachedPacketResult = { src: objectUrl, aspectRatio };
            isolatedCache.set(cacheKey, result);
            resolve(result);
          } else {
            try {
              const dataUrl = outputCanvas.toDataURL('image/png');
              const result: CachedPacketResult = { src: dataUrl, aspectRatio };
              isolatedCache.set(cacheKey, result);
              resolve(result);
            } catch {
              resolve({ src });
            }
          }
        }, 'image/png');
      } catch {
        resolve({ src });
      }
      });
    };

    img.onerror = () => {
      resolve({ src });
    };

    img.src = src;
  }).finally(() => {
    inFlightCache.delete(cacheKey);
  });

  inFlightCache.set(cacheKey, promise);
  return promise;
}

export interface UseIsolatedPacketOptions {
  enabled?: boolean;
  mode?: PacketIsolationMode;
}

export function preloadIsolatedPacket(
  src: string,
  mode: PacketIsolationMode = 'white',
): Promise<IsolatedPacketResult> {
  return isolatePacketBackdrop(src, mode).then((result) => ({
    ...result,
    isReady: true,
  }));
}

/**
 * Isolates a studio-backdrop product image using border flood-fill
 * so only the exterior studio background becomes transparent while preserving
 * internal artwork, and tight-crops to the opaque bounding box (+4px padding).
 */
export function useIsolatedPacketSrc(
  src: string,
  options: UseIsolatedPacketOptions = {},
): IsolatedPacketResult {
  const { enabled = true, mode = 'white' } = options;
  const cacheKey = `${src}::${mode}`;

  const [resolved, setResolved] = useState<IsolatedPacketResult>(() => {
    if (!enabled) return { src, isReady: true };
    const cached = isolatedCache.get(cacheKey);
    return cached ? { ...cached, isReady: true } : { src, isReady: false };
  });

  useEffect(() => {
    if (!enabled) {
      setResolved({ src, isReady: true });
      return;
    }

    const cached = isolatedCache.get(cacheKey);
    if (cached) {
      setResolved({ ...cached, isReady: true });
      return;
    }

    let cancelled = false;
    setResolved({ src, isReady: false });

    isolatePacketBackdrop(src, mode).then((result) => {
      if (!cancelled) {
        setResolved({ ...result, isReady: true });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [src, enabled, mode, cacheKey]);

  return resolved;
}
