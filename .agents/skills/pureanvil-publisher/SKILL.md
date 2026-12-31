---
name: pureanvil-publisher
description: >-
  PureAnvil 專屬的 YouTube 與 Threads 一鍵發布與上架工作流。當使用者要求「幫我上傳 YouTube」、
  「生成發布包／說明文／時間軸／Tags」、「補上傳封面圖」、或「發布 Threads 串文」時務必載入，
  自動產出標準 Publish Pack、執行 --dry-run 檢核、以 8 MB 分塊續傳上傳至 @PureAnvilAI（預設不公開），
  並透過官方 Threads Graph API 串聯發布 @pureanvilai 串文。
---

# PureAnvil Publisher Workflow（YouTube ＋ Threads 自動發布工作流）

這個 Skill 規範了 `PureAnvil｜純AI實測室` 成片完成後的標準發布流程，確保任何新對話都能在**不誤設公開**、**不遺漏跨平台導流連結**的前提下，一鍵完成發布包產出、YouTube 上傳、封面設定與 Threads 串文發布。

---

## 官方品牌與預設檔案路徑

- **YouTube 頻道**：`https://www.youtube.com/@PureAnvilAI`（類別 `28` 科學與技術、語言 `zh-TW`）
- **Threads 帳號**：`https://www.threads.com/@pureanvilai`
- **GitHub 實測庫**：`https://github.com/IYungHuang/pureanvil`
- **品牌原版橫幅／頭像**：`docs/assets/pureanvil-banner.png`（`2560×1440`）、`docs/assets/pureanvil-avatar.png`（`1024×1024`）
- **本機機密憑證（已列入 `.gitignore` 的 `.secrets/`，嚴禁提交）**：
  - YouTube OAuth：`.secrets/youtube_client_secret.json` 與 `.secrets/youtube_token.json`
  - Threads API：`.secrets/threads_config.json`（含 `userId` 與 `accessToken`）

---

## 5 步驟標準發布流程

### Step 1｜產出或檢查 Publish Pack（`docs/publish/epXX-<slug>/`）
每集須備齊 3 個檔案（可參考 `docs/publish/ep02-orikata/`）：
1. **`publish_pack.md`**：給人類閱讀與後台複製用的完整清單，包含：
   - 長片標題（`<= 100` 字）
   - 完整說明文（含從 `00:00` 開始的時間軸章節、`@PureAnvilAI` 與 `@pureanvilai` 雙向導流連結、原作者出處、GitHub Demo 連結、片尾不寫程式萬用咒語、`#Hashtags`）
   - **📌 資料與畫面來源（長片與 Shorts 都必備）**：放在「🔗 相關連結」之前（Shorts 放在導流行之前），逐條寫清：原作名稱＋作者（含平台帳號）＋原作連結；實機畫面是從哪裡錄的；數據來源與「截至錄影」；A/B 實測是 PureAnvil 自行製作、非原作內容。若有滿版引用原片片段，也要寫出引用段落。範例見 `docs/publish/ep09-arcay/metadata.json`。
   - YouTube 後台 Tags（逗號分隔，總字元數 **`<= 500`**）
   - 置頂留言（Pinned Comment）
   - Shorts 標題與說明文 ＋ Threads 發文建議
2. **`metadata.json`**：長片 API 用的標準 JSON（`privacyStatus` 一律預設 `"unlisted"`）。
3. **`shorts_metadata.json`**：Shorts API 用的標準 JSON（`privacyStatus` 一律預設 `"unlisted"`）。

> **時間軸換算規則**：若成片結構為 `[Cold Open] + [2.05s Stinger] + [Main]`，從 `episodes/epXX-<slug>/timeline.json` 換算章節時，Main 段落的起始秒數須加上 `Cold Open 時長 + 2.05s`。

#### Hashtag 黃金 3+2 規範（2026-12-25 固化）
1. **正文禁用非標籤 `#` 字元**：說明欄時間軸、摘要、來源**禁止**出現 `#1`、`#2`、`#50904236`、`#cc=`（YouTube 會抓正文最先出現的前 3 個 `#詞` 顯示在標題上方，直接搶走黃金 3 格）；改用 `01 / 02`、`第 1 點`、`HN 50904236`、`井字號 cc=`（網址內的 `#fragment` 不動）。
2. **長片底部「黃金 3+2 公式」（共 5 個，上限 6 個）**：
   - **第 1 格（標題上方）**：繁中大眾高搜品類詞（`#AI工具`、`#AI影片`、`#AI遊戲`、`#AI寫程式`、`#免費AI`、`#生活科學`、`#AI教育`）。
   - **第 2 格（標題上方）**：熱門產品／模型／趨勢詞（`#ClaudeCode`、`#Gemini`、`#Antigravity`、`#Seedance`、`#GoogleLabs`、`#VibeCoding`、`#AI實測`）。
   - **第 3 格（標題上方）**：單一品牌詞 `#PureAnvil`（不再重複放 `#純AI實測室` 佔滿前 3 格）。
   - **第 4–5 格（說明欄索引）**：精準長尾詞或原作名（如 `#AI實測`、`#CoffeeCupNavigation`）。
