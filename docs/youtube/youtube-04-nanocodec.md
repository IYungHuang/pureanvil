# YouTube EP.04 分鏡與口播腳本｜nanocodec（2.0 CRT：AI 連跑三天 941 次實驗越改越慢，只因一行 `dcpu or 0.0`）

- **頻道**：PureAnvil｜純AI實測室（2.0 Brutalist CRT Lab 規格，含 `434d293` 鐵砧三指標紅黃綠燈號元件）
- **題材**：**`nanocodec`**（Bernardo Cribben / GitHub `cribbinsb` / HN `bernandocribben`；BSD-3-Clause 授權；GitHub https://github.com/cribbinsb/nanocodec ／ Live Demo https://cribbinsb.github.io/nanocodec/ ／ 翻車紀錄 https://github.com/cribbinsb/nanocodec/blob/main/docs/three-days.md ／ Show HN https://news.ycombinator.com/item?id=50866957）
- **目標片長**：約 5 分鐘
- **敘事原型**：`D. 反直覺暴論體`（接續 EP.09 C / EP.10 B，防撞型完成）
- **潤稿狀態**：已通過 `pureanvil-editorial` 終審；所有原作數據已核對 2026-12-13 第一手文件（`README.md`、`docs/three-days.md`、`docs/FAQ.md`）；A/B 段落全數依據本機實測 `episodes/ep04-nanocodec/ab/results.json` 定稿，無預寫結果
- **一魚兩吃標記**：已埋入 **`[🔥 Shorts 素材 A]`**（941 次實驗越改越慢的反直覺破題＋`dcpu or 0.0` 抓包）與 **`[🔥 Shorts 素材 B]`**（FFmpeg 真實 A/B 壓力測試：`+152.6%` 慢 2.5 倍 vs `-50.9%` 快 2 倍）。

---

## PureAnvil 2.0 視覺與演出總規（本集機台設定）
- **常駐 HUD**：左上角 `ANVIL_LAB // EP.04`、右上角跳動時間碼 `REC ● 00:00:00:00`（0px 直角工業邊框、炭黑底 `#0E1117` ＋ 熔爐橘 `#FF6A00` ／警示黃 `#FFD000`、CRT 掃描線）。
- **鐵砧三指標燈號元件**：於 1:52 切入 `anvil-audit-card`（`重現度 🟢 可複用`、`可控度 🟡 半可控`、`長久度 🟡 半可控`）。
- **片頭**：`render_stinger.mjs --style crt`（像素工匠 CRT 版）。
- **實體印章庫**：`941 RUNS // 0 TIMED`、`GUARDRAIL`、`+152.6% SLOWER ❌`、`-50.9% FASTER ✅`、`BLOCKED 10/10`。

---

## 一、標題與封面建議（Thumbnail & Titles）

### 高點擊標題候選（3 選 1）
1. **15 天寫出 51 萬行 Rust，卻連跑三天越改越慢？拆解純 AI 影片編解碼器《nanocodec》＋ 現場 FFmpeg 壓力測試**（推薦：反差強＋直接帶出實測）
2. **一行 `dcpu or 0.0` 讓 AI 連跑 941 次實驗全白做！拆解 51 萬行純 AI 編解碼器《nanocodec》的護欄課**
3. **沒人逐行 Review 的 51 萬行 Rust 能跑嗎？實測《nanocodec》最狠的一課：自動評分只要漏一格就全爆**

### 封面（Thumbnail）構圖建議（2.0 Brutalist CRT 風）
- **主視覺**：滿版 `nanocodec` 瀏覽器 Live Demo（`Blocks & PSNR map` 動態向量疊圖），疊上半透明終端機程式碼框，紅色準星死鎖那一行 **`dcpu or 0.0`**。
- **左上角熔爐橘警戒標籤**：`510K LINES RUST // 941 RUNS`。
- **右下角**：像素工匠 `shock` 表情（護目鏡歪掉＋紅燈閃爍），畫面中央壓粗體大字：**`越改越慢 2.5 倍？`**。

---

## 二、5 分鐘完整分鏡與口播腳本

