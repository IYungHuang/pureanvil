# Threads 草稿 11｜AETHER（單人多開 Claude Code 半年打造 3D 行星觀測站）

- **類型**：純 AI 應用（App）
- **作者**：`u/Glass_Bullfrog_4299`（YouTube `Earth Activity`）
- **敘事原型**：`B. 人物與極端反差體`
- **潤稿狀態**：已通過 `pureanvil-editorial` 終審

---

### 【主文｜極端反差破題】
沒有太空總署預算、沒有工程團隊——一位獨立開發者靠著平行多開好幾個 Claude Code 視窗連跑半年，竟然一個人做出了一整座即時行星觀測站《AETHER》！

打開 `earthactivity.com`（免費版免登入就能玩），地球儀上即時跳動著 USGS 地震、NOAA 極光、海嘯預警、太陽耀斑，連過去 24 小時全球 39,633 筆野火偵測都一覽無遺。

---

### 【串文 1｜一人多開 AI 半年不炸掉的三招治理心法】
一般人多開兩個視窗就改到檔案互撞，作者穩跑半年的核心其實是三件事：

1. **明確停止條件 ＋ 模組邊界**：每個 Session 只管一個獨立儀表（地震歸地震、極光歸極光），寫死「接哪個公開 API、做到什麼驗收標準才算完工」，絕不越界亂改。
2. **分流模型**：系統架構與視覺交給旗艦模型，重複性的氣象資料串接交給快模型。
3. **高解析視覺參考圖鎖定**：不講「做科幻一點」，直接給參考圖跟色碼規格，把質感鎖在天文台水準。

---

### 【串文 2｜實話時間 ＋ 鐵砧三指標紅黃綠燈體檢】
有三個現實面還是要先說清楚：(1) 專案閉源，無法逐行檢視 repo；(2) 預告片最吸睛的 Pixel Earth、3D 海底地形與 1800–2200 天象儀屬於 Pro 訂閱（$5.99/月）；(3) 所有資料都綁公開政府 API，長期維運全靠一人。

PureAnvil 鐵砧三指標體檢：
🟡 重現度（半可控）：雖閉源，但三招治理心法完全可照抄複現
🟢 可控度（可複用）：獨立模組切分，改極光絕不弄壞地震
🟢 長久度（可複用）：跨模型規格契約，換任何新一代 AI 都穩

---

### 【串文 3｜本機 Claude Code 真實 A/B 實測：黑洞 vs 225 筆即時震央】
我們直接拿同一顆 Claude Code 跑「USGS 即時地震儀表板」單次生成實測：
• **對照組 A（一句話盲抽）**：Chrome 一開，正中央 60% 主地球區直接變成一片全黑黑洞（沒鎖死渲染條件），程式碼裡還偷塞寫死的假資料陣列 ❌
• **實驗組 B（套用 AETHER 治理三法：真實 USGS API 契約＋深空視覺錨點＋停止條件）**：一次生出零黑屏、零假資料的 1920×1080 儀表板，世界地圖精準標出當下全球 225 筆即時震央（含最大 M5.3 俄羅斯強震）✅

---

### 【串文 4｜不寫扣也能抄的三步防黑洞公式 ＋ 連結】
以後不管用 ChatGPT / Claude / Gemini 做網頁、圖表還是簡報，開工前直接附上這三句：
1. 鎖定真實資料來源，明文禁止編造假數據
2. 給清楚的視覺錨點或參考圖（別只說做漂亮一點）
3. 先寫明驗收停止條件再動工

🎬 完整 5 分鐘拆解＋實機對比：https://youtu.be/tuLcKJCB8vo
🌍 免費體驗 AETHER：https://earthactivity.com
🧪 本集 Claude Code A/B 實測檔：https://github.com/IYungHuang/pureanvil/tree/main/episodes/ep11-aether/ab

好奇問一下：你平常多開 AI 工具最多開幾個視窗？遇過 AI 自己偷塞假資料嗎？👇

---

### 英文技術提問（留給原作者 `u/Glass_Bullfrog_4299`）
> Running parallel Claude Code sessions solo for 6 months to ship AETHER without the modules stepping on each other is seriously impressive. When you split live feeds like Terra (USGS) and Sol (NOAA) across separate sessions with explicit stop conditions, how did you enforce shared state/schema boundaries—did you maintain a single contract file that every session read-only referenced, or rely on automated integration checks before merging?
