"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Award,
  Building,
  Clock,
  Heart,
  MapPin,
  Sparkles,
  Stethoscope,
  Users,
} from "lucide-react";
import {
  type CondoSquad,
  type DonorArchetype,
  type ShelterPet,
  explainLongStayRisk,
  formatCurrency,
  rankPetsForDonor,
} from "@/lib/mlEngine";

interface CoFosterHubProps {
  pets: ShelterPet[];
  squads: CondoSquad[];
  archetype: DonorArchetype;
  onChangeArchetype: (a: DonorArchetype) => void;
  currency: "MYR" | "USD";
  onSelectPetForCheckout: (pet: ShelterPet) => void;
  onOpenUpliftLab: (petId: string) => void;
}

const ARCHETYPES: {
  id: DonorArchetype;
  label: string;
  desc: string;
  icon: typeof Building;
}[] = [
  {
    id: "condo_micro_feeder",
    label: "Condo Resident",
    desc: "Can't keep pets at home — micro-fund meals & care",
    icon: Building,
  },
  {
    id: "emergency_vet_hero",
    label: "Emergency Vet Hero",
    desc: "Prioritize urgent surgeries & heartworm treatment",
    icon: Stethoscope,
  },
  {
    id: "senior_kampung_ally",
    label: "Senior Kampung Ally",
    desc: "Spotlight overlooked dark-coat & senior local dogs",
    icon: Heart,
  },
  {
    id: "monthly_co_foster",
    label: "Long-Stay Champion",
    desc: "Support animals waiting 90+ days in kennels",
    icon: Clock,
  },
];

