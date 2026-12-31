# Threads EP.24 串文｜Endo Master 3D（首爾腸胃科醫師 × 規格即產品）

- **帳號**：`@pureanvilai`
- **敘事原型**：`B. 人物與極端反差體`
- **潤稿狀態**：已通過 `pureanvil-editorial` 終審
- **原作品連結**：[itch.io 免費實玩](https://earlierdoctor.itch.io/endo-master-3d) ／ [Reddit r/ClaudeCode 原發表串](https://www.reddit.com/r/ClaudeCode/comments/1ypdic7/im_a_gastroenterologist_i_built_a_twohanded/)

---

### 1/5（破題鉤子）
首爾一位執業腸胃科醫師，下班開了 Claude Code，寫出一款雙手操作的 3D 大腸鏡＋胃鏡瀏覽器遊戲《Endo Master 3D》。

更狂的是：零張 AI 圖片、零首 AI 音樂，裡面每一段腸道網格、管壁貼圖跟音效，全在執行期由程式碼即時算出來。目前已經有 12 國、190 位玩家跑了 399 趟。

### 2/5（最硬核的三個發現）
看完作者在 r/ClaudeCode 的長篇復盤，真正讓這作品站得住腳的，其實不是模型多強，而是三條極清醒的決定：
1. 規格即產品：把臨床「乙狀結腸打結 vs 前面堵住」寫成可驗證的物理邏輯。
2. 零靜態素材：全部參數化生成，想改彎曲陰影不用整組重抽。
3. 外行才是最佳測試員：素人以為轉角撞牆了，其實只差補上夠清楚的曲率陰影。

### 3/5（一般人也能抄走的心法）
我們本機實測 Three.js 彎曲管腔 A/B 對比，差別超明顯：
只講「要有立體感」，燈光會死平到像鬼打牆；
改成寫死「轉角內側壓暗＋遠處霧化＋拉開對比差」，半秒就看得懂該往哪轉。

下次用 AI 做任何視覺或簡報，把「高級、好看」這類形容詞刪掉，直接寫「哪裡該變暗、哪裡該留白」。

### 4/5（台灣現場觀察 ＋ 新興職業：AI 導入工程師）
回頭看台灣，多數專業現場其實已經在用 AI 了，但多半停在淺水區的「秘書層」：寫信、翻譯、整理會議紀錄；還沒碰到像醫療、製造、財務裡最珍貴的「老師傅暗默經驗」。

但說實話，不是每位醫師或師傅下班都有時間自己開 Claude Code 除錯——這正是為什麼國外各大閉源 AI 原廠，都在搶著招募「AI 導入工程師（Forward Deployed Engineer）」：直接蹲點現場，把專家講不清的眉角翻譯成 AI 規格、護欄與驗收標準。

這很可能就是台灣接下來最值錢的橋樑角色。

### 5/5（職場案例徵集 ＋ 連結）
免費免註冊就能用鍵盤雙手挑戰《Endo Master 3D》：
https://earlierdoctor.itch.io/endo-master-3d

也想徵集大家的第一手職場案例（會挑幾個放進之後深度企劃／Podcast 試播集一起拆）：
【職業／產業】：
【導入 AI 最卡的困難點】：
【最期望 AI 幫你解決的事】：
（完整 6 分半開箱、A/B 實測與 FDE 討論：@PureAnvilAI）

---

## 給原作者 `earlierdoctor` 的英文破冰留言（貼於 Reddit `r/ClaudeCode` 原串）

> Generating every 3D lumen mesh, texture, and sound procedurally in code—zero AI assets—and turning real clinical mechanics like looping vs. blockage into readable visual feedback is brilliant. To answer your question on keeping Claude Code honest: since you're generating the geometry and bend-shading procedurally, have you tried giving Claude a headless physics/telemetry invariant suite (e.g., logging curvature radius + torque threshold + tip displacement across scripted inputs) paired with multi-angle lumen snapshots so it has to pass numerical loop-detection assertions rather than just convincing you in prose?
