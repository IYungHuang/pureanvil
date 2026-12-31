# SYMPHONY OF THINGS（사물 교향곡）— 驗證與 A/B 實測報告

- **原始影片**：https://www.youtube.com/watch?v=dNGt1uoe0js
- **創作者**：`이현렬`（YouTube：`@hyeonryeol` / `[nAIvy Dec 2026]`）
- **實測日期**：`2026-12-22`
- **花費 API 費用**：`\$0`（純本地 Python + FFmpeg 合成同規格音畫素材對比）

---

## 一、原始影片查核（YouTube Metadata）

透過 `yt-dlp --dump-json` 實際抓回之公開中繼資料：
- **標題**：`SYMPHONY OF THINGS (사물 교향곡) | 100% Generative AI Short Film [nAIvy Dec 2026]`
- **片長**：`71 s`｜**上傳日期**：`2026-12-21`｜**觀看數**：`0`（極早期潛力作）
- **作者公開完整生成配方**：
  - 2K 關鍵幀（11 顆鏡頭）：Google Flow（`Nano Banana 3`）
  - 動態影像＋同步擬音（Foley）：Google Flow（`Omni 1.2 Flash`）
  - 88 BPM 原創配樂：Google Flow Music（`Lyria 4`）
  - 88 BPM 精準對拍剪輯與 Foley 混音：`Python + FFmpeg`

> **⚠️ 原片逐幀鑑識限制**：本機 `yt-dlp 2026.03.03` 下載 `dNGt1uoe0js` 時遭 YouTube 回傳 `HTTP 403 Forbidden`（`mweb`／`tv`／`web_embedded` client 亦回 `The page needs to be reloaded`）。因此 **原片實際剪輯點與 54 秒計時器「叮！」的毫秒級對拍鑑識目前尚未完成**（待更新 `yt-dlp` 或手動下載參考片後補測）。

---

## 二、公平同規格 Video-vs-Video A/B 實測

腳本：[ab_beatsync.py](file:///Users/appgongyong/pureanvil/episodes/ep16-symphony-of-things/ab/ab_beatsync.py)｜原始數據：[beatsync_stats.json](file:///Users/appgongyong/pureanvil/episodes/ep16-symphony-of-things/ab/beatsync_stats.json)

### 實驗設計（同規格動態 MP4 vs 動態 MP4）
- 模擬 AI 生影常見的「動作起點隨機延遲」問題：用 Python + FFmpeg 合成 **8 支日常物件擬音＋閃光衝擊素材**（`01_FAUCET`、`02_CLOCK`、`03_STOVE`、`04_TOASTER`、`05_WASHER`、`06_ESPRESSO`、`07_SIGNAL`、`08_TIMER`），每支素材內含隨機 `0.23s–0.61s` 前導延遲。
- 用**完全相同的 8 支原始素材 ＋ 88 BPM 節拍底噪（`beat = 0.681818s`）**剪成兩支同規格 `960×540 / 24fps / AAC 44.1kHz` 影片：
  - **Group A（`ab_a_naive_cut.mp4`）**：固定 `1.00s` 硬切，不偵測擬音峰值、不管 BPM 網格。
  - **Group B（`ab_b_88bpm_sync.mp4`）**：Python 自動偵測每支素材 RMS 能量峰值（onset），再用 FFmpeg 裁掉前導延遲，讓每個畫面閃光與擬音衝擊精準吸附在 **88 BPM 每 2 拍（`1.3636s`）**網格上。

### 實測結果

| 指標 | Group A：固定 1.0s 硬切 | Group B：Python+FFmpeg 88 BPM 對拍 | 差異 |
| :--- | ---: | ---: | :--- |
| 輸出檔案 | `ab_a_naive_cut.mp4`（8.21s, 208 KB） | `ab_b_88bpm_sync.mp4`（11.33s, 259 KB） | 同規格 H.264 + AAC |
| **平均節拍誤差** | **`208.0 ms`** | **`4.6 ms`** | **精準度提升 45.2×** |
| **最大單拍誤差** | **`340.0 ms`**（剛好半拍錯位） | **`14.3 ms`** | **壓到 1 幀（41.7ms）以內** |

### 逐物件峰值偵測與對拍誤差

| 物件 | 真實衝擊時間 | Python 偵測時間 | Group A 誤差 (ms) | Group B 誤差 (ms) |
| :--- | ---: | ---: | ---: | ---: |
| `01_FAUCET` | `0.340s` | `0.339s` | `340.0` | `0.8` |
| `02_CLOCK` | `0.520s` | `0.519s` | `156.4` | `1.2` |
| `03_STOVE` | `0.230s` | `0.239s` | `184.5` | `9.5` |
| `04_TOASTER` | `0.610s` | `0.609s` | `200.9` | `1.4` |
| `05_WASHER` | `0.410s` | `0.414s` | `319.1` | `4.1` |
| `06_ESPRESSO` | `0.280s` | `0.294s` | `174.5` | `14.3` |
| `07_SIGNAL` | `0.570s` | `0.569s` | `248.2` | `1.3` |
| `08_TIMER` | `0.460s` | `0.464s` | `40.0` | `3.9` |

---

## 三、誠實評估（是否夠格做一集？）

- **優點**：
  - **零爭議的硬數據落差**：`208.0 ms`（幾乎整首打拍子全歪）vs `4.6 ms`（全數落在 1 幀內），用眼睛看閃光、用耳朵聽節拍一秒分高下，完全解決之前 EP.15 靜圖比動態的問題。
  - **題材極度稀缺且零成本可重現**：無人臉、無對白，直接把「AI 影片剪輯像抽卡拼貼」升級成「數學節拍驅動的視聽工程」。
- **限制／建議補強**：
  - 若要正式開拍，建議先更新 `yt-dlp` 或手動存下原片做一次原片 88 BPM 驗證（確保作者真的有照說明欄說的精準對拍，而不是寫好玩的），並且把 `ab_beatsync.py` 的幾何方塊升級成更有「日常物件感」的簡約動態插圖或實錄畫面。
