# PureAnvil｜純 AI 實測室（Pure AI Arena & Recipe Lab）

一個由重度 AI 技術玩家打造、最硬核透明的 **AI Speedrun 競技場與生成配方庫（Pure AI Arena & Recipe Lab）**。

---

## 品牌識別（Brand Identity）

- **品牌名稱**：`PureAnvil`（顯示名稱：`PureAnvil｜純AI實測室`）
- **統一 Handle**：`@pureanvil`（備案：`@pureanvilai`）
- **官方簡介（Bio）**：專拆神級「純 AI 應用與影片」的硬核 Peer Review 實測室。不吹神話、只看配方與實測｜正在打造 PureAnvil 純 AI 競技場 ⚒️
- **品牌視覺資產**：
  - 頭貼：[pureanvil-avatar.svg](docs/assets/pureanvil-avatar.svg)（向量原檔）、[pureanvil-avatar.png](docs/assets/pureanvil-avatar.png)（1024×1024 頭貼）
  - YouTube 橫幅：[pureanvil-banner.svg](docs/assets/pureanvil-banner.svg)（向量原檔）、[pureanvil-banner.png](docs/assets/pureanvil-banner.png)（2560×1440，核心構圖位於 `1546×423` 全裝置安全區內）

---

## 核心定位與 Why Me（Founder-Market Fit）

在 AI 開發門檻趨近於零的時代，純靜態的展示牆只會淪為「看過一次就忘」的目錄。我們結合創辦人的**技術與重度玩家底蘊**，建立別人抄不走的護城河：

1. **品牌定位：反 AI Slop（低質垃圾）的硬核競技場**
   - 不做新聞搬運工、不收概念吹牛文，只收錄「具實機 Demo／成片」且具備技術巧思的高品質純 AI 作品（Apps & Videos）。
   - 每件作品強制揭露**「生成配方（Recipe）」**（模型組合、工具鏈、工作流與耗時），讓「純 AI」成為可檢驗、可學習的結構化資產。
2. **內容人設：技術人的 Peer Review**
   - 用**風趣、尊重作者、但敢講實話**的 Peer Review 視角拆解神級純 AI 作品（Strong Accept 亮點 ＋ 實務上的認真批評 ＋ 帶具體短例的可執行心法）。
3. **成長與商業化飛輪（納入創投／天使投資人評鑑修正）**
   - **Phase 1（Month 1–2）｜累積流量與社群**：
     - 透過「Threads 測選題 → YouTube 5–8 分鐘 A/B 實測示範 → Shorts/Reels 導流」建立硬核口碑。
     - 推出免費吸粉小工具（如「AI 作品配方卡／戰績卡生成器」），並與中小型 AI 創作者（Co-host）聯名舉辦 48 小時快閃競速賽。
   - **Phase 2（Month 3+）｜正式平台與 B2B2C 變現**：
     - 上線正式版網站 MVP（名人堂 ＋ 配方庫 ＋ 賽事倒數與投票）。
     - **獎金來源轉向 B2B2C**：由 AI 模型廠／工具商 DevRel 或品牌冠名出題，提供 **API Credits 算力補貼 ＋ 賽事獎金池**，避開 C 端眾籌法規與重度資安沙盒陷阱（App 類強制外部部署如 Vercel / Replit / GitHub Pages）。

---

## 專案目錄結構

```text
pureanvil/
├── README.md                     # 核心定位、PureAnvil 品牌識別與成長／商業模式總覽
├── .agents/
│   └── skills/
│       ├── pureanvil-editorial/      # 4 階段去模板化文案與潤稿工作流 Skill
│       │   ├── SKILL.md
│       │   └── references/
│       │       └── anti-ai-checklist.md
│       └── pureanvil-video-producer/ # 雙軌（網頁手動免 API／CLI）程式化動態製片與視覺組件 Skill
│           ├── SKILL.md
│           ├── resources/
│           │   ├── pureanvil-stage.css
│           │   └── stinger-template.html
│           ├── scripts/
│           │   ├── render_engine.mjs
│           │   ├── render_stinger.mjs
│           │   ├── render_thumbnail.mjs
│           │   ├── prep_voice_pack.mjs
│           │   ├── mix_bgm.mjs
│           │   ├── generate_sfx.mjs
│           │   └── capture_webpage.mjs
│           └── references/
│               ├── manual-web-workflow.md
│               └── ui-components-guide.md
├── demos/
│   └── ep01-lest/                    # EP.01 LEST 零依賴 Node v22 A/B 實測範例與錄影速查卡
└── docs/
    ├── ROADMAP_3M.md             # 90 天流量加速計畫、VC 驗證指標與每日挖礦提示詞
    ├── backlog.md                # 純 AI 作品素材庫（Backlog）與 Co-host 互動追蹤表
    ├── assets/                   # 品牌視覺資產與成片輸出庫
    │   ├── pureanvil-avatar.svg
    │   ├── pureanvil-avatar.png
    │   ├── pureanvil-banner.svg
    │   ├── pureanvil-banner.png
    │   ├── lest-threads-clip.mp4
    │   ├── audio/                # Flow Music 頻道背景底樂歸檔
    │   ├── thumbnails/           # YouTube 高點擊 A/B 測試封面圖（< 2MB）
    │   └── videos/               # 已渲染完成之 YouTube 16:9 長片、片頭、A/B 實測與 Shorts 成片
    ├── threads/                  # Threads 拆解貼文草稿庫
    │   ├── threads-01-lest.md
    │   ├── threads-02-reddoor.md
    │   ├── threads-03-orikata.md
    │   ├── threads-04-sonular.md
    │   ├── threads-05-spin-cycle.md
    │   ├── threads-06-never-ask-a-fish.md
    │   ├── threads-07-unknown-sender.md
    │   └── threads-08-maity.md
    ├── youtube/                  # YouTube 5 分鐘分鏡與口播腳本
    │   ├── youtube-01-lest.md
    │   ├── youtube-02-orikata.md
    │   ├── youtube-03-reddoor.md
    │   ├── youtube-04-sonular.md
    │   ├── youtube-05-spin-cycle.md
    │   ├── youtube-06-never-ask-a-fish.md
    │   ├── youtube-07-unknown-sender.md
    │   └── youtube-08-maity.md
    └── shorts/                   # YouTube Shorts / Reels 獨立剪輯腳本
        ├── shorts-01-lest.md
        ├── shorts-02-orikata.md
        ├── shorts-03-reddoor.md
        ├── shorts-04-sonular.md
        ├── shorts-05-spin-cycle.md
        ├── shorts-06-never-ask-a-fish.md
        ├── shorts-07-unknown-sender.md
        └── shorts-08-maity.md
```
