"use client";

import { useMemo, useRef, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  PlusCircle,
  ShieldAlert,
  Sparkles,
  TrendingDown,
  Upload,
} from "lucide-react";
import {
  type CsvScoredRow,
  type ShelterPet,
  SAMPLE_SHELTER_CSV,
  buildShelter90DayForecast,
  exportScoredRowsToCsv,
  formatCurrency,
  optimizeGrantAllocation,
  parseAndScoreShelterCsv,
  predictLongStayRisk,
} from "@/lib/mlEngine";
import { generateBilingualAppeal } from "@/lib/appealGenerator";

interface ShelterCommandProps {
  pets: ShelterPet[];
  currency: "MYR" | "USD";
  onAddPet: (pet: ShelterPet) => void;
  onApplyGrantAllocation: (allocations: { petId: string; amountMyr: number }[]) => void;
  onSelectPetForCheckout: (pet: ShelterPet) => void;
}

export function ShelterCommand({
  pets,
  currency,
  onAddPet,
  onApplyGrantAllocation,
  onSelectPetForCheckout,
}: ShelterCommandProps) {
  // Live Intake ML Scorer form state
  const [name, setName] = useState("Nasi");
  const [species, setSpecies] = useState<"Dog" | "Cat">("Dog");
  const [state, setState] = useState("Selangor");
  const [ageMonths, setAgeMonths] = useState(66);
  const [isMixed, setIsMixed] = useState(true);
  const [isDarkCoat, setIsDarkCoat] = useState(true);
  const [healthSeverity, setHealthSeverity] = useState(1);
  const [sterilized, setSterilized] = useState(false);
  const [vaccinated, setVaccinated] = useState(false);
  const [photoCount, setPhotoCount] = useState(2);
  const [pawpularity, setPawpularity] = useState(32);
  const [addedBanner, setAddedBanner] = useState<string | null>(null);

  // Upgrade 4: Prescriptive Corporate Grant Optimizer state
  const [grantBudgetMyr, setGrantBudgetMyr] = useState<number>(1800);
  const [grantAppliedBanner, setGrantAppliedBanner] = useState<string | null>(null);

  // Upgrade 5: Batch CSV Scorer state
  const [csvRows, setCsvRows] = useState<CsvScoredRow[] | null>(null);
  const [csvMs, setCsvMs] = useState<number>(0);
  const [csvError, setCsvError] = useState<string | null>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);

  // Upgrade 3: Quick EN/BM Appeal Copy state
  const [copiedPetKey, setCopiedPetKey] = useState<string | null>(null);

  const forecast = useMemo(() => buildShelter90DayForecast(pets), [pets]);
  const day90 = forecast[forecast.length - 1];
  const criticalPets = useMemo(
    () => pets.filter((p) => p.ml_long_stay_prob >= 0.42),
    [pets]
  );

  const grantPlan = useMemo(
    () => optimizeGrantAllocation(pets, grantBudgetMyr),
    [pets, grantBudgetMyr]
  );

  const intakeVec = useMemo(
    () => [
      species === "Dog" ? 1 : 0,
      ageMonths,
      isMixed ? 1 : 0,
      isDarkCoat ? 1 : 0,
      species === "Dog" ? 3 : 2,
      1,
      vaccinated ? 1 : 0,
      vaccinated ? 1 : 0,
      sterilized ? 1 : 0,
      healthSeverity,
      0,
      photoCount,
      40,
      0,
      pawpularity,
    ],
    [
      species,
      ageMonths,
      isMixed,
      isDarkCoat,
      vaccinated,
      sterilized,
      healthSeverity,
      photoCount,
      pawpularity,
    ]
  );

  const livePrediction = useMemo(() => predictLongStayRisk(intakeVec), [intakeVec]);

  function handleIntakeSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanName = name.trim() || "New Rescue";
    const goalMyr = Math.max(380, livePrediction.projected90dCostMyr + 120);
    const newPet: ShelterPet = {
      id: `PF-SBX-${Math.floor(200 + Math.random() * 799)}`,
      name: cleanName,
      species,
      breed: isMixed
        ? species === "Dog"
          ? "Kampung Mixed Breed"
          : "Domestic Shorthair Mix"
        : species === "Dog"
          ? "Local Mixed Terrier"
          : "Malaysian Shorthair",
      shelter: `${state} Partner Rescue`,
      state,
      age_months: ageMonths,
      gender: "Female",
      coat: isDarkCoat ? "Dark / Black Coat" : "Warm Tan",
      image: species === "Dog" ? "/pets/kopi.jpg" : "/pets/oyen.jpg",
      tagline: `Newly admitted ${Math.max(1, Math.round(ageMonths / 12))}-yr rescue flagged at intake for immediate co-foster protection`,
      story: `Admitted via Shelter Command live intake scorer. Model A predicted ${Math.round(livePrediction.longStayProb * 100)}% risk of staying over 100 days, automatically launching a milestone care ledger before shelter cash-flow tightens.`,
      milestone_title:
        healthSeverity > 0
          ? "Intake Vet Triage, Stabilization & 60d Boarding"
          : "Intake Vaccine, Spay & 60d Nutrition Fund",
      care_breakdown: [
        { item: "Intake Veterinary Triage & Labs", cost_myr: 180, funded: false },
        {
          item: healthSeverity > 0 ? "Medical Treatment Protocol" : "Spay / Neuter & Vaccines",
          cost_myr: Math.round(goalMyr * 0.45),
          funded: false,
        },
        {
          item: "60-Day Shelter Meals & Boarding",
          cost_myr: Math.max(120, goalMyr - 180 - Math.round(goalMyr * 0.45)),
          funded: false,
        },
      ],
      raised_myr: 0,
      goal_myr: goalMyr,
      co_fosters: 0,
      days_in_shelter: 1,
      match_multiplier: livePrediction.longStayProb >= 0.45 ? 2 : 1,
      adoption_vec: intakeVec,
      paw_vec: [0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0.55, 0.5, 0.5, 0.45, 0.62, 0.8],
      tags: ["Live Intake", livePrediction.urgencyTier],
      ml_long_stay_prob: livePrediction.longStayProb,
      ml_expected_stay_days: livePrediction.expectedDays,
      ml_pawpularity: pawpularity,
      ml_projected_90d_cost_myr: livePrediction.projected90dCostMyr,
      urgency_tier: livePrediction.urgencyTier,
      sandbox_notice: true,
    };

    onAddPet(newPet);
    setAddedBanner(
      `${cleanName} added to Sandbox roster — 90-day shelter deficit forecast updated live!`
    );
    setName("");
  }

  function handleApplyGrant() {
    if (grantPlan.rows.length === 0) return;
    onApplyGrantAllocation(
      grantPlan.rows.map((r) => ({ petId: r.petId, amountMyr: r.allocatedMyr }))
    );
    setGrantAppliedBanner(
      `Applied ${formatCurrency(grantPlan.budgetMyr, currency)} ML-optimal grant across ${grantPlan.rows.length} rescues (${grantPlan.mlMilestonesUnlocked} milestones unlocked)!`
    );
  }

  function handleLoadSampleCsv() {
    const res = parseAndScoreShelterCsv(SAMPLE_SHELTER_CSV);
    setCsvRows(res.rows);
    setCsvMs(res.totalMs);
    setCsvError(res.error);
  }

  function handleCsvFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        const res = parseAndScoreShelterCsv(reader.result);
        setCsvRows(res.rows);
        setCsvMs(res.totalMs);
        setCsvError(res.error);
      }
    };
    reader.readAsText(file);
  }

  function handleExportCsv() {
    if (!csvRows || csvRows.length === 0) return;
    const csv = exportScoredRowsToCsv(csvRows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "furward_ml_triage_plan.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleCopyRowAppeal(pet: ShelterPet, lang: "en" | "bm") {
    const text = generateBilingualAppeal(pet, lang, "whatsapp");
    navigator.clipboard?.writeText(text);
    const key = `${pet.id}-${lang}`;
    setCopiedPetKey(key);
    setTimeout(() => setCopiedPetKey(null), 1600);
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-[#D5E1DC] pb-4">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#12201C]">
          Shelter 90-Day Cash-Flow &amp; Prescriptive Command Center
        </h1>
        <p className="mt-1 max-w-3xl text-sm text-[#4A5D57]">
          Predicts 90-day survival-weighted care deficits (Model D), prescribes optimal sponsor
          grant allocation (Knapsack ROI Optimizer), scores entire shelter CSV rosters in
          milliseconds, and generates zero-API English / Bahasa Malaysia volunteer appeals.
        </p>
      </div>

      {/* Top Financial KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#D5E1DC] bg-white p-4">
          <p className="text-xs font-semibold text-[#4A5D57]">90-Day Projected Care Cost</p>
          <p className="mt-1 text-2xl font-extrabold text-[#12201C] tabular-nums">
            {formatCurrency(day90.projectedCareMyr, currency)}
          </p>
          <p className="mt-1 text-xs text-[#4A5D57]">{pets.length} active shelter rescues</p>
        </div>
        <div className="rounded-2xl border border-[#D5E1DC] bg-white p-4">
          <p className="text-xs font-semibold text-[#4A5D57]">Current Funded Coverage</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0E4D3B] tabular-nums">
            {formatCurrency(day90.fundedMyr, currency)}
          </p>
          <p className="mt-1 text-xs text-[#0E4D3B]">
            {Math.round((day90.fundedMyr / Math.max(day90.projectedCareMyr, 1)) * 100)}% of 90d need
            secured
          </p>
        </div>
        <div className="rounded-2xl border border-[#E05A1E]/35 bg-[#FEF2EC] p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-[#C34A14]">Projected 90-Day Deficit</p>
            <TrendingDown className="h-4 w-4 text-[#E05A1E]" />
          </div>
          <p className="mt-1 text-2xl font-extrabold text-[#E05A1E] tabular-nums">
            {formatCurrency(day90.deficitMyr, currency)}
          </p>
          <p className="mt-1 text-xs text-[#C34A14]">Updates live on donation or grant</p>
        </div>
        <div className="rounded-2xl border border-[#D5E1DC] bg-white p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-[#4A5D57]">High / Critical Risk Rescues</p>
            <ShieldAlert className="h-4 w-4 text-[#0F6A73]" />
          </div>
          <p className="mt-1 text-2xl font-extrabold text-[#12201C] tabular-nums">
            {criticalPets.length} / {pets.length}
          </p>
          <p className="mt-1 text-xs text-[#4A5D57]">
            Predicted ≥ 42% chance of &gt;100d stay
          </p>
        </div>
      </div>

      {/* Main Split: 90-Day Forecast Chart + Live Intake ML Scorer */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#D5E1DC] bg-white p-5 lg:col-span-7">
          <div className="mb-4">
            <h2 className="text-base font-bold text-[#12201C]">
              Survival-Weighted Cumulative Care Cost vs Funded Coverage
            </h2>
            <p className="text-xs text-[#4A5D57]">
              Values in Malaysian Ringgit (MYR) — Malaysian shelter food &amp; clinic benchmarks
            </p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecast} margin={{ top: 10, right: 16, left: 4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2ECE8" />
                <XAxis dataKey="dayLabel" tick={{ fontSize: 12, fill: "#4A5D57" }} />
                <YAxis tick={{ fontSize: 12, fill: "#4A5D57" }} />
                <Tooltip
                  formatter={(value: number) => `RM ${value.toLocaleString()}`}
                  contentStyle={{
                    borderRadius: "12px",
                    borderColor: "#D5E1DC",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="projectedCareMyr"
                  name="Projected Care Cost"
                  stroke="#12201C"
                  fill="#EAF2EE"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="fundedMyr"
                  name="Funded Coverage"
                  stroke="#0E4D3B"
                  fill="#0E4D3B"
                  fillOpacity={0.22}
                  strokeWidth={2.2}
                />
                <Area
                  type="monotone"
                  dataKey="deficitMyr"
                  name="Projected Cash Deficit"
                  stroke="#E05A1E"
                  fill="#E05A1E"
                  fillOpacity={0.18}
                  strokeWidth={2.2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Intake ML Scorer */}
        <form
          onSubmit={handleIntakeSubmit}
          className="flex flex-col justify-between rounded-2xl border border-[#D5E1DC] bg-white p-5 lg:col-span-5"
        >
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#12201C]">
                Live Intake Risk Scorer (Model A)
              </h2>
              <span className="rounded-md bg-[#EAF2EE] px-2 py-0.5 text-[11px] font-bold text-[#0E4D3B] tabular-nums">
                {livePrediction.latencyMs} ms
              </span>
            </div>

            {addedBanner && (
              <div className="rounded-xl border border-[#0E4D3B]/30 bg-[#EAF2EE] px-3 py-2 text-xs font-semibold text-[#0E4D3B]">
                {addedBanner}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="intake-name" className="block text-xs font-bold text-[#12201C]">
                  Rescue name
                </label>
                <input
                  id="intake-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Nasi"
                  className="mt-1 w-full rounded-lg border border-[#D5E1DC] px-3 py-1.5 text-xs focus:border-[#0E4D3B] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="intake-species" className="block text-xs font-bold text-[#12201C]">
                  Species &amp; State
                </label>
                <div className="mt-1 flex gap-1.5">
                  <select
                    id="intake-species"
                    value={species}
                    onChange={(e) => setSpecies(e.target.value as "Dog" | "Cat")}
                    className="w-1/2 rounded-lg border border-[#D5E1DC] bg-white px-2 py-1.5 text-xs"
                  >
                    <option value="Dog">Dog</option>
                    <option value="Cat">Cat</option>
                  </select>
                  <select
                    aria-label="Shelter state"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-1/2 rounded-lg border border-[#D5E1DC] bg-white px-2 py-1.5 text-xs"
                  >
                    <option value="Selangor">Selangor</option>
                    <option value="Penang">Penang</option>
                    <option value="Johor">Johor</option>
                    <option value="Sabah">Sabah</option>
                    <option value="Perak">Perak</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-xs font-semibold">
                  <label htmlFor="intake-age">Age (months)</label>
                  <span className="tabular-nums text-[#0E4D3B]">{ageMonths}m</span>
                </div>
                <input
                  id="intake-age"
                  type="range"
                  min={2}
                  max={132}
                  value={ageMonths}
                  onChange={(e) => setAgeMonths(Number(e.target.value))}
                  className="mt-1 w-full accent-[#0E4D3B]"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-semibold">
                  <label htmlFor="intake-paw">Est. Pawpularity</label>
                  <span className="tabular-nums text-[#0E4D3B]">{pawpularity}</span>
                </div>
                <input
                  id="intake-paw"
                  type="range"
                  min={12}
                  max={90}
                  value={pawpularity}
                  onChange={(e) => setPawpularity(Number(e.target.value))}
                  className="mt-1 w-full accent-[#0E4D3B]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#D5E1DC] px-2.5 py-1.5">
                <input
                  type="checkbox"
                  checked={isMixed}
                  onChange={(e) => setIsMixed(e.target.checked)}
                  className="accent-[#0E4D3B]"
                />
                Kampung / Mixed
              </label>
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#D5E1DC] px-2.5 py-1.5">
                <input
                  type="checkbox"
                  checked={isDarkCoat}
                  onChange={(e) => setIsDarkCoat(e.target.checked)}
                  className="accent-[#0E4D3B]"
                />
                Dark / Black Coat
              </label>
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#D5E1DC] px-2.5 py-1.5">
                <input
                  type="checkbox"
                  checked={vaccinated}
                  onChange={(e) => setVaccinated(e.target.checked)}
                  className="accent-[#0E4D3B]"
                />
                Vaccinated
              </label>
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#D5E1DC] px-2.5 py-1.5">
                <input
                  type="checkbox"
                  checked={sterilized}
                  onChange={(e) => setSterilized(e.target.checked)}
                  className="accent-[#0E4D3B]"
                />
                Sterilized
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="intake-health" className="block text-xs font-bold text-[#12201C]">
                  Medical condition
                </label>
                <select
                  id="intake-health"
                  value={healthSeverity}
                  onChange={(e) => setHealthSeverity(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-[#D5E1DC] bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value={0}>Healthy (0)</option>
                  <option value={1}>Minor Injury / Skin (1)</option>
                  <option value={2}>Serious Vet Care (2)</option>
                </select>
              </div>
              <div>
                <label htmlFor="intake-photos" className="block text-xs font-bold text-[#12201C]">
                  Initial photos
                </label>
                <select
                  id="intake-photos"
                  value={photoCount}
                  onChange={(e) => setPhotoCount(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-[#D5E1DC] bg-white px-2.5 py-1.5 text-xs"
                >
                  {[1, 2, 3, 5, 7].map((c) => (
                    <option key={c} value={c}>
                      {c} photo{c > 1 ? "s" : ""}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="rounded-xl border border-[#0E4D3B]/25 bg-[#EAF2EE] p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#0E4D3B]">
                  Live Edge GBDT Risk Output
                </span>
                <span className="rounded-md bg-[#0E4D3B] px-2 py-0.5 text-[11px] font-bold text-white">
                  {livePrediction.urgencyTier} Priority
                </span>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2 text-center tabular-nums">
                <div className="rounded-lg bg-white p-2">
                  <div className="text-base font-extrabold text-[#E05A1E]">
                    {Math.round(livePrediction.longStayProb * 100)}%
                  </div>
                  <div className="text-[10px] text-[#4A5D57]">&gt;100d Risk</div>
                </div>
                <div className="rounded-lg bg-white p-2">
                  <div className="text-base font-extrabold text-[#12201C]">
                    {livePrediction.expectedDays}d
                  </div>
                  <div className="text-[10px] text-[#4A5D57]">Est. Stay</div>
                </div>
                <div className="rounded-lg bg-white p-2">
                  <div className="text-base font-extrabold text-[#0E4D3B]">
                    {formatCurrency(livePrediction.projected90dCostMyr, currency)}
                  </div>
                  <div className="text-[10px] text-[#4A5D57]">90d Care Cost</div>
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="mt-3.5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0E4D3B] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#09382B]"
          >
            <PlusCircle className="h-4 w-4" />
            Add Rescue to Roster &amp; Recalculate Forecast
          </button>
        </form>
      </div>

      {/* Upgrade 4: Prescriptive Corporate Sponsor Grant Allocator (Knapsack ROI Optimizer) */}
      <section className="rounded-2xl border-2 border-[#0E4D3B] bg-white p-5">
        <div className="flex flex-col justify-between gap-3 border-b border-[#D5E1DC] pb-4 md:flex-row md:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-md bg-[#EAF2EE] px-2.5 py-0.5 text-[11px] font-bold text-[#0E4D3B]">
              <Sparkles className="h-3.5 w-3.5" />
              Prescriptive Operations Research • Marginal-ROI Knapsack Optimizer
            </div>
            <h2 className="mt-1.5 text-lg font-extrabold text-[#12201C]">
              Corporate Sponsor / Grant Budget Allocator
            </h2>
            <p className="text-xs text-[#4A5D57]">
              Simulate a monthly CSR grant (e.g. pet brand partner) and see how ML-optimal
              allocation unlocks more medical milestones and saves more kennel days than equal split.
            </p>
          </div>
          <button
            type="button"
            onClick={handleApplyGrant}
            disabled={grantPlan.rows.length === 0}
            className="shrink-0 cursor-pointer rounded-xl bg-[#E05A1E] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#C34A14] disabled:opacity-50"
          >
            Apply {formatCurrency(grantBudgetMyr, currency)} Grant (Sandbox)
          </button>
        </div>

        {grantAppliedBanner && (
          <div className="mt-3 rounded-xl border border-[#0E4D3B]/30 bg-[#EAF2EE] px-4 py-2.5 text-xs font-semibold text-[#0E4D3B]">
            {grantAppliedBanner}
          </div>
        )}

        <div className="mt-4 grid gap-5 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div>
              <div className="flex justify-between text-xs font-bold text-[#12201C]">
                <label htmlFor="grant-budget-slider">Available Corporate / CSR Grant Budget</label>
                <span className="text-sm font-extrabold text-[#0E4D3B] tabular-nums">
                  {formatCurrency(grantBudgetMyr, currency)}
                </span>
              </div>
              <input
                id="grant-budget-slider"
                type="range"
                min={500}
                max={4500}
                step={100}
                value={grantBudgetMyr}
                onChange={(e) => setGrantBudgetMyr(Number(e.target.value))}
                className="mt-2 w-full accent-[#0E4D3B]"
              />
            </div>

            {/* Strategy Benchmark Cards */}
            <div className="grid grid-cols-3 gap-2 text-center tabular-nums">
              <div className="rounded-xl border-2 border-[#0E4D3B] bg-[#EAF2EE]/75 p-3">
                <div className="text-[10px] font-bold text-[#0E4D3B]">ML Optimal</div>
                <div className="mt-1 text-lg font-extrabold text-[#0E4D3B]">
                  {grantPlan.mlMilestonesUnlocked}
                </div>
                <div className="text-[10px] text-[#4A5D57]">milestones</div>
                <div className="mt-1 text-xs font-bold text-[#12201C]">
                  {grantPlan.mlDaysSaved}d saved
                </div>
              </div>
              <div className="rounded-xl border border-[#D5E1DC] bg-[#F7F9F8] p-3">
                <div className="text-[10px] font-bold text-[#4A5D57]">Equal Split</div>
                <div className="mt-1 text-lg font-extrabold text-[#12201C]">
                  {grantPlan.naiveEqualMilestones}
                </div>
                <div className="text-[10px] text-[#4A5D57]">milestones</div>
                <div className="mt-1 text-xs font-semibold text-[#4A5D57]">
                  {grantPlan.naiveEqualDaysSaved}d saved
                </div>
              </div>
              <div className="rounded-xl border border-[#D5E1DC] bg-[#F7F9F8] p-3">
                <div className="text-[10px] font-bold text-[#4A5D57]">Newest First</div>
                <div className="mt-1 text-lg font-extrabold text-[#12201C]">
                  {grantPlan.newestFirstMilestones}
                </div>
                <div className="text-[10px] text-[#4A5D57]">milestones</div>
                <div className="mt-1 text-xs font-semibold text-[#4A5D57]">
                  {grantPlan.newestFirstDaysSaved}d saved
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="mb-2 text-xs font-bold text-[#12201C]">
              Recommended Disbursement Plan (Ranked by Shelter Days Saved per RM 100)
            </p>
            {grantPlan.rows.length === 0 ? (
              <p className="rounded-xl bg-[#EAF2EE] p-4 text-xs font-semibold text-[#0E4D3B]">
                All shelter milestones are currently 100% funded!
              </p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                {grantPlan.rows.slice(0, 6).map((row) => (
                  <div
                    key={row.petId}
                    className="flex items-center justify-between rounded-xl border border-[#D5E1DC] bg-[#F7F9F8] px-3 py-2 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-1.5 font-bold text-[#12201C]">
                        <span>{row.petName}</span>
                        {row.milestoneUnlocked && (
                          <span className="rounded bg-[#0E4D3B] px-1.5 py-0.5 text-[10px] text-white">
                            Unlocked
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#4A5D57] tabular-nums">
                        ROI: {row.roiPer100Myr}d / RM 100 • saves {row.estDaysSaved}d
                      </p>
                    </div>
                    <span className="font-extrabold text-[#0E4D3B] tabular-nums">
                      +{formatCurrency(row.allocatedMyr, currency)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Upgrade 5: Batch CSV Shelter Roster Scorer */}
      <section className="rounded-2xl border border-[#D5E1DC] bg-white p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="h-4 w-4 text-[#0E4D3B]" />
              <h2 className="text-base font-bold text-[#12201C]">
                Batch CSV Shelter Roster Scorer (Zero-Server Edge Inference)
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-[#4A5D57]">
              Upload any shelter spreadsheet export (or test our 8-pet Malaysian shelter sample CSV)
              to score every animal in &lt; 5 ms and download a prioritized fundraising CSV.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={csvInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleCsvFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={handleLoadSampleCsv}
              className="cursor-pointer rounded-xl bg-[#0E4D3B] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#09382B]"
            >
              Load Sample Shelter CSV
            </button>
            <button
              type="button"
              onClick={() => csvInputRef.current?.click()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#D5E1DC] bg-white px-3 py-2 text-xs font-semibold text-[#12201C] hover:border-[#0E4D3B]"
            >
              <Upload className="h-3.5 w-3.5" />
              Upload CSV
            </button>
            {csvRows && csvRows.length > 0 && (
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0F6A73] px-3 py-2 text-xs font-bold text-white hover:opacity-90"
              >
                <Download className="h-3.5 w-3.5" />
                Export Prioritized CSV
              </button>
            )}
          </div>
        </div>

        {csvError && (
          <p className="mt-3 rounded-lg bg-[#FEF2EC] px-3 py-2 text-xs font-semibold text-[#C34A14]">
            {csvError}
          </p>
        )}

        {csvRows && csvRows.length > 0 && (
          <div className="mt-4 space-y-2">
            <p className="text-xs font-semibold text-[#0E4D3B] tabular-nums">
              Scored {csvRows.length} rescues locally in {csvMs} ms — sorted by urgent 90-day risk
              exposure:
            </p>
            <div className="overflow-x-auto rounded-xl border border-[#D5E1DC]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F7F9F8] text-[#4A5D57]">
                  <tr>
                    <th className="px-3 py-2 font-bold">Rank</th>
                    <th className="px-3 py-2 font-bold">Name</th>
                    <th className="px-3 py-2 font-bold">Profile</th>
                    <th className="px-3 py-2 font-bold">Urgency</th>
                    <th className="px-3 py-2 font-bold">&gt;100d Risk</th>
                    <th className="px-3 py-2 font-bold">Est. Stay</th>
                    <th className="px-3 py-2 font-bold">90d Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D5E1DC]/70 tabular-nums">
                  {csvRows.map((r, i) => (
                    <tr key={`${r.name}-${i}`}>
                      <td className="px-3 py-2 font-bold text-[#0E4D3B]">#{i + 1}</td>
                      <td className="px-3 py-2 font-bold text-[#12201C]">{r.name}</td>
                      <td className="px-3 py-2 text-[#4A5D57]">
                        {r.species} • {r.age_months}m • Pawpularity {r.pawpularity}
                      </td>
                      <td className="px-3 py-2">
                        <span
                          className={`rounded px-1.5 py-0.5 font-bold ${
                            r.urgencyTier === "Critical"
                              ? "bg-[#FEF2EC] text-[#C34A14]"
                              : r.urgencyTier === "High"
                                ? "bg-[#FFF8EB] text-[#9A6000]"
                                : "bg-[#EAF2EE] text-[#0E4D3B]"
                          }`}
                        >
                          {r.urgencyTier}
                        </span>
                      </td>
                      <td className="px-3 py-2 font-bold">{Math.round(r.longStayProb * 100)}%</td>
                      <td className="px-3 py-2">{r.expectedDays}d</td>
                      <td className="px-3 py-2 font-semibold text-[#0E4D3B]">
                        {formatCurrency(r.projected90dCostMyr, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* Shelter Campaign Triage Table with 1-Click Bilingual Appeal Copy */}
      <div className="overflow-hidden rounded-2xl border border-[#D5E1DC] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D5E1DC] px-5 py-4">
          <h2 className="text-base font-bold text-[#12201C]">
            Automated Campaign Triage Queue &amp; Bilingual Appeal Kit
          </h2>
          <span className="flex items-center gap-1.5 text-xs text-[#4A5D57]">
            <AlertCircle className="h-3.5 w-3.5 text-[#E05A1E]" />
            1-click English &amp; Bahasa Malaysia WhatsApp appeals ($0 LLM cost)
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F7F9F8] text-[#4A5D57]">
              <tr>
                <th className="px-4 py-3 font-bold">Rescue</th>
                <th className="px-4 py-3 font-bold">Shelter</th>
                <th className="px-4 py-3 font-bold">Long-Stay Risk</th>
                <th className="px-4 py-3 font-bold">Funding Progress</th>
                <th className="px-4 py-3 font-bold">WhatsApp Copy</th>
                <th className="px-4 py-3 font-bold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D5E1DC]/70">
              {pets.map((p) => {
                const gap = Math.max(p.goal_myr - p.raised_myr, 0);
                return (
                  <tr key={p.id} className="hover:bg-[#F7F9F8]">
                    <td className="px-4 py-3 font-semibold text-[#12201C]">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="h-8 w-8 rounded-lg object-cover"
                        />
                        <div>
                          <div className="font-bold">{p.name}</div>
                          <div className="text-[11px] text-[#4A5D57]">
                            {p.species} • {p.age_months}m • {p.ml_expected_stay_days}d est
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#4A5D57]">
                      {p.shelter} ({p.state})
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      <span
                        className={`rounded-md px-2 py-0.5 font-bold ${
                          p.ml_long_stay_prob >= 0.45
                            ? "bg-[#FEF2EC] text-[#C34A14]"
                            : "bg-[#EAF2EE] text-[#0E4D3B]"
                        }`}
                      >
                        {Math.round(p.ml_long_stay_prob * 100)}%
                      </span>
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      <div className="font-semibold text-[#12201C]">
                        {formatCurrency(p.raised_myr, currency)} /{" "}
                        {formatCurrency(p.goal_myr, currency)}
                      </div>
                      <div className="text-[11px] text-[#4A5D57]">
                        {gap > 0 ? `${formatCurrency(gap, currency)} open` : "Milestone met"}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        {(["en", "bm"] as const).map((lang) => {
                          const isCopied = copiedPetKey === `${p.id}-${lang}`;
                          return (
                            <button
                              key={lang}
                              type="button"
                              onClick={() => handleCopyRowAppeal(p, lang)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#D5E1DC] bg-white px-2 py-1 text-[11px] font-semibold text-[#12201C] hover:border-[#0E4D3B]"
                            >
                              {isCopied ? (
                                <Check className="h-3 w-3 text-[#0E4D3B]" />
                              ) : (
                                <Copy className="h-3 w-3 text-[#4A5D57]" />
                              )}
                              {lang === "en" ? "EN" : "BM"}
                            </button>
                          );
                        })}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectPetForCheckout(p)}
                        className="cursor-pointer rounded-lg bg-[#0E4D3B] px-3 py-1.5 font-bold text-white transition-colors hover:bg-[#09382B]"
                      >
                        Fund Gap
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
