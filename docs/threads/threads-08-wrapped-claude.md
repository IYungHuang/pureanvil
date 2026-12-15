# Threads 草稿 08｜Wrapped for Claude Code（零上傳年度回顧與 30 天清檔陷阱）

- **類型**：純 AI 應用（App）
- **作者**：DogukanK（GitHub：`DogukanK/wrapped-for-claude`，MIT）
- **敘事原型**：`A. 實測吐槽體`
- **潤稿狀態**：已對齊 2026-12-15 實測數據與鐵砧三指標紅黃綠燈號體檢（上傳 YouTube 後補上真實長片連結）

---

### 【主文｜實測破題】
年底大家都在曬 Spotify 年度回顧，結果有人寫了一套開源工具《Wrapped for Claude Code》，一行 `npx wrapped-for-claude` 就能把你一整年跟 Claude Code 加班的時數、連續天數、花掉多少 API 價值，做成超有質感的 19 頁故事卡。

但工程師看到要掃描整個 `~/.claude` 本機紀錄的工具，第一反應一定是：等一下，你會不會把我的程式碼跟提示詞全部偷傳到伺服器？

---

### 【串文 1｜作者做對的兩件隱私神設計】
拆完 Repo 真的要給作者 DogukanK 拍手：

1. **`#cc=` 井字號零上傳**：本機純 JS 掃完統計數字後，把結果塞在網址 `#cc=` 後面開瀏覽器。照瀏覽器標準協定，`#` 後面的內容永遠不會送進 HTTP 請求，網頁讀完還會立刻清空網址列；連手機短鏈也是先 AES-256-GCM 端對端加密、金鑰藏 `#k=`，24 小時自動銷毀。
2. **`--dry-run` ＋ `--offline`**：分享前先在終端機印出完整聚合 JSON（0 提示詞、0 檔案路徑），不連網也能直接從 `127.0.0.1` 跑完整故事。

---

### 【串文 2｜但藏著一個超現實的 30 天清檔陷阱】
不過實話時間來了——你以為它幫你算了一整年的 Token 跟 API 價值，點開一看怎麼只有最近一個月？

其實不是工具的錯，是 Claude Code 預設的 `cleanupPeriodDays` 超過 **30 天** 就會自動刪掉詳細對話檔！雖然跑一次 `npx wrapped-for-claude --keep-year` 可以改成留 365 天救明年，但已刪掉的紀錄永遠救不回來。另外公開版網頁仍有掛 GA／PostHog 流量統計（拿不到 `#` 後數據），追求絕對零追蹤記得開 `--offline`。

---

### 【串文 3｜鐵砧三指標紅黃綠燈體檢】
用 PureAnvil 鐵砧三指標給個實話評級：

🟢 **重現度（可複用）**：MIT 全開源、純 JS 零依賴一行 `npx` 就跑起來，附 `--dry-run` 驗收。
🟢 **可控度（可複用）**：`#cc=` 不離機＋AES-256-GCM 手機短鏈＋`--offline`＋刪除金鑰，隱私開關給得很徹底。
🟡 **長久度（半可控）**：受限於 Claude Code 30 天清檔政策，且仰賴本機 JSONL 日誌格式不改版。

---

### 【串文 4｜真實 Chrome HTTP 隱私 A/B 實測】
我們直接在本機架監聽伺服器，把 216 bytes 模擬統計交給真實 Chrome 打開：

• **Group A（`?cc=` 問號參數）**：伺服器日誌完整收到 228 bytes，**216 / 216 bytes 100% 外洩進伺服器與 CDN 日誌** ❌
• **Group B（`#cc=` 井字號）**：伺服器只收到 8 bytes 的 `/wrapped`，**外洩 0 bytes** ✅，瀏覽器端依然完整還原 412 sessions 並瞬間清空網址列！

---

### 【串文 5｜不寫扣也能抄的 3 步防雷公式 ＋ 連結】
以後看到任何要讀你本機檔案的免費 AI 小工具，直接照這三步檢核：
1. 看有沒有開源 Repo 與 `--offline` 離線模式
2. 跑之前先用 `--dry-run` 驗輸出內容
3. 開瀏覽器 Network 面板確認沒有偷傳檔案！

🔗 GitHub：https://github.com/DogukanK/wrapped-for-claude
🔗 Live Demo：https://wrapped.kurnaz.dev/?demo
🎬 完整 5 分鐘隱私實測＋避雷教學：https://youtu.be/4F21lKkzZXw

你今年大概跟 AI 聊了幾個小時（或幾天）？有踩到 30 天清檔陷阱嗎？留言炫耀一下 👇
