# HANDOFF｜接下來三支片（旗艦合集 × 2 ＋ 撈金魚）

> 更新：2026-12-23 09:40（+08:00）｜分支 `cursor/ep13-one-liner-myth-scripts-223e`
> 狀態：三支都在**腳本或企劃階段**，尚未配音、渲染或上傳。

> 📌 2026-12-23 最新規劃、卡點與倒推排程：見 [HANDOFF-2026-12-23-plan.md](HANDOFF-2026-12-23-plan.md)

## 優先順序與排程
| 順序 | 作品 | 上架 | 目前狀態 | 詳細 handoff |
|---|---|---|---|---|
| 1 | **App 類旗艦合集**《AI 說「做好了」，其實根本沒做？》 | **2027-01-02（六）10:00 長片／21:00 Short** | 腳本 v2.1，6 組日常示範待實跑 | [HANDOFF-app-flagship-compilation.md](flagship/HANDOFF-app-flagship-compilation.md) |
| 2 | **影片類旗艦合集**《AI 影片不穿幫的五種避坑術》 | **2027-01-03（日）10:00 長片／21:00 Short** | 腳本 v3 定稿，待配第 1 章量語速 | [HANDOFF-video-flagship-compilation.md](flagship/HANDOFF-video-flagship-compilation.md) |
| 3 | **100KB 夜市撈金魚**（一般單集） | 未排程（旗艦合集之後） | 企劃完成 | 本文第三節＋[goldfish-100kb.md](plans/goldfish-100kb.md) |

> ⚠️ 上架順序與時程已改（2026-12-23，使用者指示）：因目前 token 用量有限，兩支旗艦延至下週六日製作上架——**App 類 2027-01-02（六）先上，影片類 2027-01-03（日）後上**，與製作順序一致。App 類還需要實跑示範，時程最緊。兩支的配音和渲染要預留到 01/01 前完成，才有時間上傳排程。

## 共用規則
- 配音一律 `Puck`（`gemini-3.8-flash-tts`，zh-TW），語音由 agent 直接呼叫 API；每批 3 段、冷卻 18 秒，遇 429 等 32 秒重試。
- **旗艦合集長片 ≥ 20 分鐘**；撈金魚是一般單集，5–8 分鐘。
- 不放程式碼畫面；A/B 用前後截圖、紅綠燈、數字對比。
- 視覺遵守 `.agents/skills/pureanvil-video-producer/SKILL.md` L108–120：多場景動態背景、毛玻璃 `0.72`＋`blur(8px)`、`zoom` 物件格式、每張靜態背景 ≤ 20 秒、`filter_complex concat` 統一 30fps／48kHz 立體聲、渲染前檢查。
- 上架流程依 `.agents/skills/pureanvil-publisher/SKILL.md`：Publish Pack → `--dry-run` → **上傳前先跟使用者確認** → 上傳排程。
- 新建播放清單「**旗艦合集**」，四支旗艦影片（2 長片＋2 Short）都加入。
- 實測結果必須照實呈現，不准編造；沒有差異就照實說或換題。
- Git 不提交 `.secrets/`、`.claude/`、`build_*.log`、大型 mp4。

## 一、App 類旗艦合集（01/02）重點
- 六章依序：AETHER → dreamcore → Annotated Listening → Coffee Cup → Maity → nanocodec（壓軸，用考卷比喻，以「拿什麼證明？」收尾）。
- **下一步**：
  1. 實跑 6 組日常示範（月報、簡報、活動講者、租屋合約精簡、企劃交叉挑錯、報表追問證明），截圖並填入 `*_demo_result`。
  2. 配第 1 章，量語速，確認 ≥ 20 分鐘。
  3. 補錄 AETHER、Maity 的實機畫面。
  4. 製作素材、配音、渲染、Publish Pack。
- 結尾已改成預告「明天的合集」（影片類 01/03）；影片類若延期，要改回這句。

## 二、影片類旗艦合集（01/03）重點
- 結尾已改成回顧「昨天的合集」（App 類 01/02）；前提是 App 類如期上架。
- 五章依序：REDDOOR → SPIN CYCLE → GREEN ROOM → ONE MORE HOUR → SYMPHONY；每章都有原片試映（≤30 秒，標註出處）＋A/B＋實戰應用＋免費做法。
- **下一步**：
  1. 配第 1 章，量語速。
  2. EP.03 補做 `scene.js` 多場景背景，其餘各集以 scene 重新輸出無字幕版。
  3. 第 5 章錄 CapCut 或 DaVinci 的波形對拍操作畫面。
  4. 擷取原片試映片段。
  5. 配音、渲染、Publish Pack（說明欄逐一標註原作者和音效授權）。

## 三、100KB 夜市撈金魚（一般單集）
- **定位**：自製 A/B 實測，App 合集「裁判」的實戰續集。暫定標題《比一張照片還小的夜市撈金魚：AI 一句話 vs 給裁判｜100KB 實測》。
- **A/B**：Gemini、Claude 各跑一輪，共 4 份成品。A 組只給一句話；B 組給 7 條完成條件（單檔零外部資源 ≤100KB、水波與金魚躲網、紙網泡水 3 秒或拉太快會破、60 秒計時與最高分、觸控、Web Audio 合成音效、60fps）。
- **驗收**：檔案大小、外部請求數、完成條件打勾數、FPS（headless Chrome）、固定 3 分鐘試玩的 bug 數；加碼做一次跨廠商挑錯。
- **下一步**（旗艦合集完成後）：
  1. 寫好 A／B 兩份 prompt，存到 `episodes/epXX-goldfish/prompts/`。
  2. 呼叫 Gemini 和 Claude 各生成一次，保留原始輸出。
  3. 用 headless Chrome 量測，並錄製試玩影片（實機畫面是主要的動態素材）。
  4. 依結果寫腳本 → 兩個 agent 審稿 → 配音 → 渲染 → Publish Pack。
- **已確認（2026-12-23）**：Claude 組使用**本機 Claude Code**（會用到使用者自己的額度）；Gemini 組用 `gemini-api`。兩組都只生成一次，保留原始輸出和對話紀錄。

## 相關庫存（不在本輪）
- FluidCraft（App 備選，可作為「裁判」續集）、開源免費 vs 付費頂規短片（Colab Ultra，方案 A／B 待定），見 [backlog.md](backlog.md)。
