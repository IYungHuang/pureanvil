# Threads EP.15 拆解串文｜dreamcore

- **題材**：dreamcore（`u/Ordinary_Flatworm674` / GitHub `Dan-k391`）
- **原站連結**：https://dan-k391.github.io/dreamcore/
- **GitHub**：https://github.com/Dan-k391/dreamcore
- **敘事原型**：`D. 反直覺暴論體`
- **潤稿狀態**：已通過 `pureanvil-editorial` 終審

---

### 1/5（Hook｜反直覺暴論破題）
很多人用 AI 做 3D 畫面越改越醜，不是模型不夠聰明，是你還在用形容詞求它「蓋高一點、開闊一點」。

最近在 `r/vibecoding` 挖到這個叫 `dreamcore` 的網頁遊戲，29 個夢核泳池、柱廊跟黃光走廊——我們打開 Chrome 抓包一查：**外部貼圖 0、3D 模型 0、字型與音效檔 0**。整個壓成單一離線 HTML 檔只有 **538.8 KB**。

---

### 2/5（實測數據｜完整版 vs 精簡單檔版）
我們直接在同一機位 `pool-hall`（`1280×720`）做實機 A/B：
- **完整多檔版 `index.html`**：`98` 個請求 / `1,021.8 KB` / 冷啟動 `19.77 s`
- **精簡單檔版 `dreamcore-ultra.html`**：`1` 個請求（**-99.0%**）/ `538.8 KB`（**-47.3%**）/ 冷啟動 `17.61 s`（快 `2.16 s`）
- **像素平均 RGB 誤差**：只有 **`2.81 / 255`（1.1%）**，肉眼幾乎分不出來。

意外發現它還內建動態解析度縮放：負載輕的 `backrooms` 自動拉到 `1203×676` 穩跑 60 fps，光影最重的 `night-hall` 就退到 `720×405` 保 30 fps。

---

### 3/5（真正狠的地方｜開源 `AGENTS.md`）
這專案雖然只有 1 顆星，但作者把整套「AI 藝術總監」工作流全開源了（`AGENTS.md` + `art/process.md`）：
1. **禁講形容詞**：文件直接記了一筆——講「taller / more open」害夕陽拱廊連改 4 輪亂飄。改成量畫面比例與消失點，再用 50% 灰階素模疊圖對齊。
2. **只審截圖不審程式碼**：`views.json` 固定機位拍圖，交給 Blind Critic 盲測員，不讓它知道「哪裡很難寫」。
3. **不直接調色糊弄**：要求重建物理光源跟建築，水面反射跟著結果走。

---

### 4/5（誠實代價 + 普通人能抄的 3 步）
現實代價也很清楚：純程序化冷啟動每次都要等 **17–22 秒**，`night-hall` 在重光影下會縮解析度。但就算不寫程式，這套方法也能直接拿去用 ChatGPT / Claude / Gemini：
- **鎖參考範例**（給圖或比例，不給形容詞）
- **定禁止與邊界**（先寫死什麼不准亂改）
- **分步驗收**（開新對話當盲測審查員，只丟成品截圖挑錯）

---

### 5/5（給原作者的英文技術提問，可直接留在 Reddit / GitHub）
> Your `AGENTS.md` + `art/process.md` workflow is seriously impressive—especially banning adjectives like "taller" or "more open" after four drifting passes and enforcing blind screenshot critique. Two quick questions:
> 1. For the `room-streaming` update, how did you make sure procedural Three.js geometries and materials are disposed cleanly without frame hitches when crossing room thresholds?
> 2. Did you run the Blind Critic subagent automatically after every `shots.mjs` batch, or trigger it manually on major geometry changes?
