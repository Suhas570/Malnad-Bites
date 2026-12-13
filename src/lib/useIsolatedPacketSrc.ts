import { useEffect, useState } from 'react';

export type PacketIsolationMode = 'white' | 'neutral-studio';

export interface IsolatedPacketResult {
  src: string;
  aspectRatio?: number;
  isReady: boolean;
}

export interface UseIsolatedPacketOptions {
  enabled?: boolean;
  mode?: PacketIsolationMode;
}

const decodedCache = new Set<string>();
const aspectRatioCache = new Map<string, number>();
const inFlightCache = new Map<string, Promise<IsolatedPacketResult>>();

/**
 * Preloads and decodes a pre-isolated transparent WebP packet asset
 * using the browser's native image decoder (`img.decode()`), deduplicating
 * concurrent requests and caching decoded URLs so transitions never flash blank.
 */
export function preloadIsolatedPacket(
  src: string,
  _mode: PacketIsolationMode = 'white',
): Promise<IsolatedPacketResult> {
  if (!src || typeof Image === 'undefined') {
    return Promise.resolve({ src, isReady: true });
  }

  if (decodedCache.has(src)) {
    return Promise.resolve({
      src,
      aspectRatio: aspectRatioCache.get(src),
      isReady: true,
    });
  }

  const existing = inFlightCache.get(src);
  if (existing) {
    return existing;
  }

  const promise = new Promise<IsolatedPacketResult>((resolve) => {
    const img = new Image();
    img.decoding = 'async';

    const finalize = () => {
      let aspectRatio: number | undefined;
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        aspectRatio = Number((img.naturalWidth / img.naturalHeight).toFixed(4));
        aspectRatioCache.set(src, aspectRatio);
      }
      decodedCache.add(src);
      resolve({ src, aspectRatio, isReady: true });
    };

    img.onerror = () => {
      // Mark ready on error so images never remain stuck invisible
      resolve({ src, isReady: true });
    };

    img.src = src;

    if (typeof img.decode === 'function') {
      img.decode().then(finalize, () => {
        if (img.complete) {
          finalize();
        } else {
          img.onload = finalize;
        }
      });
    } else if (img.complete) {
      finalize();
    } else {
      img.onload = finalize;
    }
  }).finally(() => {
    inFlightCache.delete(src);
  });

  inFlightCache.set(src, promise);
  return promise;
}

/**
 * Returns the pre-isolated transparent WebP packet URL and its decode readiness.
 * Synchronously returns `isReady: true` when already decoded in `decodedCache`
 * to guarantee zero blank-frame flicker on slide or spotlight switches.
 */
export function useIsolatedPacketSrc(
  src: string,
  options: UseIsolatedPacketOptions = {},
): IsolatedPacketResult {
  const { enabled = true } = options;

  const [resolved, setResolved] = useState<IsolatedPacketResult>(() => {
    if (!enabled || decodedCache.has(src)) {
      return {
        src,
        aspectRatio: aspectRatioCache.get(src),
        isReady: true,
      };
    }
    return { src, isReady: false };
  });

  useEffect(() => {
    if (!enabled) {
      setResolved({ src, isReady: true });
      return;
    }

    if (decodedCache.has(src)) {
      setResolved({
        src,
        aspectRatio: aspectRatioCache.get(src),
        isReady: true,
      });
      return;
    }

    let cancelled = false;
    setResolved({ src, isReady: false });

    preloadIsolatedPacket(src).then((result) => {
      if (!cancelled) {
        setResolved(result);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [src, enabled]);

  return resolved;
}
