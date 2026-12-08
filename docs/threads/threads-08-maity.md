# Threads 草稿 08｜Maity（多廠商 AI Agent 24/7 自我建構軟體工廠）

- **類型**：純 AI 應用（App）
- **作者**：Oliver Zehentleitner（GitHub：`oliver-zehentleitner`／HN：`ozehentleitner`）
- **敘事原型**：`F. 拆案驗證體`
- **潤稿狀態**：已通過 `pureanvil-editorial` 終審（發文前請點進 Show HN / GitHub Repo 確認最新 Star 數與介面截圖 ＋ 附上驗證後的網址）

---

### 【主文｜拆案驗證破題】
GitHub 上寫著「AI 團隊 24/7 自己寫出 **60 萬行程式碼**、合併近 **2,300 個 PR**、維持 **0 次回滾**」——任何寫過大型專案的工程師看到這三個數字，第一反應通常不是崇拜，而是先打開 Repo 驗一下裡面到底裝了什麼。

維也納開發者 Oliver Zehentleitner 開源的這套多廠商 Agent 控制台《Maity》，把 Claude Code、Codex、Antigravity 等不同模型編成階層團隊，確實很硬核。但把它的架構跟數字拆開來驗貨之後，真相其實比「一人獨角獸公司」有趣得多。

（建議附上 Show HN / GitHub Repo 最新介面截圖）

---

### 【串文 1｜驗貨結果 1：數字背後的真實含水量】
先講最容易被標題黨誤讀的「60 萬行、0 回滾」：

裡面其實包含約 **24.4 萬行測試碼**；而且 `0 reverts` 只代表沒有對 PR 下過 `git revert`，不代表後面的 PR 沒有一直在修前面寫歪的東西，也不代表裡面沒有大量 AI 產生的冗餘樣板碼。程式碼行數多，從來不自動等於架構乾淨。

---

### 【串文 2｜驗貨結果 2：但它真的做對了兩件關鍵治理】
撇開誇張的統計數字，《Maity》真正解決了多 Agent 開發最煩的兩個痛點：

1. **跨廠商交叉審查（Cross-Vendor Review）**
   同一個模型自己寫、自己 Review，常常因為相同的思維盲點互相放水。作者讓協調代理（Lotse）派工後，強制把產出丟給**另一家廠商的模型**做 Code Review，專抓自己人的邏輯漏洞。

2. **單一人類決策收件匣 ＋ 權限禁區**
   開五個終端機視窗盯 AI 寫扣會盯到精神耗弱。他把 Trust Barriers 鎖死，只有需要人類拍板的架構或高風險決策，才會集中彈進單一收件匣等你點頭。

---

### 【串文 3｜不想提的算力帳單與維運門檻】
當然，這種 24/7 連軸轉的玩法代價也不小。雖然能沿用個人訂閱制，但讓多個頂級模型全天候互相寫碼、互相挑錯、跑 2,300 個 PR，Token 額度與除錯消耗非常驚人。再加上專案還處於極早期，支援 Docker Compose / Helm 自架代表維運門檻不低，距離一般小團隊無痛導入還有一段路。

---

### 【串文 4｜不用架 24/7 工廠，明天在編輯器就能偷走的兩招】
看完整個架構，其實不用自架整套《Maity》，有兩件事明天寫程式就能直接用：

- **寫完程式換「別家模型」當惡魔審查員**
  主程式用 Claude 寫完存檔後，別問 Claude「這樣寫好不好」。把 Diff 貼給 GPT 或 Gemini 下令：「假設你是嚴格的安全審查員，只准挑出這段程式碼的 3 個潛在 Bug 或效能地雷。」
- **開工前先畫好不能碰的禁區（Trust Barriers）**
  下指令時直接寫死邊界：「你可以自由修改 `src/features/`，但絕對禁止改動 `auth/` 權限邏輯與 `.env` 設定，任何依賴升級都必須先問我。」

---

### 【串文 5｜收尾互動】
把多廠商 Agent 的交叉審查跟人類決策收件匣做成 MIT 開源工具，這場工程實驗本身非常有參考價值。

🔗 專案與 Show HN 連結：（貼上驗證後的 GitHub / Show HN 網址）

好奇問大家：你現在用 AI 寫程式，會刻意讓「寫扣的模型」跟「Review 挑錯的模型」分開用不同家嗎？

---

### 英文技術提問（留給原作者於 Show HN / GitHub `oliver-zehentleitner`）
> Cross-vendor code review combined with a single human decision inbox is a super pragmatic answer to multi-agent babysitting. Out of curiosity, with ~2,300 merged PRs and zero reverts, how did you prevent "self-licking ice cream cone" churn—where agents pass each other's tests by subtly relaxing assertions or over-engineering abstractions across 600k LOC?
