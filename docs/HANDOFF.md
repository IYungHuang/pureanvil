# PureAnvil｜純AI實測室 — 專案交接文件（HANDOFF）

- **最後更新**：2026-12-22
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

### 已上傳至 `@PureAnvilAI`（下表為上傳當時狀態：Unlisted 不公開；之後是否已切公開，以 Studio 為準）

| 集數 | 類型 | Video ID | 觀看連結（Unlisted） | Studio 編輯頁 |
| :--- | :--- | :--- | :--- | :--- |
| **EP.01《LEST》** | 16:9 長片 | `3sar1hL5l6A` | https://youtu.be/3sar1hL5l6A | https://studio.youtube.com/video/3sar1hL5l6A/edit |
| **EP.01《LEST》** | 9:16 Shorts | `LJUcGo3uhy8` | https://youtu.be/LJUcGo3uhy8 | https://studio.youtube.com/video/LJUcGo3uhy8/edit |
| **EP.02《Orikata》** | 16:9 長片 | `SIWHUeKk1gg` | https://youtu.be/SIWHUeKk1gg | https://studio.youtube.com/video/SIWHUeKk1gg/edit |
| **EP.02《Orikata》** | 9:16 Shorts | `tglAwdgOLCA` | https://youtu.be/tglAwdgOLCA | https://studio.youtube.com/video/tglAwdgOLCA/edit |
| **EP.03《REDDOOR》** | 16:9 長片 | `dyXdqAAaXKw` | https://youtu.be/dyXdqAAaXKw | https://studio.youtube.com/video/dyXdqAAaXKw/edit |
| **EP.03《REDDOOR》** | 9:16 Shorts | `mr-cA9ik-MQ` | https://youtu.be/mr-cA9ik-MQ | https://studio.youtube.com/video/mr-cA9ik-MQ/edit |
| **EP.04《nanocodec》** | 16:9 長片 | `OZNMRxE7JjY` | https://youtu.be/OZNMRxE7JjY | https://studio.youtube.com/video/OZNMRxE7JjY/edit |
| **EP.04《nanocodec》** | 9:16 Shorts | `aohgci4w_Uc` | https://youtu.be/aohgci4w_Uc | https://studio.youtube.com/video/aohgci4w_Uc/edit |
| **EP.05《SPIN CYCLE》** | 16:9 長片 | `-Efsb9hASso` | https://youtu.be/-Efsb9hASso | https://studio.youtube.com/video/-Efsb9hASso/edit |
| **EP.05《SPIN CYCLE》** | 9:16 Shorts | `XcQGVoSWNLM` | https://youtu.be/XcQGVoSWNLM | https://studio.youtube.com/video/XcQGVoSWNLM/edit |
| **EP.06《Maity》** | 16:9 長片 | `6AehT8Mv420` | https://youtu.be/6AehT8Mv420 | https://studio.youtube.com/video/6AehT8Mv420/edit |
| **EP.06《Maity》** | 9:16 Shorts | `I-TbSLofX8s` | https://youtu.be/I-TbSLofX8s | https://studio.youtube.com/video/I-TbSLofX8s/edit |
| **EP.07《GREEN ROOM》** | 16:9 長片 | `c0muVWhdyr8` | https://youtu.be/c0muVWhdyr8 | https://studio.youtube.com/video/c0muVWhdyr8/edit |
| **EP.07《GREEN ROOM》** | 9:16 Shorts | `fnLrLcwYRRA` | https://youtu.be/fnLrLcwYRRA | https://studio.youtube.com/video/fnLrLcwYRRA/edit |
| **EP.08《Wrapped for Claude Code》** | 16:9 長片 | `4F21lKkzZXw` | https://youtu.be/4F21lKkzZXw | https://studio.youtube.com/video/4F21lKkzZXw/edit |
| **EP.08《Wrapped for Claude Code》** | 9:16 Shorts | `fOVlqR5dokA` | https://youtu.be/fOVlqR5dokA | https://studio.youtube.com/video/fOVlqR5dokA/edit |
| **EP.09《Arcay》** | 16:9 長片 | `bfzS3dIfI4g` | https://youtu.be/bfzS3dIfI4g | https://studio.youtube.com/video/bfzS3dIfI4g/edit |
| **EP.09《Arcay》** | 9:16 Shorts | `xX6Qz2gRCjc` | https://youtu.be/xX6Qz2gRCjc | https://studio.youtube.com/video/xX6Qz2gRCjc/edit |
| **EP.10《ONE MORE HOUR》** | 16:9 長片 | `vfNe6u2E9KM` | https://youtu.be/vfNe6u2E9KM | https://studio.youtube.com/video/vfNe6u2E9KM/edit |
| **EP.10《ONE MORE HOUR》** | 9:16 Shorts | `TJ6Nq8irr50` | https://youtu.be/TJ6Nq8irr50 | https://studio.youtube.com/video/TJ6Nq8irr50/edit |
| **EP.11《AETHER》** | 16:9 長片 | `tuLcKJCB8vo` | https://youtu.be/tuLcKJCB8vo | https://studio.youtube.com/video/tuLcKJCB8vo/edit |
| **EP.11《AETHER》** | 9:16 Shorts | `sEOBPKIIhfw` | https://youtu.be/sEOBPKIIhfw | https://studio.youtube.com/video/sEOBPKIIhfw/edit |
| **EP.12《Annotated Listening（Antar）》** | 16:9 長片 | `7AgVYm4dVV0` | https://youtu.be/7AgVYm4dVV0 | https://studio.youtube.com/video/7AgVYm4dVV0/edit |
| **EP.12《Annotated Listening（Antar）》** | 9:16 Shorts | `sjqBKn1Cyzw` | https://youtu.be/sjqBKn1Cyzw | https://studio.youtube.com/video/sjqBKn1Cyzw/edit |
| **EP.13《別再被「AI 一次生成」耍猴戲》** | 16:9 長片 | `im3dNXD12ao` | https://youtu.be/im3dNXD12ao | https://studio.youtube.com/video/im3dNXD12ao/edit |
| **EP.13《別再被「AI 一次生成」耍猴戲》** | 9:16 Shorts | `upw16d4SUBg` | https://youtu.be/upw16d4SUBg | https://studio.youtube.com/video/upw16d4SUBg/edit |
| **EP.14《給家長的 AI 啟蒙：長出「AI 統御力」》** | 16:9 長片 | `V6VPSvyWDic` | https://youtu.be/V6VPSvyWDic | https://studio.youtube.com/video/V6VPSvyWDic/edit |
| **EP.14《給家長的 AI 啟蒙：長出「AI 統御力」》** | 9:16 Shorts | `EXNf966LANg` | https://youtu.be/EXNf966LANg | https://studio.youtube.com/video/EXNf966LANg/edit |

