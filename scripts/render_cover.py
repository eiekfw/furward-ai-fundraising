"""
Render a standalone, bespoke 1920x1080 (16:9) brand cover image (submission/cover.png)
matching Furward's Tropical Sanctuary Civic Ledger visual identity — NOT a video screenshot.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SUB_DIR = ROOT / "submission"
SUB_DIR.mkdir(parents=True, exist_ok=True)
COVER_OUT = SUB_DIR / "cover.png"

COVER_HTML = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1920px;
    height: 1080px;
    overflow: hidden;
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
    background: #0E4D3B;
    color: #FFFFFF;
    position: relative;
  }
  .grid-bg {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(to right, rgba(255,255,255,0.055) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(255,255,255,0.055) 1px, transparent 1px);
    background-size: 96px 96px;
  }
  .glow-warm {
    position: absolute;
    right: -120px;
    top: -120px;
    width: 820px;
    height: 820px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(224,90,30,0.28) 0%, rgba(14,77,59,0) 70%);
  }
  .canvas {
    position: relative;
    z-index: 2;
    width: 100%;
    height: 100%;
    padding: 76px 88px;
    display: grid;
    grid-template-columns: 1.08fr 0.92fr;
    gap: 64px;
    align-items: center;
  }
  .brand-row {
    display: inline-flex;
    align-items: center;
    gap: 18px;
    margin-bottom: 34px;
  }
  .paw-badge {
    width: 68px;
    height: 68px;
    border-radius: 20px;
    background: #E05A1E;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 14px 32px rgba(0,0,0,0.25);
  }
  .brand-name {
    font-size: 46px;
    font-weight: 800;
    letter-spacing: -0.03em;
  }
  .hackathon-pill {
    margin-left: 8px;
    padding: 10px 18px;
    border-radius: 999px;
    background: rgba(255,255,255,0.13);
    border: 1px solid rgba(255,255,255,0.25);
    font-size: 20px;
    font-weight: 700;
    color: #FDBA74;
  }
  h1 {
    font-size: 72px;
    font-weight: 800;
    line-height: 1.07;
    letter-spacing: -0.03em;
    margin-bottom: 28px;
  }
  h1 .serif-accent {
    font-family: 'Fraunces', Georgia, serif;
    font-weight: 700;
    color: #FDBA74;
  }
  .subtitle {
    font-size: 28px;
    line-height: 1.48;
    color: rgba(247,249,248,0.88);
    max-width: 820px;
    margin-bottom: 44px;
  }
  .metrics-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 20px;
    margin-bottom: 38px;
  }
  .metric-card {
    background: rgba(247,249,248,0.10);
    border: 1px solid rgba(255,255,255,0.20);
    border-radius: 22px;
    padding: 24px 26px;
    backdrop-filter: blur(6px);
  }
  .metric-val {
    font-size: 42px;
    font-weight: 800;
    color: #FFFFFF;
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
  }
  .metric-val.orange { color: #FDBA74; }
  .metric-label {
    margin-top: 6px;
    font-size: 18px;
    font-weight: 600;
    color: rgba(255,255,255,0.78);
  }
  .footer-tags {
    display: flex;
    gap: 14px;
    flex-wrap: wrap;
  }
  .tag {
    padding: 10px 18px;
    border-radius: 12px;
    background: #09382B;
    border: 1px solid rgba(134,239,172,0.3);
    font-size: 18px;
    font-weight: 700;
    color: #A7F3D0;
  }
  /* Right Visual Collage: Authentic Rescue Sanctuary Showcase */
  .visual-stage {
    position: relative;
    height: 928px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 24px;
  }
  .hero-sheet {
    background: #F7F9F8;
    color: #12201C;
    border-radius: 30px;
    padding: 24px;
    box-shadow: 0 30px 70px rgba(0,0,0,0.35);
  }
  .photo-main {
    position: relative;
    border-radius: 20px;
    overflow: hidden;
    height: 410px;
  }
  .photo-main img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .risk-chip {
    position: absolute;
    left: 20px;
    top: 20px;
    background: #E05A1E;
    color: #FFFFFF;
    padding: 10px 18px;
    border-radius: 12px;
    font-size: 20px;
    font-weight: 800;
  }
  .paw-chip {
    position: absolute;
    right: 20px;
    bottom: 20px;
    background: rgba(18,32,28,0.88);
    color: #FFFFFF;
    padding: 9px 16px;
    border-radius: 12px;
    font-size: 18px;
    font-weight: 700;
  }
  .sheet-meta {
    margin-top: 20px;
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
  }
  .pet-title {
    font-family: 'Fraunces', Georgia, serif;
    font-size: 40px;
    font-weight: 700;
    color: #12201C;
  }
  .pet-sub {
    font-size: 19px;
    color: #4A5D57;
    font-weight: 600;
    margin-top: 4px;
  }
  .bar-track {
    margin-top: 16px;
    height: 16px;
    border-radius: 999px;
    background: #D5E1DC;
    overflow: hidden;
  }
  .bar-fill {
    width: 68%;
    height: 100%;
    border-radius: 999px;
    background: linear-gradient(90deg, #0E4D3B, #E05A1E);
  }
  .mini-trio {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 18px;
  }
  .mini-card {
    background: #FFFFFF;
    border-radius: 22px;
    padding: 12px;
    box-shadow: 0 18px 40px rgba(0,0,0,0.22);
    color: #12201C;
  }
  .mini-card img {
    width: 100%;
    height: 150px;
    border-radius: 14px;
    object-fit: cover;
  }
  .mini-caption {
    margin-top: 10px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 4px;
  }
  .mini-name {
    font-family: 'Fraunces', Georgia, serif;
    font-size: 22px;
    font-weight: 700;
  }
  .mini-tag {
    font-size: 14px;
    font-weight: 800;
    color: #0E4D3B;
    background: #EAF2EE;
    padding: 4px 10px;
    border-radius: 8px;
  }
</style>
</head>
<body>
  <div class="grid-bg"></div>
  <div class="glow-warm"></div>
  <div class="canvas">
    <div>
      <div class="brand-row">
        <div class="paw-badge">
          <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="20" cy="16" r="2"/>
            <path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z"/>
          </svg>
        </div>
        <span class="brand-name">Furward</span>
        <span class="hackathon-pill">PetFinder.my × Kaggle • AI Fur Good</span>
      </div>

      <h1>
        Fund the rescues<br/>
        everyone else <span class="serif-accent">scrolls past.</span>
      </h1>

      <p class="subtitle">
        Zero-GPU predictive fundraising &amp; virtual co-foster OS turning Malaysia’s overlooked senior, dark-coated &amp; Kampung rescues into milestone-funded priorities.
      </p>

      <div class="metrics-grid">
        <div class="metric-card">
          <div class="metric-val">45.4 KB</div>
          <div class="metric-label">Zero-GPU Edge GBDT</div>
        </div>
        <div class="metric-card">
          <div class="metric-val orange">$0.24</div>
          <div class="metric-label">Cost / 1,000 MAU</div>
        </div>
        <div class="metric-card">
          <div class="metric-val">+18.4%</div>
          <div class="metric-label">Bandit Donation Lift</div>
        </div>
      </div>

      <div class="footer-tags">
        <span class="tag">ROC-AUC 0.7758 (5-Fold 0.7843)</span>
        <span class="tag">Browser Canvas Photo Enhancer</span>
        <span class="tag">90-Day Shelter Cash-Flow &amp; ROI Optimizer</span>
        <span class="tag">MIT Open Source</span>
      </div>
    </div>

    <div class="visual-stage">
      <div class="hero-sheet">
        <div class="photo-main">
          <img src="http://localhost:3000/pets/kopi.jpg" alt="Kopi" />
          <div class="risk-chip">ML Long-Stay Risk • 74%</div>
          <div class="paw-chip">2x Community Match Active</div>
        </div>
        <div class="sheet-meta">
          <div>
            <div class="pet-title">Kopi — Kampung Senior</div>
            <div class="pet-sub">Pawsitive Haven Selangor • Orthopedic &amp; Senior Care Ledger</div>
          </div>
          <div style="text-align:right;white-space:nowrap;margin-left:16px;">
            <div style="font-size:26px;font-weight:800;color:#0E4D3B;">RM 390 / RM 860</div>
            <div style="font-size:16px;font-weight:700;color:#E05A1E;">AI Bandit Pick: RM 45</div>
          </div>
        </div>
        <div class="bar-track"><div class="bar-fill"></div></div>
      </div>

      <div class="mini-trio">
        <div class="mini-card">
          <img src="http://localhost:3000/pets/oyen.jpg" alt="Oyen" />
          <div class="mini-caption">
            <span class="mini-name">Oyen</span>
            <span class="mini-tag">Co-Foster</span>
          </div>
        </div>
        <div class="mini-card">
          <img src="http://localhost:3000/pets/cendol.jpg" alt="Cendol" />
          <div class="mini-caption">
            <span class="mini-name">Cendol</span>
            <span class="mini-tag">Physio</span>
          </div>
        </div>
        <div class="mini-card">
          <img src="http://localhost:3000/pets/laksa.jpg" alt="Laksa" />
          <div class="mini-caption">
            <span class="mini-name">Laksa</span>
            <span class="mini-tag">Spay Fund</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>
"""

def main() -> None:
    tmp_html = ROOT / "scripts" / "_video_tmp" / "cover.html"
    tmp_html.parent.mkdir(parents=True, exist_ok=True)
    tmp_html.write_text(COVER_HTML, encoding="utf-8")

    with sync_playwright() as p:
        try:
            browser = p.chromium.launch(channel="chrome")
        except Exception:
            browser = p.chromium.launch(channel="msedge")
        page = browser.new_page(viewport={"width": 1920, "height": 1080}, device_scale_factor=1)
        page.set_content(COVER_HTML, wait_until="networkidle")
        page.wait_for_timeout(800)
        page.screenshot(path=str(COVER_OUT), full_page=False)
        browser.close()
    print(f"Rendered standalone 1920x1080 cover: {COVER_OUT} ({COVER_OUT.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
