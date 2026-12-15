# PureAnvil 影片視覺說明組件手冊（UI Components Guide）

PureAnvil 影片中的所有動態圖卡、程式碼編輯器、終端機紅綠燈、架構流程圖與字幕，**全部是由 HTML + CSS ([resources/pureanvil-stage.css](../resources/pureanvil-stage.css)) 搭配 `window.setTime(t)` 在 Headless Chrome 中逐幀渲染而成**。這樣做的好處是不需要手動在剪輯軟體拉幾十個遮罩跟關鍵影格，且中英文與等寬程式碼字體永遠銳利。

---

## 一、核心渲染原理（Deterministic `window.setTime(t)`）

每個舞台 HTML 必須暴露全域非同步函式 `window.setTime(t)`（`t` 為當前秒數浮點數，例如 `12.43333`）：
1. **禁止使用非確定性動畫**：不要用 CSS `transition`、`@keyframes` 或 `setInterval`（因為 Chrome 截圖速度與真實時間不同步，會導致動畫忽快忽慢）。
2. **所有位移與縮放皆由數學公式計算**：
   ```js
   // 例：在 t = 18.0s 時花 0.35s 放大 3.5% 特寫終端機紅燈
   const p = Math.max(0, Math.min(1, (t - 18.0) / 0.35));
   const ease = 1 - Math.pow(1 - p, 3); // cubic ease-out
   el.style.transform = `scale(${1 + 0.035 * ease})`;
   ```
3. **外部圖片（如實玩影片序列幀）必須 `await onload`**：切換 `<img src="/gp/gp_0042.jpg">` 時，務必在 `Promise` 內等待 `img.onload` 完成才 return，確保絕不截到空白幀。

---

## 二、11 大標準視覺說明組件清單（引用 `pureanvil-stage.css`）

### 1. 品牌頂欄與進度膠囊（`.pa-topbar` / `.pa-brand-pill` / `.pa-step-pills`）
- **用途**：固定在畫面頂部，建立頻道識別度，並讓觀眾隨時知道現在講到哪一段（例：`1. 開場實機` → `2. 硬核護欄` → `3. 現實代價` → `4. A/B 實測` → `5. 實戰總結`）。
- **寫法**：當前段落加上 `.active`（藍）、`.active-red`（對照組翻車）或 `.active-green`（實驗組過關）。

### 2. 實機／網頁展示外框（`.pa-showcase-card` ＋ `.pa-crt-frame`）
- **用途**：包裝實玩影片序列圖（`gp_XXXX.jpg`）或 `capture_webpage.mjs` 拍下的 GitHub Repo 截圖，底部搭配 3 格規格晶片（`.pa-spec-chip`，例如 `1982 年 1MHz`、`僅 64 KB`、`編譯期自動護欄`）。
- **防穿幫鐵律**：裁切實玩畫面時，用固定像素寬高把無關的網頁邊緣（如切一半的鍵盤說明文字）移出 `overflow: hidden` 視窗外，只留完整的核心畫面。

### 3. 架構與護欄流程圖組件（`.pa-arch-flow` / `.pa-gate-card`）
- **用途**：用於「Strong Accept 技術拆解」段落（例如《LEST》組譯器的 4 道無情安檢護欄）。
- **互動表現**：隨口播講到第幾道關卡，依時間戳將對應的 `.pa-gate-card` 加上 `.lit`（邊框亮起琥珀金／翠綠光暈），右側搭配「錯 1 個 byte → 當場退件重寫」的閉環箭頭卡。

### 4. 實務批評高對比標籤卡（`.pa-critique-grid` / `.pa-critique-card` ＋ `.pa-quote-banner`）
- **用途**：用於「實務代價與真實吐槽」段落。每張卡包含醒目編號標籤（如 `01｜老手的外骨骼，不是零門檻奇蹟`）與一句白話拆解；底部可搭配創辦人個人試玩金句橫幅（`.pa-quote-banner`，如 `「只要夠好玩，是什麼方式做的 I do not care.」`）。

### 5. VS Code 實測工作區（`.pa-vscode`）
- **16:9 橫版配置**：左欄 `37%` 為 `AI CODING AGENT` 對話與狀態紀錄欄（`.pa-agent-pane`），右欄 `63%` 上半為語法高亮程式碼（`.pa-editor-pane`）、下半為 `TERMINAL`（`.pa-term-pane`）。
- **9:16 直版配置**：改為純上下分屏（上半 `46%` 放 Prompt＋程式碼、下半 `54%` 放 `TERMINAL`），讓所有關鍵字集中在手機中軸線。
- **程式碼修改高亮**：實驗組 B 自動修好 Bug 時，在新改好的那幾行包上 `<span class="pa-hl-fix">...</span>`（綠底＋左側翠綠邊線），觀眾不用讀懂語法也能一眼看到 AI 改了哪裡。

### 6. 終端機紅綠燈測試列（`.pa-test-row.fail` / `.pa-test-row.pass` ＋ `.pa-sum-bar`）
- **用途**：把真實 `node --test` 跑出來的結果視覺化為高對比紅／綠膠囊列，最後彈出全寬總結橫幅（`✖ 4 FAILED ❌` vs `✔ 5 PASSED ✅`），同時在混音軌對應秒數觸發 `buzz.wav` 或 `success.wav`。

