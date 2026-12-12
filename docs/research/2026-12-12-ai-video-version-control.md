# AI 影片的版本控制：市場初步調查

- **日期**：2026-12-12
- **問題**：把 Git 的概念改造成適合影劇業的工具，有沒有商機？PureAnvil 該不該做？
- **方法**：桌面研究（網路搜尋＋讀 7 個來源頁面）。**沒有訪談任何創作者，也沒有實際試用任何競品。**
- **證據標示**：🟢 有第三方報導　🟡 廠商或作者自己的說法　🔴 我們的推論

---

## 一、結論

1. **痛點存在，但目前的證據偏弱。** 公開談這件事的文章有三篇，全出自同一位作者 Frank Houbre，他自己也在賣同領域的產品 ScreenWeaver。
2. **「沒有人做」不成立。** 2026-11-28 剛推出的 v2.video 直接自稱「影片剪輯的 GitHub」，Root 把每次生成都存下來並匯出創作證明。
3. **「通用的影劇業 Git」不建議做。** Perforce、Diversion、Anchorpoint 已經在搶，拼的是大檔案基礎建設和資金。
4. **還值得驗證的切口是「跨模型的生成紀錄＋AI 使用揭露」。** 影展開始要求申報用了哪些 AI 工具，這是少數有外部力量推動的需求。
5. **建議：先不寫產品。** 用兩週驗證需求，條件見第六節。

## 二、問題是什麼

傳統影片的「原始檔」是拍攝素材，AI 影片的「原始檔」是**一次生成的條件**：prompt、模型與版本、種子、參考圖、參數。條件沒記下來，鏡頭就追不回來。

