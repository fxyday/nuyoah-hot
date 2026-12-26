# CRAFT WeChat Video Production SOP — V25 Golden Standard (LOCKED)

> Authoritative Obsidian Master Docs (synced):
> - `G:\e\obsidian\创业\视频号\01-视频号旗舰制作标准与防偷懒铁律（V25定版）.md`
> - `G:\e\obsidian\创业\视频号\02-Chaikovsky原曲10ms毫秒级卡点母表（48秒定版）.md`
> - `G:\e\obsidian\创业\视频号\03-视觉美学组件库与统一封面规范（V25定版）.md`

## Mandatory Non-Negotiable Rules (Every Future Local & Cloud Video)
1. **Exact 10ms Beat-Sync (`chaikovsky_exact_beats_v25.json`)**:
   - Audio source MUST be the user-confirmed real `chaikovsky_v22_33s_verified.mp3` (`33.0s -> 81.0s`, `48.00s` exact, muxed directly into MP4 as AAC 192kbps).
   - Wire ALL **13 violin accents** (`0.050s–14.826s`) + ALL **50 sub-bass kicks** (`14.976s–42.813s`).
   - Place the two 120ms `#000000` blackout breaths at `14.84–14.96s` and `33.04–33.16s` (NEVER cover real kicks).
   - Multi-kick bursts (`14.976–19.146s` = 10 kicks; `33.185–35.509s` = 7 kicks; `40.448–42.813s` = 6 kicks) MUST trigger a distinct visual escalation on EVERY kick — never 1 static cut!
   - Outro `43.250s–48.000s` is drumless violin solo: slow panoramic zoom + 2-line closing truth + 0.35s fade out.
2. **Zero Cheap / Rejected Visuals**:
   - S03: ALWAYS use `drawLuxuryPrismGallery` (3D perspective curved obsidian-glass monolith arc + soft dispersion mist) — NEVER yellow horizontal lines crossing text or flat boxy cards.
   - S04/S10/S15/S17: ALWAYS use `drawCinemaBacklight` + `drawAnamorphicFlare` — NEVER thin hollow circles (`drawShock`) or comic sunburst wedges (`drawSunburst`).
   - Repetition across videos MUST stay `< 10%` (100% bespoke 20-scene story choreography + >=3 bespoke 8K Cinema4D props per video).
3. **Unified Serious Dual Covers (`unified_serious_covers.html`)**:
   - Output BOTH `3:4` and `4:3` covers with FIXED typography positions (swap ONLY center story props/silhouettes & left/right conflict tags; NO account watermark).
   - Human-sounding short title (NO robotic "为什么…？" phrasing), zero bait/CTA words in copy.
4. **Mandatory Stage-5 Self-QA Before Delivery**:
   - Visually inspect `qa_05s.jpg`, `qa_06s.jpg`, `qa_17s.jpg` + `stage5_qa_sheet_1.jpg` & `stage5_qa_sheet_2.jpg` (`>= 9.0/10` on every gate).
   - Close Chromium BEFORE invoking FFmpeg (`h264_nvenc`, fallback `h264_mf`); do NOT push duplicate `_silent.mp4`.
