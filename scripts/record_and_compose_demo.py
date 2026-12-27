"""
Record genuine 1920x1080 real-browser demo footage of Furward (http://localhost:3000)
synchronized to scripts/_video_tmp/segment_timings.json, then compose final
submission/demo.mp4 (1920x1080, 16:9, 30 FPS, H.264, AAC 48 kHz) with burned-in subtitles.
"""
from __future__ import annotations

import json
import shutil
import subprocess
import time
from pathlib import Path
import imageio_ffmpeg
from playwright.sync_api import Page, sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SUB_DIR = ROOT / "submission"
TMP_DIR = ROOT / "scripts" / "_video_tmp"
VIDEO_DIR = TMP_DIR / "pw_recordings"
VIDEO_DIR.mkdir(parents=True, exist_ok=True)
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()

TIMINGS = json.loads((TMP_DIR / "segment_timings.json").read_text(encoding="utf-8"))
SEG_MAP = {s["id"]: s for s in TIMINGS["segments"]}
TOTAL_SEC = float(TIMINGS["total_duration_sec"])


def install_cursor_ring(page: Page) -> None:
    """Subtle non-intrusive visual cursor spotlight so viewers effortlessly follow live clicks."""
    page.evaluate(
        """() => {
          if (document.getElementById('furward-demo-cursor')) return;
          const ring = document.createElement('div');
          ring.id = 'furward-demo-cursor';
          Object.assign(ring.style, {
            position: 'fixed',
            width: '28px',
            height: '28px',
            borderRadius: '9999px',
            border: '3px solid #E05A1E',
            background: 'rgba(224, 90, 30, 0.16)',
            pointerEvents: 'none',
            zIndex: '999999',
            transform: 'translate(-50%, -50%)',
            left: '-100px',
            top: '-100px',
            transition: 'width 0.12s ease, height 0.12s ease, background 0.12s ease',
            boxShadow: '0 0 0 2px rgba(255,255,255,0.85)'
          });
          document.body.appendChild(ring);
          window.addEventListener('mousemove', (e) => {
            ring.style.left = e.clientX + 'px';
            ring.style.top = e.clientY + 'px';
          }, { passive: true });
          window.addEventListener('mousedown', () => {
            ring.style.width = '20px';
            ring.style.height = '20px';
            ring.style.background = 'rgba(224, 90, 30, 0.38)';
          }, { passive: true });
          window.addEventListener('mouseup', () => {
            ring.style.width = '28px';
            ring.style.height = '28px';
            ring.style.background = 'rgba(224, 90, 30, 0.16)';
          }, { passive: true });
        }"""
    )


def wait_until(t0: float, target_sec: float) -> None:
    rem = target_sec - (time.perf_counter() - t0)
    if rem > 0:
        time.sleep(rem)


def smooth_move_and_click(page: Page, locator, steps: int = 18) -> None:
    locator.scroll_into_view_if_needed()
    box = locator.bounding_box()
    if box:
        cx = box["x"] + box["width"] * 0.5
        cy = box["y"] + box["height"] * 0.5
        page.mouse.move(cx, cy, steps=steps)
        time.sleep(0.18)
    locator.click()


def smooth_scroll(page: Page, target_y: int, steps: int = 24, delay: float = 0.025) -> None:
    cur_y = page.evaluate("() => window.scrollY")
    for i in range(1, steps + 1):
        y = cur_y + (target_y - cur_y) * (i / steps)
        page.evaluate("(yy) => window.scrollTo(0, yy)", y)
        time.sleep(delay)


def set_range_smooth(page: Page, selector: str, start_val: int, end_val: int, steps: int = 12, delay: float = 0.09) -> None:
    el = page.locator(selector).first
    el.scroll_into_view_if_needed()
    box = el.bounding_box()
    if box:
        page.mouse.move(box["x"] + box["width"] * 0.5, box["y"] + box["height"] * 0.5, steps=10)
    for i in range(1, steps + 1):
        val = int(round(start_val + (end_val - start_val) * (i / steps)))
        page.evaluate(
            """([sel, v]) => {
              const input = document.querySelector(sel);
              if (!input) return;
              const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
              setter.call(input, String(v));
              input.dispatchEvent(new Event('input', { bubbles: true }));
              input.dispatchEvent(new Event('change', { bubbles: true }));
            }""",
            [selector, val],
        )
        time.sleep(delay)


