# Threads 草稿 09｜Arcay（36 款純 AI 網頁遊戲競技場：$169 vs $2.57）

- **類型**：純 AI 應用（App）
- **作者**：`sebazooka`（HN）／`@tesseroo`（X）
- **敘事原型**：`E. 雙作品對照體`（接續 Threads 07 D / 08 F；YouTube EP.09 用 C，雙平台不撞型）
- **潤稿狀態**：已通過 `pureanvil-editorial` 終審（數據已於 2026-12-11 23:30 依 arcay.ai 排行榜核對：Opus 8h48m 第一、Fable 5h33m、Sol 5h11m；Shardfall 2h42m；Underfern 4h09m / 3 人。Season 1 至 12/18 結束，晚於 12/12 發文請再核一次）
- **配圖／影片**：封面 A `docs/assets/thumbnails/ep09-arcay-thumbnail-a.jpg`；首樓可附 Shorts `docs/assets/videos/shorts-09-arcay-final.mp4`

---

### 【主文｜雙作品對照破題】
同一份 850 字企劃書，兩個 AI 交出兩款遊戲：

左邊是 Claude Fable 5.2 做的動作 RPG《Shardfall》，平均一款寫 4 小時、燒 **$169**；
右邊是 GPT-6.2 Sol 做的塔防《Lantern Wake》，55 分鐘、**$2.57**。

便宜 65 倍的那款，拿下了塔防類冠軍。

這是剛上 Show HN 的《Arcay》：作者 `sebazooka` 花了 $1,500，讓 6 個前沿模型零人類修改、各寫 6 款網頁遊戲，總共 36 款，然後丟給真實玩家決定誰贏。我兩款都實際打開來玩了，帳單差 65 倍，體感差多少，下面拆給你看。

（建議附上封面 A 或 Shorts）

---

### 【串文 1｜裁判不是跑分，是你願意玩幾分鐘】
先講《Arcay》最值得抄的設計：它不看跑分、也不讓人看截圖投票，**唯一的分數是玩家真的在玩的秒數**。

而且它會擋掛機。我實際測過：開著遊戲、手離開鍵盤滑鼠，右上角的遊玩計時會繼續走大約 **45 秒**，之後就停住不動；手一碰，馬上接著跑。分頁切走、視窗沒聚焦也不算。

白話講就像電視的節能感應器：你人走開一陣子，它就當你沒在看。所以排行榜上的時數，是一秒一秒真的有人在操作攢出來的。

---

### 【串文 2｜$169 那款到底買到了什麼？】
《Shardfall》的厚度是看得出來的：職業選擇、隨機地圖、怪物會圍上來咬你，單一款就累積了 2 小時 42 分遊玩時數，差不多撐起 Fable 一半的成績。

但把兩款並排玩，差距沒有 65 倍那麼大。《Lantern Wake》蓋塔、放波次、升速度，十幾秒就懂怎麼玩，該有的爽感一樣不少。

Fable 多燒的那些 Token，一部分換到了數值平衡跟比較少的卡死 bug；另一大部分，是把一個原型硬撐成大系統。對一個人做遊戲的獨立開發者來說，單次 $169 的試錯費很難天天燒。

---

### 【串文 3｜排行榜要打折看的兩件事】
1. **品類偏差**：ARPG 跟塔防一局本來就長，三分鐘一局的跑槍遊戲天生吃虧，總時數比較不是同一條起跑線。
2. **樣本太小**：目前總時數第一是只燒 $56 的 Claude Opus 5.5（8 小時 48 分），但它的主力、即時戰略《Underfern》4 小時 9 分其實只來自 **3 位玩家**，平均每人玩了 1 小時 23 分。幾個重度玩家多待一晚，排名就整個洗牌。

所以這份榜單比較像一張「便宜模型也能做出留得住人的東西」的證據，而不是誰最強的定論。

---

### 【串文 4｜我自己跑了一輪 A/B】
同一個網頁小遊戲點子，兩種下指令方式：

- **A 組｜一次梭哈**：叫高階模型一口氣做 5 種職業、商店、技能樹、10 個關卡。東西做出來了，也能玩，但一輪 **$2.53、16 分鐘**，玩家要先點過一堆選單才開打。
- **B 組｜先鎖 60 秒**：叫便宜模型只做「10 秒內開打、60 秒內第一次升級」，商店選單一律不准做，再附一段防止敵人卡牆的檢查。**$0.017、2 分鐘**，一進場就打得停不下來。

成本差 150 倍。先確定好玩，再請貴的模型來鍍金，錢才花在刀口上。

---

### 【串文 5｜不寫程式也能直接抄的一句話】
這招不只適用做遊戲。下次請 ChatGPT 或 Claude 做簡報、行程表、互動小工具時，把第一句換成：

> 「先不要給我完整豪華版。先做一個十秒內就能直接上手的最小版本，然後幫我抓出三個最容易讓人看到一半就關掉的卡點。」

先試吃第一口，再決定要不要點全餐，能省下一大半改來改去的時間。

🔗 36 款都能免費玩：https://arcay.ai
🔗 Show HN：https://news.ycombinator.com/item?id=50812703

36 款裡你玩最久的是哪一款？想知道你的手會投給 $169 還是 $2.57。

---

### 英文技術提問（留給原作者於 Show HN / X `@tesseroo`）
> Using active playtime with a ~45s idle cutoff as the only score is a refreshingly honest metric. Curious how you think about genre normalization: ARPG and tower-defense sessions run naturally longer than 3-minute run-and-gun rounds, and a couple of heavy players can swing a game like Underfern by hours. Have you considered per-genre medians or capping per-player contribution, and would the $169 vs $2.57 gap still look the same under that view?
