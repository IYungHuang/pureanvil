# EP.03《REDDOOR》手動生圖／生影投遞清單（Gemini / Google AI Studio）

- **投遞資料夾**：`episodes/ep03-reddoor/media_drop/`
- **圖片比例建議**：一律選擇 **16:9**，且**不要讓 AI 在圖內生成任何文字**（文字與標籤全部由我們的 HTML 渲染引擎壓上，確保中文字體銳利零亂碼）。

---

## 一、A/B 實測必備素材（本集核心對比：5 秒「推開神祕紅門」）

### 1. 對照組 A：`ab_a_plastic.mp4`（或若網頁只生圖也可存 `ab_a_plastic.png`）
- **用途**：模擬一般人「直接文字生影片（Text-to-Video）」的常見塑膠蠟像感。
- **操作方式**：打開 Gemini 網頁版或 Google AI Studio（Veo / 影片生成），**不要給參考圖**，直接貼上這段純文字 Prompt，下載後命名為 `ab_a_plastic.mp4`：
```text
A man in a dark coat slowly pushing open a mysterious red door in a dimly lit room, cinematic realistic 3D render, glossy skin texture, dramatic lighting, 5 seconds. No text, no watermark.
```

### 2. 實驗組 B 首幀定調圖：`ab_b_firstframe.png`（必備！）
- **用途**：展示《REDDOOR》核心第一招「先用靜態圖鎖死手繪繪本畫風」，同時作為後續圖生影的起點，以及片中對比畫面。
- **操作方式**：在 Gemini / AI Studio 選擇生圖（Imagen / Gemini Image，16:9），貼上以下 Prompt 生成後存成 `ab_b_firstframe.png`：
```text
Surreal hand-painted storybook illustration, gouache and heavy ink brushwork, a lone man in a long coat standing before an imposing weathered crimson red door inside a shadowy geometric chamber, moody chiaroscuro lighting, rich textured paper grain, dark atmospheric palette, 16:9 composition, strictly no text, no letters, no watermark.
```

### 3. 實驗組 B 圖生影成片：`ab_b_reddoor.mp4`
- **用途**：展示「首幀鎖畫風（Image-to-Video）」的質感跳躍。
- **操作方式**：把剛才存下來的 **`ab_b_firstframe.png`** 上傳當作 **First Frame（首幀參考圖）**，搭配以下動態 Prompt 生成 5 秒影片，下載後命名為 `ab_b_reddoor.mp4`：
```text
The man slowly reaches out and pushes the heavy crimson red door open, revealing warm eerie golden light spilling from the crack, preserving the exact hand-painted gouache storybook brushwork and dark atmospheric shadows, slow deliberate camera push-in, strictly no text.
```

---

## 二、選配加分素材（若有提供畫面會更豐富，沒放也會用預設背景與封面代替）

### 4. 《REDDOOR》作品實機片段或截圖（`reddoor_clip.mp4` / `reddoor_hero.png`）
- 若你有從原作者《REDDOOR》短片擷取 10–15 秒片段（`.mp4/.mov`）或 2–3 張關鍵劇照，請一併丟進 `media_drop/`，我會自動置入 Cold Open 與 Strong Accept 段落。

### 5. 封面 B（AI 電影對決底圖）：`thumb_b_bg.png`（16:9）
- **操作方式**：生圖（16:9）後存為 `thumb_b_bg.png`（左半冷色塑膠蠟像感、右半暖紅繪本筆觸對比，右下角留暗處給 YouTube 片長標籤）：
```text
Split-screen 16:9 background artwork with no text. Left side: generic glossy plastic 3D CGI man looking at a plain door under flat studio light. Right side: dramatic hand-painted gouache and ink surreal storybook illustration of a mysterious glowing crimson red door in deep moody shadows. Clean dark lower-right corner, strictly no text or letters.
```

---

## 三、音效與 BGM 說明（完全不用你手動找！）
- **三層音效（門軸摩擦聲 ＋ 急促氣息／環境暗音 ＋ 低頻提琴鋪底）**：若你沒有額外放音效檔，我的本機腳本會用 Node.js 數學合成逼真的三層音軌直接疊進實驗組 B！
- **Flow Music BGM**：預設沿用專案已歸檔的 `docs/assets/audio/youtube-bgm.m4a`（48kHz 立體聲）；如果你想幫這一集換一首新風格的 Flow Music（例如懸疑電影感極簡電子），直接把 `.mp3/.m4a` 放進 `media_drop/` 命名為 `bgm.m4a`（或 `.mp3`）即可！
