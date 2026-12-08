# PureAnvil｜純AI實測室 — 專案交接文件（HANDOFF）

- **最後更新**：2026-12-09
- **YouTube 頻道**：`https://www.youtube.com/@PureAnvilAI`
- **Threads 帳號**：`https://www.threads.com/@pureanvilai`
- **GitHub Repo**：`https://github.com/IYungHuang/pureanvil`
- **原版品牌圖**：
  - 橫幅：`docs/assets/pureanvil-banner.png`（`2560×1440`）
  - 頭像：`docs/assets/pureanvil-avatar.png`（`1024×1024`）

---

## 一、已建立的 3 個 Workspace Skills
1. **`.agents/skills/pureanvil-editorial/SKILL.md`**：4 階段去模板化文案與潤稿工作流（含非工程師白話任意門：生活類比、雙軌帶走禮、片尾口述白話 Keypoint）。
2. **`.agents/skills/pureanvil-video-producer/SKILL.md`**：Chrome CDP + ffmpeg 零掉幀渲染管線、App 互動實測路徑 vs. Film Screening 靜音欣賞窗路徑（`muteWindows`）。
3. **`.agents/skills/pureanvil-publisher/SKILL.md`**：YouTube 發布包產生、`--dry-run` 檢核、8 MB 分塊續傳（`scripts/upload_youtube.mjs`）、`--thumb-only` 補傳封面，以及 Threads 串聯發文腳本（`scripts/post_threads.mjs`）。

---

## 二、YouTube 已上傳成片與 Threads 就緒狀態

### 已上傳至 `@PureAnvilAI`（皆為 Unlisted 不公開，3 支長片皆已套用封面 A）

| 集數 | 類型 | Video ID | 觀看連結（Unlisted） | Studio 編輯頁 |
| :--- | :--- | :--- | :--- | :--- |
| **EP.01《LEST》** | 16:9 長片 | `3sar1hL5l6A` | https://youtu.be/3sar1hL5l6A | https://studio.youtube.com/video/3sar1hL5l6A/edit |
| **EP.01《LEST》** | 9:16 Shorts | `LJUcGo3uhy8` | https://youtu.be/LJUcGo3uhy8 | https://studio.youtube.com/video/LJUcGo3uhy8/edit |
| **EP.02《Orikata》** | 16:9 長片 | `SIWHUeKk1gg` | https://youtu.be/SIWHUeKk1gg | https://studio.youtube.com/video/SIWHUeKk1gg/edit |
| **EP.02《Orikata》** | 9:16 Shorts | `tglAwdgOLCA` | https://youtu.be/tglAwdgOLCA | https://studio.youtube.com/video/tglAwdgOLCA/edit |
| **EP.03《REDDOOR》** | 16:9 長片 | `dyXdqAAaXKw` | https://youtu.be/dyXdqAAaXKw | https://studio.youtube.com/video/dyXdqAAaXKw/edit |
| **EP.03《REDDOOR》** | 9:16 Shorts | `mr-cA9ik-MQ` | https://youtu.be/mr-cA9ik-MQ | https://studio.youtube.com/video/mr-cA9ik-MQ/edit |

### 公開前 YouTube Studio 收尾清單
1. 若要啟用封面 A/B 測試，至各長片後台補傳 `docs/assets/thumbnails/ep0X-*-thumbnail-b.jpg`。
2. 至 3 支 Shorts 後台設定「**關聯影片（Related Video）**」指回對應長片。
3. 貼上各集 `docs/publish/ep0X-*/publish_pack.md` 內的置頂留言後即可陸續切「公開」。

### Threads 串文（已補齊真實連結，可直接複製貼上）
- **EP.01《LEST》**：`docs/threads/threads-01-lest.md`
- **EP.02《Orikata》**：`docs/threads/threads-03-orikata.md`（首樓可附本機 `orikata_dragon_demo.mp4`）
- **EP.03《REDDOOR》**：`docs/threads/threads-02-reddoor.md`

---

## 三、本機憑證狀態（位於 `.secrets/`，已受 `.gitignore` 保護）
- **YouTube Data API v3**：`.secrets/youtube_client_secret.json` 與 `.secrets/youtube_token.json` 已就緒並同步備份於 `/Users/appgongyong/pureanvil/.secrets/`，可直接在 `main` 執行 `node scripts/upload_youtube.mjs` 上傳後續集數。
- **Threads API**：因 Meta 開發者簡訊驗證未通過，目前採手動複製貼上發布；日後若順利開通 Meta 開發者帳號，依 `docs/publish/THREADS_API_SETUP.md` 存入 `.secrets/threads_config.json` 即可啟用 `scripts/post_threads.mjs`。

---

## 四、下一步：EP.05《SPIN CYCLE》Round 2 與後續 Backlog
1. **EP.05《SPIN CYCLE》Round 1 已就緒**（`episodes/ep05-spin-cycle/`）：
   - 將 11 段 `Puck` `.wav` 放入 `episodes/ep05-spin-cycle/audio_raw/`（清單見 `voice_prompts.md`）。
   - 將 `ab_a_motion.mp4`（或授權呼叫 `gemini-api` 生成）與兩張 16:9 靜圖 `ab_b_still1.png`、`ab_b_still2.png` 放入 `episodes/ep05-spin-cycle/media_drop/`（清單見 `media_prompts.md`）。
   - 備妥後在 `main` 分支開新對話說「放好了，繼續 EP.05 Round 2」，即可啟動 **Film Screening 靜音欣賞窗管線** 產片（含 3% Ken Burns ＋ 冷色 LUT ＋ 洗衣機滾筒聲景）。
2. **後續已完稿待製片集數**（詳見 `docs/backlog.md`）：
   - App 類：`EP.04《Sonular》`、`EP.08《Maity》`
   - Video 類：`EP.06《Never Ask A Fish for More》`、`EP.07《The Unknown Sender》`
