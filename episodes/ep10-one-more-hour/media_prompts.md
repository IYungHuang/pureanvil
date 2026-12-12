# EP.10 ONE MORE HOUR｜素材投遞清單

所有檔案放進：`/Users/appgongyong/pureanvil/episodes/ep10-one-more-hour/media_drop/`
規格：1920×1080、`.mp4` 或 `.mov`。檔名照下面編號，我會自動對應到分鏡。

> 引用原則：不另外徵求授權。每段原片引用控制在 12 秒內、全程評論、畫面角落標「原片：Maya Creates History / Mayagine Labs」，說明欄附原片連結（同 EP.03 REDDOOR 做法）。

---

## A. 原片

| 檔名 | 內容 | 用在 |
|---|---|---|
| `S0_film.mp4` | 《ONE MORE HOUR》整部 4:51，1080p。https://www.youtube.com/watch?v=yos5oHo9W7Q | 試映窗 S1（開頭倒數 12s）、S2（貝多芬 10s）、抽格、算平均鏡頭長度 |

---

## B. A/B 現場實測（`[🔥 Shorts 素材 B]`）

同一個點子：**女孩帶著計時器穿越兩個時代（19 世紀維也納 → 古希臘），15 秒**。兩組都要原生音軌。Higgsfield 會扣點數，各抽 2–3 次挑最能說明差異的一支就好。

### 對照組 A｜直接文生片＋平鋪直敘開場
Seedance 2.5（Higgsfield）或手邊任何影片模型，**不給參考圖**，prompt 原封不動貼上：
```text
A young woman travels through time from 19th-century Vienna to ancient Greece, holding a brass pocket watch, feeling moved. Cinematic, 15 seconds. Start with a slow wide establishing shot of the Vienna city skyline, then she walks through the streets, then the scene changes to ancient Greece.
```
存成 `A1_test_a.mp4`。挑**換時代後臉跑掉、懷錶變形、開頭很悶**最明顯的一支。

### 實驗組 B｜套用《ONE MORE HOUR》公式

**步驟 1：定裝首幀**（Nano Banana / Gemini 出圖）
```text
Cinematic character reference still, 16:9. A young woman in her mid-20s with dark wavy shoulder-length hair, olive skin, wearing a deep green wool travel coat over a cream blouse. Extreme focus on her right hand holding an ornate brass pocket watch with an engraved lid, open, glowing faintly. Candle-lit 19th-century Vienna concert hall interior behind her, shallow depth of field, warm film grain.
```
存成 `B0_keyframe.png`。

**步驟 2：首幀生影片**（Seedance 2.5，把 `B0_keyframe.png` 當 first frame）
```text
0-4s: Extreme close-up of the brass pocket watch in her hand, the second hand ticking loudly, on-screen countdown 00:59:58. 4-9s: over-the-shoulder shot from behind her as she steps through a doorway of light; the candle-lit Vienna hall dissolves into blinding sunlight. 9-15s: back view, then she turns around in an ancient Greek agora at noon, same face, same green coat, the same brass watch in her hand. Keep her face, hair, coat and the watch identical across both eras. Cinematic, orchestral tension.
```
存成 `B1_test_b.mp4`。

> 若抽格確認原片道具是「碼錶」，我會把上面 pocket watch 改成 brass stopwatch 再通知你。

---

## C. 配音
照 `voice_prompts.md` 在 AI Studio 用 Puck 錄 23 段，存進 `audio_raw/`。錄完我先跑 `asr_check.py` 比對漏念／亂加。
