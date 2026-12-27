"use client";

import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import initialPetsRaw from "@/data/shelter_pets.json";
import {
  type BanditArmPrior,
  type CondoSquad,
  type DonorArchetype,
  INITIAL_CONDO_SQUADS,
  type OnlineBanditEvent,
  type ShelterPet,
  cloneBanditPriors,
  updateBanditPosterior,
} from "@/lib/mlEngine";
import { TopNav, type WorkspaceTab } from "@/components/TopNav";
import { CoFosterHub } from "@/components/CoFosterHub";
import { CoFosterDialog } from "@/components/CoFosterDialog";
import { PhotoUpliftLab } from "@/components/PhotoUpliftLab";
import { ShelterCommand } from "@/components/ShelterCommand";
import { PetFinderWidgetPreview } from "@/components/PetFinderWidgetPreview";
import { MlObservatory } from "@/components/MlObservatory";
import { type DonationRecord, PassportDialog } from "@/components/PassportDialog";

const INITIAL_PETS = initialPetsRaw as ShelterPet[];
const STORAGE_KEY = "furward_sandbox_state_v2";

interface PersistedState {
  pets: ShelterPet[];
  squads: CondoSquad[];
  banditPriors: Record<DonorArchetype, BanditArmPrior[]>;
  onlineEvents: OnlineBanditEvent[];
  donationRecords: DonationRecord[];
  sessionDonatedMyr: number;
  sessionDonationsCount: number;
}

