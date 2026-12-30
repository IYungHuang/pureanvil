---
name: pureanvil-video-producer
description: >-
  PureAnvil 專屬的可重複執行製片工作流與程式化動態渲染引擎。當需要為 PureAnvil 製作、渲染或更新
  YouTube 16:9 長片、A/B 實測橫版片段、或 9:16 Shorts/Reels 直式短片時務必載入。支援「Google AI Studio
  網頁手動免 API 投遞」與「CLI API 自動生成」雙軌切換、Flow Music 背景音樂自動壓低混音（Ducking）、
  HTML/CSS 視覺說明組件庫與 Chrome CDP + ffmpeg 零掉幀輸出。
---

# PureAnvil Video Producer（雙軌程式化製片工作流）

這套 Skill 將 `PureAnvil｜純AI實測室` 的影片製作標準化為**零外部 npm 依賴、畫面 100% 精準可控、且不綁死 API 額度**的可重複流水線。

核心設計哲學：**「音訊長度驅動時間軸（Audio-Driven Timeline）」**——不論口播音檔是從 Google AI Studio 網頁手動下載，還是用 CLI 自動生成，都先量出每段 `.wav` 的真實秒數，再驅動 HTML/CSS 視覺說明組件逐幀渲染，確保口播、字幕、字卡動畫與音效永遠毫秒級同步，並一律同時輸出 **`final.mp4`（含口播成片）** 與 **`no-vo.mp4`（無人聲純畫面＋音效＋字幕版，方便疊加 Flow Music 或真人重配）**。

---

## 目錄與工具包結構

- [SKILL.md](./SKILL.md)：主工作流說明（本檔）
- **核心執行腳本**：
  - [scripts/render_engine.mjs](./scripts/render_engine.mjs)：Headless Chrome CDP 逐幀截圖直灌 `ffmpeg` ＋ 多軌混音（支援 `--bgm` Flow Music 自動壓低混音）核心引擎。
  - [scripts/generate_sfx.mjs](./scripts/generate_sfx.mjs)：本地數學合成免版權音效（`ding.wav`、`buzz.wav`、`success.wav`、`pop.wav`）。
  - [scripts/mix_bgm.mjs](./scripts/mix_bgm.mjs)：將 Flow Music 背景音樂以 **48kHz 立體聲、無縫跨段淡入淡出循環、2.1kHz 人聲頻段避讓 EQ 與 `sidechaincompress` 動態壓低（Ducking）** 極速混入成片（`-c:v copy` 不重壓畫質）。
  - [scripts/asr_check.py](./scripts/asr_check.py)：本機 whisper.cpp 語音辨識，比對口播是否照稿念（漏念／多念 5 字以上標 ⚠️），並產出逐字時間 `chartimes.json` 供字幕對齊（Stage 2.5）。
  - [scripts/prep_voice_pack.mjs](./scripts/prep_voice_pack.mjs)：切分口播稿、產出網頁手動操作提示單（或 `--api` 自動呼叫 TTS）、裁切首尾靜音並輸出 `timeline.json` 秒數表。
  - [scripts/capture_webpage.mjs](./scripts/capture_webpage.mjs)：用本機 Chrome 自動拍下 GitHub Repo 或作品網頁的高解析度截圖供影片嵌入。
  - [scripts/render_stinger.mjs](./scripts/render_stinger.mjs) ＋ [resources/stinger-template.html](./resources/stinger-template.html)：參數化 **2 秒「鐵砧鍛造撞擊（The Anvil Strike）」頻道標誌性片頭與打鐵聲音商標生成器**（支援 `--ep "EP.XX" --topic "..." --style classic|crt|auto` 自動換字；`classic`＝1.0 SVG 鐵砧撞擊，`crt`＝2.0 CRT 開機→8-bit 小人跑跳敲鐵砧→CRT 關機（[resources/stinger-crt-template.html](./resources/stinger-crt-template.html)，8-bit 音效與畫面共用 `CRT_STINGER_T` 時間常數，撞擊固定 1.00s），`auto`＝單號集 crt、雙號集 classic 交替，標準擺放於長片 Cold Open 冷開場結束後約 `0:18–0:25` 轉折點）。
  - [scripts/render_thumbnail.mjs](./scripts/render_thumbnail.mjs)：`1920×1080`（低於 2MB YouTube 上限）高點擊雙版本長片封面渲染器（支援真實素材對決版與 AI 底圖＋HTML 銳利壓字版，範例見 `examples/ep01-lest/thumbnail-a.html`、`thumbnail-b.html`）；另每集同步產出 **`1080×1920`（9:16）Shorts 專屬直式封面**（`docs/assets/thumbnails/shorts-XX-<slug>-thumbnail.jpg`，參考 `scripts/render_shorts_thumbnails.mjs`，可直接透過 `upload_youtube.mjs --thumbnail` 上傳至 Shorts）。
  - [resources/manga-fx.js](./resources/manga-fx.js)：純程式 SVG 漫畫衝擊力組件（`MangaFX.concentrationLines` 集中線、`MangaFX.halftoneLayer` 45° 漸層網點、`MangaFX.spikyBubble` 鋸齒驚呼爆炸框），可直接於封面 HTML 透過 `/skill-res/manga-fx.js` 引用。
  - **封面張力與漫畫感準則（2026-12-23，依實測 CTR／訂閱差 5 倍以上經驗固化）**：硬核的真實截圖、數據與對比必須保留作為公信力，但**不要把封面做得像冷冰冰的工程簡報**；優先結合「漫畫分格、誇張戲劇化前後反差、手繪風／插畫角色反應表情（可用 `gemini-api image` 生成底圖再疊銳利 HTML 大字）」，讓觀眾 3 秒內同時看懂「衝突」與「爽感」。
