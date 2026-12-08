# PureAnvil Threads 全自動發文設定指南（官方 Threads Graph API）

只要在 Meta Developer 取得一次 `userId` 與 `accessToken`，之後就能用一行指令把 `docs/threads/` 裡的 4–5 則串文自動串成完整 Threads 串文（支援首樓附圖或附影片）。

---

## 一、一次性取得憑證（約 5 分鐘）

1. 前往 Meta for Developers：`https://developers.facebook.com/apps/` ➔ 點 **Create App** ➔ 用途選 **Access the Threads API**。
2. 在左側 **Use cases ➔ Customize** 開啟權限：
   - `threads_basic`
   - `threads_content_publish`
3. 在 **App roles ➔ Roles** 加入你的 Threads 帳號 `@pureanvilai` 作為 Threads Tester，並到 Threads App 的「設定 ➔ 網站權限 ➔ 測試人員邀請」按下接受。
4. 前往 **Threads API ➔ User Token Generator**（或 Graph API Explorer），為 `@pureanvilai` 產生 **Long-Lived Access Token**（效期 60 天）並查得你的 `user_id`（透過 `GET https://graph.threads.net/v1.0/me?fields=id,username`）。
5. 將憑證存進專案根目錄下的 `.secrets/threads_config.json`（已列入 `.gitignore`，絕不會推上 GitHub）：
```json
{
  "userId": "你的數字_THREADS_USER_ID",
  "accessToken": "你的_LONG_LIVED_ACCESS_TOKEN"
}
```

---

## 二、一鍵發布整串串文

```bash
# 1. 先試跑檢查每則字數是否皆 <= 500 字（不會真的發文）
node scripts/post_threads.mjs --file docs/threads/threads-03-orikata.md --dry-run

# 2. 正式自動發布整串串文（支援首樓附上公開圖床/GitHub Raw 封面圖）
node scripts/post_threads.mjs \
  --file docs/threads/threads-03-orikata.md \
  --image-url "https://raw.githubusercontent.com/IYungHuang/pureanvil/main/docs/assets/thumbnails/ep02-orikata-thumbnail-a.jpg"

# 3. 每 60 天到期前，一行續期 Token：
node scripts/post_threads.mjs --refresh-token
```
