# Threads 草稿 03｜Orikata（隔空手勢 3D 摺紙應用）

- **類型**：純 AI 應用（App）
- **作者**：Deeksha Rungta（Reddit：`u/Unhappy_Performance8`）
- **敘事原型**：`A. 實測吐槽體`
- **潤稿狀態**：已通過 `pureanvil-editorial` 終審（發文前建議打開筆電鏡頭實玩，錄一段 10 秒「隔空捏紙角摺 3D 巨龍」的螢幕畫面搭配主文）

---

### 【主文｜實測體感直接破題】
對著筆電鏡頭隔空摺紙真的很帥，但老實說，摺到一半我兩隻手就痠到想直接伸手去抓滑鼠了。😂

這個叫《Orikata》的純 AI 網頁專案，打開不用登入也不用裝任何東西，開鏡頭就能直接對著空氣「捏起紙角、拉動摺疊、張手放開、翻掌翻面」，從紙飛機一路摺到 3D 巨龍——而且你的視訊畫面全程不離開自己的電腦。

但實際玩過一輪之後，我反而更想聊它「為什麼這麼順」以及「為什麼你玩久了還是會用回滑鼠」。

（建議附上 10 秒自己對著鏡頭隔空摺紙的實錄畫面）

---

### 【串文 1｜真正難寫的根本不是 3D】
作者 Deeksha Rungta 用 Claude Code 寫完整個專案，最聰明的決定其實有兩個，都跟「畫面炫不炫」無關：

第一是 **Local-First 的潔癖**。他把 MediaPipe 手部追蹤跟 Three.js 3D 渲染全部壓在瀏覽器本地端跑——作者自己省下昂貴的後端 GPU 帳單，使用者開鏡頭也不用擔心隱私外流，這是雙贏的架構取捨。

第二是對付**「放手瞬間的手指飄移」**。做過體感互動就知道，這類網頁十個有九個死在「你張手想放開紙角，結果鏡頭感應到最後一幀手指微抖，整個摺紙直接彈飛」。他把大量心力拿去調校防抖狀態機跟「紙張永不撕裂」的幾何約束，才讓隔空操作真的能玩得下去。

---

### 【串文 2｜把鏡頭打開的物理現實】
話說回來，這類隔空互動在實務上有幾個跨不過去的坎：

- **手臂的物理極限**：摺紙飛機前 30 秒超新奇，但遇到 100 步的 3D 巨龍，雙手舉在筆電前兩分鐘就開始抖了；加上房間背光或鏡頭幀率一掉，多數人最後還是會切回滑鼠拖曳。
- **100+ 關卡防穿模還是靠人眼**：AI 寫得出通用幾何公式，但只要其中幾步向量算錯破圖，還是得靠人類一步一步實玩抓蟲。
- **審美起點還是人類**：作者動手前先去 Pinterest 找設計參考餵給 Claude Code——AI 很會照著規格寫畫面，但「什麼樣的紙張質感讓人想摺」，品味還是得靠人自己定。

---

### 【串文 3｜做互動網頁可以直接偷走的設計】
就算你沒有要寫 3D 摺紙，這兩招在寫前端互動時非常實用：

1. **寫手勢或拖曳功能時，一定要叫 AI 加上「放手前座標鎖定」**
   別只寫「偵測座標就移動」。直接指定：「在偵測到放開手勢／滑鼠前最後 100ms 鎖定穩定落點，並過濾過快的異常位移。」光這一行邏輯就能救回一半的體感專案。

2. **能推到瀏覽器本地端算的 AI，就別急著架後端**
   做人臉濾鏡、手勢控制或簡單語音辨識，優先叫 AI 串 **MediaPipe 或 Transformers.js**。除了省錢，還能把「資料完全不離機」直接寫進產品賣點。

---

### 【串文 4｜收尾互動】
把「視覺靈感 → 本地端手勢識別 → 3D 幾何引擎」整套串起來還免費開放免登入試玩，這份完成度確實夠誠意。

🔗 **《Orikata》免費試玩**：https://orikata.deeksharungta.com
📺 **PureAnvil 5 分鐘拆解＋防抖程式碼**：https://youtu.be/SIWHUeKk1gg

好奇問一下：如果一個陌生網頁要你開攝影機才能玩，你會先確認它有沒有標榜「全本地端運算」才敢點下去嗎？

---

### 英文技術提問（留給原作者於 Reddit `r/ClaudeAI`）
> The aerial pinch-to-fold interaction feels super clever—especially keeping MediaPipe entirely local in the browser. You mentioned finger drift on release and motion blur were the hardest parts to tune: did you end up using hysteresis / velocity damping thresholds on the pinch state machine, or did you have Claude Code build a custom smoothing filter (like a 1€ filter) to prevent accidental fold snaps?