export function CoFosterHub({
  pets,
  squads,
  archetype,
  onChangeArchetype,
  currency,
  onSelectPetForCheckout,
  onOpenUpliftLab,
}: CoFosterHubProps) {
  const [speciesFilter, setSpeciesFilter] = useState<"All" | "Dog" | "Cat">("All");
  const [stateFilter, setStateFilter] = useState<string>("All");

  const states = useMemo(
    () => ["All", ...Array.from(new Set(pets.map((p) => p.state))).sort()],
    [pets]
  );

  const rankedPets = useMemo(
    () => rankPetsForDonor(pets, archetype, speciesFilter, stateFilter),
    [pets, archetype, speciesFilter, stateFilter]
  );

  const spotlight = rankedPets[0] ?? pets[0];
  const spotlightAttrs = useMemo(
    () => (spotlight ? explainLongStayRisk(spotlight.adoption_vec, 3) : []),
    [spotlight]
  );

  const totalGapMyr = useMemo(
    () => pets.reduce((sum, p) => sum + Math.max(p.goal_myr - p.raised_myr, 0), 0),
    [pets]
  );
  const highRiskCount = useMemo(
    () => pets.filter((p) => p.ml_long_stay_prob >= 0.42).length,
    [pets]
  );

  const sortedSquads = useMemo(
    () => [...squads].sort((a, b) => b.fundedMyr - a.fundedMyr),
    [squads]
  );
  const squadTotalMyr = useMemo(
    () => squads.reduce((sum, s) => sum + s.fundedMyr, 0),
    [squads]
  );
  const communityGoalMyr = 4000;
  const communityUnlocked = squadTotalMyr >= communityGoalMyr;

  return (
    <div className="space-y-9">
      {/* Asymmetric Editorial Hero */}
      <section className="grid items-stretch gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-[#D5E1DC] bg-white p-6 sm:p-8 lg:col-span-7">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#EAF2EE] px-3 py-1 text-xs font-semibold text-[#0E4D3B]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Zero-GPU Edge ML • Trained on PetFinder.my Historical Datasets
            </div>
            <h1 className="max-w-xl text-3xl font-extrabold tracking-tight text-[#12201C] sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
              Fund the rescues everyone else scrolls past.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#4A5D57]">
              Senior pets, injured rescues, and Malaysian Kampung dogs stay over 100 days in
              shelters yet consume 70% of care budgets. Furward predicts long-stay risk at
              intake and pairs high-rise condo animal lovers with transparent, milestone-verified
              co-fostering.
            </p>
          </div>

          {/* Interactive Donor Persona Matcher Right Above the Fold */}
          <div className="mt-6 space-y-2.5 border-t border-[#D5E1DC] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#12201C]">
                Match me as a Virtual Co-Foster (re-ranks rescues live via Model A + C)
              </p>
              <span className="text-xs font-semibold text-[#0E4D3B] tabular-nums">
                {highRiskCount} high-risk rescues • {formatCurrency(totalGapMyr, currency)} open gap
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {ARCHETYPES.map((item) => {
                const Icon = item.icon;
                const active = archetype === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangeArchetype(item.id)}
                    className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-left transition-colors ${
                      active
                        ? "border-[#0E4D3B] bg-[#0E4D3B] text-white"
                        : "border-[#D5E1DC] bg-[#F7F9F8] text-[#12201C] hover:border-[#0E4D3B]"
                    }`}
                  >
                    <Icon
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        active ? "text-[#FDBA74]" : "text-[#0E4D3B]"
                      }`}
                      aria-hidden="true"
                    />
                    <div>
                      <div className="text-xs font-bold">{item.label}</div>
                      <div
                        className={`text-[11px] leading-snug ${
                          active ? "text-white/85" : "text-[#4A5D57]"
                        }`}
                      >
                        {item.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Spotlight Card: #1 Highest-Urgency Matched Rescue */}
        {spotlight && (
          <article className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#0E4D3B]/30 bg-[#0E4D3B] text-white lg:col-span-5">
            <div className="relative">
              <img
                src={spotlight.image}
                alt={`${spotlight.name}, ${spotlight.breed}`}
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0E4D3B] via-[#0E4D3B]/60 to-transparent p-4 pt-12">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-[#E05A1E] px-2 py-0.5 text-xs font-bold text-white">
                    Top ML Priority Match
                  </span>
                  <span className="rounded-md bg-white/15 px-2 py-0.5 text-xs font-semibold backdrop-blur-sm tabular-nums">
                    {Math.round(spotlight.ml_long_stay_prob * 100)}% long-stay risk
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-between space-y-4 p-5">
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-pet text-2xl font-bold">{spotlight.name}</h2>
                  <span className="text-xs text-white/80">
                    {spotlight.state} • {spotlight.days_in_shelter}d waiting
                  </span>
                </div>
                <p className="mt-1 text-sm text-white/85">{spotlight.tagline}</p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {spotlightAttrs.map((a) => (
                    <span
                      key={a.feature}
                      className="rounded-md bg-white/12 px-2 py-1 text-[11px] font-medium text-white/95"
                    >
                      {a.label} ({a.delta >= 0 ? "+" : ""}
                      {a.delta.toFixed(2)})
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-3 border-t border-white/15 pt-3.5">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-white/80">{spotlight.milestone_title}</span>
                    <span className="font-bold tabular-nums">
                      {formatCurrency(spotlight.raised_myr, currency)} /{" "}
                      {formatCurrency(spotlight.goal_myr, currency)}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/20">
                    <div
                      className="h-full rounded-full bg-[#FDBA74]"
                      style={{
                        width: `${Math.min(100, Math.round((spotlight.raised_myr / Math.max(spotlight.goal_myr, 1)) * 100))}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectPetForCheckout(spotlight)}
                    className="flex-1 cursor-pointer rounded-xl bg-[#E05A1E] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#C34A14]"
                  >
                    Co-Foster {spotlight.name}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenUpliftLab(spotlight.id)}
                    className="cursor-pointer rounded-xl border border-white/25 bg-white/10 px-3.5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
                  >
                    Optimize Photo
                  </button>
                </div>
              </div>
            </div>
          </article>
        )}
      </section>

      {/* Community Condo Rescue Squad Challenge Bar (Community Engagement Upgrade) */}
      <section className="rounded-2xl border border-[#D5E1DC] bg-white p-5">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF2EE] text-[#0E4D3B]">
              <Award className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-extrabold text-[#12201C]">
                  Malaysian Condo &amp; Campus Co-Foster Squad Challenge
                </h2>
                <span
                  className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                    communityUnlocked
                      ? "bg-[#0E4D3B] text-white"
                      : "bg-[#FFF8EB] text-[#9A6000]"
                  }`}
                >
                  {communityUnlocked
                    ? "RM 500 Bonus Kibble Pool UNLOCKED!"
                    : `${formatCurrency(Math.max(0, communityGoalMyr - squadTotalMyr), currency)} away from RM 500 Bonus Pool`}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#4A5D57]">
                Join a condo or campus squad during checkout—every co-foster gift climbs your
                community leaderboard and unlocks shared shelter food drops.
              </p>
            </div>
          </div>
          <div className="min-w-[180px] text-right tabular-nums">
            <div className="text-xs font-bold text-[#0E4D3B]">
              {formatCurrency(squadTotalMyr, currency)} / {formatCurrency(communityGoalMyr, currency)}
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#EAF2EE]">
              <div
                className="h-full rounded-full bg-[#0E4D3B] transition-all duration-500"
                style={{ width: `${Math.min(100, Math.round((squadTotalMyr / communityGoalMyr) * 100))}%` }}
              />
            </div>
          </div>
        </div>

        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {sortedSquads.slice(0, 4).map((sq, idx) => (
            <div
              key={sq.id}
              className="flex items-center justify-between rounded-xl border border-[#D5E1DC]/80 bg-[#F7F9F8] px-3.5 py-2.5"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0E4D3B] text-[10px] font-bold text-white">
                    #{idx + 1}
                  </span>
                  <span className="truncate text-xs font-bold text-[#12201C]">{sq.name}</span>
                </div>
                <p className="mt-0.5 text-[11px] text-[#4A5D57]">
                  {sq.area} • {sq.members} co-fosters
                </p>
              </div>
              <span className="shrink-0 pl-2 text-xs font-extrabold text-[#0E4D3B] tabular-nums">
                {formatCurrency(sq.fundedMyr, currency)}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Filter Bar + Ranked Rescues Ledger */}
      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-3 border-b border-[#D5E1DC] pb-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-xl font-bold text-[#12201C]">
              ML-Prioritized Overlooked Rescues
            </h2>
            <p className="text-sm text-[#4A5D57]">
              Ranked by predicted &gt;100-day stay probability × unfunded medical gap (Sandbox
              shelter roster scored live in-browser).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(["All", "Dog", "Cat"] as const).map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setSpeciesFilter(sp)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  speciesFilter === sp
                    ? "bg-[#0E4D3B] text-white"
                    : "border border-[#D5E1DC] bg-white text-[#4A5D57] hover:border-[#0E4D3B]"
                }`}
              >
                {sp === "All" ? "All Pets" : `${sp}s`}
              </button>
            ))}

            <select
              aria-label="Filter rescues by Malaysian state"
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="cursor-pointer rounded-lg border border-[#D5E1DC] bg-white px-3 py-1.5 text-xs font-semibold text-[#12201C] focus:border-[#0E4D3B] focus:outline-none"
            >
              {states.map((st) => (
                <option key={st} value={st}>
                  {st === "All" ? "All Malaysian States" : st}
                </option>
              ))}
            </select>
          </div>
        </div>

        {rankedPets.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D5E1DC] bg-white p-10 text-center">
            <p className="text-sm font-semibold text-[#12201C]">
              No rescues match that species and state filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSpeciesFilter("All");
                setStateFilter("All");
              }}
              className="mt-3 cursor-pointer rounded-lg bg-[#0E4D3B] px-4 py-2 text-xs font-semibold text-white"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {rankedPets.map((pet) => {
              const pct = Math.min(
                100,
                Math.round((pet.raised_myr / Math.max(pet.goal_myr, 1)) * 100)
              );
              const gap = Math.max(pet.goal_myr - pet.raised_myr, 0);
              const urgencyColor =
                pet.urgency_tier === "Critical"
                  ? "bg-[#FEF2EC] text-[#C34A14] border-[#E05A1E]/30"
                  : pet.urgency_tier === "High"
                    ? "bg-[#FFF8EB] text-[#9A6000] border-[#B87404]/30"
                    : "bg-[#EAF2EE] text-[#0E4D3B] border-[#0E4D3B]/20";

              return (
                <article
                  key={pet.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[#D5E1DC] bg-white transition-colors hover:border-[#0E4D3B]/50"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EAF2EE]">
                    <img
                      src={pet.image}
                      alt={`${pet.name}, ${pet.breed} at ${pet.shelter}`}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                    <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-bold backdrop-blur-sm ${urgencyColor}`}
                      >
                        {pet.urgency_tier === "Critical" && (
                          <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                        )}
                        {Math.round(pet.ml_long_stay_prob * 100)}% long-stay
                      </span>
                      {pet.match_multiplier > 1 && gap > 0 && (
                        <span className="rounded-md bg-[#0E4D3B] px-2 py-0.5 text-[11px] font-bold text-white">
                          2x Match
                        </span>
                      )}
                    </div>
                    <span className="absolute bottom-2.5 right-2.5 rounded-md bg-[#12201C]/80 px-2 py-0.5 text-[11px] font-semibold text-white tabular-nums">
                      Pawpularity {pet.ml_pawpularity}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div className="space-y-2">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-pet text-xl font-bold text-[#12201C]">
                          {pet.name}
                        </h3>
                        <span className="flex items-center gap-1 text-xs text-[#4A5D57]">
                          <MapPin className="h-3 w-3" aria-hidden="true" />
                          {pet.state}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-[#0E4D3B]">
                        {pet.breed} •{" "}
                        {Math.floor(pet.age_months / 12) > 0
                          ? `${Math.floor(pet.age_months / 12)}y ${pet.age_months % 12}m`
                          : `${pet.age_months}m`}{" "}
                        • {pet.days_in_shelter}d in shelter
                      </p>
                      <p className="line-clamp-2 text-xs leading-relaxed text-[#4A5D57]">
                        {pet.tagline}
                      </p>
                    </div>

                    <div className="mt-4 space-y-3 border-t border-[#D5E1DC]/70 pt-3">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="truncate font-semibold text-[#12201C]">
                            {pet.milestone_title}
                          </span>
                          <span className="shrink-0 font-bold text-[#0E4D3B] tabular-nums">
                            {pct}%
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-[#EAF2EE]">
                          <div
                            className={`h-full rounded-full transition-all ${
                              pct >= 100 ? "bg-[#0E4D3B]" : "bg-[#E05A1E]"
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-[#4A5D57] tabular-nums">
                          <span>
                            {formatCurrency(pet.raised_myr, currency)} of{" "}
                            {formatCurrency(pet.goal_myr, currency)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="h-3 w-3" aria-hidden="true" />
                            {pet.co_fosters} co-fosters
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectPetForCheckout(pet)}
                          className={`flex-1 cursor-pointer rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                            gap <= 0
                              ? "bg-[#EAF2EE] text-[#0E4D3B] hover:bg-[#D5E1DC]"
                              : "bg-[#0E4D3B] text-white hover:bg-[#09382B]"
                          }`}
                        >
                          {gap <= 0 ? "Milestone Funded — Add Care" : "Co-Foster Milestone"}
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenUpliftLab(pet.id)}
                          title="Inspect photo diagnostics & counterfactual uplift"
                          className="cursor-pointer rounded-xl border border-[#D5E1DC] px-2.5 py-2 text-xs font-semibold text-[#4A5D57] transition-colors hover:border-[#0E4D3B] hover:text-[#12201C]"
                        >
                          Uplift
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
