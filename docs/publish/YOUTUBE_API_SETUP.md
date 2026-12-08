# PureAnvil YouTube 自動上片設定指南（官方 YouTube Data API v3）

只要完成一次 5 分鐘的 Google Cloud OAuth 設定，之後每一集長片與 Shorts 都能用終端機一行指令自動上傳影片、標題、簡介（含時間軸）、Tags 與封面圖。

---

## 一、一次性設定（5 步驟）

1. 打開 Google Cloud Console：`https://console.cloud.google.com/`，建立或選擇專案（例如 `pureanvil-uploader`）。
2. 前往 **APIs & Services ➔ Library**，搜尋並啟用 **YouTube Data API v3**。
3. 前往 **Google Auth Platform / OAuth consent screen**：
   - User Type 選 **External**。
   - App name 填 `PureAnvil Uploader`。
   - **Audience / Test users** 加上你自己的 YouTube Google 帳號 Email（測試模式下不用送審，只有你自己能用，免費額度每天可傳約 5–6 支影片）。
4. 前往 **Clients ➔ Create Client**：
   - Application type 選 **Desktop app**。
   - 下載 JSON 憑證檔，改名並存入專案根目錄下的 `.secrets/`（已列入 `.gitignore`，絕不會推上 GitHub）：
     `.secrets/youtube_client_secret.json`
5. 執行一次登入授權（會自動打開瀏覽器點「允許」）：
   ```bash
   node scripts/upload_youtube.mjs --auth-only
   ```

---

## 二、一鍵上傳指令（預設上傳為 Unlisted 不公開，方便你進後台確認再公開）

### EP.02《Orikata》
```bash
# 上傳 16:9 長片 + 封面 A
node scripts/upload_youtube.mjs \
  --meta docs/publish/ep02-orikata/metadata.json \
  --video docs/assets/videos/youtube-02-orikata-full-bgm.mp4 \
  --thumbnail docs/assets/thumbnails/ep02-orikata-thumbnail-a.jpg

# 上傳 9:16 Shorts
node scripts/upload_youtube.mjs \
  --meta docs/publish/ep02-orikata/shorts_metadata.json \
  --video docs/assets/videos/shorts-02-orikata-bgm.mp4
```

### EP.03《REDDOOR》
```bash
# 上傳 16:9 長片 + 封面 A
node scripts/upload_youtube.mjs \
  --meta docs/publish/ep03-reddoor/metadata.json \
  --video docs/assets/videos/youtube-03-reddoor-full-bgm.mp4 \
  --thumbnail docs/assets/thumbnails/ep03-reddoor-thumbnail-a.jpg

# 上傳 9:16 Shorts
node scripts/upload_youtube.mjs \
  --meta docs/publish/ep03-reddoor/shorts_metadata.json \
  --video docs/assets/videos/shorts-03-reddoor-bgm.mp4
```

### EP.01《LEST》
```bash
# 上傳 16:9 長片 + 封面 A
node scripts/upload_youtube.mjs \
  --meta docs/publish/ep01-lest/metadata.json \
  --video docs/assets/videos/youtube-01-lest-full-bgm.mp4 \
  --thumbnail docs/assets/thumbnails/ep01-lest-thumbnail-a.jpg

# 上傳 9:16 Shorts
node scripts/upload_youtube.mjs \
  --meta docs/publish/ep01-lest/shorts_metadata.json \
  --video docs/assets/videos/shorts-01-lest-bgm.mp4
```

*(註：上片後進 YouTube Studio 只要再補兩件事：1. 若要測雙封面 A/B Test，把 `-thumbnail-b.jpg` 補傳進「測試與比較」；2. 在 Shorts 頁面把「關聯影片」指回對應長片。)*
