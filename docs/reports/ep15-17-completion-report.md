# PureAnvil EP.15–EP.17 完工驗收報告（2026-12-22）

> **上傳狀態**：依指示，三集共 6 支成片（12 支 `final`＋`no-vo` 檔案）與 9 張封面**全數保留於本機，未上傳 YouTube**。
> **配音規範**：三集共 32 段口播**一律使用 `Puck` 聲線**，透過 `gemini-api tts`（`gemini-3.8-flash-tts`、`zh-TW`）逐段導演級生成，並全數通過本機 `asr_check.py` 驗收。

---

## 一、總覽表（皆已通過 `ffprobe` 48 kHz 立體聲 AAC + 30 fps 驗收）

| 集數 | 作品 | 類型 / 敘事原型 | 長片時長 / 檔案大小 | Shorts 時長 / 檔案大小 | 鐵砧三指標 | ASR 驗收 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **EP.15** | **dreamcore** | App / `D. 反直覺暴論體` | `4m54s` (`294.0s`) / `38.0 MB` | `44.2s` / `7.0 MB` | 🟢🟢🟡 | 11 段無漏句（2 段英譯誤標） |
| **EP.16** | **Coffee Cup Navigation** | App / `A. 實測吐槽體` | `4m20s` (`260.5s`) / `32.1 MB` | `48.4s` / `6.5 MB` | 🟢🟢🟡 | **`flagged: none`（全通過）** |
| **EP.17** | **SYMPHONY OF THINGS** | Video / `B. 人物與極端反差體` | `3m53s` (`233.2s`) / `19.9 MB` | `42.1s` / `4.5 MB` | 🟢🟢🟢 | **`flagged: none`（全通過）** |

---

## 二、逐集產出路徑與核心亮點

### EP.15《dreamcore》
- **成片**：
  - 長片：`docs/assets/videos/youtube-15-dreamcore-full-final.mp4` / `-no-vo.mp4`
  - Shorts：`docs/assets/videos/shorts-15-dreamcore-final.mp4` / `-no-vo.mp4`
- **封面（3 張）**：
  - `docs/assets/thumbnails/ep15-dreamcore-thumbnail-a.jpg`（完整版 vs 單檔版對決）
  - `docs/assets/thumbnails/ep15-dreamcore-thumbnail-b.jpg`（`night-hall` 底圖）
  - `docs/assets/thumbnails/shorts-15-dreamcore-thumbnail.jpg`（`sea-colonnade` 直式）
- **腳本**：`docs/youtube/youtube-15-dreamcore.md`、`docs/shorts/shorts-15-dreamcore.md`、`docs/threads/threads-15-dreamcore.md`
- **核心實測數據**：0 外部貼圖／3D 模型；`index.html`（`98` 請求 / `1,021.8 KB` / `19.77s`）vs `dreamcore-ultra.html`（`1` 請求 / `538.8 KB` / `17.61s`），RGB 平均誤差僅 **`2.81 / 255`（1.1%）**；開源 `AGENTS.md` + `art/process.md` 反形容詞規範與 50% 灰階素模疊圖。
- **抽幀檢查筆記**：9 張關鍵幀無重疊、無裁切。小細節：`shorts_03_cta.jpg` 的三步卡亮燈節奏偏慢（第 2 步於 `8.0s` 亮起），三欄文字皆清楚可見。

### EP.16《Coffee Cup Navigation》
- **成片**：
  - 長片：`docs/assets/videos/youtube-16-coffee-cup-full-final.mp4` / `-no-vo.mp4`
  - Shorts：`docs/assets/videos/shorts-16-coffee-cup-final.mp4` / `-no-vo.mp4`
- **封面（3 張）**：
  - `docs/assets/thumbnails/ep16-coffee-cup-thumbnail-a.jpg`（藍圖底圖 + 33.89× 爆點）
  - `docs/assets/thumbnails/ep16-coffee-cup-thumbnail-b.jpg`（Web Worker vs 主執行緒對決）
  - `docs/assets/thumbnails/shorts-16-coffee-cup-thumbnail.jpg`（`S.S. SLOSH` 直式）
- **腳本**：`docs/youtube/youtube-16-coffee-cup.md`、`docs/shorts/shorts-16-coffee-cup.md`、`docs/threads/threads-16-coffee-cup.md`
- **核心實測數據**：市區開車 `285°`（`0.102 mL`）vs `0°`（`3.455 mL`）＝ **`33.89×`**；刪掉高階模態＋科氏力＋杯蓋拍擊阻尼的簡化版在走路場景**偏 `90°–95°` 直接指向最差角 `0°`** 並高估 `20×–50×`；拿鐵奶泡（`zeta=0.06`）少灑 **99.4%**；關掉 Web Worker 主執行緒靠 `await nap()` 維持 **`0` 卡頓幀且快 `506.9 ms`**。
- **抽幀檢查筆記**：8 張關鍵幀全數清晰無重疊。

### EP.17《SYMPHONY OF THINGS（사물 교향곡）》
- **成片**（採 **Film Screening 雙靜音試映窗**，`muteWindows=[[106.57,114.77],[129.57,140.91]]` 將 BGM 平滑淡出至 `0%`，完整保留兩段原畫原音）：
  - 長片：`docs/assets/videos/youtube-17-symphony-of-things-full-final.mp4` / `-no-vo.mp4`
  - Shorts：`docs/assets/videos/shorts-17-symphony-of-things-final.mp4` / `-no-vo.mp4`
- **封面（3 張）**：
  - `docs/assets/thumbnails/ep17-symphony-of-things-thumbnail-a.jpg`（`208.0 ms` vs `4.6 ms`）
  - `docs/assets/thumbnails/ep17-symphony-of-things-thumbnail-b.jpg`（11 物件 + 鐵砧 🟢🟢🟢）
  - `docs/assets/thumbnails/shorts-17-symphony-of-things-thumbnail.jpg`（直式對比）
- **腳本**：`docs/youtube/youtube-17-symphony-of-things.md`、`docs/shorts/shorts-17-symphony-of-things.md`、`docs/threads/threads-17-symphony-of-things.md`
- **核心實測數據**：公平同規格動態 MP4 vs MP4——固定 `1.0s` 硬切平均誤差 **`208.0 ms`**（最大 `340.0 ms`，歪半拍） vs Python+FFmpeg 88 BPM 對拍 **`4.6 ms`**（最大 `14.3 ms`，全鎖在 1 幀內，**`45.2×`**）。
- **技術修復紀錄**：首次 `concat -c:a copy` 因試映窗音軌（`48kHz stereo`）與分段音軌參數不一出現 AAC 解碼警告；已立即改用 `filter_complex concat` 統一重採樣至 `48kHz stereo` 輸出，**零錯誤完成**。
- **誠實限制提醒**：本機 `yt-dlp` 下載原片 `dNGt1uoe0js` 遇 `HTTP 403`，影片與口播內已明確揭露；若之後升級 `yt-dlp` 或手動抓原片，可再補做第 54 秒計時器原片逐幀鑑識。

---

## 三、明天檢視後的建議下一步
1. **試聽試看三支長片與三支 Shorts**（特別推薦確認 **EP.17 兩段靜音試映窗** `1:46–1:55` 與 `2:09–2:21` 的聽感落差）。
2. 決定哪些要**微調**、哪些可直接產出 **Publish Pack 上傳 YouTube（Unlisted／排程）**。
3. 若滿意目前版本，可安排一次 **git commit & push**（注意不要 commit 大型渲染 MP4、`.secrets/`、`.claude/` 或 `build_*.log`）。