- **PureAnvil 2.0 Brutalist CRT Lab（EP.09 起）**：
  - [resources/crt-lab.css](./resources/crt-lab.css) ＋ [resources/crt-runtime.js](./resources/crt-runtime.js)：純 `t` 決定論 runtime，`CRT.mount(stage, scene)` 一次產生跳動時間碼 HUD、滿版素材＋Snap Zoom、準星框、0.2s 雜訊閃切＋全黑大字、實體蓋章（`runner: true` 時 8-bit 小人跑入→跳躍→舉鎚敲章＋火花震屏）、右下 COMMS BOX（依 `amplitude` 自動 `idle`↔`talk`，`moods` 手動切 `hype/sus/shock/stamp`，`screenings` 試映時 CRT 關機退場）。
  - [resources/crt-components.js](./resources/crt-components.js)（須在 `crt-runtime.js` 前載入）：8 個 2.0 元件，皆寫進 scene 時間軸——`counters` 數字跳動、`walls` 遊戲牆掃描鎖定、`dataTags` 準星實時數據標籤（打字機）、`timers` ACTIVE↔`IDLE // PAUSED` 計時器、`bars` 橫條分布＋警示標籤、`splits` 左右／上下雙螢幕、`spells` 白話咒語卡、`outros` 鐵砧片尾＋COMMS `SIGNAL END`。表情另含 `think`/`think_up`（手動）與 `talk2`、`blink` 自動對嘴眨眼。範例：`examples/crt-demo/components-16x9.html`、`components-9x16.html`（`render_crt_demo.mjs <voice|-> <out> <page> <sec>`）。
  - [scripts/extract_amplitude.mjs](./scripts/extract_amplitude.mjs)：口播 → 每幀音量 JSON；[scripts/slice_host_sprites.mjs](./scripts/slice_host_sprites.mjs)：表情頭像切圖。素材在 `docs/assets/host/`（6 表情）與 `docs/assets/sprite/`（walk/run/jump/dodge/slide/smash 各 6 幀）。
  - 範例：[examples/crt-demo/stage-16x9.html](./examples/crt-demo/stage-16x9.html)，`node scripts/render_crt_demo.mjs <voice.wav> [out.mp4]` 渲染 8 秒驗收片。
- **視覺組件樣式與參考手冊**：
  - [resources/pureanvil-stage.css](./resources/pureanvil-stage.css)：PureAnvil 16:9 / 9:16 共用視覺說明組件 CSS 樣式庫。
  - [references/manual-web-workflow.md](./references/manual-web-workflow.md)：**必讀（省 API 額度）**——Google AI Studio 網頁版 Speech（`Puck` 音色設定）、Gemini / AI Studio 生圖生影投遞規範、Flow Music BGM 提示詞與混音流程。
  - [references/ui-components-guide.md](./references/ui-components-guide.md)：**必讀（組裝畫面用）**——影片中所有「視覺說明組件」（實機框、架構護欄流程圖、批評標籤卡、VS Code 實測舞台、白話災情卡、A/B 對比卡、訂閱導流卡、白話萬用咒語卡＋白話類比膠囊、鐵砧三指標體檢卡、安全區字幕）的 HTML 寫法與防重疊鐵律。
  - **完整舞台實作範例（`examples/ep01-lest/`）**：[shorts-9x16.html](./examples/ep01-lest/shorts-9x16.html)、[youtube-chapters1to3-16x9.html](./examples/ep01-lest/youtube-chapters1to3-16x9.html)、[youtube-ab-16x9.html](./examples/ep01-lest/youtube-ab-16x9.html)、[youtube-chapter5-cta-16x9.html](./examples/ep01-lest/youtube-chapter5-cta-16x9.html)。