def record_browser_demo() -> Path:
    # Clear old recordings
    for old in VIDEO_DIR.glob("*.webm"):
        old.unlink()

    with sync_playwright() as p:
        try:
            browser = p.chromium.launch(channel="chrome", headless=True)
        except Exception:
            browser = p.chromium.launch(channel="msedge", headless=True)

        context = browser.new_context(
            viewport={"width": 1920, "height": 1080},
            record_video_dir=str(VIDEO_DIR),
            record_video_size={"width": 1920, "height": 1080},
            device_scale_factor=1,
        )
        page = context.new_page()
        page.goto("http://localhost:3000", wait_until="networkidle")
        page.evaluate("() => localStorage.clear()")
        page.reload(wait_until="networkidle")
        install_cursor_ring(page)

        # Anchor wall-clock to exact video start
        t0 = time.perf_counter()

        # ---------------- SEGMENT 1: HOOK (0.65s -> 22.78s) ----------------
        s1 = SEG_MAP["seg1_hook"]
        page.mouse.move(420, 290, steps=20)
        wait_until(t0, s1["start"] + 4.0)
        page.mouse.move(1340, 420, steps=24)  # Taro spotlight
        wait_until(t0, s1["start"] + 8.5)
        smooth_scroll(page, 620, steps=28, delay=0.035)  # Show Condo Squads + 12 rescues
        wait_until(t0, s1["start"] + 15.0)
        smooth_scroll(page, 0, steps=24, delay=0.03)
        wait_until(t0, s1["end"] - 0.3)

        # ---------------- SEGMENT 2: CO-FOSTER HUB, CHECKOUT, EN/BM, PASSPORT (22.78s -> 63.23s) ----------------
        s2 = SEG_MAP["seg2_cofoster_hub"]
        # Cue 1: Donor personas re-ranking
        wait_until(t0, s2["cues"][1]["start"] - 0.2)
        smooth_move_and_click(page, page.get_by_role("button", name="Emergency Vet Hero"))
        time.sleep(2.2)
        smooth_move_and_click(page, page.get_by_role("button", name="Senior Kampung Ally"))
        time.sleep(2.0)
        smooth_move_and_click(page, page.get_by_role("button", name="Condo Resident"))

        # Cue 2: Open Taro's Co-Foster dialog
        wait_until(t0, s2["cues"][2]["start"] - 0.4)
        smooth_move_and_click(page, page.get_by_role("button", name="Co-Foster Taro").first)
        time.sleep(1.5)
        # Hover over Bandit AI Pick tier + Select Condo Squad
        page.locator("#condo-squad").select_option("sq-sj")
        time.sleep(1.2)
        page.mouse.move(1180, 420, steps=18)

        # Cue 3: Complete Sandbox Co-Foster checkout & toggle EN/BM appeal
        wait_until(t0, s2["cues"][3]["start"] - 0.2)
        smooth_move_and_click(page, page.locator("dialog[open] button[type='submit']"))
        time.sleep(2.5)
        # Switch appeal to Bahasa MY so viewers clearly see bilingual NLG
        smooth_move_and_click(page, page.locator("dialog[open]").get_by_role("button", name="Bahasa MY"))
        time.sleep(2.6)
        smooth_move_and_click(page, page.locator("dialog[open]").get_by_role("button", name="English"))
        time.sleep(1.8)

        # Cue 4: Highlight Canvas Impact Card, close dialog, open Impact Passport
        wait_until(t0, s2["cues"][4]["start"] - 0.3)
        page.mouse.move(1240, 520, steps=18)  # Point at Canvas Impact Card
        time.sleep(2.4)
        smooth_move_and_click(page, page.locator("dialog[open]").get_by_role("button", name="Return to Hub"))
        time.sleep(0.8)
        smooth_move_and_click(page, page.locator("header button[title*='Passport']"))
        time.sleep(3.8)
        smooth_move_and_click(page, page.locator("dialog[open] button[aria-label='Close impact passport']"))
        wait_until(t0, s2["end"] - 0.3)

        # ---------------- SEGMENT 3: PHOTO UPLIFT LAB (63.23s -> 91.77s) ----------------
        s3 = SEG_MAP["seg3_uplift_lab"]
        smooth_move_and_click(page, page.locator("header nav").get_by_role("button", name="Photo Uplift Lab"))
        time.sleep(1.6)
        install_cursor_ring(page)

        # Cue 2: Drag Before/After split-screen dark-coat enhancer slider dramatically!
        wait_until(t0, s3["cues"][1]["start"] + 1.0)
        set_range_smooth(page, "#split-compare-slider", 52, 15, steps=14, delay=0.07)
        time.sleep(0.5)
        set_range_smooth(page, "#split-compare-slider", 15, 86, steps=18, delay=0.07)
        time.sleep(0.5)
        set_range_smooth(page, "#split-compare-slider", 86, 42, steps=14, delay=0.07)

        # Cue 3: Counterfactual interventions + slider recalculation
        wait_until(t0, s3["cues"][3]["start"] - 0.4)
        set_range_smooth(page, "#photo-count-slider", 5, 2, steps=6, delay=0.14)
        time.sleep(0.6)
        set_range_smooth(page, "#photo-count-slider", 2, 7, steps=8, delay=0.12)
        page.mouse.move(1520, 290, steps=18)  # Highlight Projected Extra Raised
        wait_until(t0, s3["end"] - 0.3)

        # ---------------- SEGMENT 4: SHELTER COMMAND (91.77s -> 122.04s) ----------------
        s4 = SEG_MAP["seg4_shelter_command"]
        smooth_move_and_click(page, page.locator("header nav").get_by_role("button", name="Shelter Command"))
        time.sleep(1.6)
        page.mouse.move(620, 480, steps=18)  # 90d Cash Flow Chart

        # Cue 1: Live Intake Risk Scorer -> Add Nasi
        wait_until(t0, s4["cues"][1]["start"] - 0.2)
        smooth_move_and_click(page, page.get_by_role("button", name="Add Rescue to Roster & Recalculate Forecast"))
        time.sleep(2.2)

        # Cue 2: Prescriptive Corporate Grant Budget Allocator
        wait_until(t0, s4["cues"][2]["start"] - 0.4)
        smooth_scroll(page, 640, steps=22, delay=0.025)
        set_range_smooth(page, "#grant-budget-slider", 1800, 2600, steps=10, delay=0.1)
        time.sleep(1.2)
        smooth_move_and_click(page, page.get_by_role("button", name="Apply RM 2,600 Grant (Sandbox)"))
        time.sleep(2.2)

        # Cue 3: Batch CSV Shelter Roster Scorer
        wait_until(t0, s4["cues"][3]["start"] - 0.4)
        smooth_scroll(page, 1080, steps=20, delay=0.025)
        smooth_move_and_click(page, page.get_by_role("button", name="Load Sample Shelter CSV"))
        time.sleep(2.5)
        smooth_scroll(page, 1260, steps=14, delay=0.025)
        wait_until(t0, s4["end"] - 0.3)

        # ---------------- SEGMENT 5: PETFINDER WIDGET & LIVE /api/score (122.04s -> 136.88s) ----------------
        s5 = SEG_MAP["seg5_widget_api"]
        smooth_scroll(page, 0, steps=10, delay=0.015)
        smooth_move_and_click(page, page.locator("header nav").get_by_role("button", name="PetFinder Widget"))
        time.sleep(1.8)
        smooth_move_and_click(page, page.get_by_role("button", name="Mode: Expanded"))
        time.sleep(1.4)
        smooth_move_and_click(page, page.get_by_role("button", name="Mode: Compact"))
        time.sleep(1.0)

        # Cue 1: Live POST /api/score Edge REST API test
        wait_until(t0, s5["cues"][1]["start"] - 0.6)
        smooth_scroll(page, 560, steps=18, delay=0.025)
        smooth_move_and_click(page, page.locator("button:has-text('Test POST /api/score')"))
        time.sleep(2.2)
        page.mouse.move(1300, 620, steps=16)
        wait_until(t0, s5["end"] - 0.3)

        # ---------------- SEGMENT 6: ML OBSERVATORY, PARETO, EQUITY & OUTRO (136.88s -> 169.40s) ----------------
        s6 = SEG_MAP["seg6_observatory_outro"]
        smooth_scroll(page, 0, steps=10, delay=0.015)
        smooth_move_and_click(page, page.locator("header nav").get_by_role("button", name="ML & Economics"))
        time.sleep(2.4)
        page.mouse.move(1280, 430, steps=18)  # Live Online Bandit Posterior events

        # Cue 1: Interactive MAU Cost Simulator
        wait_until(t0, s6["cues"][1]["start"] - 0.3)
        smooth_scroll(page, 560, steps=20, delay=0.025)
        set_range_smooth(page, "#mau-slider", 25000, 85000, steps=14, delay=0.09)
        time.sleep(1.8)

        # Cue 2: 5-Fold CV Pareto Table + Visibility-Equity Subgroup Bias Audit
        wait_until(t0, s6["cues"][2]["start"] - 0.3)
        smooth_scroll(page, 1340, steps=24, delay=0.025)
        page.mouse.move(1260, 520, steps=18)
        time.sleep(3.5)

        # Cue 3: Clean Closing on Furward Brand Hero
        wait_until(t0, s6["cues"][3]["start"] - 0.2)
        smooth_scroll(page, 0, steps=10, delay=0.015)
        smooth_move_and_click(page, page.locator("header nav").get_by_role("button", name="Co-Foster Hub"))
        page.mouse.move(-100, -100)  # Hide cursor ring cleanly for outro
        wait_until(t0, TOTAL_SEC + 0.5)

        video_path = Path(page.video.path())
        context.close()
        browser.close()

    elapsed = time.perf_counter() - t0
    print(f"Recorded live browser WebM: {video_path} (wall duration={elapsed:.2f}s)")
    return video_path