> **2026-12-21 上架狀態更新**：
> - **已公開（`public`）**：EP.11《AETHER》長片＋Shorts、EP.05《SPIN CYCLE》Shorts（`XcQGVoSWNLM`）。
> - **排程公開（`2026-12-22 21:00 +08:00`）**：EP.12《Annotated Listening（Antar）》長片＋Shorts。
> - **播放清單 `頻道初衷`（`PLZC91J_Rf2x8`）**：已收錄 EP.13、EP.14 共 4 支影片（原定 `2026-12-20 10:00 +08:00` 排程公開，`Charon` 聲線特例）。

### 公開前 YouTube Studio 收尾清單
1. 若要啟用封面 A/B 測試，至各長片後台補傳 `docs/assets/thumbnails/epXX-*-thumbnail-b.jpg`。
2. 至各支 Shorts 後台設定「**關聯影片（Related Video）**」指回對應長片。
3. 貼上各集 `docs/publish/epXX-*/publish_pack.md` 內的置頂留言後即可陸續切「公開」。

### Threads 串文（已補齊真實連結，可直接複製貼上）
- **EP.01《LEST》**：`docs/threads/threads-01-lest.md`
- **EP.02《Orikata》**：`docs/threads/threads-03-orikata.md`（首樓可附本機 `orikata_dragon_demo.mp4`）
- **EP.03《REDDOOR》**：`docs/threads/threads-02-reddoor.md`
- **EP.04《nanocodec》**：`docs/threads/threads-04-nanocodec.md`（已補真實長片連結，影片公開後可直接發）
- **EP.05《SPIN CYCLE》**：`docs/threads/threads-05-spin-cycle.md`（已補真實長片連結 `https://youtu.be/-Efsb9hASso`，影片公開後可直接發）
- **EP.06《Maity》**：`docs/threads/threads-06-maity.md`（已補真實長片連結 `https://youtu.be/6AehT8Mv420`，影片公開後可直接發）
- **EP.07《GREEN ROOM》**：`docs/threads/threads-07-green-room.md`（已補真實長片連結 `https://youtu.be/c0muVWhdyr8`，影片公開後可直接發）
- **EP.08《Wrapped for Claude Code》**：`docs/threads/threads-08-wrapped-claude.md`（已補真實長片連結 `https://youtu.be/4F21lKkzZXw`，影片公開後可直接發）
- **EP.09《Arcay》**：`docs/threads/threads-09-arcay.md`
- **EP.10《ONE MORE HOUR》**：`docs/threads/threads-10-one-more-hour.md`（還沒發；文中「不到一週」「18 萬」「兩千出頭」是 2026-12-13 的狀態，發文前再核一次）
- **EP.11《AETHER》**：`docs/threads/threads-11-aether.md`（已補真實長片連結 `https://youtu.be/tuLcKJCB8vo`，影片公開後可直接發）