---

## 互動式「手動免 API 模式」引導協議（當使用者要求手動生成時必遵）

當使用者指定**「手動模式／免 API 模式／引導我手動生成」**製作新一集時，**嚴禁自行呼叫 `gemini-api` 消耗額度**，請分兩回合清楚引導使用者：

### 回合 1｜建立集數工作包並交付「網頁複製清單」（完成後暫停等待使用者）
1. 在專案內建立該集專屬投遞資料夾：`episodes/epXX-<slug>/`（內含 `audio_raw/` 與 `media_drop/`），方便使用者在 Finder 直接拖放檔案。
2. 讀取該集已通過 `pureanvil-editorial` 的腳本，建立 `segments.json` 並執行：
   `node .agents/skills/pureanvil-video-producer/scripts/prep_voice_pack.mjs episodes/epXX-<slug> --manual`
3. 若該集需要「封面 B（AI 底圖版）」或「影片類 A/B 實測素材」，一併將對應的 **Google AI Studio / Gemini 生圖／生影英文 Prompt** 寫入 `episodes/epXX-<slug>/media_prompts.md`。
4. **清楚回覆使用者一份「3 步投遞清單」並停下來等待**：
   - 附上 `voice_prompts.md`（及 `media_prompts.md`）點擊連結；
   - 提醒到 Google AI Studio 選 `Puck` 音色下載 `.wav`，按編號存進 `episodes/epXX-<slug>/audio_raw/`；
   - 若有自己實玩的螢幕錄影（`.mov/.mp4`）或新 Flow Music 底樂（否則預設沿用 `docs/assets/audio/youtube-bgm.m4a`），請一併丟進 `episodes/epXX-<slug>/media_drop/`，放好後回覆「素材放好了」。

### 回合 2｜收到「素材放好了」後，全自動本機零 API 產出全套成品
1. 執行 `prep_voice_pack.mjs episodes/epXX-<slug> --measure` 切空白並產出精準 `timeline.json`。
2. 本機免費完成：`capture_webpage.mjs` 抓作品頁截圖、`generate_sfx.mjs` 生音效、`render_stinger.mjs` 生當集 2 秒鐵砧撞擊片頭、Chrome CDP 逐幀渲染 `16:9 長片（Cold Open 後嵌片頭）`＋`9:16 Shorts`、`render_thumbnail.mjs` 出 A/B 雙封面、最後用 `mix_bgm.mjs` 混入立體聲 BGM 與片尾獨奏小節，並抽幀驗收。

---

## 影片類題材專屬路徑（Film / Video A/B Screening Pipeline）

針對《REDDOOR》《SPIN CYCLE》等 **AI 影片／視覺管線拆解** 題材，不可沿用程式碼類的「邊講邊播小框」節奏，必須改採沉浸式試映路徑：
1. **全螢幕靜音試映窗（Silent-Host Screening Window, 6–8 秒）**：進入 A/B 影片實測時，主播停止說話，並透過 `mix_bgm.mjs` 的 `muteWindows`（第 7 參數如 `"162.7-169.7,197.9-205.4"`）將頻道底樂平滑淡出至 **`0%`**，以 `1920×1080` 滿版畫面（僅留左上角極簡標籤與底部細進度條）純粹播放實測片原畫原音。
2. **真實音場對比**：保留影片模型原生擬音或真實多層音軌，不以電子合成音敷衍，讓觀眾親耳比較乾扁單軌 vs. 立體三層音場。
3. **先沉浸體驗，後同框點評**：標準節奏為「1 句背景說明 ➔ 滿版試映 A（無干擾）➔ 1 句過場 ➔ 滿版試映 B（無干擾）➔ 左右同框總結」。

---

## 5 階段標準製片流程（執行順序不可跳過）

### Stage 1｜腳本切段與素材盤點
1. 確認目標腳本（`docs/youtube/youtube-XX-*.md` 或 `docs/shorts/shorts-XX-*.md`）已通過 `pureanvil-editorial` 潤稿。
2. 將口播拆為 **每段 5–24 秒** 的獨立語意段落（寫入工作目錄 `segments.json`），每段對應一個明確的畫面場景（例如：`01_hook`、`02_accept`、`03_critique`、`04_ab_test`、`05_takeaways`）。
3. 盤點畫面素材：
   - **實玩螢幕錄影**：用 `ffmpeg -vf fps=30` 預抽成序列圖（`gp_frames/gp_%04d.jpg`），避免瀏覽器 `<video>` seek 掉幀。
   - **GitHub / 作品網頁**：執行 [scripts/capture_webpage.mjs](./scripts/capture_webpage.mjs) 自動擷取高清截圖。
   - **影片類 A/B 生圖／生影素材**：若需 AI 畫面素材且不走 API，依 [references/manual-web-workflow.md](./references/manual-web-workflow.md) 產出 Prompt 請使用者在 Gemini / AI Studio 網頁生成後放入 `media_drop/`。

