import type { ShelterPet } from "./mlEngine";

/**
 * Generates a high-resolution (1080x1350 Instagram/WhatsApp Story) PNG Rescue Impact Card
 * purely on client-side HTML5 Canvas — zero server rendering cost.
 */
export async function renderImpactCardDataUrl(params: {
  pet: ShelterPet;
  donorName: string;
  amountMyr: number;
  matchedAmountMyr: number;
  newRaisedMyr: number;
}): Promise<string> {
  const { pet, donorName, amountMyr, matchedAmountMyr, newRaisedMyr } = params;
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");

  // Canopy deep green sanctuary card background
  ctx.fillStyle = "#0E4D3B";
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural grid lines
  ctx.strokeStyle = "rgba(255,255,255,0.06)";
  ctx.lineWidth = 1;
  for (let x = 72; x < W; x += 108) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }

  // White inner sanctuary ledger sheet
  const pad = 56;
  ctx.fillStyle = "#F7F9F8";
  roundRect(ctx, pad, pad, W - pad * 2, H - pad * 2, 28);
  ctx.fill();

  // Top Brand Bar
  ctx.fillStyle = "#0E4D3B";
  ctx.font = "700 32px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText("Furward", pad + 44, pad + 72);

  ctx.fillStyle = "#4A5D57";
  ctx.font = "500 22px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText("AI Fur Good • Condo Co-Foster Impact Receipt", pad + 190, pad + 70);

  // Pet photo framed cleanly
  const imgX = pad + 44;
  const imgY = pad + 112;
  const imgW = W - (pad + 44) * 2;
  const imgH = 540;
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = "anonymous";
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("img failed"));
      el.src = pet.image;
    });
    ctx.save();
    roundRect(ctx, imgX, imgY, imgW, imgH, 20);
    ctx.clip();
    const scale = Math.max(imgW / img.width, imgH / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, imgX + (imgW - dw) / 2, imgY + (imgH - dh) / 2, dw, dh);
    ctx.restore();
  } catch {
    ctx.fillStyle = "#D5E1DC";
    roundRect(ctx, imgX, imgY, imgW, imgH, 20);
    ctx.fill();
  }

  // Urgency ribbon pill over bottom-left of image
  ctx.fillStyle = "rgba(14, 77, 59, 0.92)";
  roundRect(ctx, imgX + 20, imgY + imgH - 68, 360, 48, 24);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "600 22px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText(
    `ML Long-Stay Risk: ${Math.round(pet.ml_long_stay_prob * 100)}%`,
    imgX + 42,
    imgY + imgH - 36
  );

  // Rescue Name & Shelter
  const textY = imgY + imgH + 74;
  ctx.fillStyle = "#12201C";
  ctx.font = "700 54px Georgia, serif";
  ctx.fillText(`I co-fostered ${pet.name}`, imgX, textY);

  ctx.fillStyle = "#4A5D57";
  ctx.font = "500 26px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText(`${pet.breed} • ${pet.shelter}, ${pet.state}`, imgX, textY + 46);

  // Impact Highlight Box
  const boxY = textY + 86;
  ctx.fillStyle = "#EAF2EE";
  roundRect(ctx, imgX, boxY, imgW, 190, 20);
  ctx.fill();

  ctx.fillStyle = "#0E4D3B";
  ctx.font = "600 22px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText("CO-FOSTER CONTRIBUTION (SANDBOX VERIFIED)", imgX + 32, boxY + 46);

  ctx.fillStyle = "#E05A1E";
  ctx.font = "800 56px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText(`RM ${matchedAmountMyr}`, imgX + 32, boxY + 118);

  ctx.fillStyle = "#12201C";
  ctx.font = "500 24px 'Plus Jakarta Sans', system-ui, sans-serif";
  const matchNote =
    matchedAmountMyr > amountMyr
      ? `RM ${amountMyr} by ${donorName || "Condo Co-Foster"} × 2x Community Match`
      : `Sponsored by ${donorName || "Condo Co-Foster"}`;
  ctx.fillText(matchNote, imgX + 32, boxY + 160);

  // Milestone Progress Bar
  const progY = boxY + 236;
  const pct = Math.min(1, newRaisedMyr / Math.max(pet.goal_myr, 1));
  ctx.fillStyle = "#12201C";
  ctx.font = "600 24px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText(`Milestone: ${pet.milestone_title}`, imgX, progY);

  ctx.fillStyle = "#D5E1DC";
  roundRect(ctx, imgX, progY + 20, imgW, 24, 12);
  ctx.fill();

  ctx.fillStyle = "#0E4D3B";
  roundRect(ctx, imgX, progY + 20, Math.max(24, imgW * pct), 24, 12);
  ctx.fill();

  ctx.fillStyle = "#4A5D57";
  ctx.font = "600 24px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText(
    `RM ${newRaisedMyr.toLocaleString()} raised of RM ${pet.goal_myr.toLocaleString()} (${Math.round(pct * 100)}%)`,
    imgX,
    progY + 80
  );

  // Footer CTA
  ctx.fillStyle = "#4A5D57";
  ctx.font = "500 21px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText(
    "Can't adopt in a condo? Co-fund an overlooked rescue at Furward × PetFinder.my",
    imgX,
    H - pad - 40
  );

  return canvas.toDataURL("image/png");
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
