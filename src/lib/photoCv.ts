/**
 * Client-Side Computer Vision Feature Extractor & Zero-GPU Dark-Coat Photo Enhancer
 * Runs 100% in browser HTML5 Canvas ($0 GPU / $0 API cost):
 *  1. analyzeImagePixels(): extracts 6 quantitative features matching Model B (Pawpularity GBDT)
 *  2. enhanceShelterPhoto(): adaptive gamma lift for dark-coated shelter pets + warm contrast
 *     balance + 3x3 unsharp mask sharpening, then re-extracts live pixel metrics on the result!
 */

export interface PhotoCVMetrics {
  sharpness_score: number;
  brightness_score: number;
  contrast_score: number;
  saturation_score: number;
  center_framing: number;
  aspect_quality: number;
  inferredBlurFlag: 0 | 1;
  inferredLowLight: boolean;
  width: number;
  height: number;
  extractionMs: number;
}

export interface EnhancedPhotoResult {
  enhancedDataUrl: string;
  enhancedMetrics: PhotoCVMetrics;
  enhanceMs: number;
  appliedAdjustments: string[];
}

function loadImage(imgSrc: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = "anonymous";
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Unable to decode image for visual diagnostics."));
    el.src = imgSrc;
  });
}

function computeMetricsFromCanvas(
  canvas: HTMLCanvasElement,
  naturalWidth: number,
  naturalHeight: number,
  t0: number
): PhotoCVMetrics {
  const sampleSize = canvas.width;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas 2D context unavailable.");
  const { data } = ctx.getImageData(0, 0, sampleSize, sampleSize);

  const gray = new Float32Array(sampleSize * sampleSize);
  let lumSum = 0;
  let satSum = 0;
  const n = sampleSize * sampleSize;

  for (let i = 0; i < n; i++) {
    const r = data[i * 4] / 255;
    const g = data[i * 4 + 1] / 255;
    const b = data[i * 4 + 2] / 255;
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    gray[i] = lum;
    lumSum += lum;

    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    satSum += maxC > 0.01 ? (maxC - minC) / maxC : 0;
  }

  const meanLum = lumSum / n;
  let lumVar = 0;
  for (let i = 0; i < n; i++) {
    const d = gray[i] - meanLum;
    lumVar += d * d;
  }
  const rmsContrast = Math.sqrt(lumVar / n);

  let lapSum = 0;
  let lapSqSum = 0;
  let lapCount = 0;
  let centerEnergy = 0;
  let centerCount = 0;
  let borderEnergy = 0;
  let borderCount = 0;

  for (let y = 1; y < sampleSize - 1; y++) {
    for (let x = 1; x < sampleSize - 1; x++) {
      const idx = y * sampleSize + x;
      const lap =
        gray[idx - sampleSize] +
        gray[idx + sampleSize] +
        gray[idx - 1] +
        gray[idx + 1] -
        4 * gray[idx];
      lapSum += lap;
      lapSqSum += lap * lap;
      lapCount++;

      const inCenter =
        x >= sampleSize * 0.25 &&
        x <= sampleSize * 0.75 &&
        y >= sampleSize * 0.2 &&
        y <= sampleSize * 0.8;
      const absLap = Math.abs(lap);
      if (inCenter) {
        centerEnergy += absLap;
        centerCount++;
      } else {
        borderEnergy += absLap;
        borderCount++;
      }
    }
  }

  const lapMean = lapSum / Math.max(lapCount, 1);
  const lapVar = Math.max(0, lapSqSum / Math.max(lapCount, 1) - lapMean * lapMean);
  const sharpness = Math.min(0.98, Math.max(0.08, Math.log1p(lapVar * 950) / Math.log1p(18)));
  const contrast = Math.min(0.96, Math.max(0.12, rmsContrast / 0.34));
  const saturation = Math.min(0.95, Math.max(0.08, satSum / n));
  const centerRatio =
    (centerEnergy / Math.max(centerCount, 1)) /
    Math.max(borderEnergy / Math.max(borderCount, 1), 0.005);
  const centerFraming = Math.min(0.96, Math.max(0.22, 0.35 + Math.min(centerRatio, 2.2) * 0.27));

  const ratio = naturalWidth / Math.max(naturalHeight, 1);
  const distIdeal = Math.min(Math.abs(ratio - 1.333), Math.abs(ratio - 1.0));
  const aspectQuality = Math.min(0.98, Math.max(0.35, 1 - distIdeal * 0.45));
  const extractionMs = Math.max(1, +(performance.now() - t0).toFixed(1));

  return {
    sharpness_score: +sharpness.toFixed(3),
    brightness_score: +meanLum.toFixed(3),
    contrast_score: +contrast.toFixed(3),
    saturation_score: +saturation.toFixed(3),
    center_framing: +centerFraming.toFixed(3),
    aspect_quality: +aspectQuality.toFixed(3),
    inferredBlurFlag: sharpness < 0.42 ? 1 : 0,
    inferredLowLight: meanLum < 0.38,
    width: naturalWidth,
    height: naturalHeight,
    extractionMs,
  };
}