### Stage 2｜雙軌口播生成與精準秒數量測
依目前 API 額度狀況二選一（詳見 [references/manual-web-workflow.md](./references/manual-web-workflow.md)）：
- **模式 A（網頁手動免 API 模式）**：
  執行 `node .agents/skills/pureanvil-video-producer/scripts/prep_voice_pack.mjs <workdir> --manual`，產出分段文字與 **Google AI Studio Speech (`Puck` 音色)** 複製清單；待使用者將下載的 `.wav` 放入 `<workdir>/audio_raw/` 後，執行 `--measure` 自動裁切首尾空白並輸出 `<workdir>/timeline.json`。
- **模式 B（CLI API 自動模式）**：
  執行 `node .agents/skills/pureanvil-video-producer/scripts/prep_voice_pack.mjs <workdir> --api`，自動呼叫 `gemini-api tts`（模型 `gemini-3.8-flash-tts`、音色 `Puck`、`zh-TW`）並直接產出 `<workdir>/timeline.json`。
- **聲線規範（2026-12-17 頻道主定案）**：
  - 平常輕鬆的實測／Peer Review 集數**一律維持 `Puck`（輕快有朝氣）**，不得改用 `Charon`。
  - `Charon`（沉穩克制聲線）僅為「頻道初衷」宗旨特輯（EP.13、EP.14）刻意採用的特例，除非使用者明確指定，否則不套用到一般集數。
- 同時執行 `node .agents/skills/pureanvil-video-producer/scripts/generate_sfx.mjs <workdir>/sfx` 備妥免版權音效。

### Stage 2.5｜口播語音辨識比對（必做，渲染前）
TTS 不一定照稿念（EP.09 實例：一段結尾自己多念約 7 秒即興、另一段漏掉開頭半句又多加一句），字幕照稿排就會整段脫節。**量完 `timeline.json` 後、渲染前**一律跑：
```bash
python3 .agents/skills/pureanvil-video-producer/scripts/asr_check.py <workdir>
```
- 首次安裝（本機、免 API）：`brew install whisper-cpp`，並把 `ggml-small.bin`（約 466MB，來源 `huggingface.co/ggerganov/whisper.cpp`）放到 `~/.cache/whisper/`。
- 產出 `<workdir>/verify/asr_vs_script.md`（每段「稿」vs「聽」對照）：被標 ⚠️ 的段落代表**連續 5 字以上漏念或多念**，一定要聽過再決定。whisper 會把人名、數字、簡繁聽錯（Claude→Cloud、六十→60），這些不用理會。
- 處理方式二選一，**交給使用者決定**：重錄該段（稿不變），或把實際念的內容寫進 `<workdir>/subs_spoken.json`（`{ "<segId>": "實際念的字" }`，稿 `segments.json` 不動）後重跑一次。聽不清楚的即興不上字幕。
- 同時產出 `<workdir>/chartimes.json`（每字實際起始秒數）。字幕時間**不可再用字數比例平分**：參考 `episodes/ep09-arcay/subs_align.js`（逐字時間 → 吸附到最近真實停頓 → 最後一句在最後一個字後 0.6 秒收掉），停頓資料由 `episodes/ep09-arcay/gen_pauses.mjs` 產生。
- 之後任何一段重錄，都要重跑 `asr_check.py` 再渲染。

