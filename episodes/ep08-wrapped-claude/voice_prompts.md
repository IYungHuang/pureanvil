# PureAnvil 手動配音清單（Google AI Studio Speech）｜EP.08 Wrapped for Claude Code

- **直達網址**：https://aistudio.google.com/generate-speech （右側 Mode 選 **Single-speaker audio**、Model 選 `gemini-3.8-flash-tts`）
- **Voice（音色）**：`Puck`
- **Language**：`zh-TW`
- **Style Instructions（直接複製貼上）**：
```text
Energetic, natural, witty Taiwanese tech YouTuber speaking Mandarin at a brisk, clear, engaging pace
```

全部 12 段（01–09 為長片共 9 段，含鐵砧三指標紅黃綠燈號體檢；10–12 為 Shorts 共 3 段），下載 `.wav` 後存入 `/Users/appgongyong/pureanvil/episodes/ep08-wrapped-claude/audio_raw/`。
所有數據已核對 2026-12-15 官方 Repo（`DogukanK/wrapped-for-claude`）與本機真實 Chrome HTTP 監聽實測結果（`episodes/ep08-wrapped-claude/ab/results.json`：Group A `?cc=` 216/216 bytes 全數外洩進伺服器日誌 vs Group B `#cc=` 0 bytes 外洩、瀏覽器端完整讀回 216 bytes 並自動清空網址列）。錄音時若順口微調語助詞沒關係，字幕會跟著音檔跑！

---

## `01_cold_open.wav`
```text
年底到了，大家都在曬 Spotify 年度回顧，結果有人直接寫了一套開源工具 Wrapped for Claude，一行 npx 指令就能把你這一年跟 Claude Code 一起加班的時數、連續天數、花掉多少 API 價值，做成超有質感的 19 頁互動故事卡片。但工程師看到這種要掃描你整個本機對話紀錄的工具，第一反應一定是：等一下，你會不會把我的程式碼跟提示詞全部偷傳到伺服器啊？
```

## `02_thesis_promise.wav`
```text
這集我們不光開 Repo 驗貨，還會直接架一台本機伺服器，拿真實 Chrome 瀏覽器實跑一輪『問號參數 vs 井字號 Fragment』A B 隱私實測，親眼看看伺服器到底收到了幾個位元組！另外還會揭露一個超容易踩雷的 30 天日誌陷阱，最後就算你平常不寫程式，也能帶走一招檢查任何 AI 小工具到底有沒有偷傳資料的萬用檢核法。
```

## `03_accept_privacy.wav`
```text
先看作者 DogukanK 做對的第一件神設計：零後端、零上傳的井字號傳值。跑完 npx wrapped-for-claude，它只在本機用純 JavaScript 掃完你的統計數字，接著把結果塞在網址的井字號 #cc= 後面開瀏覽器。照瀏覽器標準協定，井字號後面的東西永遠不會送進 HTTP 請求裡，網頁在瀏覽器端讀完後，還會立刻把網址列清乾淨。連你想傳到手機看，它也是先用 AES-256-GCM 端對端加密，金鑰一樣藏在井字號後面，連伺服器主人都解不開，24 小時自動銷毀。
```

## `04_accept_dryrun.wav`
```text
第二件超加分的設計，是作者把『信任感』做成了具體指令：加上 --dry-run，它不開網頁、不連網，直接在終端機把等等會用到的完整聚合 JSON 印出來給你看，裡面只有統計數字跟工具名稱，完全沒有聊天標題、提示詞內容或檔案路徑。如果你連公開網頁都不想碰，加上 --offline 還能直接從本機 127.0.0.1 跑出整套故事，零外連。
```

## `05_critique_30days.wav`
```text
不過實話時間來了，這套工具藏著一個超真實的翻車陷阱：你以為它幫你算了一整年的 Token 跟 API 價值，結果點開一看——怎麼只有最近一個月？這其實不是工具的錯，是 Claude Code 預設的 cleanupPeriodDays 超過 30 天就會自動刪掉詳細對話檔！雖然你可以跑一次 --keep-year 把上限改成 365 天救明年，但已經刪掉的紀錄永遠救不回來。另外，公開版網頁預設還是有掛 Google Analytics 跟 PostHog 統計瀏覽量，雖然拿不到井字號後面的數據，但追求絕對零追蹤的人記得開 --offline。
```

## `06_anvil_audit.wav`
```text
照 PureAnvil 的鐵砧三指標來做個紅黃綠燈體檢。重現度我給綠燈：MIT 全開源、純 JS 零依賴一行 npx 就跑起來，還有 --dry-run 驗收機制，穩定可複用。可控度一樣給綠燈：井字號不離機、手機端對端加密、離線本機模式加上分享後附刪除金鑰，每個隱私開關都交在用戶手上。長久度給黃燈：受限於 Claude Code 30 天自動清檔，而且直接解析本機日誌結構，萬一官方改了日誌格式就需要跟著維護。
```

## `07_ab_group_a.wav`
```text
那井字號傳值跟一般網址傳值，對伺服器來說到底差多少？我們直接在本機架一台監聽伺服器，把一段 216 位元組的模擬年度統計包成網址，丟給真實 Chrome 開啟！先看對照組 A，用九成網頁常見的問號參數 ?cc= 去傳。看左邊伺服器即時日誌：整段 216 位元組原封不動被寫進後端存取紀錄裡，不只伺服器看得一清二楚，還會一路外洩到 CDN 日誌跟第三方分析工具。
```

## `08_ab_group_b.wav`
```text
接著看實驗組 B，我們把同一個問號改成 Wrapped 用的井字號 #cc=，一樣用 Chrome 打開。結果伺服器日誌只收到 8 個位元組的 /wrapped，外洩數據直接歸零！同時瀏覽器端一樣完整讀到 216 位元組、成功畫出 412 次工作階段的卡片，讀完瞬間還把網址列洗乾淨。這就是為什麼不靠任何後端資料庫，也能安全把本機資料交給靜態網頁呈現。
```

## `09_takeaways_cta.wav`
```text
今天看完這套小工具，明天直接帶走兩招：第一，有在用 Claude Code 的人，今天就可以順手設定 cleanupPeriodDays 為 365 天，明年年底才不會只剩一個月紀錄；第二，寫隱私優先的小工具時，改用 URL Fragment 井字號搭配前端加密，省後端成本又讓用戶安心。就算你平常不寫程式，以後看到任何要讀你本機檔案的免費 AI 小工具，直接套這條三步防雷公式：先看有沒有開源與離線模式、跑之前先用 dry-run 檢查輸出內容、打開瀏覽器開發者工具確認 Network 沒有偷傳檔案！你今年大概跟 AI 聊了幾個小時？留言炫耀一下，記得訂閱 PureAnvil，我們下支實測見！
```

## `10_shorts_hook.wav`
```text
一行指令就能做出 Claude Code 年度回顧！但它掃你整個本機對話紀錄，真的不會偷傳到伺服器嗎？
```

## `11_shorts_ab.wav`
```text
架本機伺服器用 Chrome 實測！一般網址用問號傳值，216 位元組直接全洩進伺服器日誌；學 Wrapped for Claude 改成井字號 #cc=，伺服器只收到 0 位元組，網頁照樣畫出完整年度卡片！
```

## `12_shorts_cta.wav`
```text
提醒一下，Claude Code 預設 30 天就會刪掉詳細日誌喔！完整五分鐘拆解跟避雷教學，點下方關聯影片直接看！
```
