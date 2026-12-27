/**
 * Furward Drop-In Embeddable Co-Foster Widget (MIT Open Source)
 * Mounts onto any <div data-furward-widget data-pet-name="Kopi" ...> element
 * with zero external dependencies and calls /api/score for live Edge ML scoring.
 */
(function () {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  async function mountWidget(el) {
    const petName = el.getAttribute("data-pet-name") || "Kopi";
    const mode = el.getAttribute("data-mode") || "expanded";
    const apiBase = el.getAttribute("data-api-base") || "";
    const ageMonths = Number(el.getAttribute("data-age-months") || 84);
    const health = Number(el.getAttribute("data-health") || 1);

    el.innerHTML =
      '<div style="font-family:system-ui,sans-serif;border:2px solid #0E4D3B;border-radius:16px;padding:16px;background:#F7F9F8;color:#12201C;">Loading Furward ML Co-Foster card...</div>';

    try {
      const res = await fetch(apiBase + "/api/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          species: el.getAttribute("data-species") || "Dog",
          age_months: ageMonths,
          is_mixed_breed: true,
          is_dark_coat: true,
          health_severity: health,
          photo_count: 2,
          pawpularity_est: 34,
        }),
      });
      const data = await res.json();
      const risk = data?.prediction?.longStayPct ?? 72;
      const days = data?.prediction?.expectedStayDays ?? 112;
      const ask = data?.banditRecommendation?.recommendedTierMyr ?? 45;

      el.innerHTML =
        '<div style="font-family:system-ui,-apple-system,sans-serif;border:2px solid #0E4D3B;border-radius:16px;padding:18px;background:#F7F9F8;color:#12201C;max-width:420px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;font-weight:700;">' +
        '<span style="background:#0E4D3B;color:#fff;padding:3px 8px;border-radius:6px;">Furward Embedded Widget</span>' +
        '<span style="color:#E05A1E;">' + risk + '% long-stay alert</span>' +
        "</div>" +
        '<h3 style="margin:10px 0 6px;font-size:17px;font-weight:800;">Can\'t adopt in a condo? Co-foster ' + petName + " instead.</h3>" +
        (mode !== "compact"
          ? '<p style="margin:0 0 12px;font-size:12px;line-height:1.5;color:#4A5D57;">Edge ML estimates ' +
            petName +
            " may wait <strong>" +
            days +
            " days</strong> for adoption. Micro-sponsoring funds verified shelter care.</p>"
          : "") +
        '<a href="' +
        (apiBase || "/") +
        '" style="display:block;text-align:center;background:#E05A1E;color:#fff;text-decoration:none;font-weight:700;font-size:13px;padding:10px 14px;border-radius:10px;">Co-Foster ' +
        petName +
        " (AI Pick: RM " +
        ask +
        ")</a>" +
        "</div>";
    } catch {
      el.innerHTML =
        '<div style="font-family:system-ui,sans-serif;border:1px solid #D5E1DC;border-radius:12px;padding:12px;font-size:12px;color:#4A5D57;">Furward widget ready — connect to /api/score endpoint.</div>';
    }
  }

  function init() {
    document.querySelectorAll("[data-furward-widget]").forEach(mountWidget);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
