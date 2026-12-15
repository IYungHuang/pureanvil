# YouTube EP.06 分鏡與口播腳本｜Never Ask A Fish for More（視覺錨點＋氣候轉場 A/B 實測）

- **頻道**：PureAnvil｜純AI實測室
- **題材**：Never Ask A Fish for More（Simon Meyer 改編格林童話《漁夫和他的妻子》，2026-12-04 收錄於 Curious Refuge）
- **原作連結**：
  - Curious Refuge 收錄頁：https://curiousrefuge.com/ai-film-gallery/never-ask-a-fish-for-more-ai-short-film
  - 作者 LinkedIn 原貼文（含完整 6 步工作流）：https://www.linkedin.com/feed/update/urn:li:activity:7528500427219230721
- **查核備註（2026-12-14）**：Artlist 贊助示範短片，實際在 Artlist 內串接三模型：**ByteDance Seedance 2.5**（生片）＋ **Google Nano Banana**（4K 放大鎖選角底圖）＋ **Gemini Omni 1.1/1.2 Flash**（video-to-video 修掉背景露營車）；另公開「實景 30 人連切選角」與「讓魚即興說台詞」技巧。
- **畫面風格**：PureAnvil 2.0 CRT（片頭 `crt` 像素工匠）
- **目標片長**：約 4.5–5 分鐘
- **敘事原型**：`A. 實測吐槽體`
- **潤稿狀態**：2026-12-14 已完成原作事實對齊與台灣口語潤飾
- **一魚兩吃標記**：已埋入 **`[🔥 Shorts 素材 A]`** 與 **`[🔥 Shorts 素材 B]`**。

---

## 一、標題與封面建議
- **推薦標題**：`只靠一件「黃色雨衣」就解決 AI 角色臉盲？拆解《Never Ask A Fish for More》視覺調度｜A/B 實測`
- **封面構圖**：左側放不同臉的兩個海邊路人鏡頭（`沒錨點：換鏡就臉盲 ❌`），右側放亮黃色雨衣＋紅毛帽漁夫配暴風海面（`強錨點＋氣候遞進 ✅`），大字壓 **`1 件雨衣救全片`**。

---

## 二、5 分鐘完整分鏡與口播腳本

### 0:00–0:35｜開場 Hook（`[🔥 Shorts 素材 A]`）
- **畫面**：播放《Never Ask A Fish for More》漁夫穿著亮黃色雨衣在暴風海邊的片段 → 切 `PureAnvil 2.0 CRT` 片頭。
- **口播**：見 `episodes/ep06-never-ask-a-fish/segments.json`（`01_cold_open`、`02_thesis_promise`）。

### 0:35–1:45｜Peer Review：Strong Accept（視覺錨點＋氣候進度條＋實景選角）
- **重點**：
  1. **高飽和視覺錨點＋氣候計量表**：深暗海景裡一件亮黃色雨衣，就算拉遠景五官微漂，觀眾大腦照樣一眼認人；每次許願天氣從晨霧一路黑化到狂風暴雨，用氣候演完貪念升級。
  2. **作者公開的 3 模型實戰管線**：在 Artlist 裡先用 Seedance 2.5 跑一次廣角「實景 30 人連切選角」，挑中漁夫後用 Nano Banana 放大到 4K 16:9 鎖品質，遇到好鏡頭但背景多出露營車，不重骰直接拿 Gemini Omni Flash 擦掉。

### 1:45–2:35｜Peer Review：實務上的認真批評
- **重點**：
  1. **Artlist 贊助示範片**：三模型接力跑的成本與調度，不是免費一鍵就能複刻。
  2. **強服裝錨點有題材限制**：奇幻寓言穿亮黃色雨衣超合理，但現代職場寫實劇總不能叫主角從頭到尾穿螢光大衣。
  3. **中遠景仍有微幅漂浮感**：故事靠節奏撐過去，但細看還是有 AI 痕跡。

### 2:35–4:05｜現場 A/B 差異實測（`[🔥 Shorts 素材 B]`，含兩段全螢幕欣賞窗）
- **實測題目（連續 3 鏡頭：「清晨出發 → 午後迷茫 → 深夜絕望」）**：
  - **對照組 A（一般寫法）**：不鎖服裝錨點、不控天氣光影，只寫「男子走在海邊、男子站在沙灘、男子看著大海」→ 進欣賞窗看實際 3 鏡對照。
  - **實驗組 B（視覺錨點＋氣候遞進）**：三鏡頭鎖死 `bright yellow raincoat and red beanie`，只把天氣詞從 `soft morning mist` → `heavy grey storm clouds` → `pitch-black lightning storm` 遞進 → 進欣賞窗看實際 3 鏡對照。
- *(開拍提醒：實際跑完 6 鏡後，若實測結果與預期有差異，口播照實描述！)*

### 4:05–4:50｜3 招分鏡心法 ＋ 非工程師白話帶走禮 ＋ CTA
- 詳見 `episodes/ep06-never-ask-a-fish/segments.json`（`08_takeaways_cta`）。
