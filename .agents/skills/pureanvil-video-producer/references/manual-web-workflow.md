# 免 API 網頁手動生成與投遞指南（Google AI Studio / Gemini / Flow Music）

當 CLI API 額度有限或不想消耗 API 配額時，使用本指南在網頁端手動生成「口播語音」「B-Roll 示意圖影」與「Flow Music 背景音樂」，再交由本機腳本免費完成逐幀動畫渲染與混音。

---

## 一、口播配音：Google AI Studio 網頁版（與 CLI 100% 同源同音色）

PureAnvil 目前統一使用的標準配音規格（與 EP.01 Shorts 及 A/B 實測完全一致，跨集不變聲）：

- **模型（Model）**：`gemini-3.8-flash-tts`（於 Google AI Studio 網頁左側選單點選 **Generate media → Speech** 或選擇支援 Speech Output 的 Gemini Flash TTS 模型）
- **指定音色（Voice）**：**`Puck`**（男聲、節奏明快有技術玩家感）
- **語系（Language）**：`zh-TW`（繁體中文／台灣口音）
- **語氣演技提示詞（Style / System Instruction）**——直接複製貼入網頁的 `Style instructions` 欄位：
  ```text
  Energetic, natural, witty Taiwanese tech YouTuber speaking Mandarin at a brisk, clear, engaging pace
  ```

### 網頁手動操作 3 步驟
1. 先在終端機執行：
   ```bash
   node .agents/skills/pureanvil-video-producer/scripts/prep_voice_pack.mjs <工作目錄> --manual
   ```
   腳本會在 `<工作目錄>/voice_prompts.md` 產出編好號的分段台詞（例如 `01_hook`、`02_accept`…）。
2. 打開 **Google AI Studio 語音生成直達頁（https://aistudio.google.com/generate-speech）**（或左側選單 **Generate Media → Gemini speech generation**）：
   - 右側面板 Voice 選 **`Puck`**，貼上上方 `Style` 提示詞。
   - 依序把每段台詞貼進去按 `Run`，試聽自然後點選音訊播放器右側下載 `.wav`。
   - 將下載的檔案依編號命名放入 `<工作目錄>/audio_raw/`（例如 `01_hook.wav`、`02_accept.wav`）。
   - *小技巧*：英文專有名詞如 `A/B` 建議寫成 `A B`、`64KB` 可維持 `64KB`、`10fps` 若唸不順可寫成 `十幀` 或 `10 F P S`。
3. 全部放好後執行：
   ```bash
   node .agents/skills/pureanvil-video-producer/scripts/prep_voice_pack.mjs <工作目錄> --measure
   ```
   腳本會自動用 `ffmpeg` 切掉每段開頭與結尾多餘空白，並用 `ffprobe` 量出毫秒級長度寫入 `<工作目錄>/timeline.json`！

> **零額度草稿預覽替代方案**：若在排畫面階段還不想去網頁點生成，可加 `--draft-mac-say`，腳本會呼叫 macOS 內建離線 `say -v Meijia` 瞬間生出免費草稿音檔對畫面，等畫面定稿後再換成 AI Studio 下載的 `Puck` 音檔重混音即可。

---

## 二、背景底樂（BGM）：Flow Music 手動生成與自動壓低混音

PureAnvil 技術拆解長片適合**「無歌詞、低頻乾淨、不搶人聲中頻（1kHz–4kHz）」**的極簡電子或 Lo-fi 科技底樂。

### Flow Music 推薦提示詞範本（可直接複製）
- **硬核程式／架構拆解集數（如 `LEST`、`Maity`、`Sonular`）**：
  ```text
  Minimal dark synthwave ambient background bed for a tech code review video, subtle retro 8-bit pulse, warm analog sub-bass, clean crisp hi-hats, no vocals, no sharp lead melody, steady 96 BPM, focused engineering lab vibe
  ```
- **互動視覺／減法電影集數（如 `Orikata`、`SPIN CYCLE`、`REDDOOR`）**：
  ```text
  Warm minimal lo-fi electronic instrumental bed, soft muted Rhodes chords, gentle vinyl texture, subtle chill groove, no vocals, unobtrusive midrange so spoken voiceover stays crystal clear, 84 BPM
  ```

### 投遞與自動壓低（Ducking）＋ 片尾獨奏小節混音方式
1. 從 **Flow Music** 下載音檔後，存為 `docs/assets/audio/<name>.m4a`（或 `<工作目錄>/bgm/bgm.mp3`）。
2. 直接執行 `mix_bgm.mjs` 將 BGM 混入成片：
   ```bash
   node .agents/skills/pureanvil-video-producer/scripts/mix_bgm.mjs <video-final.mp4> <bgm.m4a> <out-bgm.mp4> 1.75 0.72 5.4
   ```
   - **人聲說話時**：透過 `2.1kHz` `-3.5dB` 避讓 EQ 與 `sidechaincompress` 動態壓低，讓音樂有存在感卻不吃掉咬字。
   - **片尾獨奏小節（預設 `+5.4 秒`）**：自動將乾淨片尾畫面延長 `5.4 秒`（Shorts 建議 `4.6 秒`），人聲結束瞬間 `sidechaincompress` 自動釋放，讓 BGM 原音量浮上來獨奏完整 1～2 個小節後再做 `1.8 秒` 平滑淡出。

---

## 三、生圖／生影素材：Gemini Web / Google AI Studio 手動投遞規範

當製作「純 AI 影片類」集數（如 `EP.03 REDDOOR` 的「5 秒推開紅門 A/B 實測」）或需要自製封面底圖時：

1. **比例設定**：
   - 長片素材在 AI Studio / Gemini 指定 `16:9`（`1920×1080` 或 `1280×720`）；
   - Shorts 直式素材指定 `9:16`（若模型只出 `16:9`，生圖時在 Prompt 加上 `centered subject with generous dark negative space around edges` 方便上下分屏裁切）。
2. **命名與投遞資料夾**：
   - 對照組 A（普通直出）：存為 `<工作目錄>/media_drop/ab_group_a.mp4`（或 `.png`）
   - 實驗組 B 首幀鎖畫風靜態圖：存為 `<工作目錄>/media_drop/ab_group_b_keyframe.png`
   - 實驗組 B 圖生影成片：存為 `<工作目錄>/media_drop/ab_group_b.mp4`
3. 放入後用 `ffmpeg -vf fps=30` 轉為序列圖，即可直接嵌進 PureAnvil 的 A/B 並排比較組件框內渲染！
