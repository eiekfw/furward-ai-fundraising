import { type ShelterPet, explainLongStayRisk } from "./mlEngine";

export type AppealLanguage = "en" | "bm";
export type AppealChannel = "whatsapp" | "instagram";

/**
 * Zero-API Deterministic Structured Data-to-Narrative Engine ($0.00 LLM cost).
 * Transforms Model A risk attributions + transparent MYR shelter care ledger
 * into ready-to-paste English & Bahasa Malaysia (BM) appeals for volunteers.
 */
export function generateBilingualAppeal(
  pet: ShelterPet,
  lang: AppealLanguage,
  channel: AppealChannel
): string {
  const remaining = Math.max(pet.goal_myr - pet.raised_myr, 0);
  const pct = Math.min(100, Math.round((pet.raised_myr / Math.max(pet.goal_myr, 1)) * 100));
  const riskPct = Math.round(pet.ml_long_stay_prob * 100);
  const nextItem =
    pet.care_breakdown.find((c) => !c.funded)?.item ?? pet.milestone_title;
  const topDriver = explainLongStayRisk(pet.adoption_vec, 1)[0]?.label ?? "Extended shelter stay";
  const years = Math.floor(pet.age_months / 12);
  const ageTextEn = years > 0 ? `${years}-year-old` : `${pet.age_months}-month-old`;
  const ageTextBm = years > 0 ? `berumur ${years} tahun` : `berumur ${pet.age_months} bulan`;

  if (lang === "bm") {
    if (channel === "whatsapp") {
      return [
        `*[Bantuan Dana Haiwan • ${pet.shelter}, ${pet.state}]*`,
        `Kenali *${pet.name}* (${pet.breed}, ${ageTextBm}) yang telah menunggu *${pet.days_in_shelter} hari* di pusat perlindungan.`,
        ``,
        `Analisis AI Furward menunjukkan risiko *${riskPct}%* ${pet.name} akan terus menunggu melebihi 100 hari (faktor utama: ${topDriver}).`,
        `Fokus rawatan segera: *${nextItem}*`,
        `Kemajuan dana: *RM ${pet.raised_myr} / RM ${pet.goal_myr}* (${pct}% — baki RM ${remaining})`,
        pet.match_multiplier > 1
          ? `Tawaran Padanan 2x Aktif: Sumbangan RM 15 atau RM 45 anda digandakan serta-merta!`
          : `Setiap RM 15 membantu menampung 3 hari makanan berkhasiat ${pet.name}.`,
        ``,
        `Tak boleh bela haiwan di kondo? Jom jadi *Penjaga Bersama (Co-Foster)* hari ini melalui Furward x PetFinder.my!`,
      ].join("\n");
    }
    return [
      `Jangan biarkan ${pet.name} terus terpinggir di pusat perlindungan. 🐾`,
      ``,
      `${pet.name} (${pet.breed}, ${ageTextBm}) sudah ${pet.days_in_shelter} hari menunggu di ${pet.shelter}, ${pet.state}. Model ML Furward mengesan risiko ${riskPct}% tempoh tinggal melebihi 100 hari — namun dengan tajaan mikro serendah RM 15, kita boleh lengkapkan "${pet.milestone_title}" (baki RM ${remaining}).`,
      ``,
      `Tinggal di kondominium & tak dapat bela haiwan? Anda masih boleh bantu sebagai Virtual Co-Foster dengan rekod kos perubatan yang telus!`,
      `#FurwardMY #PetFinderMY #AIFurGood #AdoptDontShopMalaysia #BantuHaiwanTerbiar`,
    ].join("\n");
  }

  if (channel === "whatsapp") {
    return [
      `*[Urgent Co-Foster Appeal • ${pet.shelter}, ${pet.state}]*`,
      `Meet *${pet.name}*, a ${ageTextEn} ${pet.breed} who has waited *${pet.days_in_shelter} days* in kennel care.`,
      ``,
      `Furward's on-device ML model flags a *${riskPct}%* risk of a >100-day stay (key factor: ${topDriver}).`,
      `Next verified milestone: *${nextItem}*`,
      `Progress: *RM ${pet.raised_myr} / RM ${pet.goal_myr}* (${pct}% funded — RM ${remaining} needed)`,
      pet.match_multiplier > 1
        ? `2x Community Match active: Your RM 15 or RM 45 gift doubles instantly!`
        : `Even RM 15 covers 3 days of nutritious shelter meals.`,
      ``,
      `Can't adopt in a condo? Become ${pet.name}'s Virtual Co-Foster via Furward x PetFinder.my!`,
    ].join("\n");
  }

  return [
    `Most people scroll past ${pet.name} — let's change that today.`,
    ``,
    `${pet.name} (${ageTextEn} ${pet.breed}) has waited ${pet.days_in_shelter} days at ${pet.shelter}, ${pet.state}. Furward's predictive fundraising model estimates a ${riskPct}% chance of staying >100 days, yet just RM ${remaining} remains to unlock "${pet.milestone_title}".`,
    ``,
    `Living in a pet-free condo? Co-foster ${pet.name} from RM 15 with a transparent vet ledger and download your shareable Impact Card.`,
    `#Furward #PetFinderMY #AIFurGood #MalaysiaAnimalRescue #VirtualCoFoster`,
  ].join("\n");
}
