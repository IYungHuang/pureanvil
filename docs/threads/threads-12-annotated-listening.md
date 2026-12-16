# Threads EP.12 拆解串文｜Annotated Listening《Antar》

- **題材**：Annotated Listening — Rimsky-Korsakov《Antar》Movement IV（Tamer Salama / `tamersalama`）
- **原站連結**：https://tamersalama.github.io/annotated-listening/antar/
- **GitHub**：https://github.com/tamersalama/annotated-listening
- **敘事原型**：`F. 拆案驗證體`
- **潤稿狀態**：已通過 `pureanvil-editorial` 終審
- **YouTube 長片連結**：`https://youtu.be/7AgVYm4dVV0`

---

### 1/5（Hook｜開箱破題）
剛在 Show HN 挖到一個 0 顆星、只花一天推了 28 個 commit，卻讓我直接想抄進自己專案的純 AI 網頁：《Annotated Listening》。

打開播放交響樂，右邊整座管弦樂團座位圖會即時亮燈（主旋律亮金色、伴奏亮暖藍），下面同步捲動故事與樂章導聆。
本來以為只是個好看的 Vibe Coding 小玩具，結果點開他的 GitHub 翻到 `antar/build.py`，發現裡面藏了一道超硬核的「防 AI 幻覺安檢門」。🧵👇

---

### 2/5（硬核拆解｜90 行 Python 擋下幽靈大提琴）
叫 AI 生一份 8 分鐘交響樂的 21 段時間軸 JSON，幾乎必翻車：不是時間漂掉，就是亂編不存在的樂器座位。

作者 Tamer Salama（用 Claude Opus 5.5 + DeepSeek + T3 Code 協作）根本不靠「請你務必準確」這種祈禱式提示詞，而是做了兩件事：
1️⃣ **語意定錨取代死寫秒數**：先用 `ffmpeg` 偵測總譜影片的 32 次翻頁，內插出排練記號 A–P 存成 `score-map.json`。文稿只寫 `from: "H", to: "I"`，以後換指揮家重跑一次座標就全篇自動對齊。
2️⃣ **90 行 `build.py` 硬規則驗證**：直接從 `index.html` 抓合法 `data-seat` 白名單，還把總譜 N2（360.9 秒）之後大提琴與低音提琴「永久休止（tacet al fine）」寫成紅線——AI 只要敢讓大提琴在 360.9 秒後亮燈，編譯直接報錯拒收！

---

### 3/5（現場實測｜本機 Claude Code A/B 抓包）
為了驗證這道安檢門到底多有感，我直接拿本機 Claude Code 跑了一場 A/B 實測（任務：產出最後 6 段導聆 JSON）：

❌ **對照組 A（一句話盲抽、無護欄）**：
一掃直接爆出 **7 個錯誤**——真正高潮在 345.5 秒它猜成 381 秒（慢 35 秒）、最後一章起點漂移 61.6 秒、360.9 秒後 **6 次召喚「幽靈大提琴／低音提琴」**回來拉琴，還自己發明了一個前端不存在的 `tuba` 座位導致亮燈啞火。

✅ **實驗組 B（語意記號＋白名單＋休止紅線）**：
同顆模型，**0 錯誤全數綠燈通過**，360.9 秒準時熄滅低音弦樂，英國管與大鑼也精準對應到合法座位。

---

### 4/5（講點實話｜3 個真實代價）
當然這套做法也有很現實的邊界，鐵砧三指標給 **🟢🟢🟡**：
- **自由速度會慢半拍**：翻頁內插假設同頁等速（±2 秒），遇到尾聲 53 秒停在同一頁的自由速度段，精準度還是有限。
- **換曲目仍是半手工**：要擴充下一首《天方夜譚》，還是得找總譜影片、對排練記號、補該曲專屬紅線。
- **外部依賴風險**：完全綁定單一支 YouTube 總譜影片，哪天下架就只能退回無聲 Demo Clock。

---

### 5/5（不寫扣也能抄的三步安檢公式 ＋ 長片導流）
其實不寫程式也能直接抄這套邏輯——平常叫 ChatGPT / Claude / Gemini 做簡報、排流程或整理報表時，套「**防抽卡三步安檢**」：
1. **鎖名詞表**：先給固定欄位與合法選項，不准 AI 自己造詞。
2. **寫禁止紅線**：把絕對不能出現的錯誤寫成白紙黑字禁令。
3. **分步驗收**：叫它交件前先逐條核對紅線，有違規直接重改。

完整 5 分鐘開箱、程式碼拆解跟本機 Claude Code A/B 實測畫面都放在 YouTube 長片裡了（留言放原站跟 GitHub 連結）👇
`https://youtu.be/7AgVYm4dVV0`

---

### 🌐 給原作者的英文技術提問（Show HN 破冰用）
> Really impressive work—the orchestra seating map synced with the cue band makes the instrumentation click immediately, and enforcing score constraints like `LOW_STRINGS_TACET_FROM` inside `build.py` is a super smart guardrail against AI cue-generation mistakes. Since you aligned cues via ffmpeg page-turn detection and bar-position interpolation (±2s), how did you handle sudden tempo changes like rubato or ritardando within a single page—and when working with Claude/DeepSeek/T3 Code, which parts of the pipeline (the ffmpeg timing extraction, musical analysis, or the CSS subgrid layout) needed the most manual steering?
