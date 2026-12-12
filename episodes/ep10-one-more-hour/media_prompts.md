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

同一個點子：**女孩帶著懷錶，把一位古代老人帶進現代機場，15 秒**（貼近原片「把偉人帶到未來」的敘事）。兩組都要原生音軌。Higgsfield 會扣點數，各抽 2–3 次挑最能說明差異的一支就好。

### 對照組 A｜直接文生片＋平鋪直敘開場
Seedance 2.5（Higgsfield）或手邊任何影片模型，**不給參考圖**，prompt 原封不動貼上：
```text
A young woman holding a gold pocket watch brings an old Renaissance-era man with a long white beard into a modern airport, both feeling moved. Cinematic, 15 seconds. Start with a slow wide establishing shot of a Renaissance town, then they walk through it, then the scene changes to a modern airport terminal.
```
存成 `A1_test_a.mp4`。挑**切到現代後臉跑掉、懷錶變形、開頭很悶**最明顯的一支。

### 實驗組 B｜套用《ONE MORE HOUR》公式

**步驟 1：定裝首幀**（Nano Banana / Gemini 出圖）
```text
Cinematic character reference still, 16:9. A young woman in her mid-20s with dark wavy shoulder-length hair, olive skin, wearing a deep green wool travel coat over a cream blouse. Extreme focus on her open palm holding an ornate gold pocket watch with a white enamel dial and a short chain. Dim candle-lit Renaissance workshop with sketches on the table behind her, shallow depth of field, warm film grain.
```
存成 `B0_keyframe.png`。

**步驟 2：首幀生影片**（Seedance 2.5，把 `B0_keyframe.png` 當 first frame）
```text
0-4s: Extreme close-up of the gold pocket watch in her open palm, the second hand ticking loudly, on-screen countdown 00:59:58. 4-9s: over-the-shoulder shot from behind her as she leads an old white-bearded Renaissance man through a doorway of light; the candle-lit workshop dissolves into a bright modern airport terminal. 9-15s: the old man presses his hand against the glass watching a plane take off; she turns, same face, same green coat, the same gold watch in her hand. Keep her face, hair, coat and the watch identical across both eras. Cinematic, orchestral tension.
```
存成 `B1_test_b.mp4`。

> 2026-12-12 已抽格確認原片道具是金色錶殼、白錶面、帶鍊的懷錶。

---

## C. 配音
照 `voice_prompts.md` 在 AI Studio 用 Puck 錄 23 段，存進 `audio_raw/`。錄完我先跑 `asr_check.py` 比對漏念／亂加。