### Stage 2.8｜短片導演 ＋ YouTube 成長經理雙人分鏡聯審（寫 `scene.js` 前必做，2026-12-27 固化、2026-12-29 升級雙守門人）
為避免「寫完、渲完才發現畫面呆板、圖層打架、或點擊／留存設計不足」的事後諸葛，每支長片在動手寫 `scene.js` 之前，必先完成逐段動態分鏡表並通過**雙守門人聯審**：
- **短片導演 Agent（`Short-Form Film Director & Visual Editor`）**：嚴格把關以下 5 條視覺鐵律（App／互動工具類若無實機錄製 15fps `seq` 一律直接 `NO-GO ❌`）：
1. **畫面與旁白強因果對應**：禁止把無關的 AI 氛圍影片拿來當背景壁紙循環播；單支 AI 影片上限 **3–5 秒**且須為具象演出，抽象幾何／流程／角度概念一律改用程式化 SVG/Canvas 動態圖解（例：俯視旋轉圖、紅筆路徑）。
2. **3–5 秒視覺節拍律（`directorCues` 視線導引＋座標網格實測鐵律）**：任何畫面停留超過 4 秒，必有明確視覺動作踩在旁白重音上（聚光燈壓暗＋挖亮、SVG 動態手繪紅圈／箭頭、2.2× 局部放大鏡），禁止 `multi()` 按秒數機械均分。**禁止盲猜 `(x, y)` 座標**：凡標註實機介面元素，必先對 `1920×1080` 底圖套 100px 座標網格實測精準框位、標註期間底圖鎖定 `zoom: 1.0→1.0` 防止飄移，且開渲前必逐一抽幀用 `read_file` 確認 100% 框準目標。
3. **禁止靜態文字牆與提前劇透（`kineticDemo` 逐行演進卡）**：Demo／對照段禁止整張貼滿 15 行小字硬撐 30 秒；講 A 組時只開左欄，講到 B 組才滑入右欄；當下僅高亮唸到的那 1 行（其餘壓暗 `0.2`），關鍵數字用 0.2s 印章砸下。
4. **四區硬性安全框＋視覺減法**：頂部 HUD（`y: 0–74px`）、主安全區（`x: 64–1560, y: 88–900`）、底部字幕（`y > 925`）、右下主理人（`x > 1590, y > 680`）嚴禁互撞；卡片背板不透明度拉高至 `0.90–0.92`（防底層文字透出），高密度畫面主理人自動縮小讓位，精簡多餘漂浮裝飾不搶焦。
5. **微動態進退場**：所有覆蓋層卡片皆採 `0.25s easeOutCubic` 滑入淡出，禁止零動畫硬切。
- **固定常駐 YouTube 成長經理 Agent（`YouTube Growth Manager`）**：同步審查前 15 秒結果兌現度、關卡懸念密度（防 1:22 平均流失點）、雙封面點擊反差與不暴雷、以及 Shorts 導流／留言區轉化設計，確認成長面 `GO ✅`。

