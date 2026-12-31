# Threads 串文 EP.15｜《The Magic in All of Us》：7 套工具＋Claude MCP 自動化製片拆解

- **原片**：https://www.youtube.com/watch?v=l75nt2ZcgL8 （`Wytse Koetse` / `@wytsekoetse-filmmaker`）
- **敘事原型**：`C. 帳單與代價解剖體`
- **潤稿狀態**：已通過 pureanvil-editorial 終審

---

## 串文內容（可直接複製發布）

### 1/3｜Hook
剛拆完一部 5 分 26 秒的聖誕 AI 短片《The Magic in All of Us》，畫面暖到不行，但真正讓我停下來截圖的是作者說明欄的工具清單：

整整 **7 套 AI 工具**＋**Claude 透過 MCP 串接工作流**，最後一行還很老實寫著：`Post-production: by hand, in Adobe Creative Cloud`。

### 2/3｜拆解與實話
這集最值得偷學的不是哪一顆生影模型，而是 **MCP 自動化管線**：
以前做 AI 短片要在 8 個分頁之間複製貼上、下載上傳；接上 MCP 就像幫廚房裝了自動傳菜軌道，在同一個對話窗就能派工給 `Seedream 5.5` 跟 `Seedance 2.5`，連配樂《One Thin Line》都直接丟 `Suno` 做完上架 Spotify。

但現實也很骨感：
1. 7 套工具訂閱帳單不便宜
2. 最後情緒節奏跟對拍，還是得靠人手進剪輯軟體救場

鐵砧三指標：重現度 🟡｜可控度 🟡｜管線架構長久度 🟢（換模型也能插進同一條軌道）。

### 3/3｜不寫程式也能抄 ＋ 導流
一般人用 ChatGPT / Claude / Gemini 也能抄同一招：
① 先鎖參考範例（貼圖或文字說「長這樣」）
② 定禁止邊界（不能換衣服、色調不准偏冷）
③ 分步驗收（一次一顆鏡頭，過了再往下）

你平常最想把哪一段「跨分頁搬磚」交給 MCP？
完整 5 分鐘拆解與 A/B 實測在 YouTube（`@PureAnvilAI`）。

---

## 英文技術提問（留在原作者 YouTube 影片下破冰）

> Really loved both the warmth of the story and how openly you shared your stack! I'm especially curious about the **"generated through Claude, connected via MCP"** piece: did you wrap `Seedream 5.5` and `Seedance 2.5` behind your own lightweight MCP server to pass consistent character/style references automatically, and roughly how much manual retiming or cleanup was still left once everything landed in Adobe Creative Cloud?
