"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  HeartHandshake,
  MessageSquareShare,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import {
  type BanditArmPrior,
  type CondoSquad,
  type DonorArchetype,
  type ShelterPet,
  explainLongStayRisk,
  formatCurrency,
  recommendAskTier,
} from "@/lib/mlEngine";
import {
  type AppealChannel,
  type AppealLanguage,
  generateBilingualAppeal,
} from "@/lib/appealGenerator";
import { renderImpactCardDataUrl } from "@/lib/impactCard";

interface CoFosterDialogProps {
  pet: ShelterPet | null;
  archetype: DonorArchetype;
  liveBanditPriors: Record<DonorArchetype, BanditArmPrior[]>;
  squads: CondoSquad[];
  currency: "MYR" | "USD";
  onClose: () => void;
  onCompleteDonation: (
    petId: string,
    donorAmountMyr: number,
    matchedTotalMyr: number,
    squadId: string,
    donorName: string
  ) => void;
}

const PAYMENT_RAILS = [
  { id: "fpx", label: "FPX Online Banking", note: "Malaysia Sandbox" },
  { id: "tng", label: "Touch 'n Go eWallet", note: "Instant Sandbox" },
  { id: "card", label: "Visa / Mastercard", note: "Test Card 4242" },
] as const;

export function CoFosterDialog({
  pet,
  archetype,
  liveBanditPriors,
  squads,
  currency,
  onClose,
  onCompleteDonation,
}: CoFosterDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selectedTier, setSelectedTier] = useState<number>(45);
  const [applyMatch, setApplyMatch] = useState<boolean>(true);
  const [donorName, setDonorName] = useState<string>("Aina from Mont Kiara");
  const [selectedSquadId, setSelectedSquadId] = useState<string>(squads[0]?.id ?? "sq-mk");
  const [paymentRail, setPaymentRail] = useState<string>("tng");
  const [processing, setProcessing] = useState<boolean>(false);
  const [appealLang, setAppealLang] = useState<AppealLanguage>("en");
  const [appealChannel, setAppealChannel] = useState<AppealChannel>("whatsapp");
  const [copiedAppeal, setCopiedAppeal] = useState<boolean>(false);
  const [receipt, setReceipt] = useState<{
    donorAmountMyr: number;
    matchedTotalMyr: number;
    newRaisedMyr: number;
    squadName: string;
    cardDataUrl: string | null;
  } | null>(null);

  const remainingGap = pet ? Math.max(pet.goal_myr - pet.raised_myr, 0) : 0;

  const banditRec = useMemo(() => {
    if (!pet) return null;
    return recommendAskTier(archetype, remainingGap, pet.ml_long_stay_prob, liveBanditPriors);
  }, [pet, archetype, remainingGap, liveBanditPriors]);

  const attributions = useMemo(() => {
    if (!pet) return [];
    return explainLongStayRisk(pet.adoption_vec, 4);
  }, [pet]);

  const bilingualCopy = useMemo(() => {
    if (!pet) return "";
    return generateBilingualAppeal(pet, appealLang, appealChannel);
  }, [pet, appealLang, appealChannel]);

  const petId = pet?.id ?? null;
  const recommendedTier = banditRec?.recommendedTier ?? 45;
  const petMatchMultiplier = pet?.match_multiplier ?? 1;

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (petId) {
      setReceipt(null);
      setProcessing(false);
      setCopiedAppeal(false);
      setApplyMatch(petMatchMultiplier > 1);
      setSelectedTier(recommendedTier);
      if (!dlg.open) dlg.showModal();
    } else if (dlg.open) {
      dlg.close();
    }
  }, [petId, recommendedTier, petMatchMultiplier]);

  if (!pet || !banditRec) {
    return <dialog ref={dialogRef} className="hidden" />;
  }

  const multiplier = applyMatch && pet.match_multiplier > 1 ? pet.match_multiplier : 1;
  const effectiveTotalMyr = selectedTier * multiplier;
  const pct = Math.min(100, Math.round((pet.raised_myr / Math.max(pet.goal_myr, 1)) * 100));

  async function handleConfirmSandboxCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (!pet) return;
    setProcessing(true);
    await new Promise((r) => setTimeout(r, 380));
    const newRaised = pet.raised_myr + effectiveTotalMyr;
    const sq = squads.find((s) => s.id === selectedSquadId);
    onCompleteDonation(
      pet.id,
      selectedTier,
      effectiveTotalMyr,
      selectedSquadId,
      donorName.trim() || "Condo Co-Foster"
    );
    let cardUrl: string | null = null;
    try {
      cardUrl = await renderImpactCardDataUrl({
        pet,
        donorName: donorName.trim() || "Condo Co-Foster",
        amountMyr: selectedTier,
        matchedAmountMyr: effectiveTotalMyr,
        newRaisedMyr: newRaised,
      });
    } catch {
      cardUrl = null;
    }
    setReceipt({
      donorAmountMyr: selectedTier,
      matchedTotalMyr: effectiveTotalMyr,
      newRaisedMyr: newRaised,
      squadName: sq?.name ?? "Community Squad",
      cardDataUrl: cardUrl,
    });
    setProcessing(false);
  }

  function handleCopyAppeal() {
    navigator.clipboard?.writeText(bilingualCopy);
    setCopiedAppeal(true);
    setTimeout(() => setCopiedAppeal(false), 1800);
  }

  function handleBackdropClick(e: React.MouseEvent<HTMLDialogElement>) {
    const dlg = dialogRef.current;
    if (!dlg) return;
    const rect = dlg.getBoundingClientRect();
    const outside =
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom;
    if (outside) onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cofoster-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={handleBackdropClick}
      className="m-auto max-h-[92vh] w-[calc(100%-1.5rem)] max-w-4xl overflow-y-auto rounded-2xl border border-[#D5E1DC] bg-white p-0 text-[#12201C] shadow-2xl"
    >
      {/* Top Bar */}
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#D5E1DC] bg-white px-5 py-3.5 sm:px-6">
        <div>
          <h1 id="cofoster-dialog-title" className="text-lg font-bold text-[#12201C]">
            Co-Foster <span className="font-pet text-[#0E4D3B]">{pet.name}</span>
          </h1>
          <p className="text-xs text-[#4A5D57]">
            {pet.shelter} ({pet.state}) — Sandbox Test Checkout (Live Online Bandit Update Enabled)
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close co-foster checkout"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#D5E1DC] text-[#4A5D57] transition-colors hover:bg-[#EAF2EE] hover:text-[#12201C]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {receipt ? (
        /* Confirmation & Shareable Impact Card + Zero-API Bilingual Share Kit */
        <div className="grid gap-6 p-5 sm:p-6 md:grid-cols-2">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#EAF2EE] px-3 py-1 text-xs font-bold text-[#0E4D3B]">
              <CheckCircle2 className="h-4 w-4" />
              Sandbox Co-Foster Confirmed • Model C Posterior Updated
            </div>
            <h2 className="font-pet text-2xl font-bold text-[#12201C]">
              Thank you, {donorName.trim() || "Co-Foster"}!
            </h2>
            <p className="text-sm leading-relaxed text-[#4A5D57]">
              Your{" "}
              <strong className="text-[#12201C]">
                {formatCurrency(receipt.donorAmountMyr, currency)}
              </strong>{" "}
              gift credited{" "}
              <strong className="text-[#0E4D3B]">
                {formatCurrency(receipt.matchedTotalMyr, currency)}
              </strong>{" "}
              to {pet.name}, boosted <strong>{receipt.squadName}</strong>, updated the Shelter
              90-Day Cash-Flow curve, and incremented Model C&apos;s live Beta posterior!
            </p>

            {/* Zero-LLM EN/BM Bilingual Shareable Appeal Box */}
            <div className="rounded-xl border border-[#D5E1DC] bg-[#F7F9F8] p-3.5">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-bold text-[#12201C]">
                  <MessageSquareShare className="h-3.5 w-3.5 text-[#0E4D3B]" />
                  Zero-API Bilingual Appeal (EN / BM)
                </span>
                <div className="flex items-center gap-1">
                  {(["en", "bm"] as const).map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setAppealLang(l)}
                      className={`cursor-pointer rounded px-2 py-0.5 text-[11px] font-bold ${
                        appealLang === l
                          ? "bg-[#0E4D3B] text-white"
                          : "bg-white text-[#4A5D57]"
                      }`}
                    >
                      {l === "en" ? "English" : "Bahasa MY"}
                    </button>
                  ))}
                  {(["whatsapp", "instagram"] as const).map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => setAppealChannel(ch)}
                      className={`cursor-pointer rounded px-2 py-0.5 text-[11px] font-semibold ${
                        appealChannel === ch
                          ? "bg-[#0F6A73] text-white"
                          : "bg-white text-[#4A5D57]"
                      }`}
                    >
                      {ch === "whatsapp" ? "WhatsApp" : "IG"}
                    </button>
                  ))}
                </div>
              </div>
              <pre className="max-h-36 overflow-y-auto whitespace-pre-wrap rounded-lg border border-[#D5E1DC] bg-white p-2.5 font-sans text-[11px] leading-relaxed text-[#12201C]">
                {bilingualCopy}
              </pre>
              <button
                type="button"
                onClick={handleCopyAppeal}
                className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0E4D3B] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#09382B]"
              >
                {copiedAppeal ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedAppeal ? "Copied to clipboard!" : "Copy Appeal ($0 API Cost)"}
              </button>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              {receipt.cardDataUrl && (
                <a
                  href={receipt.cardDataUrl}
                  download={`furward-impact-${pet.name.toLowerCase()}.png`}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0E4D3B] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#09382B]"
                >
                  <Download className="h-4 w-4" />
                  Download Story Card (PNG)
                </a>
              )}
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-xl border border-[#D5E1DC] bg-white px-4 py-2.5 text-sm font-semibold text-[#12201C] transition-colors hover:bg-[#F7F9F8]"
              >
                Return to Hub
              </button>
            </div>
          </div>

          {/* Live Rendered HTML5 Canvas Impact Card Preview */}
          <div className="flex flex-col items-center justify-center rounded-xl border border-[#D5E1DC] bg-[#F7F9F8] p-4">
            <p className="mb-2 text-xs font-semibold text-[#4A5D57]">
              Client-Side Canvas Impact Card (WhatsApp / IG Story Ready)
            </p>
            {receipt.cardDataUrl ? (
              <img
                src={receipt.cardDataUrl}
                alt={`Shareable co-foster impact card for ${pet.name}`}
                className="max-h-96 rounded-xl border border-[#D5E1DC] shadow-md"
              />
            ) : (
              <div className="p-8 text-xs text-[#4A5D57]">Impact preview ready</div>
            )}
          </div>
        </div>
      ) : (
        /* Checkout + ML Explainability Split View */
        <div className="grid gap-5 p-4 sm:p-5 md:grid-cols-12">
          {/* Left 5 cols: Pet Story, Care Ledger, SHAP Attribution */}
          <div className="space-y-3.5 md:col-span-5">
            <div className="relative overflow-hidden rounded-xl border border-[#D5E1DC] bg-[#EAF2EE]">
              <img
                src={pet.image}
                alt={`${pet.name}, ${pet.breed}`}
                className="aspect-[4/3] w-full object-cover"
              />
              <span className="absolute bottom-2.5 left-2.5 rounded-lg bg-[#12201C]/85 px-2.5 py-1 text-xs font-semibold text-white tabular-nums">
                {Math.round(pet.ml_long_stay_prob * 100)}% risk of &gt;100-day stay
              </span>
            </div>

            <p className="text-xs leading-relaxed text-[#4A5D57]">{pet.story}</p>

            {/* Transparent Vet & Care Cost Ledger */}
            <div className="rounded-xl border border-[#D5E1DC] bg-[#F7F9F8] p-3">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-xs font-bold text-[#12201C]">
                  Transparent Milestone Ledger ({pct}%)
                </h2>
                <span className="text-xs font-semibold text-[#0E4D3B] tabular-nums">
                  {formatCurrency(pet.raised_myr, currency)} /{" "}
                  {formatCurrency(pet.goal_myr, currency)}
                </span>
              </div>
              <ul className="space-y-1.5">
                {pet.care_breakdown.map((item) => (
                  <li
                    key={item.item}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="flex items-center gap-1.5 text-[#12201C]">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${
                          item.funded ? "bg-[#0E4D3B]" : "bg-[#E05A1E]"
                        }`}
                      />
                      {item.item}
                    </span>
                    <span className="shrink-0 font-semibold text-[#4A5D57] tabular-nums">
                      {formatCurrency(item.cost_myr, currency)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* ML Explainability: Why Flagged */}
            <div className="rounded-xl border border-[#D5E1DC] bg-white p-3">
              <h2 className="mb-2 text-xs font-bold text-[#12201C]">
                Model A Feature Attribution (Why {pet.name} needs support)
              </h2>
              <div className="space-y-1.5">
                {attributions.map((attr) => {
                  const widthPct = Math.min(100, Math.round(Math.abs(attr.delta) * 140));
                  const isRisk = attr.direction === "increases_risk";
                  return (
                    <div key={attr.feature} className="space-y-0.5">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-[#4A5D57]">{attr.label}</span>
                        <span
                          className={`font-semibold tabular-nums ${
                            isRisk ? "text-[#E05A1E]" : "text-[#0E4D3B]"
                          }`}
                        >
                          {isRisk ? "+" : ""}
                          {attr.delta.toFixed(2)} log-odds
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-[#EAF2EE]">
                        <div
                          className={`h-full rounded-full ${
                            isRisk ? "bg-[#E05A1E]" : "bg-[#0E4D3B]"
                          }`}
                          style={{ width: `${Math.max(10, widthPct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right 7 cols: Contextual Bandit Ask Optimizer + Condo Squad + Sandbox Checkout */}
          <form onSubmit={handleConfirmSandboxCheckout} className="space-y-4 md:col-span-7">
            <div className="rounded-xl border border-[#0E4D3B]/25 bg-[#EAF2EE]/70 p-3.5">
              <div className="flex items-start gap-2.5">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#0E4D3B]" />
                <div>
                  <p className="text-xs font-bold text-[#0E4D3B]">
                    Model C Live Online Bandit Pick:{" "}
                    {formatCurrency(banditRec.recommendedTier, currency)}
                  </p>
                  <p className="mt-0.5 text-xs text-[#4A5D57]">{banditRec.reason}</p>
                </div>
              </div>
            </div>

            {/* Tier Selector */}
            <fieldset>
              <legend className="mb-2 text-xs font-bold text-[#12201C]">
                Choose a micro-sponsorship tier
              </legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {banditRec.arms.map((arm) => {
                  const selected = selectedTier === arm.tier_myr;
                  const isRec = arm.tier_myr === banditRec.recommendedTier;
                  const impactCopy: Record<number, string> = {
                    15: "3 days meals",
                    45: "Vaccine & meds",
                    120: "Lab bloodwork",
                    300: "Surgery milestone",
                  };
                  return (
                    <button
                      key={arm.tier_myr}
                      type="button"
                      onClick={() => setSelectedTier(arm.tier_myr)}
                      className={`relative flex cursor-pointer flex-col items-start rounded-xl border p-2.5 text-left transition-all ${
                        selected
                          ? "border-[#0E4D3B] bg-[#0E4D3B] text-white"
                          : "border-[#D5E1DC] bg-white text-[#12201C] hover:border-[#0E4D3B]"
                      }`}
                    >
                      {isRec && (
                        <span
                          className={`mb-1 rounded px-1.5 py-0.5 text-[10px] font-bold ${
                            selected
                              ? "bg-[#E05A1E] text-white"
                              : "bg-[#EAF2EE] text-[#0E4D3B]"
                          }`}
                        >
                          AI Pick
                        </span>
                      )}
                      <span className="text-base font-extrabold tabular-nums">
                        {formatCurrency(arm.tier_myr, currency)}
                      </span>
                      <span
                        className={`text-[11px] font-medium ${
                          selected ? "text-[#E2F3EC]" : "text-[#4A5D57]"
                        }`}
                      >
                        {impactCopy[arm.tier_myr] ?? "Care fund"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Community 2x Corporate Match Toggle */}
            {pet.match_multiplier > 1 && (
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#B87404]/30 bg-[#FFF8EB] px-3.5 py-2.5">
                <div>
                  <p className="text-xs font-bold text-[#12201C]">
                    Apply 2x Partner Match Pool (+{formatCurrency(selectedTier, currency)})
                  </p>
                  <p className="text-[11px] text-[#4A5D57]">
                    Simulated CSR match pool doubles your contribution for high-risk rescues.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={applyMatch}
                  onChange={(e) => setApplyMatch(e.target.checked)}
                  className="h-4 w-4 accent-[#0E4D3B]"
                />
              </label>
            )}

            {/* Donor Name, Condo Squad & Payment Rail */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2.5">
                <div>
                  <label
                    htmlFor="donor-name"
                    className="mb-1 block text-xs font-bold text-[#12201C]"
                  >
                    Display name on Impact Card
                  </label>
                  <input
                    id="donor-name"
                    type="text"
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    maxLength={40}
                    className="w-full rounded-xl border border-[#D5E1DC] bg-white px-3 py-2 text-xs text-[#12201C] focus:border-[#0E4D3B] focus:outline-none"
                    placeholder="Your name or handle"
                  />
                </div>
                <div>
                  <label
                    htmlFor="condo-squad"
                    className="mb-1 block text-xs font-bold text-[#12201C]"
                  >
                    Credit Condo / Campus Squad
                  </label>
                  <select
                    id="condo-squad"
                    value={selectedSquadId}
                    onChange={(e) => setSelectedSquadId(e.target.value)}
                    className="w-full rounded-xl border border-[#D5E1DC] bg-white px-3 py-2 text-xs font-semibold text-[#12201C] focus:border-[#0E4D3B] focus:outline-none"
                  >
                    {squads.map((sq) => (
                      <option key={sq.id} value={sq.id}>
                        {sq.name} ({sq.area})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <span className="mb-1 block text-xs font-bold text-[#12201C]">
                  Sandbox payment method
                </span>
                <div className="grid grid-cols-1 gap-1.5">
                  {PAYMENT_RAILS.map((rail) => (
                    <label
                      key={rail.id}
                      className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-1.5 text-xs ${
                        paymentRail === rail.id
                          ? "border-[#0E4D3B] bg-[#EAF2EE]/70 font-semibold text-[#0E4D3B]"
                          : "border-[#D5E1DC] text-[#4A5D57]"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="paymentRail"
                          value={rail.id}
                          checked={paymentRail === rail.id}
                          onChange={() => setPaymentRail(rail.id)}
                          className="accent-[#0E4D3B]"
                        />
                        {rail.label}
                      </span>
                      <span className="text-[10px] opacity-80">{rail.note}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Summary & Submit */}
            <div className="rounded-xl border border-[#D5E1DC] bg-[#F7F9F8] p-3.5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#4A5D57]">Total credited to {pet.name}</span>
                <span className="text-xl font-extrabold text-[#0E4D3B] tabular-nums">
                  {formatCurrency(effectiveTotalMyr, currency)}
                </span>
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-[11px] text-[#4A5D57]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#0E4D3B]" />
                Sandbox checkout — updates 90d forecast, Squad leaderboard &amp; live Bandit priors.
              </p>
              <button
                type="submit"
                disabled={processing}
                className="mt-2.5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#E05A1E] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#C34A14] disabled:opacity-60"
              >
                <HeartHandshake className="h-4 w-4" />
                {processing
                  ? "Confirming Sandbox Sponsorship..."
                  : `Co-Foster ${pet.name} with ${formatCurrency(selectedTier, currency)}`}
              </button>
            </div>
          </form>
        </div>
      )}
    </dialog>
  );
}