### Stage 3｜組裝 HTML 視覺說明組件舞台
1. 讀取 [references/ui-components-guide.md](./references/ui-components-guide.md) 與 `<workdir>/timeline.json` 的真實秒數，建立舞台 HTML（引用 [resources/pureanvil-stage.css](./resources/pureanvil-stage.css)），於 Peer Review / 現實代價段落嵌入 `.pa-anvil-audit`（鐵砧三指標體檢卡：`🔴 純抽卡 / 🟡 半可控 / 🟢 可複用`），並於技術護欄／片尾總結嵌入 `.pa-analogy-pill`（白話類比膠囊）與 `.pa-prompt-recipe`（白話萬用咒語卡），照顧非工程師觀眾。
2. 舞台必須實作 `window.setTime = async function(t)`：所有動畫、字卡點亮、程式碼 Diff、終端機紅綠燈與底部字幕皆須為 **`t` 的純函數（Deterministic）**，嚴禁依賴 `setInterval` 或即時 CSS transition，確保逐幀截圖 100% 精準。
3. **安全區與視覺降噪鐵律（固化，每集必做）**：
   - **單眼淺景深微霧化＋底部字幕漸層＋半透明毛玻璃卡片（2026-12-22 固化，防呆板、防蓋死背景）**：
     - 只要畫面有前景卡片（講解卡、鐵砧三指標卡、A/B 實測卡、程式碼／終端機卡），外層暗幕（scrim）一律放輕為 **`linear-gradient(to bottom, rgba(6,10,18,0.28) 0%, rgba(6,10,18,0.22) 72%, rgba(5,8,15,0.86) 100%)` ＋ `backdrop-filter: blur(1.5px) saturate(1.0)`**。
     - **禁止使用 94–95% 不透明黑底卡片蓋死背景**；前景卡片標準改為**半透明毛玻璃**：`background: rgba(8, 13, 24, 0.72); backdrop-filter: blur(8px);`（文字仍保持高對比清晰銳利，同時讓背景畫面清楚透出）。
     - 無卡片的「全螢幕純展示／靜音試映段落」關閉遮罩保持底圖銳利。
   - **動態背景與運鏡鐵律（2026-12-22 固化，避免呆板與反覆重製，每集必做）**：
     1. **背景數量與切換節奏下限**：16:9 長片至少 **8–14 個**不同背景畫面／情境（每 **10–18 秒**切換一次），9:16 Shorts 至少 **5–6 個**不同背景（每 **6–10 秒**切換一次）；**嚴禁同一張靜態圖撐超過 20 秒**，重大段落切換搭配 `glitches: [{ t }]` 微雜訊轉場。
        - **App／互動工具類**：實機開啟作品頁，抓取多種狀態、模式、圖表或控制面板截圖，並錄製 **2–3 段動態互動 B-roll 序列（`seq`）**。
        - **影片類**：取得原片後先去頭尾、裁切黑邊與平台 UI／字幕條輸出 `1080p` 乾淨母帶，抽出 **10+ 張代表性關鍵幀**；若有物理破綻／鑑識證據（如計時器紅針反跳），直接依序排成背景對照，並嵌入真實原片靜音試映窗（`BGM 0%`）。
     2. **`crt-runtime.js` `zoom` 語法防呆（必查）**：**嚴禁寫成陣列 `zoom: [1.01, 1.08]`**（runtime 只讀物件，陣列會讓 `from/to` 變 `undefined` 而在 `0.18s` 後凍結不動！）。一律使用物件格式：**`zoom: { from: 1.01, to: 1.09, at: 0, dur: <該鏡頭秒數>, focus: [fx, fy] }`**，讓每個鏡頭從頭到尾平滑推進；使用 `seq` 動態序列時須確認 `d <= (frameCount - 1) / seqFps`（runtime 不自動循環）。
     3. **渲染前預檢（Pre-render Gate＋5 秒實機冒煙截圖）**：啟動長片渲染前必查五項——(a) `media` 切換數達標且所有 `seq` 皆含 `%04d` 檔名格式與 `seqStart: 1`；(b) 所有 `zoom` 皆為 `{ from, to, at, dur, focus }` 物件；(c) 字幕皆經 `window.alignedSubs()` 產出有效 `.html` 字串（禁手寫 fallback `.text` 造成 `undefined`）；(d) `subOutro`（單數）與 `amplitude` 欄位名正確；(e) **必先用 Headless Chrome 對關鍵段（含字幕、動態 `seq`、總表、End Screen）抽 2–3 張 5 秒實機預檢圖並用 `read_file` 確認無破圖與 `undefined`**，任一項未過不得開渲全片。
     4. **異源片段拼接鐵律**：長片含靜音試映窗或不同來源影片時，**禁止 `concat -c:v copy -c:a copy`**（易觸發 AAC 解碼錯誤）；一律用 `filter_complex` 統一 `fps=30,scale=1920:1080:flags=lanczos,format=yuv420p,setsar=1` 與 `aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo` 後 `concat=n=K:v=1:a=1`。
     5. **`mixBgmWithDucking` 單次終混鐵律（2026-12-24 固化）**：`mix_bgm.mjs` 會在尾端附加約 5.4 秒片尾獨奏靜止畫面；分段渲染時中繼段落（`part_01..part_N`）**嚴禁單獨呼叫 `mixBgmWithDucking`**（會造成每段銜接處凍結 5 秒！），一律先無 BGM `filter_complex concat` 拼成全片後，**只在最後對全片呼叫一次 `mixBgmWithDucking`**（搭配二維陣列 `muteWindows: [[s, e], ...]` 在片頭與原音試映窗靜音 BGM）。
     6. **多段拼接進度條連續鐵律（2026-12-24 固化）**：分段渲染長片前必先精算全片總長與各段 `progressOffset`，寫入 `scene.progressOffset` 與 `scene.progressTotal`，確保底部熔岩進度條與史萊姆從 `0% → 100%` 連續前進、絕不中途歸零。
     7. **片頭預設一律用 8-bit 小鐵匠 CRT 版（`--style crt`，2026-12-24 固化）**：除非使用者明確要求 `classic`，所有集數（不分單雙號）一律使用 `--style crt`。
     8. **外語原音試映必配中英雙語字幕（2026-12-24 固化）**：引用外語原片試映段時，必疊加繁體中文＋原文雙語字幕（高對比深底條，位於安全區底部；本機 `ffmpeg` 無 `drawtext` 時以 Headless Chrome 輸出透明 PNG 疊圖）。
     9. **動態剪接呼吸感＋英文不斷字（2026-12-24 固化）**：講解段優先採 15fps 動態 `seq`，毛玻璃字卡每段只出現 **5–8 秒**讓全螢幕畫面呼吸；字幕切行必避開英文字母中間（禁止把 `NPC` 切成 `PC`）。
     10. **禁止全靜態圖表／截圖投影片偷懶（App 實機動態錄製硬性鐵律，2026-12-27 固化、2026-12-29 強化）**：長片與 Shorts 每個章節**嚴禁只用靜態截圖或圖表緩進緩退當投影片展示**！
         - **App／互動工具類題材**：**必做前置步驟**——開寫 `scene.js` 前，自動以本機 Headless Chrome CDP（參考 `episodes/hair-studio/record_broll.mjs`）直接操演活生生的網頁，預先錄製 **4–6 段 15fps 1920×1080 真實互動操作序列 `seq`**（如拖動滑桿、左右對比拉桿掃描、點選切換效果、上傳圖片、彈出對話框等），確保全片 **80% 以上時間皆為真實動態畫面**，絕不需要使用者再提醒。**強制因果同步鐵律**：每一段動態操作皆須依 `chartimes.json` 逐句對齊口播內容（講到拉灰白滑桿才出現拉灰白滑桿、講到上傳明星照才出現擷取移植、講到彈出溝通卡才彈出溝通卡），嚴禁把無關的動態錄影當壁紙亂塞湊數。
         - **影片／觀點類題材**：主動穿插 **3–10 秒真實動態影片 B-roll**（原片試映或動態情境短片）＋程式化 SVG 動態圖解，採「動態影像 ↔ 實機／A/B 對照 ↔ 精簡毛玻璃重點卡」交錯節奏。Pre-render Gate 必同時驗證：(e) 每個章節皆含動態 `seq` 鏡頭；(f) 自訂 overlay 確實掛載於 `window.CRT_COMPONENTS`（`({ stage, scene })`）且抽幀確認關鍵總表／對照卡真實可見。
     11. **招牌「可截圖重點總表」結尾橋段（2026-12-27 固化，長期固定配置）**：凡屬多招數教學、實測合集、避坑清單或工具對照類長片，於片尾進入 YouTube End Screen 前（`R.subOutro` 前約 `12–20 秒`）**固定安排一張「可截圖對照總表」**——以動態熔爐鐵砧火花影片為底（可重用 `episodes/flagship-app/broll/vid_anvil_outro/`），搭配半透明毛玻璃三欄表（招數／核心原則／可直接複製指令或避坑動作，含 `[可直接複製]` 金色標籤，逐列點亮後全亮定格 5–6 秒供觀眾截圖），參考樣板見 `episodes/flagship-app/fa_overlays.css`（`.fa-table`）與 `fa_overlays.js`（`checklist`）。
     12. **零死寂空拍鐵律（Dead-Air Gate，2026-12-27 固化）**：嚴禁為了硬湊片長而在兩段口播之間塞入 5–15 秒的無聲乾等；除非是「具真實原片聲音的靜音試映窗」或「片尾可截圖總表定格（`<= 4 秒`）」，其餘段落間無口白空拍一律壓在 **`<= 2.5 秒`** 內，並納入 Pre-render Gate 自動檢核。
   - **2.1 像素主理人＋熔爐火花史萊姆（預設常駐）**：
     - Comms Box 頭像必須依口播情緒主動切換 18 款表情（尤其善用 2.1 新增的 `glasses_glint` 推眼鏡破案、`facepalm` 扶額吐槽、`sip_coffee` 淡定看 A 組翻車、`alert_red` 紅光警報、`laugh` 大笑、`thumbs_up` 片尾比讚），禁止整集只停在 `idle/talk`。
     - **🔥 熔爐火花史萊姆**（`R.slimeCompanion` 與 `R.slimeProgress`，`crt-components.js` 預設雙軌啟用）：Comms Box 框頂史萊姆隨紅黃綠燈變色彈跳；同時粗像素史萊姆沿底部／頂部熔岩進度條從 `0% → 100%` 一路跟跑（`slime_hop` / `slime_dash` / `slime_celebrate`）。
     - **🕹️ 粗像素小劇場（`R.actors`，每集至少編排 4–6 處出場；落地基準線鐵律：除特定卡片互動外，一般走動／逃跑／巡檢／打盹一律站在字幕區正上方 `16:9 y: 905`、`9:16 y: 1470`，避免懸浮在畫面半空中）**：透過 `scene.actors: [{ t, d, action, x/fromX/toX, y, size, flipX }]` 讓鐵匠與三色粗像素史萊姆實際「演」進每一章：
       1. 開場／Repo 驗貨：`inspect`（拿放大鏡巡檢）＋ `slime_hop` 跟跑；
       2. 長講解／待機過場：`nap` ＋ `slime_nap`（橘／紅／綠）並排在角落打盹冒 `z Z`；
       3. 實話時間／翻車災情／算力帳單：`panic` 抱頭逃跑 ＋ `slime_dash` 火球追趕橫越畫面；
       4. 鐵砧三指標紅黃綠燈：三色史萊姆直接站上卡片旁對應亮燈（`slime_idle` / `slime_celebrate` / `slime_red_idle`）；
       5. A/B 實測：A 組翻車時鐵匠坐卡片角落 `sit_coffee` 喝咖啡看戲，B 組勝出時 `cheer` 舉鎚跳躍 ＋ `slime_celebrate` 一起慶祝；
       6. 片尾 CTA（`R.subOutro`，建議長片最後留 **8–10 秒**配合 YouTube 片尾畫面）：16:9 預設啟用 **YouTube End Screen 安全區版型**（`endscreen !== false`；若舊集需原版中央卡片可設 `endscreen: false`）——上半部（`top: 64px`）精簡品牌條＋粗像素鐵匠 `run` ➔ `smash` 敲亮 `[ ✅ 已訂閱 PureAnvil・下支實測見！]` 與橘/綠雙史萊姆慶祝；下半部（`top: 430px`）預留 **3 個 YouTube Studio 原生可點槽位**（左 `600×338`「最適合觀眾」、中 `220×220`「訂閱圓鈕」、右 `600×338`「最新上傳」），嚴絲合縫不互遮。
   - `9:16 Shorts (1080×1920)`：字幕置於 `bottom: 350px`，核心組件置於 `top: 420px .. 1420px`（上方避開右上角 `top: 120px` 的 Comms Box，下方避開 Shorts 標題與關聯影片列）。
   - `16:9 YouTube (1920×1080)`：字幕置於 `bottom: 34px`，主舞台卡片置於 `top: 100px .. 900px`、`left: 64px .. 1580px`（右側保留給 Comms Box 與框頂史萊姆）。