3. **Shorts 規範**：新 Shorts 標題免硬塞 `#shorts`（保留字數給中文鉤子）；說明欄底部統一 5 個（`大眾品類詞 + 趨勢/模型詞 + #PureAnvil + 長尾詞 + #shorts`，統一小寫 `#shorts`）。

---

### Step 2｜強制 `--dry-run` 驗證（未通過絕不打正式 API）
```bash
node scripts/upload_youtube.mjs \
  --meta docs/publish/epXX-<slug>/metadata.json \
  --video docs/assets/videos/youtube-XX-<slug>-full-bgm.mp4 \
  --thumbnail docs/assets/thumbnails/epXX-<slug>-thumbnail-a.jpg \
  --dry-run

node scripts/post_threads.mjs \
  --file docs/threads/threads-XX-<slug>.md \
  --dry-run
```
確認標題 `<= 100` 字、Tags `<= 500` 字、每則 Threads 串文 `<= 500` 字。

---

### Step 3｜上傳 YouTube 長片 ＋ Shorts ＋ 自訂封面（`scripts/upload_youtube.mjs`）
- 腳本採用 **8 MB 分塊續傳（Chunked Resumable Upload）**，避免大檔案單次請求逾時。
- **預設安全規範**：永遠先以 `unlisted` 上傳，除非使用者明確指定 `--privacy public` 或 `--publishAt`。
- 首次授權（若 `.secrets/youtube_token.json` 不存在）：
  ```bash
  node scripts/upload_youtube.mjs --auth-only
  ```
- 正式上傳長片與 Shorts：
  ```bash
  node scripts/upload_youtube.mjs \
    --meta docs/publish/epXX-<slug>/metadata.json \
    --video docs/assets/videos/youtube-XX-<slug>-full-bgm.mp4 \
    --thumbnail docs/assets/thumbnails/epXX-<slug>-thumbnail-a.jpg

  node scripts/upload_youtube.mjs \
    --meta docs/publish/epXX-<slug>/shorts_metadata.json \
    --video docs/assets/videos/shorts-XX-<slug>-bgm.mp4
  ```
- 若需單獨補上傳封面（例如手機驗證剛開通後補傳）：
  ```bash
  node scripts/upload_youtube.mjs --thumb-only \
    --video-id <VIDEO_ID> \
    --thumbnail docs/assets/thumbnails/epXX-<slug>-thumbnail-a.jpg
  ```

---

### Step 4｜自動發布 Threads 串文（`scripts/post_threads.mjs`）
確認 `.secrets/threads_config.json` 已就緒後執行（可選擇在首樓附上公開 HTTPS 圖片或影片網址）：
```bash
node scripts/post_threads.mjs \
  --file docs/threads/threads-XX-<slug>.md \
  --image-url "https://raw.githubusercontent.com/IYungHuang/pureanvil/main/docs/assets/thumbnails/epXX-<slug>-thumbnail-a.jpg"
```
每 60 天到期前可用 `node scripts/post_threads.mjs --refresh-token` 續期。

---

### Step 5｜回報後台清單與收尾提醒
上傳完成後，務必列出所有 **Video ID**、**YouTube Studio 編輯頁網址**（`https://studio.youtube.com/video/<id>/edit`）與觀看連結，並提醒使用者進 YouTube Studio 補做兩項 API 未開放的收尾動作：
1. 若要進行 A/B 封面實測，將 `-thumbnail-b.jpg` 補傳入「測試與比較」。
2. 在 Shorts 編輯頁將「**關聯影片（Related Video）**」指回對應長片，並貼上置頂留言後再切換公開。
3. **長片片尾畫面（End Screen，API 未開放）**：對齊 `R.subOutro` 預設預留的最後 8–10 秒 3 槽安全區，建議放左「**最適合觀眾**」、中「**訂閱**」、右「**最新上傳**」（兩者皆全自動免逐集維護）；設好一支範本後，未來新集點「**從影片匯入**」即可 2 秒套用。
