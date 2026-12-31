# 頻道基調 HANDOFF：PureAnvil 首兩支影片／Short 企劃（2026-12-17 15:07）

> 原始企劃：`~/Downloads/AI 頻道核心宗旨與首兩支影片／Short 企劃案.docx`（沙盒外，需權限讀取）
> 本次工作全部位於 `docs/plans/`

---

## 1. 已定案的方向（務必遵守）

| 項目 | 決議 |
| :--- | :--- |
| 頻道定位 | **教大家正確、穩定地使用 AI**。不是「戳破 AI 造假」，不批評原作者 |
| 第一支要打破的迷思 | 「AI 一句話就能穩定產出」→ 真相：**精心架構＋持續調整** |
| 去說教原則 | 先證據後觀點／主詞用「我」／罵現象不罵人／結尾用問題／超過 8 秒無新畫面＝說教風險 |
| 「耍猴戲」 | 只在第一支長片片尾當**一次**彩蛋，Short 與第二支不用 |
| 爆紅 vs 被照抄 | 兩者不互斥，挑交集；原作是起點不是靶子。降為開場對照，非主軸 |
| 第二支孩子畫面 | 用 AI 生成手部＋聲音，**明示「情境重演｜AI 生成」**、YouTube 勾選合成內容；螢幕內 AI 操作必須真錄 |
| 驗收寬容度 | 「9 秒」以 < 10 秒視為合格；生成要求可嚴，驗收標準另外寫清楚 |

---

## 2. 檔案地圖

| 檔案 | 內容 | 狀態 |
| :--- | :--- | :--- |
| `docs/plans/first-two-videos-anti-preach-plan.md` | 說教診斷、原則、畫面系統、兩支片結構與 Short 改寫稿、自檢清單；〇節為主軸修正 | 第四節（舊版長片結構）**待依〇節改寫** |
| `docs/plans/assets/9s-closeup-prompt.md` | 9 秒臉部特寫提示詞全文（約 6,000 字，非先前誤稱的 3,500） | 完成 |
| `docs/plans/assets/9s-closeup-final.mp4` | 原片（來源平台不明；9.97s／30fps／404×720，疑經轉檔） | 完成 |
| `docs/plans/9s-closeup-mapping-and-ablation.md` | 逐秒對照表、反向驗證設計、10 項驗收表 | 完成 |
| `docs/plans/ablation/` | 6 支生成影片、各組 prompt/body、縮圖條、`RESULTS.md`、`compare-3-levels.png` | 完成（待人工逐幀複核） |
| `docs/plans/racing-game-skill-case.md` | 賽車遊戲＋`threejs-procedural-craft` Skill 演進案例 | **缺各版本實跑截圖** |

---

## 3. 反向驗證結果摘要

模型 `gemini-omni-1.2-flash`、共用首幀、seed 20261217、9:16 720p 9s。N=1，屬示範非統計。

| 組 | 結果 |
| :--- | :--- |
| A0 完整版 | 兩次 `content_blocked`（推測「首幀鎖臉」＋負面詞「換臉」觸發防深偽） |
| B0 完整版改寫兩處措辭 | ✅ **最接近原片**（順序、痣位置、閉口皆對） |
| A1 一句話＋首幀 | 臉穩，結尾笑開 |
| A3 拔鎖臉＋痣 | 側臉痣消失 |
| A6 拔逐秒表演 | 太早轉側臉，節奏錯 |
| A7 拔負面詞 | 痣跑到眼下（痣換位） |
| C1 一句話**無參考圖** | **換了一個人**——最慘烈，使用者認可為核心對比 |

**核心畫面**：`compare-3-levels.png`（原片／①一句話無圖／②一句話＋圖／③圖＋完整規格）。
**關鍵發現**：首幀參考圖是最強錨點（控制＝錨點＋規格分工，不是字越多越好）；完整版被擋→改措辭＝「換模型要調規格」的真實案例。
**花費**：成功 6 支 ≈ US$3.8（預算上限 10 支，剩約 4 支）。

生成指令範本（需 BypassSandbox，金鑰在 keychain）：
```
cd docs/plans/ablation
gemini-api video --stdin -i first-frame.png --body @X.body.json --poll-timeout 20m --out X.mp4 < X.prompt.txt
```
注意：`--aspect-ratio/--resolution` 旗標會與 body 的 `response_format` 衝突，一律寫在 body。

---

## 4. 賽車案例摘要

- 專案：`/Users/appgongyong/front_end/luckytalk-vote-bot`（沙盒外）
- 時間軸（12-16）：02:26 首版 `0767d62` → **02:43 Skill 誕生** → 10:06 references → 10:13 `2b6aa1b` 依 Skill 大改 → 10:28–11:15 座艙修 4 次 → **12:27 Skill 回寫**
- 金句素材：Skill 每條「Never」＝一次翻車；「不要只信子代理的美感稱讚」＝連 AI 驗收 AI 都要規則

> [!WARNING]
> **使用者正在修改該專案，未獲通知前不得 checkout 或執行任何操作。**

---

## 5. 下一步（依優先序）

1. **等使用者通知**後：checkout `0767d62`／`2b6aa1b`／`9903a83` 實跑截圖（先問啟動方式、是否需後端／Firebase）；詢問 Skill v1 是否有備份或對話紀錄
2. ✅ 已完成（2026-12-17，PR #1）：依〇節主軸改寫第一支長片＋Short 逐字稿 → `docs/youtube/youtube-13-one-liner-myth.md`、`docs/shorts/shorts-13-one-liner-myth.md`；待補賽車截圖 R1–R4 與逐幀複核
3. 人工逐幀複核 ablation 影片與對照表時間碼
4. 第二支（家長篇）逐字稿與情境重演素材生成
5. 製作／混音／上傳（預設不公開、勾選 AI 合成揭露）

## 6. 開放問題

已決議（2026-12-17）：
- 9 秒原片為他人創作：作者 X `bobolv`（`@bobolv235824`，https://x.com/bobolv235824），人物為 AI 生成，提示詞為作者於 11 月 25 日在 X 公開發布（簡體原文）；背景音樂屬原片。
- 爆紅對照片（Robert's Tech Toolbox）**不用**，已從稿中移除。
- 原片引用方式：註明出處、每段 ≤12 秒、靜音、不評論作者。
- 不追究 A0 被擋兩次是否計費；第一支 02 段自曝句維持現狀。

仍待處理：
- 賽車截圖 R1–R4（專案在沙盒外，須等使用者通知）與 Skill 條文原文對照
- ablation 六支生成片與原片時間碼逐幀複核（mp4 被 `.gitignore`，不在沙盒內）
- 簡體原貼文全文與 repo 繁體提示詞檔逐字比對
- 9 秒原作者是否有早期版本提示詞／翻車成片可強化「持續調整」段
