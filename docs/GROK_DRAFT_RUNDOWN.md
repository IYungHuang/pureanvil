# Grok bot 初版 × 本地精修｜雙軌製片 Rundown（省 Token 版）

> 建立：2026-12-23｜目的：把最吃 Token 與查證時間的「調研、A/B 實測、寫稿、TTS」交給 **Grok bot**；本地 Mac 專注做「實機動態 B-roll、漫畫風封面、正式 BGM、2.1 渲染終審與上架」。
> 實戰驗證案例：**EP.20《Lasso》**（直接沿用 Grok bot 12 段 `Puck` 音檔與實測數據，本地 **零額外 TTS Token** 完成精修）。

---

## 一、雙軌分工原則

| 階段 | 負責方 | 產出與標準 | 為什麼這樣切 |
|---|---|---|---|
| **1. 查證與拆解** | Grok bot | 驗證連結在線、數據／架構事實清單 | 最吃搜尋與閱讀 Token |
| **2. 公平 A/B 實測** | **Grok 或 本地 Mac**（視環境與權限） | 固定規格、真實輸出、`ab_result.json`＋前後截圖 | 純網頁／API 測試可交 Grok；需本機 GPU／有畫面 Chrome、桌面軟體、本地 CLI（如 Claude Code）或特定權限時交本地 Mac 執行，Grok 改交 `ab/spec.md` 並在腳本留 `pending_local_ab` |
| **3. 三平台寫稿** | Grok bot | YouTube（4–5 分鐘）、Shorts（40–55 秒）、Threads 串文 | 套用 `pureanvil-editorial`，不寫八股 |
| **4. `Puck` 配音** | Grok bot | `audio_raw/*.wav`＋`timeline.json`＋`timeline_shorts.json` | 音檔直接沿用，本地免重配 |
| **5. 實機動態 B-roll** | **本地 Mac** | 真實有畫面 Chrome 錄製 10+ 截圖與 1–2 段動態序列 | 避免靜態圖呆板、避開 Linux 軟體算圖失真 |
| **6. 封面設計** | **本地 Mac** | 依題材自由挑選風格（電影海報、純實機對比、極簡紀錄片、漫畫衝擊或角色插畫皆可，不綁死固定角色） | 衝擊漫畫風可參考 `pureanvil-manga-thumbnails` |
| **7. 正式混音渲染** | **本地 Mac** | 2.1 CRT 毛玻璃舞台＋正式 `youtube-bgm.m4a`＋抽幀驗收 | 確保無黑框、無程式碼畫面、無 `undefined` |
| **8. 編號與上架** | **本地 Mac** | 統一編 `EP.XX`、Publish Pack、`--dry-run`、排程上傳 | 防止撞號、保護 `.secrets/` 憑證 |

---

## 二、Grok bot 必交標準資料夾（`episodes/draft-<slug>/`）

```text
episodes/draft-<slug>/
├── README.md                  # 交接摘要：作品名、來源網址、實測結論、已知限制
├── notes/
│   └── verification.md        # 事實查證表（每個數字都要標來源與「截至日期」）
├── ab/
│   ├── spec.md                # 若需本地環境／權限執行時必附（公平條件、指令、驗收欄位）
│   ├── ab_result.json         # 已跑完則填量化結果；待本地跑則標 status: "pending_local_ab"
│   ├── screenshot_a.png       # 1280×720 真實 A 組截圖（若已跑完）
│   ├── screenshot_b.png       # 1280×720 真實 B 組截圖（若已跑完）
│   └── group_a.html / group_b.html（或對應原始輸出）
├── scripts/
│   ├── youtube.md             # 含 [🔥 Shorts 素材 A/B] 標記＋鐵砧三指標＋不寫程式口訣
│   ├── shorts.md              # 40–55 秒快節奏腳本
│   └── threads.md             # 附給原作者的英文技術提問
├── segments.json              # 每段 5–24 秒，含 id、text、gapAfter
├── timeline.json              # 長片（或長短合表）精準秒數表
├── timeline_shorts.json       # Shorts 獨立秒數表
└── audio_raw/                 # gemini-3.8-flash-tts / voice: Puck / zh-TW 的原始 .wav
    ├── 01_cold_open.wav
    └── ...
```

---

## 三、Grok bot 絕對禁止清單（防踩雷）