---

## 三、本機憑證狀態（位於 `.secrets/`，已受 `.gitignore` 保護）
- **YouTube Data API v3**：`.secrets/youtube_client_secret.json` 與 `.secrets/youtube_token.json` 已就緒並於 **`2026-12-21 22:28 +08:00`** 重新授權更新完成，可直接在 `main` 執行 `node scripts/upload_youtube.mjs` 上傳後續集數；另新增 `scripts/youtube_schedule.mjs`（排程／切公開）與 `scripts/youtube_playlist.mjs`（播放清單管理）。
- **Threads API**：因 Meta 開發者簡訊驗證未通過，目前採手動複製貼上發布；日後若順利開通 Meta 開發者帳號，依 `docs/publish/THREADS_API_SETUP.md` 存入 `.secrets/threads_config.json` 即可啟用 `scripts/post_threads.mjs`。

---

## 四、下一步：補完缺的集數（EP.04–08）

### 決定（2026-12-13，使用者）
頻道編號到 EP.10，實際只有 5 支長片（01、02、03、09、10）。**編號不改，直接補拍缺的集數。**
- Arcay 維持 EP.09、ONE MORE HOUR 維持 EP.10，不重新渲染、不重傳。
- 使用者說的是補「其中的幾隻」，目前指定 EP.04、EP.05（順序見下）。

### 五集現況
腳本、Shorts 腳本、Threads 草稿都有；配音、A/B 素材、分鏡、成片、封面、發布包都沒有。