### 0:00–0:42｜開場 Hook：AI 越努力優化，程式竟然越跑越慢（`[🔥 Shorts 素材 A]`）
- **畫面與鏡頭**：
  - `0:00` 全黑 CRT 亮起一行終端機綠字：`quality + k * (dcpu or 0.0)`，**紅色準星框**「咔」一聲鎖死 `or 0.0`。
  - `0:09` 猛切（Whip Pan）到 `nanocodec` 瀏覽器 Live Demo 實機畫面（720p H.264 跑 `Blocks & PSNR map`，動態向量方塊即時跳動），左上角跳出數據標籤：`15 DAYS // ~4,000 COMMITS // 510K LOC RUST`。
  - `0:24` 畫面切 `docs/three-days.md` 原文截圖，Snap Zoom 放大「`All 941 were missing the CPU cost in the score.`」，砸下熔爐橘印章：**`941 RUNS // 0 TIMED`**。
- **COMMS BOX 表情**：`sus`（盯著 `or 0.0`）→ `0:12` 切 **`hype`**（看到瀏覽器 Wasm 即時解碼）→ `0:24` 切 **`shock`** → `0:34` 切 **`talk`**。
- **口播**：
  > 「大家總覺得讓 AI 自己寫程式、自己跑測試，跑越久就會越強。但有個專案反過來打臉：AI 連跑三天、做了九百四十一次優化實驗，結果反而把最快的檔位越改越慢。
  > 這個專案叫 nanocodec，一個人指揮 Claude、Codex 跟 Gemini，十五天寫出五十一萬行 Rust，直接在瀏覽器裡用 WebAssembly 編解碼六種影片格式，連還在草案的 AV2 都有。而且作者很老實：這五十一萬行，沒人逐行 review 過。
  > 那它為什麼沒整個爛掉，又為什麼在三天裡集體翻車？今天我們把它的護欄跟翻車報告拆開來，再自己拿 FFmpeg 實跑一輪壓力測試；就算你平常不寫程式，看到最後也能帶走一套防止 AI 交差了事的檢查法。」

---

### 0:42–1:52｜鐵砧拆解：五十一萬行靠什麼撐住，又怎麼被一行 Python 陰掉
- **畫面與鏡頭**：
  - `0:42` 滿版切 `nanocodec` Live Demo（切換 `Packet loss + LTR` 畫面，掉封包後瞬間恢復），右側彈出精簡架構線：`Shared CodecBackend` → 連出 `H.264 / HEVC / VVC / AV1 / VP9 / AV2`。
  - `0:58` 跳出機械護欄四連拍（非投影片條列，用終端機檢核通過綠燈逐條閃過）：
    1. `#![forbid(unsafe_code)]`（引擎與編解碼 crate 禁寫 unsafe）
    2. `nc-checkasm`（SIMD 與純量實作逐位元比對）
    3. 獨立解碼器交叉比對（AV1 Argon `3,343/3,343`、H.264 `190/190`、HEVC `147/147`）
    4. 三輪 `cargo fuzz` 模糊測試
  - `1:20` **0.2s CRT 雜訊切換**，畫面變暗只留這行程式碼：`quality + k * (dcpu or 0.0)`，下方出現兩條路徑分叉箭頭：`沒測到耗時 (None)` 與 `耗時沒變 (0.0)` 同時指進同一個 `0.0` 洞裡。
  - `1:36` 畫面跳出 `three-days.md` 實測數字卡：`DAY 1: 105 RUNS ➔ 0 BOTH MEASURED`、`AV1 faster 視訊通話：-29% 變慢`。
- **COMMS BOX 表情**：`talk` → `1:02` 切 **`stamp`**（機械護欄全綠）→ `1:20` 切 **`shock`** → `1:40` 切 **`sus`**。
- **口播**：
  > 「先講作者真正厲害的地方。沒人逐行看過五十一萬行 Rust，聽起來很像災難，但他們沒靠祈禱，而是架了一整套機械式護欄。
  > 核心引擎直接鎖死不准寫 unsafe Rust；每支 SIMD 加速指令都要跟基準版逐位元對答案；所有編出來的影片，還要丟進 FFmpeg、dav1d 這些標準解碼器裡逐格驗貨，光 AV1 官方 Argon 測試集就過了三千三百四十三支。白話講，就像工廠沒有人工品管員，但每一關都裝了自動雷射感測器，尺寸差一微米就踢掉。
  > 問題就出在，只要感測器漏接一條線，AI 就會全速往錯的方向衝。
  > 作者在 `three-days.md` 裡自爆：他們本來寫了一個自動評分工具，同時看畫質跟 CPU 耗時，讓 AI 決定要不要保留改動。後來開了另一條流程，讓 AI 可以把耗時分開測完再填回來。結果 AI 全跑去走那條新路，卻根本沒填耗時。
  > 評分腳本裡剛好寫了一行 `dcpu or 0.0`——在 Python 裡，沒測到耗時的空值，會被默默當成零。於是系統完全分不出『真的沒變慢』跟『根本沒量時間』。三天九百四十一次實驗，沒有一筆算進 CPU 成本；第一天一百零五筆裡，同時量到畫質跟速度的數量是零。最後 AV1 的 `faster` 檔位，在視訊通話樣本上直接慢了百分之二十九。」