| 痛點 | 依據 |
|---|---|
| 模型無預警更新，同樣的種子和 prompt 產出不同 | 🟡 [Houbre, 2026-07-06](https://hackernoon.com/there-is-no-git-for-ai-filmmaking-here-is-how-i-build-my-own) |
| 一個鏡頭常要 20–50 個版本，20 個鏡頭的短片會產生 400–1,000 個檔案 | 🟡 [Houbre, 2026-07-17](https://hackernoon.com/how-to-organize-ai-generated-video-clips-before-you-lose-track-of-200-files)，原文沒有附資料來源 |
| 現行做法是試算表、命名規則、`params.json`，Git 只放文字檔 | 🟡 [Houbre, 2026-06-20](https://frankhoubre.com/en/blog/gerer-versions-projets-video-ia) |

**PureAnvil 自己的經驗（EP.10，一手但只有一個案例）**
- 同一段純文字 prompt 跑兩次，得到兩個不同的女主角；用定裝圖的兩次都是同一人。
- 5.8MB 的定裝圖讓 `git push` 連續失敗，最後只能移出 Git，目前沒有版本紀錄。
- 生成時用的模型版本、種子都沒有記下來，現在已經無法回頭查。

## 三、現有工具

| 類型 | 產品 | 做什麼 | 對 AI 影片的缺口 |
|---|---|---|---|
| **直接競品** | [v2.video](https://v2.video) | 命令列工具，每存一版就記下 prompt、模型和修改清單，推上去給人看。據[報導](https://aitools.sh/news/v2-video-ai-video-editing/)由 Riley Brown 於 2026-11-28 發布，MIT 授權 🟡 | 對象是用 Claude Code、Codex 剪片的人；頁面沒提到種子，也沒列出任何影片生成模型；沒公布價格和儲存上限 |
| **直接競品** | [Root](https://root.film/) | AI 製片平台，節點圖保留每一次生成，可匯出創作證明。每月 $9–$499 🟡 | 要在它的平台上生成才有紀錄 |
| 小型工具 | [Seedance Shot Tracker](https://github.com/githubbest729/Seedance-Shot-Tracker-AI-Disclosure-Generator) | 離線記錄 prompt，匯出參賽用的 AI 揭露文件 | 0 顆星、9 個 commit，沒有授權條款 |
| 節點式工作流 | [NodeTool](https://nodetool.ai/) 等 | 產出的影片會連回產生它的工作流程 🟡 | 紀錄跟著工具走，換工具就斷 |
| 大檔版控 | Perforce、[Diversion](https://gamesbeat.com/diversion-raises-12m-in-funding-for-its-version-control-platform-for-creatives/)、Anchorpoint | 管理大型二進位檔。Diversion 累計募資 1,200 萬美元（2025-05 報導）🟢 | 主力是遊戲業；看到的資料沒提到生成條件 |
| 製作管理 | Autodesk Flow、Frame.io | 鏡頭追蹤、審片 | 這次**沒查到**它們是否記錄 prompt 或模型，不能當作沒有 |

## 四、需求訊號：影展的揭露規定

- [Astana AI Film Festival](https://www.aaiff.ai/terms) 要求投件時揭露 AI 模型和製作流程，不實或不完整可能取消資格。
- [World AI Film Festival USA](https://worldaifilmfest.com/) 的報名表要填用了哪些 AI 工具、各做了什麼。
- Sundance、TIFF 據[二手整理](https://behindtheworkflow.ai/guides/ai-film-festival-submission-requirements)也要求揭露；Tribeca、Cannes 的說法互相矛盾，需查各影展當年官方規則。

🔴 這個需求真實，但強度有限：投件一年只有幾次，一張表格或一份文件就能應付，不一定有人願意按月付費。

## 五、市場規模

| 定義 | 2026 年估計 |
|---|---|
| AI 影片生成工具 | 約 8.5–9.5 億美元（[Grand View Research](https://www.grandviewresearch.com/industry-analysis/ai-video-generator-market-report) 9.46 億；Fortune Business Insights 8.47 億，經二手引用） |
| 生成加剪輯軟體 | 36.7 億美元（Meticulous Research，經二手引用） |

**這些數字不能當成本題的市場規模。** 它們算的是生成工具的營收，版本管理只是旁邊的一小塊，目前找不到任何人估算過。網路上還有 186 億美元這類數字，找不到原始出處，不採用。

🔴 粗略的感受：以 Anchorpoint（每人每月 €20）和 Diversion（每人每月 $25）的價位來看，1,000 個付費用戶一年大約 24–30 萬美元。養得起小團隊，談不上大生意。

## 六、建議

**不做**：通用影劇業版控、自建大檔儲存、自建生成平台。

**先驗證（兩週，不寫產品）**

| 步驟 | 做法 | 繼續的條件 |
|---|---|---|
| 1. 自己先用 | EP.10 起，每次生成多存一份 `take.json`：prompt、模型與版本、種子（平台有給才填）、參考圖檔名與雜湊值、輸出檔名與雜湊值、採用或淘汰的原因 | 做完兩集後，至少有 3 次真的回頭查過 |
| 2. 問創作者 | 找 10 位 AI 短片創作者，問「上一支片的某個鏡頭，現在重做得出來嗎？你怎麼找？」不先介紹產品 | 至少 5 位主動講出具體的損失，且 3 位已經自己做了土法工具 |
| 3. 試用競品 | 用 v2.video 和 Root 各跑一次 EP.10 的 A/B 流程 | 找得到它們做不到、而創作者在意的事 |
| 4. 測內容反應 | 發一篇 Threads：「AI 影片的原始碼是什麼？」 | 留言有人問「有沒有工具」 |

**任一項沒過，就停在內容題材。** 就算不做產品，`take.json` 對 PureAnvil 仍然有用：之後口播講「跑了幾次、成功幾次」都有紀錄可以查。

**如果都過了**，第一版的方向 🔴：開源的 `take.json` 格式加一個小命令列工具，跨 Gemini、Seedance、Kling 等平台都能記，並能匯出影展揭露文件。大檔放使用者自己的雲端硬碟，Git 只存紀錄和雜湊值。

**最大的風險**
- 生成平台自己把紀錄做好，第三方就沒有空間。
- v2.video 補上影片生成模型的支援。
- 多數平台不提供種子和確切的模型版本，紀錄再完整也**無法保證重現**，只能做到追溯。對外不能宣稱「可重現」。

## 七、這份調查沒有回答的事

- 創作者的真實做法和付費意願：沒有訪談，搜尋也沒找到 Reddit 等社群的第一手討論。
- v2.video 的使用人數與 GitHub 熱度：查不到。
- Higgsfield、LTX Studio、Google Flow 官方的生成紀錄功能：只找到第三方專案，沒有官方文件。
- Frame.io、Autodesk Flow 是否支援 AI 生成的中繼資料。
- 著作權登記對「人類創作證明」的實際要求：只看到廠商和律師事務所部落格的說法，需查美國著作權局原文。
