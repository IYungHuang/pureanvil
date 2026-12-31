# HANDOFF｜2026-12-23 規劃與進度（接續 HANDOFF-next-three-productions.md）

> 更新：2026-12-26 10:55（+08:00）｜尚未提交 git｜總表見 [HANDOFF-next-three-productions.md](HANDOFF-next-three-productions.md)

## 零、2026-12-26 已拍板開工方案（⏸️ 待使用者通知再動工）
1. **D2 參考投影片（`D2-slide/ref.png`）**：開工時直接由 Agent 製作一張乾淨雙色、40%+ 留白的 16:9 參考投影片存為 `episodes/flagship-app-demos/D2-slide/ref.png`，隨即實跑 D1–D6。
2. **影片類合集第 5 章「波形對齊拍點」操作畫面**：本機未裝 CapCut／DaVinci，改採真實 Web Audio 雙軌波形時間軸實錄「波形放大找峰值 → 拖曳對齊鼓點」操作畫面（口播保留 CapCut／DaVinci 免費版皆可看波形的教學）。
3. **硬碟清理與推進順序**：開工時先安全清理非保護集數（排除 `ep03/05/07/10/17`）的 108 個中繼無聲／無 BGM `.mp4`（可再騰出約 `4.17 GB`，合計約 `20.2 GB` 可用）→ 依上架順序先一條龍完成 **App 類旗艦合集（含 Short＋封面＋Publish Pack `--dry-run`）**，再完成 **影片類旗艦合集**，兩支皆於上傳前先給使用者確認。
4. **目前狀態**：**暫緩執行，待使用者通知開工**。

## 一、今天已完成
1. **上架順序對調與延至下週六日（使用者指示）**：App 類 **2027-01-02（六）**、影片類 **2027-01-03（日）**，兩支都是 10:00 長片、21:00 Short。因目前 token 用量有限，製作暫停、改排下週開工（兩支仍維持週六／週日相鄰上架，腳本結尾「明天／昨天」無需修改）。
   - 已改：總 handoff、`flagship/HANDOFF-app-flagship-compilation.md`、`flagship/HANDOFF-video-flagship-compilation.md`、`plans/goldfish-100kb.md`、`episodes/flagship-app-demos/README.md`。
   - **腳本台詞已改**：App 類結尾改成「明天的合集會講 AI 影片怎麼不穿幫」；影片類結尾改成「昨天的合集，我們拆的是 AI 做出來的 App 跟網頁遊戲……還沒看的可以一起看」。任一支延期都要改回。
   - 「旗艦合集」播放清單改在 App 類上傳時建立。
2. **硬碟清理（安全級）**：刪掉 `episodes/ep09-arcay/gp_frames/`，以及 ep09、ep13、ep14、ep15-magic 的 36 個中間渲染 mp4（`*_silent`／`*_no_vo`／`*nobgm`／`*noVo*`；都不在 git 裡，成品都還在 `docs/assets/videos/`）。可用空間從 5.9 GB 增加到 **9.9 GB**。Mac 其他地方的清理已交給其他 session。
   - **不要刪**：ep10／ep05 的 `gp_frames`、ep03／05／07／10／17 的 mp4（影片類旗艦要重新輸出和擷取原片）、`docs/assets/videos/` 成品。
3. **App 類 6 組日常示範題目包**：`episodes/flagship-app-demos/`（D1–D6）。每組有輸入資料、A／B 指令、埋好的陷阱、正確答案和驗收表格。跑法見該資料夾的 `README.md`。

## 二、卡點
- **`gemini-api` 只在使用者的 Mac 上**，Cowork VM 叫不到。示範實跑、Puck 配音都要在 Mac 上跑（使用者或 Mac 上的 Claude Code session）。
- **硬碟**：渲染前建議至少空出 30–40 GB，目前 9.9 GB。

## 三、排程（倒推）
| 日期 | App 類（2027-01-02 上架） | 影片類（2027-01-03 上架） |
|---|---|---|
| 12/30（三） | 實跑 D1–D6；第 1 章試配量語速 | 第 1 章試配量語速 |
| 12/31（四） | 示範結果填回腳本定稿；補錄 AETHER、Maity 實機；做素材 | EP.03 `scene.js`、各集無字幕重新輸出、波形對拍錄影、擷取原片 |
| 01/01（五） | 批次配音、渲染、抽幀驗收、Publish Pack、`--dry-run` | 批次配音、渲染 |
| 01/02（六） | **10:00 上架**（上傳前先跟使用者確認） | 抽幀驗收、Publish Pack、`--dry-run` |
| 01/03（日） | — | **10:00 上架**（上傳前先跟使用者確認） |

## 四、App 類下一步
1. 依 `episodes/flagship-app-demos/README.md` 實跑 D1–D6：開新對話、關掉記憶；截圖存 `shots/`，原文存 `raw-A.md`／`raw-B.md`，驗收結果寫進 `result.md`。
   - D2 需要使用者準備參考圖 `D2-slide/ref.png`。
   - D3 的 A 組若出現真人姓名，片中要遮掉。
   - 結果照實寫；沒有差異就照實說或換題。
2. 對照 `prompts.md` 的正確答案驗收，填回 `docs/flagship/app-flagship-script.md` 的 `18b/28b/38b/48b/58b/69b_demo_result`。
3. 配第 1 章量語速，確認總長 ≥ 20 分鐘。
4. 接著做 `flagship/HANDOFF-app-flagship-compilation.md` 第四節的 3–6 步。

## 五、撈金魚（旗艦之後再處理）企劃待修
1. 結束條件衝突：第 3 條「破了才算結束」和第 4 條 60 秒倒數，建議改成「網破或時間到，先發生者結束」。
2. 「只生成一次」對兩家不對等：本機 Claude Code 會自己測試、修改好幾輪，`gemini-api` 單次呼叫不會。建議只比同一家的 A／B，不比兩家誰強；或兩邊用同樣的流程。
3. B 組內容兩份文件不一致：企劃有參考圖、禁止事項、截圖驗收、附證明，handoff 只有 7 條。單次 API 也做不到截圖驗收。
4. A 組要在 repo 外的空資料夾跑，排除專案和使用者層級的 Claude 設定與 skill，避免被汙染。
5. 片中要講明：A 組沒看過 7 條條件，用它們評分本來就吃虧，測的是「有沒有把要求講出來」。
6. FPS 改用有畫面的 Chrome 在實機量，不要用 headless（可能是軟體算圖）。
