# Threads EP.16 拆解串文｜Coffee Cup Navigation

- **題材**：Coffee Cup Navigation（`msuvakov` / GitHub `suvakov`）
- **原站連結**：https://suvakov.github.io/vibes/CoffeeCupNavigation/index.html
- **Show HN**：https://news.ycombinator.com/item?id=50952125
- **敘事原型**：`A. 實測吐槽體`
- **潤稿狀態**：已通過 `pureanvil-editorial` 終審

---

### 1/5（Hook｜實測吐槽）
買外帶熱咖啡最煩的就是走一走從杯蓋洞噴出來。昨天打開這個叫 `Coffee Cup Navigation` 的 109 KB 單檔模擬器，直接把裡面 12 KB 的 `<script id="engine">` 抽進 Node.js 實測——**杯口朝正前方 0°，市區開車灑出量竟然是最佳角 285° 的 33.89 倍**（`3.455 mL` vs `0.102 mL`）。

---

### 2/5（物理 A/B｜刪掉三個項直接算反！）
作者連美國外帶紙杯 8/12/16/20 oz 真實尺寸、貝索函數 $J_1$ 三階晃動模態、科氏力、杯蓋拍擊耗散跟奶泡阻尼（`zeta=0.06`）都寫進去了。
我們故意跑了簡化版（移除 `n=2,3` 模態、科氏力與杯蓋拍擊阻尼）：
- 走路正常（黑咖啡）：完整版最佳 **`270°` (`0.472 mL`)**；簡化版算成 **`0°` (`9.858 mL`)** — **整整偏了 90°，直接指向最差角！**
- 走路滑手機（黑咖啡）：簡化版把灑出量從 `3.157 mL` 高估到 **`157.859 mL`（50×）**，同樣指錯成 `0°`。
- 拿鐵奶泡（`zeta=0.06`）：走路正常最佳角 `0.472 → 0.003 mL`（**-99.4%**）。

---

### 3/5（效能反直覺彩蛋｜Web Worker 沒比較快！）
實機 Chrome 測 `City drive`（`N=120`），把 `Worker` 關掉強制跑主執行緒：
- **主執行緒（無 Worker）**：**`1,952.8 ms`**、`maxGap = 16.8 ms`、`0` 卡頓幀、`0` LongTasks
- **啟用 Web Worker**：`2,459.7 ms`、`maxGap = 16.8 ms`、`0` 卡頓幀、`0` LongTasks

因為作者每輪都加了 `await nap()`（`setTimeout(0)`）主動讓出時間片，省了跨執行緒傳訊息的開銷，**主執行緒反而快 506.9 ms（20.6%）**。

---

### 4/5（帶走結論）
生活版：黑咖啡走路／市區開車把杯蓋洞轉到側邊 **`265°–285°`**，怕灑直接點拿鐵。
工程版：別迷信「多開 Worker 一定順」，先做 cooperative yielding；別為了精簡亂刪關鍵阻力項，刪錯會直接把答案算反。

---

### 5/5（給原作者的英文技術提問）
> Loved extracting `<script id="engine">` and running ablations against your solver! Two fun findings we measured: 1) stripping the higher modes + Coriolis + lid-slap damping shifts the optimal walking bearing by 90° straight onto `0°` (the worst angle in the full model), and 2) disabling `Worker` still stays at a rock-solid 60 fps (`0` LongTasks) and actually finishes ~507 ms faster thanks to `await nap()` yielding. Curious how you calibrated the `extra = 0.8 * over + 0.5 * steep` lid-slap term—pure physical intuition or kitchen-sink cup tests?
