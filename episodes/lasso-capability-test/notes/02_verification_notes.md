# EP.13 查證紀錄：《Lasso》（lasso.earth）

查證日期：2026-12-23（台北時間 UTC+8）

## 1. 來源連結
- Live Demo：https://lasso.earth/（HTTP 200，2026-12-23 實機截圖 `verify/lasso_live.png`，當日題目為 `#36 · 23 DEC 2026 · Geysers`）
- Show HN 原串：https://news.ycombinator.com/item?id=50904236（透過 HN Firebase API 直接讀取）
- 公開靜態題庫抽驗：
  - https://lasso.earth/p/volcanoes.json（16,153 bytes）
  - https://lasso.earth/p/straight-borders.json（118,175 bytes）

## 2. 已直接驗證之事實與數據
| 項目 | 查證結果 | 驗證方式 |
| :--- | :--- | :--- |
| 作者與 AI 揭露 | HN 帳號 `cherryeater29`；原話揭露用 Claude 寫網站程式、清理／檢查資料並撰寫 Why There 科普卡，概念／設計／題型由作者規劃 | HN API `item/50904236.json` |
| 單頁 HTML 大小 | **749,568 bytes（約 732 KB）**（題材庫原記 ~726 KB，隨題庫擴充略增）；內嵌 `DATA` 523,389 字元＋遊戲引擎 174,808 字元（119 個函式） | `curl` 下載 `lasso_index.html` 實測 |
| 題庫規模 | **194 道預計算題目**，橫跨 **69 個公開資料來源**（Smithsonian GVP、Natural Earth 1:10m、NASA/Meteoritical Society、WRI、GBIF、USGS、Paleobiology Database、Wikidata、Glottolog 等） | Node VM 解析 `DATA.puzzles` |
| 預計算最佳解 | **194 / 194** 題全部內建 `best` 與 `centre`（經緯度），並附 `popcorr`（人口密度相關係數，如火山題為 `-0.23`）；**48 / 194** 題附 `why` 科普卡與 Wikipedia 連結 | Node VM 解析 `DATA.puzzles` |
| 球面數學覆核 | `p/volcanoes.json` 含 **946 筆**座標（權重總和 **958**）；以地球半徑 `R=6371 km` Haversine 驗證中心 `[54.7, 156.5]`、半徑 500 km 內總和為 **64**，與 `DATA.best = 64` 完全一致 | 自寫 Node Haversine 腳本覆核 |
| 技術棧與託管 | 自託管 `lib/d3.min.js`、`lib/topojson.min.js`（`geoOrthographic` 3D 地球儀）；託管於 Cloudflare（`server: cloudflare`）；零 `document.cookie`，僅用 `localStorage` 存偏好與戰績 | HTTP header 與 JS 原始碼檢查 |
| 「零後端」細部修正 | 核心遊玩 100% 靜態前端（`DATA`＋`p/<id>.json`），但 JS 中有兩個輕量選用端點 `/api/idea`（投稿新題）與 `/api/shape`（匿名社群分布），推測為 Cloudflare Pages Functions | JS `fetch()` 呼叫檢查 |

## 3. 真實 A/B 實測紀錄（`ab/ab_result.json`）
測試模型：`gemini-3.8-flash`（2026-12-23），同題「全球全新世火山 500km 套索最佳解」：
- **Group A（一句話無資料集、無護欄）**：
  - 試圖把全球火山座標硬寫進單一 HTML，輸出在 29,821 字元處被截斷（沒閉合 `</script>` 與 `</html>`），頁首直接漏出 `\`\`\`html`，地圖畫布全黑報廢。
  - 僅生出 **161** 筆座標（涵蓋率 16.8%）。
  - 宣稱全球最佳解在印尼爪哇（`[-7.54, 111.45]`，**46 座**），距真實最佳解堪察加半島（`[54.7, 156.5]`，**64 座**）偏差 **8,082 公里**。
  - 自相矛盾：用 Haversine 驗它自己的 161 筆座標只框到 **3 座**；拿它宣稱的地點去驗真實 Smithsonian 資料只框到 **32 座**。共 **6 項錯誤**。
- **Group B（結構化規格＋真實 Smithsonian 資料集＋離線預計算與球面驗證）**：
  - 直接綁定真實 `volcanoes.json`（946 筆／權重 958），確定性預計算命中 **64 座**（堪察加半島），JS 語法與畫面完整，載入即顯示綠標 `VERIFIED: 64 / 958 (Kamchatka, R=500km)`。共 **0 項錯誤**。

## 4. 無法驗證之處（誠實標註）
- 作者離線用來清洗公開資料集與預計算 194 題最佳解的 Python／Claude 腳本未開源（無公開 GitHub Repo），因此無法查核離線腳本行數與耗時。
- `/api/idea` 與 `/api/shape` 的伺服器端實作無法從前端檢視。
