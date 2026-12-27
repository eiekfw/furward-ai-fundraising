"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  Download,
  RefreshCw,
  Sliders,
  Sparkles,
  Upload,
  Wand2,
} from "lucide-react";
import {
  type ShelterPet,
  formatCurrency,
  predictLongStayRisk,
  predictPawpularity,
} from "@/lib/mlEngine";
import {
  type EnhancedPhotoResult,
  type PhotoCVMetrics,
  analyzeImagePixels,
  enhanceShelterPhoto,
} from "@/lib/photoCv";

interface PhotoUpliftLabProps {
  pets: ShelterPet[];
  initialPetId: string | null;
  currency: "MYR" | "USD";
}

export function PhotoUpliftLab({ pets, initialPetId, currency }: PhotoUpliftLabProps) {
  const defaultPet = useMemo(() => {
    if (initialPetId) {
      const found = pets.find((p) => p.id === initialPetId);
      if (found) return found;
    }
    return pets.find((p) => p.id === "PF-SBX-105") ?? pets[0];
  }, [pets, initialPetId]);

  const [selectedPetId, setSelectedPetId] = useState<string>(defaultPet.id);
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [uploadedName, setUploadedName] = useState<string | null>(null);
  const [cvMetrics, setCvMetrics] = useState<PhotoCVMetrics | null>(null);
  const [enhanced, setEnhanced] = useState<EnhancedPhotoResult | null>(null);
  const [splitPct, setSplitPct] = useState<number>(52);
  const [showSplitEnhancer, setShowSplitEnhancer] = useState<boolean>(true);
  const [cvError, setCvError] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // What-If Counterfactual Intervention Controls
  const [fixBlurAndLighting, setFixBlurAndLighting] = useState<boolean>(true);
  const [clearEyeFocus, setClearEyeFocus] = useState<boolean>(true);
  const [removeOcclusion, setRemoveOcclusion] = useState<boolean>(true);
  const [addSterilizedVaccine, setAddSterilizedVaccine] = useState<boolean>(true);
  const [targetPhotoCount, setTargetPhotoCount] = useState<number>(5);
  const [targetStoryWords, setTargetStoryWords] = useState<number>(95);

  const activePet = useMemo(
    () => pets.find((p) => p.id === selectedPetId) ?? pets[0],
    [pets, selectedPetId]
  );

  useEffect(() => {
    if (initialPetId && pets.some((p) => p.id === initialPetId)) {
      setSelectedPetId(initialPetId);
      setUploadedPreview(null);
      setUploadedName(null);
    }
  }, [initialPetId, pets]);

  const activeImageSrc = uploadedPreview ?? activePet.image;

  useEffect(() => {
    let cancelled = false;
    setAnalyzing(true);
    setCvError(null);
    setEnhanced(null);
    analyzeImagePixels(activeImageSrc)
      .then(async (metrics) => {
        if (cancelled) return;
        setCvMetrics(metrics);
        try {
          const enh = await enhanceShelterPhoto(activeImageSrc, metrics);
          if (!cancelled) setEnhanced(enh);
        } catch {
          if (!cancelled) setEnhanced(null);
        }
        if (!cancelled) setAnalyzing(false);
      })
      .catch((err) => {
        if (!cancelled) {
          setCvError(err instanceof Error ? err.message : "Failed to analyze photo.");
          setAnalyzing(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [activeImageSrc]);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setCvError("Please upload a JPG, PNG, or WebP pet photograph.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setUploadedPreview(reader.result);
        setUploadedName(file.name);
      }
    };
    reader.readAsDataURL(file);
  }

  // Baseline vs Real-Pixel-Enhanced + Counterfactual Edge GBDT Inference
  const comparison = useMemo(() => {
    const basePawVec = [...activePet.paw_vec];
    if (cvMetrics) {
      basePawVec[11] = cvMetrics.inferredBlurFlag;
      basePawVec[12] = cvMetrics.sharpness_score;
      basePawVec[13] = cvMetrics.brightness_score;
      basePawVec[14] = cvMetrics.contrast_score;
      basePawVec[15] = cvMetrics.saturation_score;
      basePawVec[16] = cvMetrics.center_framing;
      basePawVec[17] = cvMetrics.aspect_quality;
    }
    const basePaw = predictPawpularity(basePawVec);
    const baseAdoptVec = [...activePet.adoption_vec];
    baseAdoptVec[14] = basePaw.score;
    const baseRisk = predictLongStayRisk(baseAdoptVec);

    // Measure pure real-pixel Canvas enhancement score (without listing edits)
    const pixelOnlyVec = [...basePawVec];
    if (enhanced) {
      pixelOnlyVec[11] = enhanced.enhancedMetrics.inferredBlurFlag;
      pixelOnlyVec[12] = enhanced.enhancedMetrics.sharpness_score;
      pixelOnlyVec[13] = enhanced.enhancedMetrics.brightness_score;
      pixelOnlyVec[14] = enhanced.enhancedMetrics.contrast_score;
      pixelOnlyVec[15] = enhanced.enhancedMetrics.saturation_score;
      pixelOnlyVec[16] = enhanced.enhancedMetrics.center_framing;
      pixelOnlyVec[17] = enhanced.enhancedMetrics.aspect_quality;
    }
    const pixelEnhancedPaw = predictPawpularity(pixelOnlyVec);

    // Full Counterfactual vector (Canvas enhancement + optional shelter interventions)
    const optPawVec = showSplitEnhancer && enhanced ? [...pixelOnlyVec] : [...basePawVec];
    if (fixBlurAndLighting) {
      optPawVec[11] = 0;
      optPawVec[12] = Math.max(optPawVec[12], 0.84);
      optPawVec[13] = 0.58;
      optPawVec[14] = Math.max(optPawVec[14], 0.72);
      optPawVec[15] = Math.max(optPawVec[15], 0.54);
    }
    if (clearEyeFocus) {
      optPawVec[0] = 1;
      optPawVec[1] = 1;
      optPawVec[2] = 1;
      optPawVec[3] = 1;
      optPawVec[16] = Math.max(optPawVec[16], 0.82);
    }
    if (removeOcclusion) {
      optPawVec[7] = 0;
      optPawVec[9] = 0;
      optPawVec[10] = 0;
      optPawVec[17] = Math.max(optPawVec[17], 0.9);
    }
    const optPaw = predictPawpularity(optPawVec);

    const optAdoptVec = [...baseAdoptVec];
    if (addSterilizedVaccine) {
      optAdoptVec[6] = 1;
      optAdoptVec[7] = 1;
      optAdoptVec[8] = 1;
    }
    optAdoptVec[11] = Math.max(optAdoptVec[11], targetPhotoCount);
    optAdoptVec[12] = Math.max(optAdoptVec[12], targetStoryWords);
    optAdoptVec[14] = optPaw.score;
    const optRisk = predictLongStayRisk(optAdoptVec);

    const pawGain = +(optPaw.score - basePaw.score).toFixed(1);
    const pixelOnlyGain = +(pixelEnhancedPaw.score - basePaw.score).toFixed(1);
    const riskDropPts = +((baseRisk.longStayProb - optRisk.longStayProb) * 100).toFixed(1);
    const daysSaved = Math.max(0, +(baseRisk.expectedDays - optRisk.expectedDays).toFixed(1));
    const projectedExtraMyr = Math.max(
      0,
      Math.round(Math.max(0, pawGain) * 7.5 + daysSaved * 4.2 + (addSterilizedVaccine ? 55 : 0))
    );

    return {
      basePaw,
      pixelEnhancedPaw,
      pixelOnlyGain,
      optPaw,
      baseRisk,
      optRisk,
      pawGain,
      riskDropPts,
      daysSaved,
      projectedExtraMyr,
    };
  }, [
    activePet,
    cvMetrics,
    enhanced,
    showSplitEnhancer,
    fixBlurAndLighting,
    clearEyeFocus,
    removeOcclusion,
    addSterilizedVaccine,
    targetPhotoCount,
    targetStoryWords,
  ]);

  const samplePets = pets.slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 border-b border-[#D5E1DC] pb-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#12201C]">
            Live Photo Enhancer &amp; Counterfactual Uplift Lab
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#4A5D57]">
            Upload any kennel photo (or test dark-coated Bintang below). HTML5 Canvas extracts 6
            pixel CV metrics, runs a zero-GPU dark-coat shadow &amp; clarity enhancer with live
            Before/After slider, and recalculates Model B + Model A uplift locally at $0 GPU cost.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0E4D3B] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#09382B]"
          >
            <Upload className="h-4 w-4" />
            Upload Your Own Pet Photo
          </button>
          {enhanced && (
            <a
              href={enhanced.enhancedDataUrl}
              download={`furward-enhanced-${(uploadedName ?? activePet.name).toLowerCase().replace(/[^a-z0-9]+/g, "-")}.jpg`}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#E05A1E] px-3.5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#C34A14]"
            >
              <Download className="h-3.5 w-3.5" />
              Download Enhanced Photo
            </a>
          )}
          {uploadedPreview && (
            <button
              type="button"
              onClick={() => {
                setUploadedPreview(null);
                setUploadedName(null);
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#D5E1DC] bg-white px-3 py-2.5 text-xs font-semibold text-[#12201C] hover:bg-[#F7F9F8]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Quick Shelter Sample Picker */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-[#4A5D57]">Or test a shelter rescue:</span>
        {samplePets.map((p) => {
          const active = !uploadedPreview && activePet.id === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setSelectedPetId(p.id);
                setUploadedPreview(null);
                setUploadedName(null);
              }}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? "bg-[#0E4D3B] text-white"
                  : "border border-[#D5E1DC] bg-white text-[#12201C] hover:border-[#0E4D3B]"
              }`}
            >
              {p.name} ({p.species}, Pawpularity {p.ml_pawpularity})
            </button>
          );
        })}
      </div>

      {cvError && (
        <div
          role="alert"
          className="rounded-xl border border-[#E05A1E]/40 bg-[#FEF2EC] px-4 py-3 text-xs font-semibold text-[#C34A14]"
        >
          {cvError}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left 5 cols: Interactive Before/After Split-Screen Canvas Enhancer + Pixel CV Metrics */}
        <div className="space-y-4 lg:col-span-5">
          <div className="overflow-hidden rounded-2xl border border-[#D5E1DC] bg-white">
            <div className="relative aspect-[4/3] select-none overflow-hidden bg-[#12201C]">
              {/* Base Original Photo */}
              <img
                src={activeImageSrc}
                alt={uploadedName ?? `${activePet.name} original shelter photo`}
                className="h-full w-full object-cover"
              />

              {/* Enhanced Photo Clipped by Split Slider */}
              {showSplitEnhancer && enhanced && (
                <>
                  <img
                    src={enhanced.enhancedDataUrl}
                    alt={`${activePet.name} browser-enhanced dark-coat lighting preview`}
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                    style={{ clipPath: `inset(0 0 0 ${splitPct}%)` }}
                  />
                  {/* Vertical Divider Line */}
                  <div
                    className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.65)]"
                    style={{ left: `${splitPct}%` }}
                  >
                    <div className="absolute left-1/2 top-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#0E4D3B] text-[10px] font-bold text-white shadow-md">
                      ⇄
                    </div>
                  </div>
                </>
              )}

              {/* Corner Badges */}
              <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-lg bg-[#12201C]/85 px-2.5 py-1 text-[11px] font-semibold text-white">
                <Camera className="h-3.5 w-3.5" />
                {showSplitEnhancer && enhanced ? "Original (Left)" : uploadedName ?? activePet.name}
              </span>

              {showSplitEnhancer && enhanced && (
                <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg bg-[#0E4D3B]/95 px-2.5 py-1 text-[11px] font-bold text-white tabular-nums">
                  <Wand2 className="h-3 w-3 text-[#FDBA74]" />
                  Canvas Enhanced ({enhanced.enhanceMs} ms)
                </span>
              )}

              {cvMetrics && (
                <span className="absolute bottom-3 right-3 rounded-lg bg-[#12201C]/80 px-2.5 py-1 text-[11px] font-semibold text-white tabular-nums">
                  Pixel Score: {comparison.basePaw.score} → {comparison.pixelEnhancedPaw.score}
                </span>
              )}
            </div>

            {/* Split-Screen Slider Controls */}
            {enhanced && (
              <div className="border-b border-[#D5E1DC] bg-[#EAF2EE]/70 px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="split-compare-slider"
                    className="flex items-center gap-1.5 text-xs font-bold text-[#0E4D3B]"
                  >
                    <Wand2 className="h-3.5 w-3.5" />
                    Drag Before / After Dark-Coat Enhancer
                  </label>
                  <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-[#12201C]">
                    <input
                      type="checkbox"
                      checked={showSplitEnhancer}
                      onChange={(e) => setShowSplitEnhancer(e.target.checked)}
                      className="accent-[#0E4D3B]"
                    />
                    Apply Preview
                  </label>
                </div>
                <input
                  id="split-compare-slider"
                  type="range"
                  min={5}
                  max={95}
                  value={splitPct}
                  onChange={(e) => setSplitPct(Number(e.target.value))}
                  className="mt-1.5 w-full accent-[#0E4D3B]"
                />
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {enhanced.appliedAdjustments.map((adj) => (
                    <span
                      key={adj}
                      className="rounded bg-white px-2 py-0.5 text-[10px] font-semibold text-[#0E4D3B]"
                    >
                      {adj}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="p-4">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#12201C]">
                  Measured Pixel CV Shift (Before → Enhanced)
                </h2>
                <span className="text-[11px] font-semibold text-[#0F6A73]">
                  HTML5 Canvas • 0 Server Calls
                </span>
              </div>

              {analyzing || !cvMetrics ? (
                <p className="py-4 text-xs text-[#4A5D57]">
                  Extracting Laplacian sharpness &amp; running adaptive shadow lift...
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    {
                      label: "Laplacian Sharpness",
                      before: cvMetrics.sharpness_score,
                      after: enhanced?.enhancedMetrics.sharpness_score ?? cvMetrics.sharpness_score,
                    },
                    {
                      label: "Perceptual Brightness",
                      before: cvMetrics.brightness_score,
                      after: enhanced?.enhancedMetrics.brightness_score ?? cvMetrics.brightness_score,
                    },
                    {
                      label: "RMS Contrast",
                      before: cvMetrics.contrast_score,
                      after: enhanced?.enhancedMetrics.contrast_score ?? cvMetrics.contrast_score,
                    },
                    {
                      label: "Color Saturation",
                      before: cvMetrics.saturation_score,
                      after: enhanced?.enhancedMetrics.saturation_score ?? cvMetrics.saturation_score,
                    },
                    {
                      label: "Center Framing",
                      before: cvMetrics.center_framing,
                      after: enhanced?.enhancedMetrics.center_framing ?? cvMetrics.center_framing,
                    },
                    {
                      label: "Aspect Ratio Fit",
                      before: cvMetrics.aspect_quality,
                      after: enhanced?.enhancedMetrics.aspect_quality ?? cvMetrics.aspect_quality,
                    },
                  ].map((m) => {
                    const bPct = Math.round(m.before * 100);
                    const aPct = Math.round(m.after * 100);
                    const diff = aPct - bPct;
                    return (
                      <div
                        key={m.label}
                        className="rounded-xl border border-[#D5E1DC]/80 bg-[#F7F9F8] p-2.5"
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-[#12201C]">{m.label}</span>
                          <span className="font-bold text-[#0E4D3B] tabular-nums">
                            {bPct}%→{aPct}%
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#D5E1DC]">
                          <div
                            className={`h-full rounded-full ${
                              aPct < 40 ? "bg-[#E05A1E]" : "bg-[#0E4D3B]"
                            }`}
                            style={{ width: `${aPct}%` }}
                          />
                        </div>
                        <p className="mt-1 text-[10px] font-semibold text-[#4A5D57] tabular-nums">
                          {diff > 0 ? `+${diff}% live pixel gain` : diff < 0 ? `${diff}% balanced` : "Optimal"}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right 7 cols: What-If Counterfactual Controls + Quantified Uplift Results */}
        <div className="space-y-5 lg:col-span-7">
          {/* Before vs After Quantified Impact Strip */}
          <div className="grid gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-[#D5E1DC] bg-white p-4">
              <p className="text-xs font-semibold text-[#4A5D57]">Pawpularity Score</p>
              <div className="mt-1 flex items-baseline gap-2 tabular-nums">
                <span className="text-lg font-bold text-[#4A5D57] line-through">
                  {comparison.basePaw.score}
                </span>
                <span className="text-2xl font-extrabold text-[#0E4D3B]">
                  {comparison.optPaw.score}
                </span>
              </div>
              <p className="mt-1 text-xs font-bold text-[#0E4D3B] tabular-nums">
                {comparison.pawGain >= 0 ? `+${comparison.pawGain}` : comparison.pawGain} pts total
              </p>
            </div>

            <div className="rounded-2xl border border-[#D5E1DC] bg-white p-4">
              <p className="text-xs font-semibold text-[#4A5D57]">Long-Stay Risk (&gt;100d)</p>
              <div className="mt-1 flex items-baseline gap-2 tabular-nums">
                <span className="text-lg font-bold text-[#4A5D57] line-through">
                  {Math.round(comparison.baseRisk.longStayProb * 100)}%
                </span>
                <span className="text-2xl font-extrabold text-[#0F6A73]">
                  {Math.round(comparison.optRisk.longStayProb * 100)}%
                </span>
              </div>
              <p className="mt-1 text-xs font-bold text-[#0F6A73] tabular-nums">
                {comparison.riskDropPts >= 0
                  ? `-${comparison.riskDropPts}% risk`
                  : `+${Math.abs(comparison.riskDropPts)}% risk`}
              </p>
            </div>

            <div className="rounded-2xl border border-[#D5E1DC] bg-white p-4">
              <p className="text-xs font-semibold text-[#4A5D57]">Expected Stay Saved</p>
              <p className="mt-1 text-2xl font-extrabold text-[#12201C] tabular-nums">
                {comparison.daysSaved} days
              </p>
              <p className="mt-1 text-xs text-[#4A5D57] tabular-nums">
                {comparison.baseRisk.expectedDays}d → {comparison.optRisk.expectedDays}d
              </p>
            </div>

            <div className="rounded-2xl border border-[#E05A1E]/30 bg-[#FEF2EC] p-4">
              <p className="text-xs font-semibold text-[#C34A14]">Projected Extra Raised</p>
              <p className="mt-1 text-2xl font-extrabold text-[#E05A1E] tabular-nums">
                +{formatCurrency(comparison.projectedExtraMyr, currency)}
              </p>
              <p className="mt-1 text-xs text-[#C34A14]">Per 90-day campaign</p>
            </div>
          </div>

          {/* Interactive Counterfactual Intervention Checklist */}
          <div className="rounded-2xl border border-[#D5E1DC] bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sliders className="h-4 w-4 text-[#0E4D3B]" />
                <h2 className="text-base font-bold text-[#12201C]">
                  What-If Counterfactual Listing Interventions
                </h2>
              </div>
              <span className="rounded-md bg-[#EAF2EE] px-2 py-0.5 text-[11px] font-semibold text-[#0E4D3B] tabular-nums">
                Edge GBDT: {comparison.optPaw.latencyMs} ms
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                {
                  checked: fixBlurAndLighting,
                  onChange: setFixBlurAndLighting,
                  title: "Retake in outdoor shade (remove blur & low light)",
                  desc: "Lifts sharpness ≥ 84% & eliminates dark-coat shadow crush.",
                },
                {
                  checked: clearEyeFocus,
                  onChange: setClearEyeFocus,
                  title: "Eye-level portrait with clear eye contact",
                  desc: "Activates Pawpularity Subject Focus, Eyes, and Near framing flags.",
                },
                {
                  checked: removeOcclusion,
                  onChange: setRemoveOcclusion,
                  title: "Remove kennel bars, collages & text overlays",
                  desc: "Clears Occlusion, Collage, and Info penalties from Model B.",
                },
                {
                  checked: addSterilizedVaccine,
                  onChange: setAddSterilizedVaccine,
                  title: "Verify vaccinated, dewormed & sterilized badges",
                  desc: "Reduces Model A adopter hesitation & boosts donor trust.",
                },
              ].map((toggle) => (
                <label
                  key={toggle.title}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                    toggle.checked
                      ? "border-[#0E4D3B] bg-[#EAF2EE]/60"
                      : "border-[#D5E1DC] bg-[#F7F9F8]"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={toggle.checked}
                    onChange={(e) => toggle.onChange(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#0E4D3B]"
                  />
                  <div>
                    <p className="text-xs font-bold text-[#12201C]">{toggle.title}</p>
                    <p className="mt-0.5 text-[11px] text-[#4A5D57]">{toggle.desc}</p>
                  </div>
                </label>
              ))}
            </div>

            {/* Sliders for Listing Completeness */}
            <div className="mt-5 grid gap-4 border-t border-[#D5E1DC] pt-4 sm:grid-cols-2">
              <div>
                <div className="flex justify-between text-xs font-bold text-[#12201C]">
                  <label htmlFor="photo-count-slider">Listing photo gallery count</label>
                  <span className="text-[#0E4D3B] tabular-nums">{targetPhotoCount} photos</span>
                </div>
                <input
                  id="photo-count-slider"
                  type="range"
                  min={1}
                  max={8}
                  value={targetPhotoCount}
                  onChange={(e) => setTargetPhotoCount(Number(e.target.value))}
                  className="mt-2 w-full accent-[#0E4D3B]"
                />
                <p className="text-[11px] text-[#4A5D57]">
                  PetFinder data shows 4–6 clear photos cut &gt;100-day stay odds significantly.
                </p>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-[#12201C]">
                  <label htmlFor="story-words-slider">Rescue story detail length</label>
                  <span className="text-[#0E4D3B] tabular-nums">{targetStoryWords} words</span>
                </div>
                <input
                  id="story-words-slider"
                  type="range"
                  min={15}
                  max={180}
                  step={5}
                  value={targetStoryWords}
                  onChange={(e) => setTargetStoryWords(Number(e.target.value))}
                  className="mt-2 w-full accent-[#0E4D3B]"
                />
                <p className="text-[11px] text-[#4A5D57]">
                  Specific personality &amp; medical milestones outperform short 1-line captions.
                </p>
              </div>
            </div>
          </div>

          {/* Actionable Shelter Playbook Output */}
          <div className="rounded-2xl border border-[#0E4D3B]/25 bg-[#0E4D3B] p-5 text-white">
            <div className="flex items-center gap-2 text-xs font-bold text-[#FDBA74]">
              <Sparkles className="h-4 w-4" />
              Automated Zero-GPU Photo &amp; Listing Playbook
            </div>
            <ul className="mt-3 space-y-2 text-xs text-white/90">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#86EFAC]" />
                <span>
                  Our instant browser Canvas enhancer lifted pixel-measured Pawpularity from{" "}
                  <strong>{comparison.basePaw.score}</strong> to{" "}
                  <strong>{comparison.pixelEnhancedPaw.score}</strong> (
                  {comparison.pixelOnlyGain >= 0
                    ? `+${comparison.pixelOnlyGain}`
                    : comparison.pixelOnlyGain}{" "}
                  pts) before even retaking the photo!
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#86EFAC]" />
                <span>
                  Pairing the enhanced photo with verified vaccine/spay badges saves an estimated{" "}
                  <strong>{comparison.daysSaved} kennel days</strong> and unlocks{" "}
                  <strong>+{formatCurrency(comparison.projectedExtraMyr, currency)}</strong> in
                  projected co-foster funding.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
