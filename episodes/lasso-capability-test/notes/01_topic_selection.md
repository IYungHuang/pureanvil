# EP.13 選題說明：《Lasso》（lasso.earth）

## 1. 為什麼選《Lasso》
從 `docs/backlog.md` 尚未製作的候選清單中（已略過擱置／退件的 Sonular、RogueSplit、The Unknown Sender），選定 App 類作品 **《Lasso》（`https://lasso.earth/`）**：
1. **高度契合 2026-12-17 頻道新定位**：新定位是「教大家正確、穩定地使用 AI」，打破「一句話就能穩定產出」的迷思。《Lasso》把最容易讓 AI 幻覺翻車的「地理資料與全球最佳解」搬到離線清理＋預計算，前端只做純靜態球面計分——這正是把 AI 產出「下限鎖死」的教科書示範。
2. **實機在線、原始碼與資料公開可驗**：首頁 HTML/JS、靜態題庫 `p/volcanoes.json`、Show HN 原串（含作者完整 AI 揭露）皆可在線直接驗證，不需盲信轉述。
3. **可執行真實 A/B 實測**：能直接拿同一份 Smithsonian 火山題做「Group A 一句話盲抽」vs「Group B 真實資料集＋離線預計算＋球面驗證」，拿出真實數據與截圖當證據。

## 2. 已檢視之既有成片對照（`/workspace/pureanvil-finished/`）
在定稿與渲染前，已抽幀並檢視：
- **EP.11（`ep11_long.mp4`，339.1s，1280×720 30fps）**
- **EP.12（`ep12_long.mp4`，411.5s，1280×720 30fps）**
- **EP.12 Shorts（`s12_long.mp4`，57.3s，360×640 30fps）**
- **EP.12 封面（`ep12-annotated-listening-thumbnail-a.jpg`）與 EP.12 建置檔**

EP.13 完整對齊之項目：
- **2.1 CRT 實驗室舞台**：`ANVIL_LAB // EP.13` 頂欄＋`REC` 時碼、暗海軍藍資訊卡、右下角語音振幅連動像素主播箱（依段落切換表情狀態）、底部置中金線白字口語短字幕。
- **落地 8-bit 舞台小劇場**：長片 `y=905`、Shorts `y=1470` 的鐵匠＋史萊姆動態演出。
- **片頭轉場與片尾**：Cold Open 後接 Stinger 轉場；長片尾端接官方頭像打鐵訂閱片尾（`R.subOutro`）。
- **配音與混音**：沿用 EP.12 同款 `gemini-3.8-flash-tts`（`Puck` 聲線、`zh-TW` 導演級情緒提示），搭配官方 SFX 與 `youtube-bgm.m4a` 自動閃避混音。
- **A/B 雙封面構圖**：沿用 EP.12 高對比紅綠左右分屏＋中央金色 `VS`＋底部黃字大標＋左下角 `EP.13 實測` 橘標。