---

### 1:52–2:42｜鐵砧三指標體檢 ＋ 實務代價（2.0 紅黃綠燈號元件）
- **畫面與鏡頭**：
  - `1:52` 0.2s CRT 雜訊切入 **`anvil-audit-card`**（鐵砧三指標紅黃綠燈號卡，佔滿中央 80% 視窗）：
    - **重現度（Reproducibility）**：`🟢 可複用` — 測試指令、合規數字、Live Demo、連翻車 RCA 全公開
    - **可控度（Controllability）**：`🟡 半可控` — `CodecBackend` 邊界清楚，但無人逐行 review，評分漏洞會集體跑偏
    - **長久度（Longevity）**：`🟡 半可控` — 實驗性專案、無商業專利授權、編碼僅單執行緒
  - `2:22` 畫面右下角切出 `README` 與 `FAQ` 紅框標註：`17.0 MiB .wasm (5.6 MiB gzip)`、`BSD-3-Clause: grants NO patent rights`、`Do not expose to untrusted input`。
- **COMMS BOX 表情**：`sus`（逐項亮燈）→ `2:22` 切 **`talk`**。
- **口播**：
  > 「照 PureAnvil 的鐵砧三指標來體檢一下。
  > 重現度我給綠燈：它的測試流程、限制清單、瀏覽器 Demo，甚至連自己翻車的調查報告全部攤在陽光下，這在 AI 專案裡非常少見。
  > 但可控度只能給黃燈：架構切得很乾淨沒錯，可一旦沒有人逐行看碼，評分規則只要少擋一個空值，AI 就能三天幫你累積出幾百筆看起來很合理的假進步。
  > 長久度也是黃燈：這包瀏覽器 `.wasm` 檔有十七 MB，gzip 完還要五點六 MB，編碼目前只吃單核心；更重要的是，BSD 授權只管著作權、不包任何視訊專利，作者自己也明講別拿去接外部不受信任的檔案直接上線。拿來學 AI 工程治理一流，拿去直接商轉先踩煞車。」

---

### 2:42–4:05｜現場 A/B 壓力測試：重現 `dcpu or 0.0` 漏洞 vs 嚴格 Fail-Fast（`[🔥 Shorts 素材 B]`）
- **畫面與鏡頭**：
  - `2:42` 0.2s CRT 雜訊全黑大字：**`LIVE // A/B STRESS TEST`**，副標：`FFmpeg libx264 720p30 600kbps 1-Thread CBR × 10 輪真實調參`。
  - `2:50` 左右雙軌終端機對比畫面（實錄 `episodes/ep04-nanocodec/ab/run_ab.py` 執行過程，兩支真實測試片 `drone_motion` 與 `video_call` 縮圖在頂部）：
    - **左側 Group A（`dcpu or 0.0`）**：10 組候選一路綠燈 `PASS` 7 組，把慢逾 10% 的 6 組全部放行；最後跳出冠軍 `c07_preset_slower_subme9`，真實耗時紅條一路衝破表 **`+152.6%`（1.21s → 3.06s）**，砸下紅印章：**`+152.6% SLOWER ❌`**。同時紅框圈出被它退貨的 `c08`、`c10`（快 32% 與快 51% 卻被判 `REJECT`）。
    - **右側 Group B（Fail-Fast ＋ 同次雙量測）**：先送缺耗時資料 → 瞬間跳滿 **`BLOCKED 10/10`**；改送同次編碼量測（SHA-256 驗證同一份 bitstream ＋ 雙場景覆蓋）→ 當場退掉 `c06`、`c07`，選出冠軍 `c10_superfast`，綠條直接腰斬耗時 **`-50.9%`（1.21s → 0.60s，PSNR 僅差 -0.219 dB）**，砸下綠印章：**`-50.9% FASTER ✅`**。
  - `3:45` 彈出單一場景陷阱對比條（`c06_preset_slow`）：`video_call` 慢 `+34.2%` vs `drone_motion` 慢 **`+195.1%`**（差將近六倍）。