| 集數 | 類型 | A/B 題目 | 已備好 | 使用者要準備 |
| :--- | :--- | :--- | :--- | :--- |
| **EP.04《nanocodec》**（原《Sonular》擱置） | App | 自動優化評分護欄：`dcpu or 0.0` 寬鬆缺值 vs 嚴格 fail-fast 同次雙量測 | **已完成並上傳不公開（2026-12-14）**：長片 `OZNMRxE7JjY`、Shorts `aohgci4w_Uc`、雙封面、發布包、Threads 串文全數就緒 | Studio 收尾（關聯影片、置頂留言、封面 B 測試）後切公開 |
| **EP.05《SPIN CYCLE》** | Video | 洗衣店鏡頭：硬塞動態 vs 靜圖慢推 | **已完成並上傳不公開（2026-12-14）**：長片 `-Efsb9hASso`、Shorts `XcQGVoSWNLM`、雙封面、發布包、Threads 串文全數就緒 | Studio 收尾（關聯影片、置頂留言、封面 B 測試）後切公開 |
| **EP.06《Maity》**（由原 EP.08 調至 EP.06） | App | 挑錯：同模型自審 vs 跨廠商審查 | **已完成並上傳不公開（2026-12-15，2.1 CRT 升級版）**：長片 `6AehT8Mv420`（已套封面 A）、Shorts `I-TbSLofX8s`、雙封面、發布包、`docs/threads/threads-06-maity.md` 全數就緒（含鐵砧三指標紅黃綠燈、淺景深微柔焦、熔爐火花史萊姆與進度條跟跑） | Studio 收尾（關聯影片、置頂留言、封面 B 測試）後切公開 |
| **EP.07《GREEN ROOM》**（2026-12-15 頂替原《The Unknown Sender》） | Video | 反奇觀減法：正面硬拍爆炸＋獅子＋直升機 vs 鎖單一墨綠房間＋牆外原生音效 | **已完成並上傳不公開（2026-12-15，2.1 CRT ＋ 互動打鐵訂閱片尾首秀）**：長片 `c0muVWhdyr8`（已套封面 A）、Shorts `fnLrLcwYRRA`、雙封面、發布包、`docs/threads/threads-07-green-room.md` 全數就緒（註：原《The Unknown Sender》因帶 Flova AI 推廣碼與剪輯包導購連結而撤換） | Studio 收尾（關聯影片、置頂留言、封面 B 測試）後切公開 |
| **EP.08《Wrapped for Claude Code》**（2026-12-14 定案頂替） | App | 隱私傳值與本機掃描：`#cc=` URL Fragment ＋ `--dry-run` 實測 | **已完成並上傳不公開（2026-12-15，2.1 CRT 6 幕粗像素小劇場首秀）**：長片 `4F21lKkzZXw`（已套封面 A）、Shorts `fOVlqR5dokA`、雙封面、發布包、`docs/threads/threads-08-wrapped-claude.md` 全數就緒 | Studio 收尾（關聯影片、置頂留言、封面 B 測試）後切公開 |
| **EP.11《AETHER》**（2026-12-14 預定） | App | 單人平行多開 Claude Code 治理：一句話盲抽變黑洞 vs 治理三法 225 筆即時地震 | **已完成並上傳不公開（2026-12-15，2.1 落地小劇場＋正式頭像零瞬移打鐵訂閱片尾＋逐段導演級配音）**：長片 `tuLcKJCB8vo`（已套封面 A）、Shorts `sEOBPKIIhfw`、雙封面、發布包、`docs/threads/threads-11-aether.md` 與 `episodes/ep11-aether/ab` 全數就緒 | Studio 收尾（關聯影片、置頂留言、封面 B 測試）後切公開 |

