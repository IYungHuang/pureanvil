# EP.04 nanocodec｜錄屏與素材投遞清單

所有檔案放進：`/Users/appgongyong/pureanvil/episodes/ep04-nanocodec/media_drop/`
規格：**1920×1080（16:9）、30fps 或 60fps、`.mp4` 或 `.mov`（無聲即可）**。

> 錄屏提醒：開全螢幕或隱藏瀏覽器書籤列，避免錄到系統通知與播放器控制列；若開頭有操作滑鼠停頓沒關係，剪進分鏡時會避開前 1–2 秒。

---

## A. 需要使用者錄屏的 2 支 Live Demo 素材（約 1 分鐘可錄完）

開啟網址：https://cribbinsb.github.io/nanocodec/ （全部在瀏覽器本地 WebAssembly 跑，不需登入）

| 檔名 | 操作內容 | 建議長度 | 用在分鏡 |
| :--- | :--- | :--- | :--- |
| `D1_demo_blocks_psnr.mp4` | 載入預設 Sample clip，右側或下方選 **Blocks & PSNR map**，讓畫面穩定播放動態向量方塊與對比視窗（可拉動中間分隔線 1–2 次、順手滾輪微調縮放看細節） | 15–20 秒 | `0:09–0:24` 開場 Hook、`4:50` 片尾、Shorts 0:08–0:18 |
| `D2_demo_packet_loss.mp4` | 同頁面切換到 **Packet loss + LTR**，讓畫面播放並觸發幾次封包遺失與瞬間恢復的視覺變化 | 12–15 秒 | `0:42–0:58` 鐵砧拆解（六格式共用引擎展示） |

---

## B. 不需手動錄製（已備妥或由 2.0 CRT 渲染引擎直接生成）

以下視覺素材全部由程式自動產生，不用額外錄影：
1. **A/B 壓力測試雙軌終端機動畫與數據條**：直接讀取本機真實實測結果 `episodes/ep04-nanocodec/ab/results.json`（`+152.6% SLOWER ❌` vs `-50.9% FASTER ✅`、`BLOCKED 10/10`、`c06` 雙場景對比 `+34.2%` vs `+195.1%`）。
2. **`dcpu or 0.0` 程式碼抓包與 `941 RUNS // 0 TIMED` 視覺化**：2.0 CRT HTML/CSS 引擎直接渲染。
3. **鐵砧三指標紅黃綠燈號元件（`anvil-audit-card`）**：直接套用 `434d293` 新增的燈號元件（重現度 `🟢`、可控度 `🟡`、長久度 `🟡`）。
4. **2.0 CRT 像素工匠片頭**：`render_stinger.mjs --style crt`。

---

## C. 配音

照 `episodes/ep04-nanocodec/voice_prompts.md` 在 Google AI Studio Speech 用 `Puck` 錄製 18 段 `.wav`，存進：
`/Users/appgongyong/pureanvil/episodes/ep04-nanocodec/audio_raw/`

錄完丟進資料夾跟我說一聲，我就接著跑 `asr_check.py` 驗收音檔並建立 2.0 CRT 分鏡與渲染腳本！
