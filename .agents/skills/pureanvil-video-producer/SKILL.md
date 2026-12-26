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
     3. **渲染前預檢（Pre-render Gate）**：啟動渲染前必查四項——(a) `media` 切換數達標；(b) 所有 `zoom` 皆為 `{ from, to, at, dur, focus }` 物件；(c) CSS 卡片底色透明度 `<= 0.75`；(d) **`buildSubs()` 確實讀取 `chartimes.json`（禁以字元數比例平分，防英文詞擠慢中文字幕）**，並確認鐵砧三指標卡（`audit`）旁有對應三色粗像素史萊姆出場。任一項未過不得開渲。
     4. **異源片段拼接鐵律**：長片含靜音試映窗或不同來源影片時，**禁止 `concat -c:v copy -c:a copy`**（易觸發 AAC 解碼錯誤）；一律用 `filter_complex` 統一 `fps=30,scale=1920:1080:flags=lanczos,format=yuv420p,setsar=1` 與 `aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo` 後 `concat=n=K:v=1:a=1`。
     5. **`mixBgmWithDucking` 單次終混鐵律（2026-12-24 固化）**：`mix_bgm.mjs` 會在尾端附加約 5.4 秒片尾獨奏靜止畫面；分段渲染時中繼段落（`part_01..part_N`）**嚴禁單獨呼叫 `mixBgmWithDucking`**（會造成每段銜接處凍結 5 秒！），一律先無 BGM `filter_complex concat` 拼成全片後，**只在最後對全片呼叫一次 `mixBgmWithDucking`**（搭配二維陣列 `muteWindows: [[s, e], ...]` 在片頭與原音試映窗靜音 BGM）。
     6. **多段拼接進度條連續鐵律（2026-12-24 固化）**：分段渲染長片前必先精算全片總長與各段 `progressOffset`，寫入 `scene.progressOffset` 與 `scene.progressTotal`，確保底部熔岩進度條與史萊姆從 `0% → 100%` 連續前進、絕不中途歸零。
     7. **片頭預設一律用 8-bit 小鐵匠 CRT 版（`--style crt`，2026-12-24 固化）**：除非使用者明確要求 `classic`，所有集數（不分單雙號）一律使用 `--style crt`。
     8. **外語原音試映必配中英雙語字幕（2026-12-24 固化）**：引用外語原片試映段時，必疊加繁體中文＋原文雙語字幕（高對比深底條，位於安全區底部；本機 `ffmpeg` 無 `drawtext` 時以 Headless Chrome 輸出透明 PNG 疊圖）。
     9. **動態剪接呼吸感＋英文不斷字（2026-12-24 固化）**：講解段優先採 15fps 動態 `seq`，毛玻璃字卡每段只出現 **5–8 秒**讓全螢幕畫面呼吸；字幕切行必避開英文字母中間（禁止把 `NPC` 切成 `PC`）。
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
