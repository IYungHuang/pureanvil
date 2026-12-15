# EP.05《SPIN CYCLE》手動素材與生圖／生影投遞清單

- **題材類型**：純 AI 影片（Video｜走 **Film Screening 靜音欣賞窗管線**）
- **投遞資料夾**：`episodes/ep05-spin-cycle/media_drop/`
- **比例與畫面規範**：一律 **16:9**，且**嚴禁在圖內或影片內生成任何文字或浮水印**。

---

## 一、A/B 實測必備素材（本集核心對比：深夜洗衣店 10 秒鏡頭）

### 1. 對照組 A（硬塞強動態）：`ab_a_motion.mp4`（5–8 秒影片）
- **用途**：模擬一般人「硬逼影片模型讓人物起身走動並轉頭」的常見人物微變形／出戲感。
- **操作方式**：打開 Gemini 網頁版或 Google AI Studio（Veo / 影片生成），**不要給參考圖**，直接貼上純文字 Prompt，下載後命名為 `ab_a_motion.mp4`（如果你希望由我直接呼叫 `gemini-api` 幫你生這支 A 組對照影片，回覆時跟我說一聲即可）：
```text
A solitary young man inside a dimly lit coin laundromat at 3 AM, standing up from a plastic chair, walking toward a glowing washing machine and turning his head toward the camera, realistic 3D cinematic style, fluorescent lighting, 5 seconds, strictly no text, no watermark.
```

### 2. 實驗組 B（減法美學）靜態圖 1：`ab_b_still1.png`（16:9 必備！）
- **用途**：實驗組 B **完全不生成影片**！本機引擎會用這 2 張高質感靜態圖做 **3% 緩慢推進（Ken Burns）＋ 統一復古冷色 LUT ＋ 真實洗衣機低頻滾筒聲景**，驗證「零生影也能拍出韓國獨立電影質感」。
- **Prompt（Gemini / AI Studio 生圖，16:9）**：
```text
Korean indie cinema still frame, 35mm Kodak Portra film grain, empty 24-hour coin laundromat at 3 AM seen from a quiet wide angle, cool teal and pale fluorescent overhead lighting, rain droplets on the dark glass storefront window, row of glowing white washing machines spinning softly in the silence, melancholic solitude, Wong Kar-wai mood, 16:9 composition, strictly no text, no letters, no watermark.
```

### 3. 實驗組 B（減法美學）靜態圖 2：`ab_b_still2.png`（16:9 必備！）
- **Prompt（Gemini / AI Studio 生圖，16:9）**：
```text
Korean indie cinema still frame, 35mm film grain, matching cool teal fluorescent palette at 3 AM inside a quiet coin laundromat, medium side-profile shot of a solitary young man in a dark hoodie sitting still on a worn plastic chair staring quietly at a glowing spinning washing machine drum, subtle shadows, melancholic stillness, 16:9 composition, strictly no text, no letters, no watermark.
```

---

## 二、原片素材（建議提供，讓開場與拆解畫面更真實）
- **已驗證原作連結**：https://www.youtube.com/watch?v=1Or4pQe76PE （`SPIN CYCLE | 스핀 사이클 — AI short film (2026)`，Taehyun Yun / `@Unknown-dl8rs`，片長 3:26）
- **建議錄製／截圖**：從原片錄一段 10–15 秒乾淨畫面（避開播放器控制列），命名為 `spincycle_clip.mp4` 丟進 `media_drop/`（或截 1–2 張關鍵靜圖 `spincycle_hero.png`）。
- **封面 B 背景底圖（選配）**：可自訂 `thumb_b_bg.png`（16:9）；若不提供，我會直接用 `ab_b_still1.png` 加上冷色影展調光製作對比封面。

---

## 三、聲音與 BGM 說明（完全不用手動找！）
- **對照組 A 抒情配樂 vs. 實驗組 B 真實 3 AM 洗衣機滾筒低頻聲景**：若無額外音效檔，Round 2 我會直接用 Node.js 合成真實的「空洗衣機滾筒旋轉週期摩擦聲 ＋ 凌晨日光燈微弱電流嗡鳴」，並在 7 秒／7.5 秒欣賞窗期間用 `muteWindows` 把頻道 BGM 降到 `0%` 讓觀眾純淨對比！
- **頻道 BGM**：預設沿用專案已歸檔的 `docs/assets/audio/youtube-bgm.m4a`。
