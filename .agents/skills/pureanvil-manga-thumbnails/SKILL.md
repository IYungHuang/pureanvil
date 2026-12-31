---
name: pureanvil-manga-thumbnails
description: >-
  PureAnvil 專屬的「硬核畫面 × 漫畫衝擊力」封面設計與製作工作流。當需要為 PureAnvil 設計、製作、
  升級或審查 YouTube 16:9 長片封面、9:16 Shorts 直式封面、或需要強烈對比反差的戲劇化插畫貼紙時務必載入。
  涵蓋集中線（Shūchūsen）、45° 漸層網點（Halftone Screentone）、鋸齒驚呼爆炸框（ウニフラッシュ）、
  破格構圖與冷暖斜切雙格反差，並搭配 pureanvil-video-producer 的 /skill-res/manga-fx.js 純程式 SVG 生成。
---

# PureAnvil Manga Thumbnails（硬核 × 漫畫衝擊力封面工作流）

核心原則：**「用硬核實機截圖與真實數字建立公信力，用日本少年漫畫的視覺語法在 3 秒內引爆衝突與好奇心。」**

## 何時套用（避免濫用）
- **強烈建議套用**：A/B 實測對決、翻車／抓包／打臉實錄、極限容量挑戰（如 100KB 撈金魚、30KB 4D 神殿）、高反差成本對比。
- **克制或改用紀錄片風格**：沉穩嚴肅的「頻道初衷」宗旨特輯、純美學電影賞析，避免破壞情緒基調。

## 四大核心漫畫衝擊力技法

### 1. 集中線（Shūchūsen）
- **要領**：嚴禁均勻等寬放射線；必須使用「**內尖外粗、長短錯落、角度抖動**」的楔形多邊形，並把**中心留白對準畫面焦點**（例如 A 組的無柄藍圓、穿牆瞬間的通道）。
- **實作**：呼叫 `MangaFX.concentrationLines(container, { cx, cy, count, innerMin, innerMax, color, opacity, seed })`。
- **建議配色**：翻車／驚訝側用 `#000`（`opacity: 0.65–0.75`）；勝出／爽感側用 `#fff6c2` 暖白光線（`opacity: 0.38–0.45`）。

### 2. 45° 漫畫漸層網點（Halftone Screentone）
- **要領**：使用旋轉 45° 的圓點陣列搭配放射狀遮罩（焦點處保持清晰、邊緣漸深），把平淡的截圖背景拉出漫畫紙感與壓迫層次。
- **實作**：呼叫 `MangaFX.halftoneLayer(container, { color: '#000', opacity: 0.42, spacing: 18, dotRadius: 5.0, fadeCx, fadeCy, fadeInnerR, fadeOuterR })`。

### 3. 鋸齒驚呼爆炸框（ウニフラッシュ）
- **要領**：短吐槽（「這是紙網?!」「119 FPS!」「退件!」）用尖刺爆炸框取代平淡圓角泡泡，搭配斜體粗黑體與硬邊位移陰影（`box-shadow` / `translate(10, 10)`）。
- **安全留白鐵律（2026-12-23 實測教訓）**：內凹尖刺比例建議維持在 **`0.76–0.84`**，且外框寬度要預留比文字多 **120–160px** 的緩衝，避免內側尖刺壓到首尾筆畫。
- **實作**：呼叫 `MangaFX.spikyBubble(container, { width, height, spikes: 18–20, fill, stroke: '#111', strokeWidth: 8, shadowOffset: 10, seed })`。

### 4. 破格構圖（Panel Break）× 冷暖斜切雙格 × 反應貼紙
- **雙格斜切**：用 `clip-path: polygon(...)` 做 56%/44% 斜切分屏＋`26px` 黑邊與 `9px` 亮黃分割線；左格（翻車／舊版）降飽和＋微灰冷，右格（勝出／新版）拉高飽和與暖光。
- **角色反應貼紙**：
  1. 用 `gemini-api image` 生成誇張表情 Q 版漫畫鐵匠（舉紅牌／扶額／噴火），指定 **`isolated on pure solid white background, thick black ink outlines, NO text, NO watermark`**。
  2. 用 Python PIL Flood-Fill 去除外部白底存成透明 PNG（裁切 `getbbox()` 留白）。
  3. 讓角色道具或剪影刻意**跨越斜切分隔線**，營造衝出畫框的立體感。

## PureAnvil 封面角色宇宙與輪換準則（2026-12-23 新增）
不必每集都放小鐵匠，避免視覺疲勞！**建議連續兩集不要重複使用同一角色**，並依單集戲劇衝突選擇最適合的搭檔（甚至可完全不放角色，改用純實機畫面＋集中線／網點）：

| 角色 | 外型與個性 | 最適合的集數／情境 |
| :--- | :--- | :--- |
| **三隻小史萊姆（熔爐火花三人組：橘／綠／紅）** | 呆萌但戲劇張力強：橘（活潑好奇）、綠（過關得意）、紅（著火警報／翻車崩潰） | 紅綠燈對決、鐵砧三指標體檢、多模型混戰、輕快實驗集數 |
| **鐵錘君（Hammer-kun）** | 熱血擬人化重錘角色，愛出手、表情誇張 | 敲碎神話、暴力壓力測試、抓包打臉、突破極限挑戰 |
| **鐵砧君（Anvil-kun）** | 沉穩可靠的擬人化鐵砧裁判，冷靜承重、戴眼鏡或舉計分板 | 護欄／防呆驗收、穩定度與長期維護評測、跨廠公平裁判 |
| **小鐵匠（Blacksmith）** | 頻道主理人角色，橘色圍裙與黃銅護目鏡 | 指標旗艦集、頻道主軸轉折、需要強烈「人類操作者」代入感的實測 |

## 標題與文字誠實度鐵律
- 追求畫面感、具體數字反差與好奇缺口，但**禁止誇大失真**（例：寫出遊戲不能誇大成「塞進一整座夜市」，改寫「85KB 寫出夜市撈金魚！」）。
- 每張封面文字控制 **1 個主標＋最多 2–3 個短標籤**，避免塞成簡報。

## 工具位置與驗收流程
- **SVG 組件庫**：[manga-fx.js](../pureanvil-video-producer/resources/manga-fx.js)（封面 HTML 內以 `<script src="/skill-res/manga-fx.js"></script>` 引用）。
- **封面渲染器**：[render_thumbnail.mjs](../pureanvil-video-producer/scripts/render_thumbnail.mjs)（`1920×1080` 長片 / `1080×1920` Shorts，低於 2MB）。
- **必做目視驗收**：渲染完成後一律用 `read_file` 開高解析度檢查：
  1. 集中線焦點是否對準正確物件？
  2. 鋸齒框文字首尾有無被尖刺吃字？
  3. 角色貼紙有無遮住主標文字？
  4. 紅圈／箭頭是否精準套在對照目標上？
