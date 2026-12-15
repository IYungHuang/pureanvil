# EP.08《Wrapped for Claude Code》YouTube 發布包

## 一、YouTube 長片（16:9）
- 檔案：`docs/assets/videos/youtube-08-wrapped-claude-full-final.mp4`（含 BGM，約 4:58）
- 封面：`docs/assets/thumbnails/ep08-wrapped-claude-thumbnail-a.jpg`（B 版 `-thumbnail-b.jpg` 進 Studio「測試與比較」）

### 標題
```text
一行指令做 Claude Code 年度回顧！掃你整年對話真的不會偷傳？《Wrapped for Claude》隱私實測＋30 天日誌陷阱
```

### 說明文
```text
年底到了，開源工具《Wrapped for Claude Code》只要一行 npx wrapped-for-claude，就能把你這一年跟 Claude Code 加班的時數、連續天數與 API 價值做成 19 頁互動故事卡片。但要掃描整個 ~/.claude 本機對話紀錄，它真的沒有把資料偷傳到伺服器嗎？

這集我們不只開 Repo 驗貨、用 PureAnvil 鐵砧三指標紅黃綠燈體檢，更直接在本機架設 HTTP 監聽伺服器、拿真實 Chrome 瀏覽器實跑一輪「?cc= 問號參數 vs #cc= 井字號 Fragment」隱私 A/B 實測，同時揭露 Claude Code 預設 30 天清檔（cleanupPeriodDays）的現實陷阱！

⏱️ 章節時間軸
00:00 Hook：一行指令做出 Claude Code 年度回顧，會偷傳資料嗎？
00:29 這集看什麼：真實 Chrome 隱私實測＋30 天日誌陷阱
00:54 做對的第一招：#cc= 井字號零上傳＋AES-256-GCM 手機短鏈
01:30 做對的第二招：--dry-run 先驗 JSON＋--offline 純本機
01:58 實話時間：Claude Code 預設 30 天清檔陷阱
02:39 鐵砧三指標紅黃綠燈號體檢（🟢 / 🟢 / 🟡）
03:16 現場 A/B 實測｜A 組：?cc= 問號參數 216 bytes 全外洩
03:45 B 組：#cc= 井字號 0 bytes 外洩＋自動清網址列
04:13 明天帶走的 2 招 ＋ 不寫程式也能抄的 3 步防雷公式

📋 不寫程式也能直接抄（檢查任何讀本機檔案的免費 AI 小工具）：
「3 步防雷公式：
1. 先看有沒有開源 Repo 與 --offline 離線模式
2. 跑之前先用 --dry-run 檢查輸出 JSON 內容
3. 打開瀏覽器開發者工具 Network 面板確認沒有偷傳檔案」

📌 資料與畫面來源
• 原作：《Wrapped for Claude》，作者 DogukanK（GitHub DogukanK/wrapped-for-claude，MIT）：https://github.com/DogukanK/wrapped-for-claude
• 實機與頁面截圖：2026-12-15 擷取自官方 GitHub Repo 與公開 Live Demo（https://wrapped.kurnaz.dev/?demo）
• A/B 實測：PureAnvil 本機 Node HTTP 伺服器＋真實 Headless Chrome 實測（使用合成模擬統計 JSON，非真實個人紀錄），完整腳本與原始日誌公開於 GitHub

🔗 相關連結
• Wrapped for Claude GitHub：https://github.com/DogukanK/wrapped-for-claude
• Wrapped for Claude Live Demo：https://wrapped.kurnaz.dev/?demo
• 本集 HTTP 隱私 A/B 實測程式碼與結果：https://github.com/IYungHuang/pureanvil/tree/main/episodes/ep08-wrapped-claude/ab
• 訂閱 PureAnvil YouTube：https://www.youtube.com/@PureAnvilAI
• 追蹤 Threads（更多 AI 實測筆記）：https://www.threads.com/@pureanvilai

#PureAnvil #純AI實測室 #ClaudeCode #WrappedForClaude #資訊安全 #隱私保護 #開源工具 #AI實測
```

### Tags
```text
PureAnvil,純AI實測室,Wrapped for Claude,Claude Code,年度回顧,Spotify Wrapped,資訊安全,隱私保護,URL Fragment,AES-256-GCM,cleanupPeriodDays,開源工具,A/B測試,AI實測
```

### 置頂留言
```text
Wrapped for Claude 官方連結跟本集 Chrome 隱私實測程式碼都在這裡：
• GitHub（一行 npx wrapped-for-claude）：https://github.com/DogukanK/wrapped-for-claude
• Live Demo：https://wrapped.kurnaz.dev/?demo
• 本集 HTTP 監聽實測程式碼：https://github.com/IYungHuang/pureanvil/tree/main/episodes/ep08-wrapped-claude/ab

好奇問大家：你今年大概跟 AI 聊了幾個小時（或幾天）？有踩到 Claude Code 30 天清檔陷阱嗎？留言炫耀一下 👇
```

---

## 二、YouTube Shorts（9:16）
- 檔案：`docs/assets/videos/shorts-08-wrapped-claude-final.mp4`（含 BGM，約 30 秒）

### 標題
```text
掃你整年 Claude Code 對話真的不偷傳？Chrome 隱私實測！ #shorts
```

### 說明文
```text
一行 npx 指令就能做 Claude Code 年度回顧！架本機伺服器拿真實 Chrome 實測：一般問號 ?cc= 直接把 216 bytes 全洩進伺服器日誌；改成井字號 #cc= 外洩 0 bytes，瀏覽器照樣畫出完整年度卡片！（提醒：Claude Code 預設 30 天會清檔喔！）

📌 原作：《Wrapped for Claude》DogukanK（MIT）：https://github.com/DogukanK/wrapped-for-claude ｜ A/B 為 PureAnvil 本機 Chrome 實測
訂閱 PureAnvil YouTube：https://www.youtube.com/@PureAnvilAI ｜ Threads：https://www.threads.com/@pureanvilai

#Shorts #PureAnvil #ClaudeCode #WrappedForClaude #資訊安全 #AI實測
```