**2026-12-13 查證與新題材進度：**
- **EP.04《Sonular》已擱置**：查證確認 `https://github.com/BenDS1984/sonular` 回傳 404、`https://sonular.app` DNS 查無紀錄（已下線），無法實錄與驗證（僅 Faust 官網條目與 `@Ben84Belgium` 短片仍在；另確認其底層其實是 Faust → Wasm AudioWorklet，非舊腳本所寫的純 Web Audio）。
- **今日新挖礦候選（2026-12-13，4 件皆已驗證在線，已收入 `docs/backlog.md`）**：
  1. **🏆 App 首推（建議頂替 EP.04）**：**`nanocodec`**（`cribbinsb`，[GitHub](https://github.com/cribbinsb/nanocodec) / [Live Demo](https://cribbinsb.github.io/nanocodec/) / [Show HN](https://news.ycombinator.com/item?id=50866957)）— 15 天 51 萬行 Rust 6 格式 Wasm 編解碼器；核心切角為 `docs/three-days.md` 的 `dcpu or 0.0` 評分漏洞導致 AI 連跑 3 天、941 次實驗越改越慢（Reward Misspecification），極適合做真實 A/B 實測。
  2. **App 備選**：**`Strange Loops: Gödel, Escher, Bach`**（Synthia Cipher，[主頁](https://www.signalandnoise.email/projects/geb-astra/) / [Show HN](https://news.ycombinator.com/item?id=50862998)）— GPT-6.3 Astra $10.12 / 38m 一條 Prompt 產出 6m22s 影片＋6 個互動實驗室（無完整 repo、與 EP.09 Arcay 題材略近）。
  3. **🎬 Video 首推**：**`GREEN ROOM`**（RiffLogic，[YouTube](https://www.youtube.com/watch?v=Qiva5_T34Pg)，83s）— Seedance 2.0 單一房間空景底圖＋角色表＋尾幀接龍＋牆外音效暗示，反奇觀減法結構極佳。
  4. **Video 備選**：**`These Sunglasses Show the Other You (Still Here)`**（VanishingFilm，[YouTube](https://www.youtube.com/watch?v=OXXIxGFdg2k)，110s）— Soul 2.0 ＋ Seedream 5 Pro ＋ Happy Wan 影音同源，墨鏡冷暖色差敘事。

**下次從這裡開始：**
1. **🎉 EP.01–EP.11 全部 11 集皆已完成並上傳不公開（Unlisted）！**
   - **EP.11《AETHER》**：長片 `tuLcKJCB8vo`（已套封面 A）、Shorts `sEOBPKIIhfw`、雙封面、發布包、`docs/threads/threads-11-aether.md` 與本機 Claude Code A/B 實測檔 `episodes/ep11-aether/ab` 全數就緒並推上 GitHub。
2. **下一集（EP.12）選題候選**（皆收錄於 `docs/backlog.md`）：
   - **Video 類**：`These Sunglasses Show the Other You (Still Here)`（VanishingFilm，墨鏡內外冷暖色差隔離平行現實）或 `DEEP` / `LAST SIGNAL`
   - **App 類**：查證後啟動 `海岸物理沙盒`（Claude Code + Unity + Blender 13 週）或 `1999 燃油鍋爐智慧化改造`（ESP32 + CAN 匯流排）或新挖礦特報！

### 開拍前必做
1. **腳本裡的 A/B「結果」是實測前就寫好的**，例如 EP.08「十秒內抓出競態漏洞」、EP.04「圖表直接白畫面」。要先真的跑，再依實際結果改口播；結果不如預期也照實寫。EP.10 就是這樣改的。
2. **回原作頁查證**：五集腳本是 12-07 寫的，作者、數字、工具、片長都要重核，並補上原作連結（這五集的腳本和 Threads 草稿都還沒有連結）。
3. **口播改口語**：使用者覺得舊稿像機器人在念。改成自然的台灣口語，可加語助詞、用短句。使用者錄音時改詞是刻意的，字幕跟著音檔走。
4. **畫面風格（2026-12-13 使用者決定）**：EP.04 改用 `nanocodec` 後同步改採 **2.0 CRT**（含 `434d293` 鐵砧三指標燈號元件）；EP.05 也用 **2.0 CRT**，舊腳本的分鏡要跟著改。EP.06–08 未定。片頭：EP.04 與 EP.05 皆用 `crt` 像素工匠。
5. **時序用語**：這幾集會在 EP.10 之後才上片。EP.05 寫「前一支《REDDOOR》」之類的說法要改；「下一集」也別講死。

### 製作流程（直接沿用 EP.10，`episodes/ep10-one-more-hour/`）
查證與 A/B 實測 → 改腳本 → 切段、產配音稿 → 使用者錄音 → `asr_check.py` → 時間軸與分鏡 → 渲染 → 抽幀驗收 → 使用者看片 → 封面與發布包 → 上傳不公開。
- 長片 `build_ep10_long.mjs`、Shorts `build_ep10_shorts.mjs`、封面 `thumb/render.mjs`、字幕 `subs_align.js`（9:16 斷句用 `breaks` 參數）。
- 使用者錄的原片開頭若有播放器控制列，選用的片段要避開，驗收時逐格看試映開頭。
- 渲染時若有連結被開進隱形 Chrome，`render_engine.mjs` 會自動把分頁叫回前景（2026-12-13 修）。
- `EADDRNOTAVAIL`：本機 TCP 連線沒回收，重開機可解，詳見 EP.10 的 HANDOFF。

### EP.10 收尾（使用者在 Studio 做）
- Shorts「關聯影片」指回長片、貼置頂留言、封面 B 放進「測試與比較」，再切公開。
- 影片公開後發 Threads。

---

## 五、2026-12-22 交接斷點（明日從這裡開工）

### 目前進度
- **EP.01–EP.14 全部已產出並完成上傳**（EP.12 排程 `2026-12-22 21:00 +08:00` 公開；EP.11 與 EP.05 Short 已於 `2026-12-21` 公開）。
- **已暫停入庫（不上傳）**：
  - `The Magic in All of Us`（`episodes/ep15-magic-in-all-of-us/`）：A/B 設計不公平（動態影片 vs 兩張靜圖），已入庫。
  - `The Wisdom Table`（`episodes/ep15-wisdom-table/ab/RESULTS.md`）：Haiku vs Sonnet 實測差異過小（6.5s vs 14.8s，長度相同、多 1 次交叉引用），已入庫。
- **新收錄備選（[backlog.md](backlog.md)）**：`Hyper-Palace 4D`（App）、`AI & Immortality - Ascension`（Video，21m50s）。

### 三組已完成 A/B 實測、待拍板順序開拍（皆花費 API `\$0`，尚未寫腳本／未配音）

| 建議順序 | 作品 | 分類 | 核心實測數據與亮點 | 報告路徑 |
| :--- | :--- | :--- | :--- | :--- |
| **EP.15（已完成待上傳）** | **dreamcore** | App | **全套成片、雙封面、Shorts 封面、三平台腳本已完成（2026-12-22，`Puck` API 配音）**：長片 `4m54s`（`youtube-15-dreamcore-full-final.mp4` / `-no-vo.mp4`）、Shorts `44.2s`（`shorts-15-dreamcore-final.mp4` / `-no-vo.mp4`）；實測報告與原始截圖位於 `episodes/ep17-dreamcore/ab/RESULTS.md` | `episodes/ep15-dreamcore/` |
| **EP.16（已完成待檢視）** | **Coffee Cup Navigation** | App | **全套成片、雙封面、Shorts 封面、三平台腳本已完成（2026-12-22，`Puck` API 配音，ASR 零警示）**：長片 `4m20s`（`youtube-16-coffee-cup-full-final.mp4`）、Shorts `48.4s`（`shorts-16-coffee-cup-final.mp4`）；未上傳 YT | `episodes/ep16-coffee-cup-prod/` |
| **EP.17（已完成待檢視）** | **SYMPHONY OF THINGS** | Video | **全套成片（含雙靜音試映窗）、雙封面、Shorts 封面、三平台腳本已完成（2026-12-22，`Puck` API 配音，ASR 零警示）**：長片 `3m53s`（`youtube-17-symphony-of-things-full-final.mp4`）、Shorts `42.1s`（`shorts-17-symphony-of-things-final.mp4`）；未上傳 YT | `episodes/ep17-symphony-prod/` |

> **註**：實測目錄沿用建立當時的資料夾名（`ep17-dreamcore`、`ep15-coffee-cup`、`ep16-symphony-of-things`），明日拍板順序後再決定是否更名。

### 明日開工規則提醒
1. **配音聲線**：一般輕鬆 Peer Review 集數**一律使用 `Puck`**；`Charon` 僅限 EP.13–EP.14《頻道初衷》特例。
2. **A/B 先行鐵律**：腳本只寫已經實測驗證的數字與畫面；影片類 A/B 嚴禁拿靜圖比動態影片。
3. **憑證保護**：絕對不可 commit `.secrets/`、`.claude/` 或 `build_*.log`。
4. **明日第一步**：確認 EP.15–17 拍攝順序（建議 `dreamcore` → `Coffee Cup Navigation` → `SYMPHONY OF THINGS`），即可直接進入 Round 1 腳本撰寫與錄音／配音階段。

---

## 六、2026-12-22 深夜最新決策（明日接手：20–30 分鐘雙旗艦合集）
- **EP.15–EP.17 已全部完工並通過驗收**（皆未上傳 YouTube，完整報告見 [ep15-17-completion-report.md](reports/ep15-17-completion-report.md)）。
- **明日新任務（已拍板採用「解法 B：全片重寫重配＋覆蓋舊字幕」）**：
  1. **Video 類旗艦長片（約 22–26 分鐘）**：彙整既有 5 支 `*-no-vo.mp4`（EP.03 `REDDOOR`、EP.05 `SPIN CYCLE`、EP.07 `GREEN ROOM`、EP.10 `ONE MORE HOUR`、EP.17 `SYMPHONY OF THINGS`，原始總長 `23.5m`）。
  2. **App 類旗艦長片（約 25–30 分鐘）**：從 10 支 `*-no-vo.mp4`（合計 `51.6m`）精選 5–6 集最強 A/B 實測（建議：`nanocodec`、`Maity`、`AETHER`、`Annotated Listening`、`dreamcore`、`Coffee Cup Navigation`）。
  3. **技術重點（解法 B）**：原 `*-no-vo.mp4` 已燒錄舊字幕，須以**寬版深色字幕條遮罩覆蓋原字幕帶**（或重渲無字幕 HTML），再疊加全新 `Puck` API 配音與統一 2.1 CRT 章節卡。
  4. **提醒**：正式呼叫 `gemini-api tts` 大量生成 20–30 分鐘新配音前，先確認分段腳本與 Tier 1 `10 RPM` 節流（每批 3 段＋冷卻 `18s`）。
