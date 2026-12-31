# Coffee Cup Navigation — 驗證與 A/B 實測報告

- **原始專案**：[Live Demo](https://suvakov.github.io/vibes/CoffeeCupNavigation/index.html)｜[Show HN 討論串](https://news.ycombinator.com/item?id=50952125)
- **創作者**：`msuvakov`（HN / GitHub：`suvakov`）
- **實測日期**：`2026-12-22`
- **花費 API 費用**：`\$0`（直接抽取線上 `<script id="engine">` 原始物理引擎在 Node.js 與 headless Chrome 實測）

---

## 一、原始碼查核（單檔 109,546 bytes HTML）

直接讀取 `<script id="engine">`（12,238 bytes，零 DOM 依賴、可直接於 Node.js 執行）確認之關鍵常數與模型：
- **時間步長與角度掃描**：`DT = 1/400 s`、`NB = 72`（每 `5°` 一次，一次模擬同步評估 72 個杯蓋方位角）
- **真實紙杯幾何尺寸（mm）**：`8 oz (79/55/93)`、`12 oz (89/58/112)`、`16 oz (89/58/135)`、`20 oz (89/60/160)`（註記對齊 Solo 412/316）
- **貝索函數 $J_1$ 模態根**：`XI = [1.84118, 5.33144, 8.53632]`（主模態球擺＋`n=2, 3` 高階晃動模態）
- **飲品邊界層阻尼**：
  - `black`：`nu = 3.7e-7, mult = 3`（約 80°C 水，含髒表面＋接觸線修正）
  - `latte`：`nu = 5.0e-7, zeta = 0.06`（奶泡阻尼，引用 Sauret et al. 2015）
- **額外物理項**：科氏力（`±2 * Om * v`）、杯蓋拍擊與破浪能量耗散（`extra = 0.8 * over + 0.5 * steep`）、SHRP2 自然駕駛峰值與步態諧波比（Mazza 2008 / Kavanagh 2009）
- **即時 UI 截圖**：[coffee_live_ui.png](file:///Users/appgongyong/pureanvil/episodes/ep15-coffee-cup/ab/coffee_live_ui.png)（`City drive` 最佳角 `285 port`、`0.10 mL` vs 最差 `000` `3.5 mL`，與 Node.js 實測完全一致）

---

## 二、物理引擎 A/B 實測（`ab_coffee.mjs`）

腳本：[ab_coffee.mjs](file:///Users/appgongyong/pureanvil/episodes/ep15-coffee-cup/ab/ab_coffee.mjs)｜原始數據：[physics_results.json](file:///Users/appgongyong/pureanvil/episodes/ep15-coffee-cup/ab/physics_results.json)

### 實驗組別
- **Group B（完整原版引擎）**：保留 `n=2,3` 高階模態、科氏力、杯蓋拍擊／破浪耗散。
- **Group A1（直覺盲擺）**：固定把飲口朝前 `0°` 或朝後 `180°`（常見習慣）。
- **Group A2（簡化物理版）**：移除 `n=2,3` 高階模態、移除科氏力、移除杯蓋拍擊阻尼（`extra = 0`）。

### 實測總表（`16 oz`, `gap = 8.5 mm`, `walk N=24`, `car N=120`）

| 情境 | 完整引擎最佳角 / 灑出量 | 完整引擎最差角 / 灑出量 | 最佳 vs 最差 | 朝前 `0°` 灑出 | 朝後 `180°` 灑出 | 簡化版最佳角 / 灑出量 | 角度誤差 | 照簡化版擺法在完整版灑出 |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **走路正常（黑咖啡）** | **`270°` / `0.472 mL`** | `0°` / `2.560 mL` | **5.42×** | `2.560 mL` | `1.842 mL` | `0°` / `9.858 mL` | **`90°`** | **`2.560 mL`（剛好最差角！）** |
| 走路正常（拿鐵奶泡） | `220°` / `0.003 mL` | `0°` / `0.047 mL` | 14.56× | `0.047 mL` | `0.014 mL` | `275°` / `0.000 mL` | `55°` | `0.016 mL` |
| **走路滑手機（黑咖啡）** | **`265°` / `3.157 mL`** | `0°` / `15.185 mL` | **4.81×** | `15.185 mL` | `13.088 mL` | `0°` / `157.859 mL` | **`95°`** | **`15.185 mL`（剛好最差角！）** |
| 快走 1.9 m/s（黑咖啡） | `180°` / `20.387 mL` | `30°` / `22.790 mL` | 1.12× | `22.511 mL` | `20.387 mL` | `0°` / `153.866 mL` | `180°` | `22.511 mL` |
| **市區開車（黑咖啡）** | **`285°` / `0.102 mL`** | `0°` / `3.455 mL` | **33.89×** | `3.455 mL` | `1.011 mL` | `280°` / `1.413 mL` | `5°` | `0.101 mL` |
| 市區開車（拿鐵奶泡） | `295°` / `0.000 mL` | `130°` / `0.148 mL` | ∞ | `0.027 mL` | `0.000 mL` | `295°` / `0.000 mL` | `0°` | `0.000 mL` |
| **急煞松鼠（黑咖啡）** | `95°` / `0.000 mL` | `0°` / `11.110 mL` | ∞ | `11.110 mL` | `0.083 mL` | `260°` / `0.603 mL` | `165°`\* | `0.002 mL` |
| 急煞松鼠（拿鐵奶泡） | `90°` / `0.000 mL` | `0°` / `10.777 mL` | ∞ | `10.777 mL` | `0.000 mL` | `265°` / `0.000 mL` | `175°`\* | `0.000 mL` |

> \* 急煞（`panic`）為純直線減速，`90°–95°` 與 `260°–265°` 對稱，真實灑出差異極小（`0.000` vs `0.002 mL`）；真正致命的落差在 **走路（黑咖啡）** 與 **市區開車（黑咖啡）**：簡化版少了杯蓋拍擊阻尼與高階模態，不僅把灑出量高估 `20×–50×`（`0.472 → 9.858 mL`、`3.157 → 157.859 mL`），還把最佳角直接算成最差的 **`0°`**。

### 奶泡物理阻尼對比（Black vs Latte）
- 走路正常（最佳角）：`0.472 mL → 0.003 mL`（**減少 99.4%**，最差 `0°` 也從 `2.560 → 0.047 mL`）
- 市區開車（最佳角）：`0.102 mL → 0.000 mL`（最差 `0°` 從 `3.455 → 0.027 mL`，**減少 99.2%**）

---

## 三、Web Worker vs 主執行緒效能實測（`ab_worker_perf.mjs`）

腳本：[ab_worker_perf.mjs](file:///Users/appgongyong/pureanvil/episodes/ep15-coffee-cup/ab/ab_worker_perf.mjs)｜原始數據：[worker_perf_results.json](file:///Users/appgongyong/pureanvil/episodes/ep15-coffee-cup/ab/worker_perf_results.json)

| 指標（`City drive`, `N=120` 實機 Chrome 測量） | Group A：強制主執行緒（`Worker = undefined`） | Group B：啟用 Web Worker |
| :--- | ---: | ---: |
| 完成總耗時（`solveMs`） | **`1,952.8 ms`** | `2,459.7 ms` |
| `rAF` 最大幀間隔（`maxGapMs`） | `16.8 ms` | `16.8 ms` |
| 超過 `50 ms` 卡頓幀數 | **`0`** | **`0`** |
| `LongTask` 數量 | **`0`** | **`0`** |
| 算出的最佳角 | `285 port`（`0.10 mL`） | `285 port`（`0.10 mL`） |

> **反直覺的誠實發現**：因為作者在 `makeSolver` 迴圈裡每一輪都加了 `await nap()`（`setTimeout(0)`）主動讓出主執行緒，所以**即使沒有 Web Worker，UI 依然全程穩跑 60 fps 零掉幀**，而且主執行緒少了跨執行緒傳訊息的開銷，反而比 Web Worker 快了 **`506.9 ms`（約 20.6%）**。這本身就是一個非常棒的工程彩蛋：「不要迷信開了 Worker 就一定比較快，真正的防卡頓是 cooperative yielding（主動讓出時間片）」。

---

## 四、誠實評估（是否夠格做一集？）

**強烈推薦！而且是最完整、最反直覺的一集素材：**
1. **視覺極度適合拍成影片**：藍圖海事風格的 `S.S. SLOSH` 咖啡杯即時晃動＋極座標玫瑰圖，辨識度爆表（見 [coffee_live_ui.png](file:///Users/appgongyong/pureanvil/episodes/ep15-coffee-cup/ab/coffee_live_ui.png)）。
2. **三層可驗證 A/B 全部有硬數字**：
   - 飲口擺法對比：市區開車 **`285°`（`0.102 mL`）vs `0°`（`3.455 mL`）＝ 33.89×**；走路滑手機 **`265°`（`3.157 mL`）vs `0°`（`15.185 mL`）＝ 4.81×**。
   - 簡化物理 vs 完整物理：少了杯蓋拍擊阻尼與高階模態，走路場景直接**算錯 `90°`（指向最差角 `0°`）且灑出量爆衝 `20×–50×`**。
   - 黑咖啡 vs 奶泡拿鐵：**`zeta = 0.06` 讓灑出量暴跌 99%+**。
   - Web Worker 神話破除：因為作者加了 `await nap()`，主執行緒照樣 **0 掉幀**還快了 **507 ms**。
