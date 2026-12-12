# EP.10 ONE MORE HOUR｜素材投遞清單

所有檔案放進：`/Users/appgongyong/pureanvil/episodes/ep10-one-more-hour/media_drop/`
規格：1920×1080、`.mp4` 或 `.mov`。檔名照下面編號，我會自動對應到分鏡。

> 引用原則：不另外徵求授權。每段原片引用控制在 12 秒內、全程評論、畫面角落標「原片：Maya Creates History / Mayagine Labs」，說明欄附原片連結（同 EP.03 REDDOOR 做法）。

---

## A. 原片

| 檔名 | 內容 | 用在 |
|---|---|---|
| `S0_film.mp4` | ✅ 已有（螢幕錄影轉檔，**無聲**）。還需要一版**有聲**的，試映窗要用原片配樂。https://www.youtube.com/watch?v=yos5oHo9W7Q | 試映窗 S1（太空站倒敘 12s）、S2（貝多芬 10s）、抽格、算平均鏡頭長度 |

---

## B. A/B 現場實測（`[🔥 Shorts 素材 B]`）

**工具：Gemini App（https://gemini.google.com）的影片生成（Gemini Omni），付費 Google AI 訂閱。** A、B 兩組都用它，才公平。

同一個點子：**女孩帶著懷錶，把一位古代老人帶進現代機場**（貼近原片「把偉人帶到未來」的敘事）。片長用 Gemini 給的預設長度（通常幾秒到十秒左右），兩組一致就好。各抽 2–3 次，**每一支都留著**（含沒挑中的），口播要講實際命中率。

### 對照組 A｜只用文字＋平鋪直敘開場
在 Gemini 開**新對話**，選影片生成，**不上傳任何圖片**，prompt 原封不動貼上：
```text
Create a cinematic 16:9 video. A young woman holding a gold pocket watch brings an old Renaissance-era man with a long white beard into a modern airport, both feeling moved. Start with a slow wide establishing shot of a Renaissance town, then they walk through it, then the scene changes to a modern airport terminal.
```
存成 `A1_test_a.mp4`（多抽的存 `A2_`、`A3_`）。

### 實驗組 B｜套用《ONE MORE HOUR》公式

**步驟 1：定裝圖**（同樣在 Gemini，用生圖 Nano Banana）
```text
Cinematic film still, 16:9, photorealistic. Medium close-up of a young woman in her mid-20s with dark wavy shoulder-length hair, olive skin, brown eyes and a small mole under her left eye, wearing a deep green wool travel coat over a cream blouse. She looks straight at the camera and holds her open right palm up near her chest, showing an ornate gold pocket watch with a white enamel dial, black Roman numerals and a short gold chain. Her face and the watch are both sharp and clearly visible. Behind her, a dim candle-lit Renaissance workshop with red-chalk sketches on a wooden table, softly out of focus. Warm candlelight from the left, shallow depth of field, subtle film grain. No text, no watermark.
```
存成 `B0_keyframe.png`。

**步驟 2：用定裝圖生影片**（Gemini **新對話**，選影片生成，**上傳 `B0_keyframe.png`** 再貼 prompt）
```text
Use the attached image as the opening frame and keep this exact woman, her green coat and this gold pocket watch throughout. Open on an extreme close-up of the pocket watch in her palm, the second hand ticking, with on-screen text "00:59:58". Then an over-the-shoulder shot from behind her as she leads an old white-bearded Renaissance man through a doorway of light; the candle-lit workshop dissolves into a bright modern airport terminal. End on the old man pressing his hand against the glass, watching a plane take off, as she turns toward him with the same face and the same watch. Cinematic 16:9, orchestral tension.
```
存成 `B1_test_b.mp4`（多抽的存 `B2_`、`B3_`）。

> 如果 Gemini 不能上傳圖片當開場畫面，改成「上傳圖片當參考」也可以，跟我說實際用的是哪種，口播會照實寫。

> 2026-12-12 已抽格確認原片道具是金色錶殼、白錶面、帶鍊的懷錶。

---

## C. 配音
照 `voice_prompts.md` 在 AI Studio 用 Puck 錄 23 段，存進 `audio_raw/`。錄完我先跑 `asr_check.py` 比對漏念／亂加。