export default function FurwardApp() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("hub");
  const [pets, setPets] = useState<ShelterPet[]>(INITIAL_PETS);
  const [squads, setSquads] = useState<CondoSquad[]>(INITIAL_CONDO_SQUADS);
  const [banditPriors, setBanditPriors] = useState<Record<DonorArchetype, BanditArmPrior[]>>(
    () => cloneBanditPriors()
  );
  const [onlineEvents, setOnlineEvents] = useState<OnlineBanditEvent[]>([]);
  const [donationRecords, setDonationRecords] = useState<DonationRecord[]>([]);
  const [passportOpen, setPassportOpen] = useState<boolean>(false);
  const [archetype, setArchetype] = useState<DonorArchetype>("condo_micro_feeder");
  const [currency, setCurrency] = useState<"MYR" | "USD">("MYR");
  const [checkoutPetId, setCheckoutPetId] = useState<string | null>(null);
  const [upliftPetId, setUpliftPetId] = useState<string | null>(null);
  const [sessionDonatedMyr, setSessionDonatedMyr] = useState<number>(0);
  const [sessionDonationsCount, setSessionDonationsCount] = useState<number>(0);
  const [hydrated, setHydrated] = useState<boolean>(false);

  // Restore Sandbox session from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        if (Array.isArray(parsed.pets) && parsed.pets.length > 0) setPets(parsed.pets);
        if (Array.isArray(parsed.squads) && parsed.squads.length > 0) setSquads(parsed.squads);
        if (parsed.banditPriors) setBanditPriors(parsed.banditPriors);
        if (Array.isArray(parsed.onlineEvents)) setOnlineEvents(parsed.onlineEvents);
        if (Array.isArray(parsed.donationRecords)) setDonationRecords(parsed.donationRecords);
        if (typeof parsed.sessionDonatedMyr === "number")
          setSessionDonatedMyr(parsed.sessionDonatedMyr);
        if (typeof parsed.sessionDonationsCount === "number")
          setSessionDonationsCount(parsed.sessionDonationsCount);
      }
    } catch {
      // Ignore corrupted local storage cleanly
    }
    setHydrated(true);
  }, []);

  // Persist Sandbox session on change
  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: PersistedState = {
        pets,
        squads,
        banditPriors,
        onlineEvents,
        donationRecords,
        sessionDonatedMyr,
        sessionDonationsCount,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    hydrated,
    pets,
    squads,
    banditPriors,
    onlineEvents,
    donationRecords,
    sessionDonatedMyr,
    sessionDonationsCount,
  ]);

  const checkoutPet = pets.find((p) => p.id === checkoutPetId) ?? null;

  function creditPetFunding(pet: ShelterPet, amountMyr: number, addCoFoster: boolean): ShelterPet {
    const nextRaised = pet.raised_myr + amountMyr;
    let remainingBudget = nextRaised;
    const nextBreakdown = pet.care_breakdown.map((item) => {
      const isFunded = remainingBudget >= item.cost_myr;
      remainingBudget = Math.max(0, remainingBudget - item.cost_myr);
      return { ...item, funded: item.funded || isFunded };
    });
    return {
      ...pet,
      raised_myr: nextRaised,
      co_fosters: pet.co_fosters + (addCoFoster ? 1 : 0),
      care_breakdown: nextBreakdown,
    };
  }

  function handleCompleteDonation(
    petId: string,
    donorAmountMyr: number,
    matchedTotalMyr: number,
    squadId: string,
    donorName: string
  ) {
    const targetPet = pets.find((p) => p.id === petId);
    const targetSquad = squads.find((s) => s.id === squadId);
    setPets((prev) =>
      prev.map((pet) => (pet.id === petId ? creditPetFunding(pet, matchedTotalMyr, true) : pet))
    );
    setSquads((prev) =>
      prev.map((sq) =>
        sq.id === squadId
          ? { ...sq, members: sq.members + 1, fundedMyr: sq.fundedMyr + matchedTotalMyr }
          : sq
      )
    );
    const { nextPriors, newEstConv } = updateBanditPosterior(
      banditPriors,
      archetype,
      donorAmountMyr
    );
    setBanditPriors(nextPriors);
    const nowLabel = new Date().toLocaleTimeString();
    setOnlineEvents((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: nowLabel,
        archetype,
        tierMyr: donorAmountMyr,
        petName: targetPet?.name ?? petId,
        newEstConv,
      },
      ...prev.slice(0, 19),
    ]);
    setDonationRecords((prev) => [
      {
        id: `rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        petId,
        petName: targetPet?.name ?? petId,
        shelter: targetPet ? `${targetPet.shelter}, ${targetPet.state}` : "Partner Shelter",
        donorName,
        donorAmountMyr,
        matchedTotalMyr,
        squadName: targetSquad?.name ?? "Community Squad",
        timestamp: nowLabel,
      },
      ...prev,
    ]);
    setSessionDonatedMyr((prev) => prev + matchedTotalMyr);
    setSessionDonationsCount((prev) => prev + 1);
  }

  function handleApplyGrantAllocation(allocations: { petId: string; amountMyr: number }[]) {
    const allocMap = new Map(allocations.map((a) => [a.petId, a.amountMyr]));
    const totalGrant = allocations.reduce((s, a) => s + a.amountMyr, 0);
    setPets((prev) =>
      prev.map((pet) => {
        const amt = allocMap.get(pet.id);
        return amt ? creditPetFunding(pet, amt, false) : pet;
      })
    );
    setSessionDonatedMyr((prev) => prev + totalGrant);
    setSessionDonationsCount((prev) => prev + 1);
  }

  function handleAddPet(newPet: ShelterPet) {
    setPets((prev) => [newPet, ...prev]);
  }

  function handleResetSandbox() {
    setPets(INITIAL_PETS);
    setSquads(INITIAL_CONDO_SQUADS);
    setBanditPriors(cloneBanditPriors());
    setOnlineEvents([]);
    setDonationRecords([]);
    setPassportOpen(false);
    setSessionDonatedMyr(0);
    setSessionDonationsCount(0);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }

  function handleOpenUpliftLab(petId: string) {
    setUpliftPetId(petId);
    setActiveTab("uplift");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9F8]">
      <TopNav
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        currency={currency}
        onToggleCurrency={() => setCurrency((c) => (c === "MYR" ? "USD" : "MYR"))}
        sessionDonatedMyr={sessionDonatedMyr}
        sessionDonationsCount={sessionDonationsCount}
        onOpenPassport={() => setPassportOpen(true)}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {activeTab === "hub" && (
          <CoFosterHub
            pets={pets}
            squads={squads}
            archetype={archetype}
            onChangeArchetype={setArchetype}
            currency={currency}
            onSelectPetForCheckout={(pet) => setCheckoutPetId(pet.id)}
            onOpenUpliftLab={handleOpenUpliftLab}
          />
        )}

        {activeTab === "uplift" && (
          <PhotoUpliftLab
            pets={pets}
            initialPetId={upliftPetId}
            currency={currency}
          />
        )}

        {activeTab === "shelter" && (
          <ShelterCommand
            pets={pets}
            currency={currency}
            onAddPet={handleAddPet}
            onApplyGrantAllocation={handleApplyGrantAllocation}
            onSelectPetForCheckout={(pet) => setCheckoutPetId(pet.id)}
          />
        )}

        {activeTab === "widget" && (
          <PetFinderWidgetPreview
            pets={pets}
            currency={currency}
            onSelectPetForCheckout={(pet) => setCheckoutPetId(pet.id)}
          />
        )}

        {activeTab === "observatory" && (
          <MlObservatory
            liveBanditPriors={banditPriors}
            onlineEvents={onlineEvents}
          />
        )}
      </main>

      <footer className="border-t border-[#D5E1DC] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 px-4 py-5 text-xs text-[#4A5D57] sm:flex-row sm:items-center sm:px-6">
          <div>
            <strong className="text-[#12201C]">Furward</strong> — Built for{" "}
            <span className="font-semibold text-[#0E4D3B]">PetFinder.my — AI Fur Good</span>{" "}
            (Kaggle Research Hackathon). Open-source MIT License.
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span>Sandbox test checkout &amp; shelter data</span>
            <span>•</span>
            <span>Zero live PetFinder.my scraping</span>
            <span>•</span>
            <button
              type="button"
              onClick={handleResetSandbox}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#D5E1DC] px-2 py-1 font-semibold text-[#12201C] transition-colors hover:border-[#0E4D3B] hover:text-[#0E4D3B]"
            >
              <RotateCcw className="h-3 w-3" />
              Reset Sandbox Demo
            </button>
          </div>
        </div>
      </footer>

      <CoFosterDialog
        pet={checkoutPet}
        archetype={archetype}
        liveBanditPriors={banditPriors}
        squads={squads}
        currency={currency}
        onClose={() => setCheckoutPetId(null)}
        onCompleteDonation={handleCompleteDonation}
      />

      <PassportDialog
        open={passportOpen}
        onClose={() => setPassportOpen(false)}
        records={donationRecords}
        pets={pets}
        currency={currency}
      />
    </div>
  );
}
