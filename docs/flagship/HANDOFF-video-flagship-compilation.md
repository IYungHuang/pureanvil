# HANDOFF｜影片類旗艦合集《AI 影片不穿幫的五種避坑術》

> 建立：2026-12-22 11:05（+08:00）｜狀態：**腳本 v3 定稿待配音**，尚未呼叫 TTS、尚未渲染。

## 一、已拍板的決策
| 項目 | 決定 |
|---|---|
| 形式 | 解法 B：全片重寫＋重新配音；**以 scene 重新輸出無字幕畫面**（不用遮罩覆蓋舊字幕） |
| 結構 | 主題貫穿的紀錄片式（五種避坑術，由淺到深） |
| 長度 | **最低 20 分鐘**（目前估 ≈20.5 分鐘） |
| 素材 | EP.03 REDDOOR → EP.05 SPIN CYCLE → EP.07 GREEN ROOM → EP.10 ONE MORE HOUR → EP.17 SYMPHONY（壓軸） |
| 鐵砧三指標 | 不放各章，統一放在總結大表 |
| 原片試映 | 每章開頭放原作片段 ≤30 秒並標註作者與出處（已獲同意） |
| 配音 | `Puck`（`gemini-3.8-flash-tts`，zh-TW）；每批 3 段、冷卻 18 秒，遇 429 重試等 32 秒 |
| 標題 | 《AI 影片不穿幫的五種避坑術｜5 部純 AI 短片 × 5 場 A/B 實測＋實戰應用》 |

## 二、上架排程（已確認）
| 時間 | 內容 |
|---|---|
| 2027-01-02（六）10:00 | App 類旗艦長片（另案） |
| 2027-01-02（六）21:00 | App 類旗艦 Short（另案） |
| **2027-01-03（日）10:00** | 影片類旗艦長片 |
| **2027-01-03（日）21:00** | 影片類旗艦 Short |
- 新建播放清單「**旗艦合集**」，兩支長片和兩支 Short 都加入。
- 不和 EP.15–17（12/23–25 21:00）撞期。

## 三、檔案
- 大綱：[video-flagship-outline.md](video-flagship-outline.md)（v1，章節長度已過時，以腳本為準）
- **腳本 v3**：[video-flagship-script.md](video-flagship-script.md)
- 素材：`docs/assets/videos/youtube-{03-reddoor,05-spin-cycle,07-green-room,10-one-more-hour,17-symphony-of-things}-full-no-vo.mp4`，以及各 `episodes/ep*/` 的 scene、A/B 素材
- 各集原腳本（事實比對用）：`episodes/{ep03-reddoor,ep05-spin-cycle,ep07-green-room,ep10-one-more-hour,ep17-symphony-prod}/segments.json`

## 四、審稿紀錄（兩輪 reviewer＋觀眾 agent）
- **v1 → v2**：v1 實際只有約 10 分鐘（腳本壓得太短，素材是夠的）；補回限制、ONE MORE HOUR 的 A/B、原片試映，每章新增「實戰應用＋免費做法」；修正 SPIN CYCLE 的 B 組（不生影片，兩張圖慢推 3%、冷色濾鏡、關掉配樂）和懷錶。
- **v2 → v3**：修正第四種與第五種穿幫的對應；刪除原集沒有的「門框變形」；民宿改用實拍並加不實廣告提醒；免費工具改成「有免費額度」，補音效授權提醒；開場不公布答案；限制段縮短；實戰段每章換一種格式；總結每招只講一句；Short 的「他」改成「角色」。
- 觀眾 agent 最終評估：開場留存約 85%，訂閱意願六到七成；最有用的是 28b、18b、38、57b。
- 審稿 agent 兩人的對話：`217af5cc-7ca3-4cc3-b385-9363a273e9cb`（審稿）、`fe02eeee-d47c-4cfc-8e30-cb274818c27f`（觀眾）。

## 五、下一步（依序）
1. **先只配第 1 章**（00–19），量出 Puck 實際語速（chars/sec），重算總長。
   - 如果不到 20 分鐘，先從畫面節奏補足：延長 A/B 靜音窗，或在第 5 章加入剪輯軟體實際操作畫面。
2. 批次配完剩下的段落和 Short，loudnorm 到 48kHz 立體聲，產出 timeline、pauses、amp。
3. **補做畫面**：
   - EP.03 沒有 `scene.js`，需要補做多場景背景。
   - 其餘各集以 scene 重新輸出無字幕版。
   - 製作 6 張 2.1 CRT 章節卡、總結大表（逐列亮起）、工具字卡。
   - 第 5 章需要錄製 CapCut 或 DaVinci 的波形對拍操作畫面。
4. 擷取原片試映片段（每段 30 秒）：REDDOOR、SPIN CYCLE、GREEN ROOM（避開開場用過的 A/B）、ONE MORE HOUR，以及 SYMPHONY（沿用 `episodes/ep17-symphony-prod/orig/symphony_clean.mp4`，10 秒）。
5. 渲染：所有輸入以 `filter_complex concat` 統一成 30fps、48kHz 立體聲；靜音窗和試映段 BGM 為 0%。
6. 渲染前檢查（Pre-render Gate）和抽幀目視驗收，遵守 `SKILL.md` L108–120：毛玻璃 0.72＋blur 8px、每張靜態背景不超過 20 秒、`zoom` 用物件格式。
7. 製作 Publish Pack（含章節時間軸、各原作者出處與連結、音效授權標註），跑 `--dry-run`，上傳並排程到 01/03，加入「旗艦合集」播放清單。

## 六、待確認或風險（含 2026-12-26 拍板補充）
- **第 5 章波形對拍畫面（已拍板）**：本機未裝 CapCut / DaVinci，開工時改以真實 Web Audio 雙軌波形時間軸實錄「波形放大找峰值 → 拖曳對齊鼓點」操作畫面，口播保留 CapCut / DaVinci 免費版皆可看波形的說明（目前暫緩，待使用者通知開工，排在 App 類合集一條龍完成之後）。
- **01/02 的 App 合集**先上架，結尾已改成回顧「昨天的合集拆了 AI 做出來的 App 跟網頁遊戲」。如果 App 合集延期，要改掉這句。
- 原片試映使用他人作品，Publish Pack 說明欄必須逐一標註作者與原片連結。