### 7. 白話災情翻譯卡（`.pa-disaster-card`）
- **用途**：替非工程師觀眾把冷冰冰的 AssertionError 翻譯成有畫面的災情（例如：`😱 負數數量未擋 ➔ 算出 -$200 倒貼客人 ❌`）。
- **防重疊鐵律**：絕對不可使用 `position: absolute` 蓋在終端機測試列上方！在 16:9 放在左欄底部空白處；在 9:16 放在上半部程式碼下方的留白區。

### 8. A vs B 同框總結定格卡（`.pa-ab-compare`）
- **用途**：A/B 實測結尾定格 2–5 秒，左紅右綠（16:9）或上紅下綠（9:16）並列大字分數（`✖ 4 FAILED / 5` vs `✔ 5 PASSED / 5`）與三點白話差異，不開聲音也能秒懂結論。

### 9. 實戰法則總結 ＋ 頻道訂閱導流卡（`.pa-takeaway-list` ＋ `.pa-sub-cta`）
- **用途**：長片片尾依序點亮 2–3 條明天就能抄的實戰法則，右側或下方嵌入 `docs/assets/pureanvil-avatar.png` 品牌頭貼、實玩小視窗與訂閱／留言互動提問；Shorts 版則加上動態上下跳動箭頭 `Math.sin(t * 9) * 14` 指向底部「關聯影片」。

### 10. 截圖即用｜白話萬用咒語卡（`.pa-prompt-recipe`）＋ 白話類比膠囊（`.pa-analogy-pill`）
- **用途**：專為非工程背景的 AI 愛好者設計「任意門」。`.pa-analogy-pill` 嵌在技術護欄／架構卡底部，用半句生活經驗翻譯專有名詞；`.pa-prompt-recipe`（含 `.pa-recipe-badge`、`.pa-recipe-title`、`.pa-recipe-box`、`.pa-recipe-tip`）則於 A/B 實測或片尾總結右側並列呈現，印出「暫停截圖就能直接複製貼進 ChatGPT / Claude / Gemini 的中文萬用咒語」（優先呈現「鎖參考範例 ➔ 定禁止與邊界 ➔ 分步驗收」三步結構），讓不寫程式的觀眾也能帶著具體做法離開。
- **排版鐵律**：在 `1920×1080` 片尾雙欄舞台（`grid-template-columns: 1fr 730px`）中，左側放精簡版 3 條法則、右側放 `.pa-prompt-recipe`，確保手機全螢幕觀看也清晰不溢出安全區。

### 11. 鐵砧三指標體檢卡（`.pa-anvil-audit` ＋ 紅黃綠燈號膠囊）
- **用途**：專用於 Peer Review / 現實代價段落，對作品做反 One-Shot 抽卡誠實評級（**重現度 / 可控度 / 長久度**）。
- **寫法與互動**：外框 `.pa-anvil-audit` 含標題 `.pa-audit-title` 與三列 `.pa-audit-row`（各自包含 `.pa-audit-metric`、`.pa-audit-note` 與右側燈號膠囊 `.pa-light-pill`：`.pa-light-red` `🔴 純抽卡`、`.pa-light-amber` `🟡 半可控`、`.pa-light-green` `🟢 可複用`）。在 `window.setTime(t)` 中依口播節奏逐列加上 `.lit` 點亮，置於 16:9（`top: 114px .. bottom: 138px`）或 9:16（`top: 420px .. 1420px`）安全區內。

### 12. 視覺焦點防護（背景毛玻璃遮罩）＋ 2.1 像素角色／熔爐史萊姆系統
- **背景淺景深微柔焦鐵律**：當前景出現任何講解卡、程式碼對比或體檢卡時，若底圖為網頁／GitHub／終端機等高文字密度畫面，**必須在卡片層下方自動開啟淺景深微霧化＋底部字幕漸層遮罩**（`backdrop-filter: blur(3px) saturate(0.85)` ＋ 上半 48% 壓暗、底部字幕區漸層至 90% 深黑），保留真實背景輪廓同時消除文字干擾；無前景卡片的全螢幕原片／實機展示時則自動關閉遮罩。
- **Comms Box 18 種表情輪替**：依場景切換 `glasses_glint`（抓洞破案）、`facepalm`（算力帳單／翻車）、`sip_coffee`（看 A 組抽卡）、`alert_red`（高危漏洞／🔴）、`laugh`（幽默反轉）、`thumbs_up`（🟢／CTA）等，消除單調感。
- **熔爐火花史萊姆＆進度條跟跑**：`R.slimeCompanion`（Comms Box 框頂）與 `R.slimeProgress`（底部／頂部熔岩進度條 0%→100% 跟跑）於 2.0/2.1 CRT 舞台預設啟用；全身橫向 8-bit 動作庫（`docs/assets/sprite/`，共 21 組 × 6 幀）含鐵匠（`walk/run/jump/dodge/slide/smash/inspect/panic/cheer/sit_coffee/idle_breathe/nap`）與三色粗像素史萊姆（`slime_hop/slime_dash/slime_celebrate` ＋ 橘/紅/綠三色各自的 `idle` 與 `nap`），依段落劇本自然出場。

---

## 三、底部同步字幕組件（`.pa-subtitle-wrap` / `.pa-subtitle-pill`）

- 字幕陣列格式：`[startSec, endSec, '一般文字與<span class="pa-hl">重點亮黃字</span>']`。
- 每句控制在 **14–24 個中文字**內，每句挑 1 個核心關鍵詞包上 `<span class="pa-hl">`（`#fde047` 高對比亮黃色），大幅提升觀眾視線停留率。
