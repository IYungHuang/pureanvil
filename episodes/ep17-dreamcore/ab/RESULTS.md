# dreamcore — 實機截圖、零外部資產驗證與 A/B 實測報告

- **線上試玩**：https://dan-k391.github.io/dreamcore/
- **GitHub**：https://github.com/Dan-k391/dreamcore（`1` star / `0` fork，2026-12-19 剛合併 `room-streaming` `f864130`）
- **創作者**：`u/Ordinary_Flatworm674`（GitHub：`Dan-k391`）
- **實測日期**：`2026-12-22`
- **花費 API 費用**：`\$0`（純 headless Chrome 實機載入與截圖）

---

## 一、零外部資產網路封包驗證

實機載入 `https://dan-k391.github.io/dreamcore/#7.5,-3,0.75,-0.18`（完整抓包紀錄：[ab_results.json](file:///Users/appgongyong/pureanvil/episodes/ep17-dreamcore/ab/ab_results.json)、[capture_telemetry.json](file:///Users/appgongyong/pureanvil/episodes/ep17-dreamcore/ab/capture_telemetry.json)）：
- **外部貼圖／3D 模型／音訊檔請求數**：**`0`**（正則過濾 `.png/.jpg/.webp/.glb/.gltf/.obj/.fbx/.hdr/.exr/.wav/.mp3/.woff2` 全數為零）
- **主要檔案組成**：`three.module.js`（274 KB 壓縮傳輸）＋純 JS 程序化生成器（`lights.js`、`water.js`、`mat.js`、`sky.js`、`player.js`、`build.js`、`physics.js`、`portals.js`、`sound.js`、`post.js`）
- **總傳輸大小**：
  - 完整多檔版（`index.html`）：`98` 個請求 / **`1,021.8 KB`**
  - 精簡單檔版（`dreamcore-ultra.html`）：`1` 個請求 / **`538.8 KB`**

---

## 二、4 場景實機截圖與動態解析度遙測（`1280×720`）

腳本：[ab_dreamcore.mjs](file:///Users/appgongyong/pureanvil/episodes/ep17-dreamcore/ab/ab_dreamcore.mjs)（每間房獨立冷啟動載入，已目視檢驗非黑畫面／非載入頁）：

| 場景 | 截圖 | 啟動耗時 | 內部分辨率（動態縮放） | 中位幀時 / p95 | 視覺重點 |
| :--- | :--- | ---: | ---: | ---: | :--- |
| **`pool-hall`** | [ab_b_full.png](file:///Users/appgongyong/pureanvil/episodes/ep17-dreamcore/ab/ab_b_full.png) | `19.77 s` | `1140×641` | `16.7 / 33.3 ms` | 陽光磁磚泳池、泳圈、沙灘球、濕地鏡面反射、窗光過曝 |
| **`sea-colonnade`** | [shot_sea_colonnade.png](file:///Users/appgongyong/pureanvil/episodes/ep17-dreamcore/ab/shot_sea_colonnade.png) | `20.21 s` | `1059×596` | `16.7 / 33.4 ms` | 白色柱廊外接無盡海面霧氣、斜射條狀日光 |
| **`night-hall`** | [shot_night_hall.png](file:///Users/appgongyong/pureanvil/episodes/ep17-dreamcore/ab/shot_night_hall.png) | `21.57 s` | **`720×405`** | `33.3 / 50.0 ms` | 深綠夜間泳廳、發光拱窗、螺旋滑水道、暗水垂直倒影、暖色門縫光 |
| **`backrooms`** | [shot_backrooms.png](file:///Users/appgongyong/pureanvil/episodes/ep17-dreamcore/ab/shot_backrooms.png) | `22.04 s` | `1203×676` | `16.7 / 16.7 ms` | 黃光壁紙、天花板吸音格柵、地毯陰影層次 |

> **註**：實測意外抓到內建動態解析度縮放機制運作——光影反射最重的 `night-hall` 自動降到 `720×405` 維持 ~30 fps，負載最輕的 `backrooms` 則升到 `1203×676` 穩跑 60 fps。

---

## 三、A/B 實測：完整多檔版 vs `dreamcore-ultra.html` 精簡單檔版

同一機位 `pool-hall`（`#7.5,-3,0.75,-0.18`、`1280×720`）：

| 指標 | Group A：`dreamcore-ultra.html`（單檔精簡版） | Group B：`index.html`（完整多檔版） | 差異 |
| :--- | ---: | ---: | :--- |
| 截圖 | [ab_a_ultra.png](file:///Users/appgongyong/pureanvil/episodes/ep17-dreamcore/ab/ab_a_ultra.png) | [ab_b_full.png](file:///Users/appgongyong/pureanvil/episodes/ep17-dreamcore/ab/ab_b_full.png) | — |
| HTTP 請求數 | **`1`** | `98` | **減少 99.0%** |
| 總傳輸體積 | **`538.8 KB`** | `1,021.8 KB` | **減少 47.3%** |
| 冷啟動至可互動 | **`17.61 s`** | `19.77 s` | **快 `2.16 s`（10.9%）** |
| 中位 / p95 幀時 | `16.7 / 33.4 ms` | `16.7 / 33.3 ms` | 持平（60 fps） |
| 畫布內部分辨率 | `931×524` | `1140×641` | 動態縮放略降 |
| 像素平均 RGB 誤差 | — | — | **`2.81 / 255`（1.1%）** |
| 亮度均值 / 標準差 | `116.93 / 44.88` | `116.15 / 45.71` | 幾乎無肉眼差異 |

---

## 四、誠實評估（是否夠格做一集？）

**視覺震撼力 10/10，工程深度 10/10！**
- **畫面最強**：4 個房間截圖隨便拉出來都能當封面（特別是 `night-hall` 和 `sea-colonnade`），跟「**0 外部貼圖、538 KB 單檔 HTML**」的反差感極強。
- **核心價值不在 `full vs ultra`（那只是壓縮優化），而是它的 `AGENTS.md` + `art/process.md`**：
  - 寫明禁用「高一點／開闊一點」形容詞（害 sunset arcade 連改 4 輪亂飄）。
  - 50% 灰階素模疊圖校正消失點＋`views.json` 固定機位＋Blind Critic subagent 只准看截圖審查。
- **建議**：若正式開拍這集，可拿 **`AGENTS.md` 的「形容詞 Prompt vs 量化規格＋截圖盲測」** 搭 `dreamcore` 的 **4 房實機截圖與 `538 KB` 零外部資產驗證**，會是一集非常代表 PureAnvil 品牌精神的旗艦片。