### Stage 4｜逐幀渲染與雙版本混音（支援 Flow Music BGM）
使用 [scripts/render_engine.mjs](./scripts/render_engine.mjs) 進行渲染與混音：
1. 渲染無聲高畫質視訊軌（30fps，`libx264` `crf 17` `yuv420p`）。
2. 一次混音輸出兩個版本至 `docs/assets/videos/`：
   - `*-final.mp4`：口播語音 ＋ UI/轉場音效（若 `<workdir>/bgm/` 內有使用者由 **Flow Music** 產出的 `.mp3/.wav`，自動鋪底並於人聲出現時壓低至 `-22dB`）。
   - `*-no-vo.mp4`：僅保留 UI/轉場音效與同步字幕（無 AI 人聲），方便日後在剪輯軟體自行搭 Flow Music 或錄製真人配音。
3. **既有片段無損重用**：若長片的某一段（例如 A/B 實測）已獨立渲染完成且解析度／幀率相同，直接用 `ffmpeg` concat 無損拼接，保留原獨立短片檔案不覆蓋。

### Stage 5｜抽幀防重疊終審（必做驗證）
渲染完成後，**必須**用 `ffmpeg` 對每個主要場景抽 1 張靜態圖，並用 `read_file` 肉眼檢查：
1. 字卡、快轉標籤、白話災情卡是否有壓到程式碼或終端機測試結果？
2. 實機截圖／影片裁切邊緣是否乾淨（沒有切一半的按鈕或文字）？
3. `ffprobe` 驗證解析度、音軌 `24000Hz/48000Hz` AAC 與 `+faststart` 皆正常。若有重疊，立即調整 CSS 座標重算該段。
4. **字幕對嘴抽查**：挑 2–3 段（尤其 Stage 2.5 標 ⚠️ 或語速特別慢／快的段落）剪 20–30 秒試播片給使用者聽，確認字幕在對的字出現；不能只看靜態圖就宣稱同步。

