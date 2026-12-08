# Threads 草稿 04｜Sonular（非工程師用 AI 做出模組化合成器）

- **類型**：純 AI 應用（App）
- **作者**：`u/LimaniLuma`（GitHub：`BenDS1984`）
- **敘事原型**：`D. 反直覺暴論體`
- **潤稿狀態**：已通過 `pureanvil-editorial` 終審（發文前請點開內建 `"Welcome!"` patch 試聽，截圖或錄一段 10 秒拉線出聲的畫面搭配主文）

---

### 【主文｜反直覺暴論破題】
大多數人把 Vibe Coding 寫成改 A 壞 B 的義大利麵，不是因為 AI 不夠聰明，而是你給它的自由度太高了。

剛剛看到一個很打臉的案例：一位自稱**完全不會寫程式的電子音樂人** `u/LimaniLuma`，用 Claude Code 寫出了一套支援線上／離線運行的拉線式模組合成器《Sonular》——振盪器、歐幾里得節奏產生器、取樣器、濾波器、示波器通通拖上畫布插線就能出聲，而且還直接開源。

即時音訊是出了名吃效能、最容易寫爆的領域。為什麼一個不會寫扣的音樂人反而沒寫崩？

（建議附上 10 秒點開 `"Welcome!"` patch 拉線出聲的螢幕錄影）

---

### 【串文 1｜他無意間踩中了最硬核的架構原則】
看他的開發方式，其實就兩件事，但很多資深工程師自己開新專案反而常忘記：

第一是**極致解耦的「單模組漸進開發」**。他每次只叫 Claude Code 做一個獨立模組，做完馬上插線試聽，聽感不對就微調，過關了才做下一個。模組化合成器天生就是各自獨立的積木（振盪器不管濾波器裡面怎麼寫），AI 每次只需要盯著一個小檔案改，根本沒機會把整個專案搞亂。

第二是**用「音樂人的耳朵」當成最高規格的驗收測試**。他看不懂 Web Audio 程式碼，但他非常清楚什麼叫好聽的合成器手感、什麼叫歐幾里得節奏。這件事很殘酷：AI 時代最稀缺的不是語法，而是你能不能一秒判斷它做出來的東西到底對不對味。

---

### 【串文 2｜先別急著神話，這套打法也有天花板】
話說回來，把《Sonular》拿來當工程範本時，有兩個現實限制得講清楚：

1. **「能出聲」跟「低延遲不出雜音」是兩回事**
   瀏覽器的 Web Audio API 在畫布上只插幾個模組時很順，一旦接滿幾十條線加上即時示波器渲染，很容易碰到主執行緒卡頓或爆音（Audio Glitches）。這類底層效能瓶頸，光靠耳朵試聽很難定位原因；而且不同瀏覽器（尤其 Safari 對 Web Audio 的各種奇葩限制）一旦在開源後冒出相容性 Bug，維護期會非常吃力。

2. **這題目天生就能拆成積木**
   合成器各節點本來就彼此獨立；如果你今天要做的是電商結帳、複雜權限系統或牽一髮動全身的資料庫交易，各模組高度耦合，就沒辦法輕鬆套用「做完一個獨立試玩就過關」的節奏。

---

### 【串文 3｜明天開工就能偷走的兩件事】
就算你不是做音樂工具，這兩個習慣直接套進日常 AI 開發馬上見效：

- **強行把功能切碎成可獨立驗收的小積木**
  做記帳或數據工具時，別一口氣叫 AI 寫整個網站。先下令：「只寫一個獨立的 CSV 匯入與格式檢查模組，配一顆簡陋測試按鈕」，測到 100% 沒錯，再請它接上下一個圖表模組。

- **第一天就內建「一鍵載入展示狀態（Demo Preset）」**
  就像《Sonular》一打開就有 `"Welcome!"` 預設接線能直接聽。做任何複雜工具時，第一天就叫 AI 寫好一顆「填入假資料／預設範例」按鈕，每次改完程式點一下就能驗收，不用每次重頭手動設定三分鐘。

---

### 【串文 4｜收尾互動】
一個完全不會寫程式的電子音樂人，靠著品味跟克制的節奏把這套合成器磨出來還免費開源，確實很熱血（推薦點開內建預設玩兩下）。

🔗 專案與試玩連結：（貼上驗證後的 GitHub / Demo 網址）

好奇問一下：你用 AI 寫程式寫到改壞一團時，通常會怎麼救？直接「開新對話重寫該模組」，還是咬著牙叫它硬修到底？😂

---

### 英文技術提問（留給原作者於 Reddit `r/ClaudeAI` / GitHub `BenDS1984`）
> As a fellow synth nerd, building an entire modular environment one module at a time via listening tests is such a smart way to keep AI coding from turning into spaghetti. Out of curiosity, when you started patching multiple oscillators, filters, and the oscilloscope together, did you hit any Web Audio API glitches or CPU spikes—and if so, how did you describe those audio artifacts to Claude Code so it knew what to fix?
