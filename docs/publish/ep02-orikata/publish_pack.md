# EP.02《Orikata》YouTube ＋ Threads 完整發布包

---

## 一、YouTube 長片（16:9）

### 推薦標題（100 字內）
```text
免後端、免登入！用 Claude Code 做出「隔空手勢摺 3D 巨龍」？《Orikata》Peer Review + 防抖實測！
```

### 完整說明文（Description，含精準時間軸、Demo 連結與防抖咒語）
```text
對著筆電鏡頭隔空摺紙真的很帥，但老實說，摺到一半兩隻手就痠到想抓滑鼠了！這個叫《Orikata》的純 AI 網頁打開不用登入、不用安裝，靠瀏覽器本地端 MediaPipe + Three.js 就能一路從紙飛機摺到 26 步的 3D 巨龍，而且影像完全不離開你的電腦。

這集我們拆解作者 Deeksha Rungta 做對的兩個工程決策、老實吐槽開鏡頭體感的三個物理硬傷，再用同源 60Hz 手勢感測數據跑一次真實程式碼 A/B 實測：為什麼一般 AI 寫的體感總是狂抖又一放手就飛歪？

⏱️ 章節時間軸
00:00 Cold Open：免登入、影像不離機的隔空 3D 摺紙實測
00:26 開場導讀與不寫程式萬用防抖咒語預告
00:53 Strong Accept #1：Local-First 全本地端運算（MediaPipe + Three.js）
01:17 Strong Accept #2：真正的靈魂不是 3D，而是防抖狀態機
01:43 實務吐槽：舉手兩分鐘就痠、100+ 關卡靠人眼抓蟲、品味起點仍是人類
02:22 現場程式碼 A/B 實測｜對照組 A：naive_pinch.js（無濾波狂抖 MISS）
02:53 實驗組 B：orikata_fsm.js（1€ Filter ＋ 遲滯門檻 ＋ 100ms 鎖定 LOCKED）
03:31 3 條實戰心法 ＋ 不寫程式也能抄的萬用互動防抖咒語

📋 不寫程式也能直接抄的萬用防抖咒語（Claude Artifacts / Gemini Canvas 皆適用）：
「請幫我製作這個互動網頁，並為所有拖曳或手勢操作加上防抖平滑濾波與遲滯門檻，且在偵測到放開手勢前的 100 毫秒鎖定最後穩定位置，避免座標飄移飛出。」

📌 資料與畫面來源
• 原作《Orikata》：Deeksha Rungta（Reddit：u/Unhappy_Performance8）｜https://orikata.deeksharungta.com
• 摺紙實機畫面：錄自上述公開網頁
• A/B 實測（手勢防抖）：PureAnvil 自行撰寫的模擬與 Demo，非原作程式碼

🔗 相關連結
• 訂閱 PureAnvil YouTube：https://www.youtube.com/@PureAnvilAI
• 追蹤 Threads（更多 AI 實測筆記）：https://www.threads.com/@pureanvilai
• 《Orikata》免費試玩網址：https://orikata.deeksharungta.com
• 本集可實機試玩的手勢防抖 A/B 實測網頁 Demo：https://github.com/IYungHuang/pureanvil/tree/main/demos/ep02-orikata
• PureAnvil 實測專案庫：https://github.com/IYungHuang/pureanvil

#PureAnvil #純AI實測室 #Orikata #MediaPipe #ThreeJS #ClaudeCode #手勢追蹤 #AI實測 #互動網頁
```

### YouTube 後台標籤（Tags）
```text
PureAnvil,純AI實測室,Orikata,MediaPipe,Three.js,Claude Code,手勢追蹤,AI互動網頁,手勢防抖,1 Euro Filter,Local-First,前端工程,AI實測,Claude Artifacts,Gemini Canvas
```

### 置頂留言（Pinned Comment）
```text
誠實問大家：如果一個網頁要你「打開筆電鏡頭」才能玩互動，你會在意它是不是 100% 在瀏覽器本地端執行、影像絕不上傳嗎？留言告訴我 👇
（上面資訊欄可以直接複製片尾的「萬用防抖咒語」跟下載今天實測的 HTML Demo！）
```

---

## 二、YouTube Shorts（9:16）

### Shorts 標題
```text
打開鏡頭就能隔空摺 3D 巨龍？！AI 手勢體感「狂抖 vs 絲滑」A/B 實測 #AI #MediaPipe #PureAnvil
```

### Shorts 說明文
```text
打開鏡頭不用登入就能隔空摺 3D 巨龍，而且影像完全不離機！
但多數人直接叫 AI 寫手勢互動，游標狂抖就算了、一放手還直接飛歪 MISS ❌
實測加上「1€ 平滑濾波＋遲滯門檻＋放手前 100ms 座標鎖定」，馬上絲滑定格 LOCKED ✅！
完整 5 分鐘 Peer Review 與實測程式碼請點下方「關聯影片」👇
📌 原作《Orikata》：Deeksha Rungta｜https://orikata.deeksharungta.com
摺紙畫面錄自原作網頁；A/B 實測為 PureAnvil 自行製作
訂閱 YouTube：https://www.youtube.com/@PureAnvilAI ｜ Threads：https://www.threads.com/@pureanvilai

#Shorts #PureAnvil #Orikata #MediaPipe #AI實測
```

- **Shorts 後台提醒**：上傳後於 YouTube Studio 將「**關聯影片（Related Video）**」設定回 **EP.02《Orikata》長片**。

---

## 三、Threads 串文發布包
- 完整 5 則串文稿請見：[threads-03-orikata.md](file:///Users/appgongyong/.gemini/antigravity/worktrees/pureanvil/pureanvil-fork-20261208-2239-c5185b93/docs/threads/threads-03-orikata.md)。
- 建議搭配：第 1 則可直接附 `orikata_dragon_demo.mp4`（成品 3D 巨龍＋摺疊縮時，無露臉）或 `ep02-orikata-thumbnail-a.jpg`。