def compose_final_mp4(raw_webm: Path) -> Path:
    out_mp4 = SUB_DIR / "demo.mp4"
    audio_wav = TMP_DIR / "master_audio.wav"
    # Copy subtitles next to cwd with simple relative path to avoid Windows drive-colon escaping issues in ffmpeg subtitles filter
    local_srt = TMP_DIR / "burn.srt"
    shutil.copyfile(SUB_DIR / "subtitles.srt", local_srt)

    # ASS alpha: 00=opaque, FF=transparent -> &H2612201C = 85% opaque dark canopy pill for 12:1 contrast on light UI
    style = (
        "FontName=Arial,FontSize=11,Bold=1,PrimaryColour=&H00FFFFFF,"
        "OutlineColour=&H2612201C,BackColour=&H2612201C,BorderStyle=4,"
        "Outline=0,Shadow=0,MarginV=16,MarginL=90,MarginR=90,Alignment=2"
    )
    rel_srt = local_srt.relative_to(ROOT).as_posix()

    cmd = [
        FFMPEG, "-y",
        "-i", str(raw_webm),
        "-i", str(audio_wav),
        "-vf", f"scale=1920:1080:flags=lanczos,setsar=1,fps=30,subtitles='{rel_srt}':force_style='{style}'",
        "-map", "0:v:0",
        "-map", "1:a:0",
        "-c:v", "libx264",
        "-preset", "medium",
        "-crf", "18",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-b:a", "192k",
        "-ar", "48000",
        "-ac", "2",
        "-movflags", "+faststart",
        "-t", f"{TOTAL_SEC:.2f}",
        str(out_mp4),
    ]
    print("Running FFmpeg compose:", " ".join(cmd))
    subprocess.run(cmd, cwd=str(ROOT), check=True)
    print(f"Composed final MP4: {out_mp4} ({out_mp4.stat().st_size / (1024 * 1024):.2f} MB)")
    return out_mp4


if __name__ == "__main__":
    import sys
    if "--recompose" in sys.argv:
        webm = sorted(VIDEO_DIR.glob("*.webm"))[-1]
        print(f"Recomposing from existing real-browser recording: {webm}")
    else:
        webm = record_browser_demo()
    compose_final_mp4(webm)
