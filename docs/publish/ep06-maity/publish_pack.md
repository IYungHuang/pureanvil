# EP.06《Maity》YouTube 發布包

## 一、YouTube 長片（16:9）
- 檔案：`docs/assets/videos/youtube-06-maity-full-final.mp4`（含 BGM，約 4:42）
- 封面：`docs/assets/thumbnails/ep06-maity-thumbnail-a.jpg`（B 版 `-thumbnail-b.jpg` 進 Studio「測試與比較」）

### 標題
```text
AI 團隊 24/7 自寫 60 萬行程式、0 回滾？拆開開源軟體工廠《Maity》＋Gemini 4 Neon vs Claude Opus 跨廠互審實測
```

### 說明文
```text
GitHub 上寫著「AI 團隊 24 小時自己寫出 60 萬行程式碼、合併近 2,300 個 PR、0 次回滾」——任何寫過大型專案的工程師看到這三個數字，第一反應都不是崇拜，而是點開 Repo 驗貨。維也納開發者 Oliver Zehentleitner 開源的這套軟體工廠《Maity》，真的在 maity.team 上直播數十隻不同廠商的 Agent 一起寫扣。

這集我們直接點開它的 Repo、組織圖與公開翻車紀錄（context/incidents.md）驗貨，用 PureAnvil 鐵砧三指標紅黃綠燈號體檢，再拿同級旗艦模型 Gemini 4 Neon vs Claude Opus（medium）實跑一輪「同廠自審 vs 跨廠商無情挑錯」A/B 實測：兩家竟然各自補齊了對方的盲區，合計揪出 7 個不重複地雷！

⏱️ 章節時間軸
00:00 Hook：AI 24/7 自寫 60 萬行、0 回滾？
00:27 這集看什麼：開 Repo 驗貨＋旗艦跨廠實測
00:54 做對的兩件治理：Lotse 跨廠商審查＋人類決策收件匣
01:21 公開翻車紀錄：把 AI 當精力旺盛的實習生管
01:46 實話時間：60 萬行含水量、算力帳單與維運門檻
02:17 鐵砧三指標紅黃綠燈號體檢（🟡 / 🟢 / 🟡）
02:53 現場 A/B 實測｜A 組：Gemini 4 Neon 同廠自審（20.6s 抓 3 洞）
03:22 B 組：Claude Opus 跨廠商無情挑錯（6.8s 揪 6 洞）
03:57 明天帶走的 3 招護欄 ＋ 不寫程式也能抄的雙 AI 公式

📋 不寫程式也能直接抄（企劃書、提案簡報、合約皆適用）：
「雙 AI 互相抓錯白話公式：
1. 先用 A 模型產出初稿
2. 貼給另一家不同廠商的 B 模型，下令：『別誇獎，只准挑出三個會讓主管打槍的邏輯漏洞。』」

📌 資料與畫面來源
• 原作：《Maity》，作者 Oliver Zehentleitner（GitHub oliver-zehentleitner / HN ozehentleitner，MIT）：https://github.com/oliver-zehentleitner/maity
• 實機與頁面截圖：2026-12-14 擷取自官方 GitHub Repo、Show HN 原串（https://news.ycombinator.com/item?id=50759243）、公開即時看板與組織圖（https://maity.team/oliver-zehentleitner/maity）及 context/incidents.md
• 數據來源：截至錄影（2026-12-14），Repo 73 Stars、3,126 Commits，即時看板顯示 24 agents online，數字仍會動態變動
• A/B 實測：PureAnvil 本機實跑（Gemini 4 Neon 生成 45 行 Express coupon_api.js → Group A Gemini 4 Neon 自審 20.57s 抓 3 洞 vs Group B Claude Opus medium 無情跨審 6.79s 抓 6 洞，合計 7 個不重複漏洞），完整程式碼與原始輸出公開於 GitHub

🔗 相關連結
• Maity GitHub Repo：https://github.com/oliver-zehentleitner/maity
• Maity 公開即時看板：https://maity.team/oliver-zehentleitner/maity
• Maity 公開翻車紀錄（incidents.md）：https://github.com/oliver-zehentleitner/maity/blob/main/context/incidents.md
• 本集 A/B 實測原始碼與結果：https://github.com/IYungHuang/pureanvil/tree/main/episodes/ep06-maity/ab
• 訂閱 PureAnvil YouTube：https://www.youtube.com/@PureAnvilAI
• 追蹤 Threads（更多 AI 實測筆記）：https://www.threads.com/@pureanvilai

#PureAnvil #純AI實測室 #Maity #AIAgent #CodeReview #Gemini #Claude #VibeCoding #AI實測
```

### Tags
```text
PureAnvil,純AI實測室,Maity,AI Agent,多Agent,跨廠商審查,Code Review,Gemini 4 Neon,Claude Opus,Vibe Coding,AI寫程式,軟體工廠,A/B測試,AI實測,開源工具
```

### 置頂留言
```text
Maity 官方 Repo 跟即時看板在這裡（目前真的有 20+ 隻 Agent 在線上跑）：
• GitHub：https://github.com/oliver-zehentleitner/maity
• 即時看板：https://maity.team/oliver-zehentleitner/maity
• 本集實測 45 行 coupon_api.js ＋ 雙方完整回覆：https://github.com/IYungHuang/pureanvil/tree/main/episodes/ep06-maity/ab

好奇問大家：你寫程式或寫企劃時，會刻意換「另一家廠商」的 AI 來挑錯嗎？留言分享你覺得最狠的審查組合 👇
```

---

## 二、YouTube Shorts（9:16）
- 檔案：`docs/assets/videos/shorts-06-maity-final.mp4`（含 BGM，約 38 秒）

### 標題
```text
AI 自寫 60 萬行程式 0 回滾？Gemini vs Claude 跨廠互審實測！ #shorts
```

### 說明文
```text
拆開 24/7 AI 軟體工廠《Maity》，最狠的不是行數，是強制「跨廠商互審」！同段 Gemini 4 Neon 寫的結帳 API，叫 Gemini 自審抓 3 洞（含 NaN 繞過），換丟給 Claude Opus 6.8 秒一口氣揪出 6 洞（多抓重複兌換＋404/410/409 暴力枚舉），兩家互補湊齊 7 個地雷！

📌 原作：《Maity》Oliver Zehentleitner（MIT）：https://github.com/oliver-zehentleitner/maity ｜ A/B 為 PureAnvil 本機實跑（Gemini 4 Neon vs Claude Opus medium）
訂閱 PureAnvil YouTube：https://www.youtube.com/@PureAnvilAI ｜ Threads：https://www.threads.com/@pureanvilai

#Shorts #PureAnvil #Maity #AIAgent #CodeReview #AI實測
```
