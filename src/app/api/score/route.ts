import { NextResponse } from "next/server";
import {
  type DonorArchetype,
  MODEL_ARTIFACTS,
  explainLongStayRisk,
  predictLongStayRisk,
  recommendAskTier,
} from "@/lib/mlEngine";

interface ScoreRequestBody {
  species?: "Dog" | "Cat";
  age_months?: number;
  is_mixed_breed?: boolean | number;
  is_dark_coat?: boolean | number;
  maturity_size?: number;
  fur_length?: number;
  vaccinated?: boolean | number;
  dewormed?: boolean | number;
  sterilized?: boolean | number;
  health_severity?: number;
  fee_myr?: number;
  photo_count?: number;
  desc_word_count?: number;
  has_video?: boolean | number;
  pawpularity_est?: number;
  remaining_gap_myr?: number;
  donor_archetype?: DonorArchetype;
}

const VALID_ARCHETYPES: DonorArchetype[] = [
  "condo_micro_feeder",
  "emergency_vet_hero",
  "senior_kampung_ally",
  "monthly_co_foster",
];

export async function GET() {
  return NextResponse.json({
    service: "Furward Edge ML Scoring API",
    version: MODEL_ARTIFACTS.schema_version,
    license: MODEL_ARTIFACTS.license,
    zeroGpu: true,
    liveScrapingUsed: false,
    usage: "POST JSON pet attributes to /api/score to compute long-stay risk, expected care cost, SHAP-style attributions, and optimal micro-sponsorship tier.",
    exampleRequest: {
      species: "Dog",
      age_months: 84,
      is_mixed_breed: true,
      is_dark_coat: true,
      vaccinated: true,
      sterilized: false,
      health_severity: 1,
      photo_count: 2,
      pawpularity_est: 31,
      remaining_gap_myr: 470,
      donor_archetype: "condo_micro_feeder",
    },
  });
}

export async function POST(request: Request) {
  const t0 = performance.now();
  try {
    const body = (await request.json()) as ScoreRequestBody;
    const isDog = (body.species ?? "Dog") === "Dog" ? 1 : 0;
    const age = Math.max(0, Math.min(180, Number(body.age_months ?? 48)));
    const mixed = body.is_mixed_breed ? 1 : 0;
    const dark = body.is_dark_coat ? 1 : 0;
    const size = Math.max(1, Math.min(4, Number(body.maturity_size ?? (isDog ? 3 : 2))));
    const fur = Math.max(1, Math.min(3, Number(body.fur_length ?? 1)));
    const vacc = body.vaccinated ? 1 : 0;
    const deworm = body.dewormed ?? body.vaccinated ? 1 : 0;
    const ster = body.sterilized ? 1 : 0;
    const health = Math.max(0, Math.min(2, Number(body.health_severity ?? 1)));
    const fee = Math.max(0, Math.min(1000, Number(body.fee_myr ?? 0)));
    const photos = Math.max(0, Math.min(20, Number(body.photo_count ?? 2)));
    const words = Math.max(5, Math.min(300, Number(body.desc_word_count ?? 45)));
    const video = body.has_video ? 1 : 0;
    const paw = Math.max(5, Math.min(99, Number(body.pawpularity_est ?? 36)));

    const vec = [
      isDog,
      age,
      mixed,
      dark,
      size,
      fur,
      vacc,
      deworm,
      ster,
      health,
      fee,
      photos,
      words,
      video,
      paw,
    ];

    const pred = predictLongStayRisk(vec);
    const attributions = explainLongStayRisk(vec, 4);
    const archetype = VALID_ARCHETYPES.includes(body.donor_archetype as DonorArchetype)
      ? (body.donor_archetype as DonorArchetype)
      : "condo_micro_feeder";
    const gap = Math.max(50, Number(body.remaining_gap_myr ?? pred.projected90dCostMyr));
    const ask = recommendAskTier(archetype, gap, pred.longStayProb);

    const serverLatencyMs = Math.max(0.1, +(performance.now() - t0).toFixed(2));

    return NextResponse.json({
      ok: true,
      modelVersion: MODEL_ARTIFACTS.schema_version,
      serverLatencyMs,
      prediction: {
        longStayProb: pred.longStayProb,
        longStayPct: Math.round(pred.longStayProb * 100),
        expectedStayDays: pred.expectedDays,
        projected90dCostMyr: pred.projected90dCostMyr,
        urgencyTier: pred.urgencyTier,
      },
      topAttributions: attributions,
      banditRecommendation: {
        archetype,
        recommendedTierMyr: ask.recommendedTier,
        reason: ask.reason,
      },
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload for /api/score." },
      { status: 400 }
    );
  }
}
