# EP.04《nanocodec》YouTube 發布包

## 一、YouTube 長片（16:9）
- 檔案：`docs/assets/videos/youtube-04-nanocodec-full-final.mp4`（含 BGM）
- 封面：`docs/assets/thumbnails/ep04-nanocodec-thumbnail-a.jpg`（B 版 `-thumbnail-b.jpg` 進 Studio「測試與比較」）

### 標題
```text
15 天寫出 51 萬行 Rust，卻連跑三天越改越慢？拆解純 AI 編解碼器《nanocodec》＋ FFmpeg 壓力測試
```

### 說明文
```text
一個人指揮 Claude、Codex 跟 Gemini，15 天寫出 51 萬行 Rust、支援 H.264 到 AV2 六種格式的瀏覽器影片編解碼器，而且沒人逐行 review 過。但它最狠的一課不是「寫得多快」，而是作者自己公開的翻車報告：AI 連跑三天、做了 941 次優化實驗，結果反而把最快的檔位越改越慢——原因只是一行 Python：`dcpu or 0.0`。

這集拆解《nanocodec》怎麼用機械式護欄撐住 51 萬行程式、用 PureAnvil 鐵砧三指標紅黃綠燈號做實話體檢，再在本機拿真實 FFmpeg 單執行緒 720p CBR 跑一輪 10 組參數的 A/B 壓力測試，親眼看一行 `or 0.0` 怎麼讓編碼慢 2.5 倍！

⏱️ 章節時間軸
00:00 Hook：AI 連跑 941 次實驗竟然越改越慢？
00:15 15 天 51 萬行 Rust、沒人逐行 review 的《nanocodec》
00:34 這集看什麼（不寫程式也能帶走檢查法）
00:51 機械式護欄怎麼撐住 51 萬行程式碼？
01:29 翻車現場：一行 `dcpu or 0.0` 怎麼毀掉 941 次實驗
02:22 鐵砧三指標紅黃綠燈號體檢＋實務代價
03:09 現場 FFmpeg A/B 壓力測試設定
03:28 A 組（`dcpu or 0.0`）：放行 6 組劣化、冠軍慢 2.5 倍
03:56 B 組（Fail-Fast＋同次雙量測）：擋 10/10 缺值、快 2 倍
04:22 單一場景陷阱：同一組參數慢 34% vs 慢 195%
04:36 給工程師的兩條自動化護欄
04:59 不寫程式也能抄：防抽卡三步結構
05:29 相關連結與留言討論

📋 不寫程式也能直接抄（ChatGPT / Claude 改簡報、寫企劃通用）：
「防抽卡三步結構：
1. 鎖參考範例（先丟一份你滿意的範本，不只講抽象形容詞）
2. 定禁止與邊界（字數上限、時間限制、不能刪的重點寫死）
3. 分步驗收（要求分步交卷，少掉任何一項檢查數據就不准過關）」

📌 資料與實測來源
• 原作 GitHub（Bernardo Cribben / cribbinsb，BSD-3-Clause）：https://github.com/cribbinsb/nanocodec
• 瀏覽器 WebAssembly Live Demo：https://cribbinsb.github.io/nanocodec/
• 941 次實驗翻車原文（three-days.md）：https://github.com/cribbinsb/nanocodec/blob/main/docs/three-days.md
• FAQ 與合規測試細節：https://github.com/cribbinsb/nanocodec/blob/main/docs/FAQ.md
• 本集 FFmpeg 實測腳本與原始數據：https://github.com/IYungHuang/pureanvil/tree/main/episodes/ep04-nanocodec/ab

#PureAnvil #nanocodec #Rust #WebAssembly #AICoding #FFmpeg #VibeCoding
```

### Tags（逗號分隔）
```text
PureAnvil,純AI實測室,nanocodec,Rust,WebAssembly,AI寫程式,Vibe Coding,Claude Code,Codex,Gemini,FFmpeg,Reward Misspecification,A/B實測,AI工程治理
```

### 置頂留言
```text
這集用到的連結都放這裡👇
1️⃣ 瀏覽器直接玩 nanocodec Live Demo（免安裝）：https://cribbinsb.github.io/nanocodec/
2️⃣ 941 次實驗越改越慢的原文（three-days.md）：https://github.com/cribbinsb/nanocodec/blob/main/docs/three-days.md
3️⃣ 我這支 FFmpeg A/B 實測腳本與完整 JSON 數據：https://github.com/IYungHuang/pureanvil/tree/main/episodes/ep04-nanocodec/ab

你用 AI 自動化遇過最瞎的「越改越爛」是什麼？留言區交流一下！
```

---

## 二、YouTube Shorts（9:16）
- 檔案：`docs/assets/videos/shorts-04-nanocodec-final.mp4`
- 上傳後於 Studio 設定「關聯影片」指回 EP.04 長片。

### 標題
```text
一行 dcpu or 0.0 讓 AI 連跑 941 次實驗越改越慢！實測慢 2.5 倍 vs 快 2 倍 #Shorts
```

### 說明文
```text
AI 連跑三天做 941 次優化，竟然越改越慢？本機用 FFmpeg 實測重現《nanocodec》的 `dcpu or 0.0` 評分漏洞：A 組慢 152.6%（2.5 倍慢），加上 Fail-Fast 同次雙量測的 B 組反而快 50.9%（2 倍快）！

完整 5 分鐘拆解＋鐵砧三指標紅黃綠燈號體檢，請點下方關聯影片。

#PureAnvil #nanocodec #AI寫程式 #FFmpeg #Shorts
```