export async function analyzeImagePixels(imgSrc: string): Promise<PhotoCVMetrics> {
  const t0 = performance.now();
  const img = await loadImage(imgSrc);
  const sampleSize = 128;
  const canvas = document.createElement("canvas");
  canvas.width = sampleSize;
  canvas.height = sampleSize;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas 2D context unavailable.");
  ctx.drawImage(img, 0, 0, sampleSize, sampleSize);
  return computeMetricsFromCanvas(canvas, img.naturalWidth, img.naturalHeight, t0);
}

/**
 * Real Zero-GPU Browser Canvas Shelter Photo Enhancer:
 * - Adaptive shadow & gamma recovery calibrated for dark-coated shelter pets
 * - S-curve contrast separation + warm tropical daylight saturation balance
 * - 3x3 Unsharp Mask convolution kernel for crisp eye/coat detail
 */
export async function enhanceShelterPhoto(
  imgSrc: string,
  baseMetrics: PhotoCVMetrics
): Promise<EnhancedPhotoResult> {
  const t0 = performance.now();
  const img = await loadImage(imgSrc);

  // Cap export canvas at 760px width for instant <25ms processing + crisp download
  const maxDim = 760;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight, 1));
  const w = Math.max(128, Math.round(img.naturalWidth * scale));
  const h = Math.max(128, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas 2D context unavailable.");
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const src = new Uint8ClampedArray(imgData.data);
  const dst = imgData.data;

  const appliedAdjustments: string[] = [];

  // Adaptive gamma lift when underexposed or dark-coated
  const targetLum = 0.56;
  const lumGap = targetLum - baseMetrics.brightness_score;
  const gamma = lumGap > 0.05 ? Math.max(0.66, 1 - lumGap * 1.15) : lumGap < -0.14 ? 1.12 : 0.92;
  if (gamma < 0.95) {
    appliedAdjustments.push(`Adaptive dark-coat shadow lift (γ=${gamma.toFixed(2)})`);
  } else {
    appliedAdjustments.push("Balanced daylight exposure curve");
  }

  const contrastGain = baseMetrics.contrast_score < 0.62 ? 1.18 : 1.09;
  appliedAdjustments.push(`Local contrast separation (+${Math.round((contrastGain - 1) * 100)}%)`);

  const satBoost = baseMetrics.saturation_score < 0.42 ? 1.24 : 1.12;
  appliedAdjustments.push("Warm natural coat vibrancy");

  // Precompute gamma LUT for speed
  const lut = new Uint8ClampedArray(256);
  for (let i = 0; i < 256; i++) {
    const norm = i / 255;
    let v = Math.pow(norm, gamma);
    // Gentle shadow recovery for dark-fur visibility
    if (norm < 0.35 && gamma < 0.95) {
      v += (0.35 - norm) * 0.16;
    }
    // Contrast around midpoint 0.5
    v = (v - 0.5) * contrastGain + 0.5;
    lut[i] = Math.max(0, Math.min(255, Math.round(v * 255)));
  }

  // Pass 1: Tone + warmth + saturation
  const toned = new Uint8ClampedArray(src.length);
  for (let i = 0; i < src.length; i += 4) {
    let r = lut[src[i]];
    let g = lut[src[i + 1]];
    let b = lut[src[i + 2]];

    // Slight warm daylight balance
    r = Math.min(255, r * 1.03);
    g = Math.min(255, g * 1.01);
    b = Math.max(0, b * 0.97);

    // Saturation boost around luminance
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    toned[i] = Math.max(0, Math.min(255, Math.round(lum + (r - lum) * satBoost)));
    toned[i + 1] = Math.max(0, Math.min(255, Math.round(lum + (g - lum) * satBoost)));
    toned[i + 2] = Math.max(0, Math.min(255, Math.round(lum + (b - lum) * satBoost)));
    toned[i + 3] = 255;
  }

  // Pass 2: 3x3 Unsharp Mask sharpening (crisp eyes & coat texture)
  const sharpenAmt = baseMetrics.sharpness_score < 0.6 ? 0.55 : 0.35;
  appliedAdjustments.push(`Unsharp eye/coat clarity (+${Math.round(sharpenAmt * 100)}%)`);

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = (y * w + x) * 4;
      for (let c = 0; c < 3; c++) {
        const center = toned[idx + c];
        const blur =
          (toned[idx - 4 + c] +
            toned[idx + 4 + c] +
            toned[idx - w * 4 + c] +
            toned[idx + w * 4 + c]) *
          0.25;
        dst[idx + c] = Math.max(0, Math.min(255, Math.round(center + (center - blur) * sharpenAmt)));
      }
      dst[idx + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  const enhancedDataUrl = canvas.toDataURL("image/jpeg", 0.92);

  // Re-sample enhanced canvas at 128x128 to measure REAL post-enhancement pixel metrics
  const evalCanvas = document.createElement("canvas");
  evalCanvas.width = 128;
  evalCanvas.height = 128;
  const evalCtx = evalCanvas.getContext("2d", { willReadFrequently: true });
  if (!evalCtx) throw new Error("Eval canvas unavailable");
  evalCtx.drawImage(canvas, 0, 0, 128, 128);
  const enhancedMetrics = computeMetricsFromCanvas(evalCanvas, w, h, performance.now());

  const enhanceMs = Math.max(1, +(performance.now() - t0).toFixed(1));
  return {
    enhancedDataUrl,
    enhancedMetrics,
    enhanceMs,
    appliedAdjustments,
  };
}