1. **口播與檔名嚴禁寫死 `EP.XX` 編號**（例如不可唸「歡迎來到第十三集」），統一用 `draft-<slug>`，上架前由本地編排正式集數。
2. **不要渲染 `.mp4`、不要自合成 BGM、不要產出簡報風封面**——這些本地全部會重做，做完既浪費 Grok 額度又讓 Git 暴肥（前車之鑑：`lasso-capability-test` 分支塞了 220MB）。
3. **禁止合併大型暫存分支進主分支**——若透過獨立暫存分支（如 `draft-<slug>`）傳遞 `audio_raw/*.wav`，本地挑完可用檔案後就刪掉遠端暫存分支。
4. **禁止捏造或誇大數據**：A 組若本來就能跑、或差異不明顯，必須照實寫（不要硬黑 AI）。
5. **禁止提交 `.secrets/` 或硬寫機器絕對路徑**（路徑一律相對資料夾，金鑰只讀 `GEMINI_API_KEY`）。
6. **禁止在標題或口播使用「誇大失真句」**（例如寫出小遊戲不要誇大成「塞進一整座夜市」）。

---

## 四、可直接複製貼給 Grok bot 的任務模板

```text
你是 PureAnvil 的初版內容與實測製作助理。請針對作品「<作品名稱>」（來源：<網址>）
產出一份「可直接交給本地 Mac 精修渲染」的初版工作包，放在獨立分支 draft-<slug> 的
episodes/draft-<slug>/ 目錄下。

【你必須完成】
1. 查證與拆解：把所有公開數據、工具配方、真實限制寫進 notes/verification.md。
2. 公平 A/B 實測：若你的環境與權限足夠，請讓 A/B 拿到相同規格或同一道題目並保存原始輸出、
   ab/ab_result.json 與 1280×720 截圖 screenshot_a.png / screenshot_b.png；
   若需要本機 GPU／有畫面 Chrome、桌面軟體、本地 CLI 或特殊權限，請不要硬跑或猜結果，
   改寫清楚 ab/spec.md（標記 status: "pending_local_ab"）並在腳本留待填欄位交給本地 Mac 執行。
   結果一律照實寫，不准捏造。
3. 三平台腳本（繁體中文 zh-TW，口語自然、無 AI 八股）：
   - scripts/youtube.md（目標 4–5 分鐘，含鐵砧三指標＋給不寫程式者的 3 步口訣）
   - scripts/shorts.md（目標 40–55 秒）
   - scripts/threads.md（含給原作者的英文技術提問）
4. 切段與配音：產出 segments.json（每段 5–24 秒）、timeline.json、timeline_shorts.json，
   並用 gemini-3.8-flash-tts（voice: Puck, zh-TW）將每段輸出到 audio_raw/*.wav。
5. 寫一份簡短 README.md 列出所有檔案、核心發現與已知缺口。

【嚴格禁止】
- 不要在台詞、標題或檔名寫「EP.XX」編號（本地統一編號）。
- 不要渲染 .mp4、不要合成自製 BGM、不要製作封面圖（本地會用正式 BGM 與漫畫封面重做）。
- 不要把這條分支合併進主分支；不要寫死絕對路徑；不要提交任何 API 金鑰。
```

---

## 五、本地 Mac 接手精修 5 步（極省 Token）

1. **挑檔**：`git fetch origin draft-<slug>`，只用 `git show` 把文字檔、`ab/`、`audio_raw/*.wav` 抓進 `episodes/epXX-<slug>/`，並修正 `timeline.json` 內的 `wavPath`。
2. **補實機動態 B-roll**：用真實有畫面 Chrome 抓 8–10 張不同角度截圖＋1–2 段 50 幀動態序列（無程式碼畫面）。
3. **設計封面**：依題材調性自由挑選風格——電影海報、純實機對比、極簡紀錄片、漫畫衝擊風（可選用 `/skill-res/manga-fx.js` 與角色貼紙，**不綁死固定角色**）皆可，確保 3 秒內看懂衝突或主題。
4. **渲染＋抽幀**：套用正式 `docs/assets/audio/youtube-bgm.m4a`、`filter_complex concat` 統一 `30fps / 48kHz stereo`、跑 Pre-render Gate、抽幀目視確認無黑框與 `undefined`。
5. **上架與清理**：產出 `docs/publish/epXX-<slug>/metadata.json`＋`--dry-run`→ 確認排程上傳 → 刪除遠端暫存分支 `draft-<slug>` 保持 repo 輕盈。
