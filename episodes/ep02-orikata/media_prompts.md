# EP.02《Orikata》手動素材與生圖投遞清單

- **題材類型**：互動網頁應用程式（App / Interactive UI）
- **投遞資料夾**：`episodes/ep02-orikata/media_drop/`
- **好消息（本集免花任何生圖／生影 API 額度）**：
  - 本集的 **A/B 實測畫面（對照組 A 狂抖彈飛 `MISS ❌` vs. 實驗組 B 平滑濾波＋遲滯門檻＋100ms 座標鎖定 `LOCKED ✅`）**，我會在 Round 2 直接用 **本機 HTML5 Canvas 30fps 引擎** 確定性渲染出真實互動對比，並同步產出一份可直接在瀏覽器打開玩的 `demos/ep02-orikata/` 實機 Demo，**完全不需要手動生圖或呼叫 API**！

---

## 一、選配素材（有放更豐富，不放也能 100% 順利出片）

### 1. 《Orikata》實機遊玩錄影或截圖（選配）
- **檔名建議**：`orikata_demo.mp4`（或 `.mov`，10–15 秒即可）或截圖 `orikata_hero.png`
- **用途**：放進 Cold Open（0:00–0:20）與 Shorts 開場畫面。
- **若不提供**：我會用程式化 3D 線框摺紙巨龍 ＋ MediaPipe 21 個手部追蹤關鍵點骨架動態動畫自動補齊，質感同樣銳利！

### 2. 封面 B 背景底圖：`thumb_b_bg.png`（16:9，選配）
- **用途**：作為 YouTube 封面 B（視覺奇觀版）的背景底圖；若不提供，我會以本機 Canvas 生成的高解析 3D 線框摺紙與手部骨架對比圖作為底圖。
- **手動生圖操作（Gemini 網頁版 / Google AI Studio，16:9，嚴禁圖內出現文字）**：
```text
Minimalist dark tech studio backdrop, 16:9 composition. On the left side: a glowing luminous geometric origami dragon floating in mid-air with subtle cyan wireframe hand-tracking landmark lines gently pinching its wing tip. On the right side: deep charcoal gradient with soft rim light and clean dark lower-right corner for YouTube duration badge. Strictly no text, no letters, no numbers, no watermark.
```

---

## 二、背景音樂（BGM）說明
- **預設沿用**：專案已歸檔的 `docs/assets/audio/youtube-bgm.m4a`（Flow Music，48kHz 立體聲）。
- **如需換曲**：只要將新的 `.m4a` 或 `.mp3` 放入 `episodes/ep02-orikata/media_drop/` 並命名為 `bgm.m4a`（或 `bgm.mp3`）即可自動套用。