### Stage 5.5｜短片導演 Agent 成片終審（Final Director QA Gate，交付使用者前必做，2026-12-27 固化）
成片渲染與混音完畢後、**交付給使用者看片或執行上傳前**，必由獨立的 **短片導演 Agent（`Short-Form Film Director & Visual Editor`）** 針對**最終成片 MP4 實抽幀**進行最後把關（不可只看程式碼或開渲前預覽圖）：
1. **標註座標 100% 命中檢核**：從最終成片抽驗**每一處** `directorCues`（聚光燈、紅圈、箭頭、放大鏡），確認 100% 精準框中目標元素、無飄移、無圈到空白處。
2. **四區零碰撞檢核**：確認 `ANVIL_LAB //`、`REC` 時間碼、字幕框、右下主理人皆未擋住任何關鍵數據或標註標籤。
3. **無穿幫／無呆板檢核**：確認無 AI 外星亂碼、無電視彩條、無重複循環壁紙、結尾可截圖總表完整清晰。
4. **未過直接退修**：任一項目未通過不得交付使用者，必先修正重渲並複檢通過後才算完工。

### Stage 5.8｜YouTube 成長經理上架前終審（Pre-Publish Growth Gate，2026-12-29 固化）
在執行 `upload_youtube.mjs` 上架前，必將最終渲染好的 **16:9 長片封面、9:16 Shorts 封面、標題候選、說明欄與 Golden 3+2/3+3 Hashtags** 送交固定常駐的 **YouTube 成長經理 Agent** 終審：驗證在「推薦影片」小縮圖尺寸下的秒懂程度、標題與縮圖互補不重複、Hashtag 流量池精準度與置頂留言互動鉤子，過關後方可交付使用者確認上架。
