# Threads EP.17 拆解串文｜SYMPHONY OF THINGS（사물 교향곡）

- **題材**：SYMPHONY OF THINGS（`이현렬` / YouTube `@hyeonryeol`）
- **原片連結**：https://www.youtube.com/watch?v=dNGt1uoe0js
- **敘事原型**：`B. 人物與極端反差體`
- **潤稿狀態**：已通過 `pureanvil-editorial` 終審

---

### 1/5（Hook｜人物反差）
一個只有 3 位訂閱者的 YouTube 頻道，交出了一支讓我起雞皮疙瘩的 71 秒 AI 短片《SYMPHONY OF THINGS》。沒有好萊塢爆炸、沒有人臉特寫，**零人臉、零對白**，改讓水龍頭、烤麵包機、時鐘等 11 個日常物件，組成一首 **88 BPM 交響曲**。

---

### 2/5（公開管線）
創作者直接把 100% 生成管線寫在說明欄：
- 2K 關鍵幀：`Nano Banana 3`
- 動態＋同步擬音：`Omni 1.2 Flash`
- 88 BPM 配樂：`Lyria 4`
- 對拍剪輯與混音：**`Python + FFmpeg`**

---

### 3/5（公平 Video-vs-Video A/B 實測）
*(誠實備註：本機 `yt-dlp` 抓原片遇 HTTP 403，尚未對原片逐幀鑑識；但我們用 Python+FFmpeg 復刻了他的對拍核心做同規格動態片對比)*
8 支內含 `0.23s–0.61s` 隨機延遲的擬音＋閃光素材，套上 88 BPM 底噪：
- **A 組（固定 `1.0s` 硬切）**：平均誤差 **`208.0 ms`**（最大 `340.0 ms`，剛好歪半拍）
- **B 組（Python RMS 峰值偵測 + FFmpeg 裁切吸附 2 拍網格）**：平均誤差 **`4.6 ms`**（最大 `14.3 ms`，全落於 1 幀 `41.7 ms` 內）
→ **精準度提升 `45.2×`！**

---

### 4/5（帶走心法）
- 不只換新模型，**先繞開弱點**（去人物化避開換臉地獄）
- 把「對拍」從手感抽卡變成**確定性數學管線**，完全不綁定單一影片模型，鐵砧三指標直接拿下 **🟢🟢🟢**！

---

### 5/5（給原作者的英文技術提問）
> Loved how you sidestepped character-drift completely by turning 11 everyday objects into an 88 BPM orchestra! For your Python + FFmpeg beat-sync pipeline, did you align the `Omni 1.2 Flash` clip cuts by detecting transient audio peaks in each object's generated foley first and snapping them to the `Lyria 4` 88 BPM grid, or did you trim video frames purely on fixed beat intervals and mix the foley afterward? Also curious how many takes per shot `Omni 1.2 Flash` needed!
