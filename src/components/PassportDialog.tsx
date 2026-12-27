"use client";

import { useEffect, useRef, useState } from "react";
import {
  CalendarCheck2,
  CheckCircle2,
  Download,
  HeartHandshake,
  Sparkles,
  X,
} from "lucide-react";
import { type ShelterPet, formatCurrency } from "@/lib/mlEngine";
import { renderImpactCardDataUrl } from "@/lib/impactCard";

export interface DonationRecord {
  id: string;
  petId: string;
  petName: string;
  shelter: string;
  donorName: string;
  donorAmountMyr: number;
  matchedTotalMyr: number;
  squadName: string;
  timestamp: string;
}

interface PassportDialogProps {
  open: boolean;
  onClose: () => void;
  records: DonationRecord[];
  pets: ShelterPet[];
  currency: "MYR" | "USD";
}

export function PassportDialog({
  open,
  onClose,
  records,
  pets,
  currency,
}: PassportDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open) {
      if (!dlg.open) dlg.showModal();
    } else if (dlg.open) {
      dlg.close();
    }
  }, [open]);

  if (!open) return <dialog ref={dialogRef} className="hidden" />;

  const totalCreditedMyr = records.reduce((s, r) => s + r.matchedTotalMyr, 0);
  const totalMealsDays = Math.max(1, Math.round(totalCreditedMyr / 5.2));
  const monthlyProjectionMyr = Math.max(45, records[0]?.donorAmountMyr ?? 45);
  const annualMealsDays = Math.round((monthlyProjectionMyr * 12) / 5.2);

  async function handleRedownloadCard(rec: DonationRecord) {
    const pet = pets.find((p) => p.id === rec.petId);
    if (!pet) return;
    setDownloadingId(rec.id);
    try {
      const url = await renderImpactCardDataUrl({
        pet,
        donorName: rec.donorName,
        amountMyr: rec.donorAmountMyr,
        matchedAmountMyr: rec.matchedTotalMyr,
        newRaisedMyr: pet.raised_myr,
      });
      const a = document.createElement("a");
      a.href = url;
      a.download = `furward-impact-${pet.name.toLowerCase()}.png`;
      a.click();
    } finally {
      setDownloadingId(null);
    }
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
      aria-labelledby="passport-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={handleBackdropClick}
      className="m-auto max-h-[90vh] w-[calc(100%-1.5rem)] max-w-2xl overflow-y-auto rounded-2xl border border-[#D5E1DC] bg-white p-0 text-[#12201C] shadow-2xl"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#D5E1DC] bg-[#0E4D3B] px-5 py-4 text-white">
        <div className="flex items-center gap-2.5">
          <HeartHandshake className="h-5 w-5 text-[#FDBA74]" />
          <div>
            <h1 id="passport-dialog-title" className="text-base font-extrabold">
              My Condo Co-Foster Impact Passport
            </h1>
            <p className="text-xs text-white/80">
              Verified Sandbox milestone history &amp; recurring care retention tracker
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close impact passport"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-white/15 text-white hover:bg-white/25"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-5 p-5 sm:p-6">
        {/* Lifetime Sandbox Summary */}
        <div className="grid grid-cols-3 gap-3 text-center tabular-nums">
          <div className="rounded-xl border border-[#D5E1DC] bg-[#F7F9F8] p-3">
            <div className="text-xl font-extrabold text-[#0E4D3B]">
              {formatCurrency(totalCreditedMyr, currency)}
            </div>
            <div className="text-[11px] font-semibold text-[#4A5D57]">Total Impact Credited</div>
          </div>
          <div className="rounded-xl border border-[#D5E1DC] bg-[#F7F9F8] p-3">
            <div className="text-xl font-extrabold text-[#12201C]">{records.length}</div>
            <div className="text-[11px] font-semibold text-[#4A5D57]">Milestones Backed</div>
          </div>
          <div className="rounded-xl border border-[#D5E1DC] bg-[#F7F9F8] p-3">
            <div className="text-xl font-extrabold text-[#E05A1E]">{totalMealsDays} days</div>
            <div className="text-[11px] font-semibold text-[#4A5D57]">Shelter Meals Covered</div>
          </div>
        </div>

        {/* Recurring Retention Projection */}
        <div className="rounded-xl border border-[#0E4D3B]/25 bg-[#EAF2EE]/75 p-4">
          <div className="flex items-start gap-2.5">
            <CalendarCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0E4D3B]" />
            <div>
              <p className="text-xs font-bold text-[#0E4D3B]">
                Monthly Condo Co-Foster Retention Impact
              </p>
              <p className="mt-0.5 text-xs text-[#4A5D57]">
                Repeating{" "}
                <strong className="text-[#12201C]">
                  {formatCurrency(monthlyProjectionMyr, currency)}/month
                </strong>{" "}
                funds approximately <strong className="text-[#0E4D3B]">{annualMealsDays} full shelter meal-days</strong>{" "}
                per year—stabilizing cash flow for Malaysia&apos;s hardest-to-adopt seniors.
              </p>
            </div>
          </div>
        </div>

        {/* Verified Care Update Timeline */}
        <div className="space-y-3">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-[#12201C]">
            <Sparkles className="h-4 w-4 text-[#E05A1E]" />
            Your Co-Fostered Rescues &amp; Shelter Care Updates
          </h2>

          {records.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[#D5E1DC] p-6 text-center text-xs text-[#4A5D57]">
              Complete a Sandbox Co-Foster gift in the Hub to populate your Impact Passport.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {records.map((rec) => {
                const pet = pets.find((p) => p.id === rec.petId);
                const nextCare =
                  pet?.care_breakdown.find((c) => !c.funded)?.item ??
                  "All milestone items unlocked!";
                return (
                  <li
                    key={rec.id}
                    className="rounded-xl border border-[#D5E1DC] bg-[#F7F9F8] p-3.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        {pet && (
                          <img
                            src={pet.image}
                            alt={pet.name}
                            className="h-12 w-12 shrink-0 rounded-xl object-cover"
                          />
                        )}
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-pet text-base font-bold text-[#12201C]">
                              {rec.petName}
                            </span>
                            <span className="rounded bg-[#EAF2EE] px-1.5 py-0.5 text-[10px] font-bold text-[#0E4D3B] tabular-nums">
                              +{formatCurrency(rec.matchedTotalMyr, currency)} credited
                            </span>
                            <span className="text-[11px] text-[#4A5D57]">{rec.timestamp}</span>
                          </div>
                          <p className="text-[11px] text-[#4A5D57]">
                            {rec.shelter} • Squad: <strong>{rec.squadName}</strong>
                          </p>
                          <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-[#0E4D3B]">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                            Vet Update: Ledger credited — next target: {nextCare}
                          </p>
                        </div>
                      </div>

                      {pet && (
                        <button
                          type="button"
                          onClick={() => handleRedownloadCard(rec)}
                          disabled={downloadingId === rec.id}
                          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-[#D5E1DC] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#0E4D3B] hover:border-[#0E4D3B]"
                        >
                          <Download className="h-3 w-3" />
                          {downloadingId === rec.id ? "..." : "Card"}
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </dialog>
  );
}
