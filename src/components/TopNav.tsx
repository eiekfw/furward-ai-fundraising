"use client";

import {
  BarChart3,
  Building2,
  Code2,
  HeartHandshake,
  PawPrint,
  Sparkles,
} from "lucide-react";
import { formatCurrency } from "@/lib/mlEngine";

export type WorkspaceTab =
  | "hub"
  | "uplift"
  | "shelter"
  | "widget"
  | "observatory";

interface TopNavProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  currency: "MYR" | "USD";
  onToggleCurrency: () => void;
  sessionDonatedMyr: number;
  sessionDonationsCount: number;
  onOpenPassport: () => void;
}

const TABS: { id: WorkspaceTab; label: string; shortLabel: string; icon: typeof HeartHandshake }[] = [
  { id: "hub", label: "Co-Foster Hub", shortLabel: "Hub", icon: HeartHandshake },
  { id: "uplift", label: "Photo Uplift Lab", shortLabel: "Uplift", icon: Sparkles },
  { id: "shelter", label: "Shelter Command", shortLabel: "Shelter", icon: Building2 },
  { id: "widget", label: "PetFinder Widget", shortLabel: "Widget", icon: Code2 },
  { id: "observatory", label: "ML & Economics", shortLabel: "ML Lab", icon: BarChart3 },
];

export function TopNav({
  activeTab,
  onSelectTab,
  currency,
  onToggleCurrency,
  sessionDonatedMyr,
  sessionDonationsCount,
  onOpenPassport,
}: TopNavProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#D5E1DC] bg-[#F7F9F8]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand Identity */}
        <button
          type="button"
          onClick={() => onSelectTab("hub")}
          className="group flex cursor-pointer items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E4D3B]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0E4D3B] text-white transition-colors group-hover:bg-[#09382B]">
            <PawPrint className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-extrabold tracking-tight text-[#12201C]">
                Furward
              </span>
              <span className="hidden rounded-md bg-[#EAF2EE] px-1.5 py-0.5 text-[11px] font-semibold text-[#0E4D3B] sm:inline-block">
                AI Fur Good
              </span>
            </div>
            <p className="hidden text-xs text-[#4A5D57] md:block">
              Predictive Fundraising OS for PetFinder.my
            </p>
          </div>
        </button>

        {/* Primary Workspace Navigation */}
        <nav aria-label="Primary workspaces" className="hidden items-center gap-1 lg:flex">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                aria-current={active ? "page" : undefined}
                className={`flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E4D3B] ${
                  active
                    ? "bg-[#0E4D3B] text-white"
                    : "text-[#4A5D57] hover:bg-[#EAF2EE] hover:text-[#12201C]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Session Impact + Currency Switch */}
        <div className="flex shrink-0 items-center gap-2">
          {sessionDonationsCount > 0 && (
            <button
              type="button"
              onClick={onOpenPassport}
              title="Open My Condo Co-Foster Impact Passport"
              className="hidden cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#0E4D3B]/30 bg-[#EAF2EE] px-2.5 py-1.5 text-xs font-semibold text-[#0E4D3B] tabular-nums transition-colors hover:bg-[#0E4D3B] hover:text-white sm:flex"
              aria-live="polite"
            >
              <span>Passport:</span>
              <span className="font-bold">
                {formatCurrency(sessionDonatedMyr, currency)}
              </span>
              <span className="rounded bg-[#0E4D3B] px-1.5 py-0.5 text-[10px] text-white">
                {sessionDonationsCount}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleCurrency}
            title="Switch currency display between Malaysian Ringgit (MYR) and US Dollar (USD)"
            className="flex cursor-pointer items-center gap-1 rounded-lg border border-[#D5E1DC] bg-white px-2.5 py-1.5 text-xs font-bold text-[#12201C] transition-colors hover:border-[#0E4D3B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E4D3B]"
          >
            <span className={currency === "MYR" ? "text-[#0E4D3B]" : "text-[#4A5D57]"}>
              MYR
            </span>
            <span className="text-[#D5E1DC]">/</span>
            <span className={currency === "USD" ? "text-[#0E4D3B]" : "text-[#4A5D57]"}>
              USD
            </span>
          </button>
        </div>
      </div>

      {/* Responsive Mobile/Tablet Tab Rail */}
      <nav
        aria-label="Mobile workspaces"
        className="grid grid-cols-5 gap-1 border-t border-[#D5E1DC]/70 bg-white px-2 py-1.5 lg:hidden"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              aria-current={active ? "page" : undefined}
              className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1.5 text-[11px] font-semibold transition-colors ${
                active
                  ? "bg-[#0E4D3B] text-white"
                  : "text-[#4A5D57] hover:bg-[#EAF2EE]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="truncate">{tab.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}