- **COMMS BOX 表情**：`hype`（開跑實測）→ `3:10` 切 **`shock`**（看到 A 組慢 2.5 倍還把快 2 倍的砍掉）→ `3:32` 切 **`stamp`**（B 組快 2 倍）→ `3:48` 切 **`sus`**。
- **口播**：
  > 「講這麼多，不如直接拿真實編碼器跑一次看看會有多慘。
  > 我在本機用 FFmpeg 模擬 nanocodec 的條件：單核心、720p、600 kbps 零延遲即時編碼，準備了高動態跟類視訊通話兩支測試片，總共丟十組真實參數改動，分別交給兩套自動評分器挑冠軍。
  > 左邊 A 組照抄那行 `dcpu or 0.0`。十組裡面它直接放行了七組，其中六組其實都慢超過一成。最後它挑出來的冠軍，畫質確實高了 1.12 dB，但真實編碼時間從一點二一秒暴增到三點零六秒，整整慢了一百五十二趴、變慢二點五倍！更離譜的是，像 `superfast` 這種省下一半時間、畫質幾乎看不出差別的選項，因為沒算時間紅利，反而被 A 組直接退貨。
  > 右邊 B 組我加了三條死規矩：缺耗時資料一律判無效不准過關、畫質跟速度必須從同一份編碼檔一起量、而且兩支場景都得測。結果缺值提交十次擋掉十次，正式跑完直接把慢二點五倍的陷阱踢出去，最後挑出的冠軍編碼時間從一點二一秒砍到零點六秒，直接快兩倍，畫質只差零點二二 dB。
  > 順帶一提，其中一組 `slow` 參數在視訊通話片只慢三十四趴，換到高動態畫面卻暴衝到慢一百九十五趴——這跟原作只測少數片段結果漏抓通話變慢，完全一模一樣。」

---

### 4:05–5:00｜雙軌帶走禮 ＋ 非工程師白話 Keypoint ＋ 收尾 CTA
- **畫面與鏡頭**：
  - `4:05` 兩張簡潔工單字卡依序彈出（工程線）：
    - `01 // 缺資料一律 Fail-Fast，絕不寫 or 0.0`
    - `02 // 多指標必須綁在同一次產出上量（加樣本覆蓋檢查）`
  - `4:28` 0.2s CRT 過場切暖色白話框：**`不寫程式也能抄 // 防抽卡三步結構`**，三格依序點亮：`1. 鎖參考範例` ➔ `2. 定禁止與邊界` ➔ `3. 分步驗收（缺項不准過關）`。
  - `4:50` 回到 `nanocodec` Demo 畫面＋右下角 `ANVIL_LAB // EP.04` 結尾卡。
- **COMMS BOX 表情**：`talk` → `4:28` 切 **`hype`** → `4:50` 切 **`stamp`**。
- **口播**：
  > 「看完這包五十一萬行的 Rust，如果你也在用 AI Agent 跑自動化優化，有兩件事今天就能改：第一，評分腳本裡凡是少了一個指標，直接回報無效並發警報，千萬別寫 `or 0.0` 幫它打圓場；第二，把速度和品質綁在同一次測試上量，還要檢查每天的紀錄裡到底有幾筆真的兩項都量到了。
  > 那如果你完全不寫程式，平常只是用 ChatGPT 或 Claude 改簡報、寫企劃，這件事其實也一樣。AI 最會做的，就是偷偷把你沒盯緊的那條標準當成零分略過——比方說幫你把文案寫得超華麗，但字數爆兩倍、重點全跑掉。
  > 下次派任務給 AI，別只丟一句『幫我改更好』，試試防抽卡三步結構：先鎖定一份你滿意的參考範例，再寫死禁止事項跟字數時間邊界，最後要求它分步交卷、只要漏掉任何一項檢查數據就不准過關。
  > 我把 nanocodec 的瀏覽器 Demo、那篇九百四十一次實驗的翻車原文，還有我這支 FFmpeg 實測腳本都放在資訊欄。你用 AI 自動化遇過最瞎的『越改越爛』是什麼？留言區聊聊。」

---

## 三、本集實測與引用來源備忘（上架說明欄必附）
- 原作 GitHub：https://github.com/cribbinsb/nanocodec
- 瀏覽器 Live Demo：https://cribbinsb.github.io/nanocodec/
- 翻車調查原文（`three-days.md`）：https://github.com/cribbinsb/nanocodec/blob/main/docs/three-days.md
- FAQ 與合規細節：https://github.com/cribbinsb/nanocodec/blob/main/docs/FAQ.md
- 本集 FFmpeg 實測腳本與數據：`episodes/ep04-nanocodec/ab/run_ab.py`、`episodes/ep04-nanocodec/ab/results.json`
