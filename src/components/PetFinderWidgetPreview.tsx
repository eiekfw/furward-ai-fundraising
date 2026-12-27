"use client";

import { useState } from "react";
import { Check, Code2, Copy, ExternalLink, HeartHandshake, MapPin, Play, ShieldCheck } from "lucide-react";
import { type ShelterPet, formatCurrency } from "@/lib/mlEngine";

interface PetFinderWidgetPreviewProps {
  pets: ShelterPet[];
  currency: "MYR" | "USD";
  onSelectPetForCheckout: (pet: ShelterPet) => void;
}

export function PetFinderWidgetPreview({
  pets,
  currency,
  onSelectPetForCheckout,
}: PetFinderWidgetPreviewProps) {
  const [selectedId, setSelectedId] = useState(pets[0]?.id ?? "PF-SBX-101");
  const [compact, setCompact] = useState(false);
  const [copied, setCopied] = useState(false);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiResult, setApiResult] = useState<{
    status: number;
    roundTripMs: number;
    payload: Record<string, unknown>;
  } | null>(null);

  const pet = pets.find((p) => p.id === selectedId) ?? pets[0];
  const pct = Math.min(100, Math.round((pet.raised_myr / Math.max(pet.goal_myr, 1)) * 100));

  const embedCode = `<!-- Drop-in Furward Co-Foster Widget for PetFinder.my Listing Pages -->
<div
  data-furward-widget
  data-pet-name="${pet.name}"
  data-species="${pet.species}"
  data-age-months="${pet.age_months}"
  data-health="${pet.adoption_vec[9] ?? 0}"
  data-mode="${compact ? "compact" : "expanded"}"
></div>
<script src="/furward-embed.js" defer></script>`;

  async function handleTestLiveApi() {
    setApiLoading(true);
    const t0 = performance.now();
    try {
      const res = await fetch("/api/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          species: pet.species,
          age_months: pet.age_months,
          is_mixed_breed: pet.adoption_vec[2] >= 1,
          is_dark_coat: pet.adoption_vec[3] >= 1,
          vaccinated: pet.adoption_vec[6] >= 1,
          sterilized: pet.adoption_vec[8] >= 1,
          health_severity: pet.adoption_vec[9] ?? 0,
          photo_count: pet.adoption_vec[11] ?? 2,
          pawpularity_est: pet.ml_pawpularity,
          remaining_gap_myr: Math.max(50, pet.goal_myr - pet.raised_myr),
          donor_archetype: "condo_micro_feeder",
        }),
      });
      const json = (await res.json()) as Record<string, unknown>;
      setApiResult({
        status: res.status,
        roundTripMs: Math.max(1, +(performance.now() - t0).toFixed(1)),
        payload: json,
      });
    } catch {
      setApiResult({
        status: 500,
        roundTripMs: 0,
        payload: { error: "Could not reach /api/score" },
      });
    } finally {
      setApiLoading(false);
    }
  }

  function handleCopy() {
    navigator.clipboard?.writeText(embedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 border-b border-[#D5E1DC] pb-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#12201C]">
            PetFinder.my Drop-In Embeddable Widget Preview
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-[#4A5D57]">
            PetFinder.my can deploy Furward across existing adoption pages with a single lightweight
            script tag (&lt; 45 KB gzipped including GBDT weights)—capturing donations from high-rise
            condo visitors who browse listings but cannot adopt.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            aria-label="Preview pet in widget"
            value={pet.id}
            onChange={(e) => setSelectedId(e.target.value)}
            className="cursor-pointer rounded-lg border border-[#D5E1DC] bg-white px-3 py-2 text-xs font-semibold text-[#12201C]"
          >
            {pets.slice(0, 8).map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({Math.round(p.ml_long_stay_prob * 100)}% risk)
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setCompact((v) => !v)}
            className="cursor-pointer rounded-lg border border-[#D5E1DC] bg-white px-3 py-2 text-xs font-semibold text-[#12201C] hover:border-[#0E4D3B]"
          >
            Mode: {compact ? "Compact" : "Expanded"}
          </button>
        </div>
      </div>

      {/* Simulated PetFinder.my Listing Browser Frame */}
      <div className="overflow-hidden rounded-2xl border border-[#D5E1DC] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-[#D5E1DC] bg-[#F1F5F3] px-4 py-2.5 text-xs text-[#4A5D57]">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
            <span className="ml-2 rounded-md bg-white px-3 py-1 font-mono text-[11px] text-[#4A5D57]">
              petfinder.my/pets/{pet.id.toLowerCase()} (Simulated Integration Preview)
            </span>
          </div>
          <span className="hidden items-center gap-1 text-[11px] font-semibold text-[#0E4D3B] sm:flex">
            <ExternalLink className="h-3 w-3" />
            Zero Scraping • Sandbox Mockup
          </span>
        </div>

        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-12">
          {/* Simulated Existing PetFinder Listing Column */}
          <div className="space-y-4 lg:col-span-7">
            <img
              src={pet.image}
              alt={pet.name}
              className="aspect-[16/10] w-full rounded-xl object-cover"
            />
            <div>
              <div className="flex items-center justify-between">
                <h2 className="font-pet text-2xl font-bold text-[#12201C]">{pet.name}</h2>
                <span className="flex items-center gap-1 text-xs text-[#4A5D57]">
                  <MapPin className="h-3.5 w-3.5" />
                  {pet.shelter}, {pet.state}
                </span>
              </div>
              <p className="mt-1 text-xs font-semibold text-[#4A5D57]">
                {pet.breed} • {pet.gender} • {pet.coat} • Waiting {pet.days_in_shelter} days
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#4A5D57]">{pet.story}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled
                className="rounded-xl bg-[#D5E1DC] px-4 py-2.5 text-xs font-bold text-[#4A5D57]"
              >
                Standard Adopt Inquiry (Condo Residents Often Bounce Here)
              </button>
            </div>
          </div>

          {/* Injected Furward Drop-In Widget */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border-2 border-[#0E4D3B] bg-[#F7F9F8] p-5 shadow-md">
              <div className="flex items-center justify-between">
                <span className="rounded-md bg-[#0E4D3B] px-2 py-0.5 text-[11px] font-bold text-white">
                  Furward Embedded Widget
                </span>
                <span className="text-[11px] font-bold text-[#E05A1E] tabular-nums">
                  {Math.round(pet.ml_long_stay_prob * 100)}% long-stay alert
                </span>
              </div>

              <h3 className="mt-3 text-lg font-extrabold text-[#12201C]">
                Can&apos;t adopt in a condo? Co-foster {pet.name} instead.
              </h3>

              {!compact && (
                <p className="mt-1.5 text-xs leading-relaxed text-[#4A5D57]">
                  Our on-device ML model predicts {pet.name} may wait{" "}
                  <strong className="text-[#12201C]">{pet.ml_expected_stay_days} days</strong> for
                  adoption. Micro-sponsoring directly funds transparent shelter care milestones.
                </p>
              )}

              <div className="mt-4 space-y-1.5 rounded-xl border border-[#D5E1DC] bg-white p-3.5">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-[#12201C]">{pet.milestone_title}</span>
                  <span className="text-[#0E4D3B] tabular-nums">{pct}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#EAF2EE]">
                  <div
                    className="h-full rounded-full bg-[#E05A1E]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-[#4A5D57] tabular-nums">
                  <span>Raised {formatCurrency(pet.raised_myr, currency)}</span>
                  <span>Goal {formatCurrency(pet.goal_myr, currency)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectPetForCheckout(pet)}
                className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#E05A1E] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#C34A14]"
              >
                <HeartHandshake className="h-4 w-4" />
                Co-Foster {pet.name} (From {formatCurrency(15, currency)})
              </button>

              <p className="mt-2.5 flex items-center justify-center gap-1 text-[11px] text-[#4A5D57]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#0E4D3B]" />
                Runs 100% client-side • Zero backend changes for PetFinder.my
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Copyable Integration Code Snippet + Live REST API Playground */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#D5E1DC] bg-[#12201C] p-5 text-white">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-[#86EFAC]">
              <Code2 className="h-4 w-4" />
              1-Tag Integration Snippet (MIT Open Source)
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#86EFAC]" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy Snippet"}
            </button>
          </div>
          <pre className="overflow-x-auto rounded-xl bg-black/35 p-4 font-mono text-xs leading-relaxed text-[#E2ECE8]">
            {embedCode}
          </pre>
          <p className="mt-3 text-[11px] text-white/70">
            Standalone script shipped at <code className="text-[#86EFAC]">/furward-embed.js</code>{" "}
            — automatically calls <code className="text-[#86EFAC]">POST /api/score</code> and mounts
            with zero external dependencies.
          </p>
        </div>

        {/* Live POST /api/score Edge API Tester */}
        <div className="rounded-2xl border border-[#D5E1DC] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-extrabold text-[#12201C]">
                Live Edge ML REST Endpoint (<code className="text-[#0E4D3B]">POST /api/score</code>)
              </h2>
              <p className="text-xs text-[#4A5D57]">
                Send {pet.name}&apos;s profile JSON to our serverless Edge GBDT endpoint live.
              </p>
            </div>
            <button
              type="button"
              onClick={handleTestLiveApi}
              disabled={apiLoading}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0E4D3B] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#09382B] disabled:opacity-60"
            >
              <Play className="h-3.5 w-3.5" />
              {apiLoading ? "Scoring..." : `Test POST /api/score (${pet.name})`}
            </button>
          </div>

          {apiResult ? (
            <div className="mt-3 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold tabular-nums">
                <span className="rounded bg-[#EAF2EE] px-2 py-0.5 text-[#0E4D3B]">
                  HTTP {apiResult.status}
                </span>
                <span className="text-[#4A5D57]">
                  Round-trip: {apiResult.roundTripMs} ms
                </span>
              </div>
              <pre className="max-h-52 overflow-auto rounded-xl border border-[#D5E1DC] bg-[#F7F9F8] p-3 font-mono text-[11px] leading-relaxed text-[#12201C]">
                {JSON.stringify(apiResult.payload, null, 2)}
              </pre>
            </div>
          ) : (
            <div className="mt-3 rounded-xl border border-dashed border-[#D5E1DC] bg-[#F7F9F8] p-5 text-center text-xs text-[#4A5D57]">
              Click <strong>Test POST /api/score</strong> above to inspect the live JSON prediction,
              SHAP attributions, and Contextual Bandit ask tier returned by our Edge API.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
