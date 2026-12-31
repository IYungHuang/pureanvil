# Publish Pack｜App 類旗艦合集（Flagship 01）

> 預定排程：**2027-01-02（六）10:00 長片 / 21:00 Short**（播放清單：`旗艦合集`）
> 預設狀態：`unlisted`（待使用者確認後再正式上傳與排程）

## 一、長片成品與封面
- **長片成品（含口播＋BGM）**：`docs/assets/videos/youtube-flagship-01-app-full-final.mp4`
- **長片無人聲版**：`docs/assets/videos/youtube-flagship-01-app-full-no-vo.mp4`
- **16:9 封面**：`docs/assets/thumbnails/flagship-01-app-thumbnail.jpg`
- **標題**：`AI 說「做好了」，其實根本沒做？6 招逼 AI 認真做事｜6 場實測`
- **Metadata JSON**：`docs/publish/flagship-01-app/metadata.json`

## 二、Short 成品與封面
- **Short 成品（含口播＋BGM）**：`docs/assets/videos/shorts-flagship-01-app-final.mp4`
- **Short 無人聲版**：`docs/assets/videos/shorts-flagship-01-app-no-vo.mp4`
- **9:16 封面**：`docs/assets/thumbnails/shorts-flagship-01-app-thumbnail.jpg`
- **標題**：`AI 說「做好了」，其實根本沒做？一句話逼它拿出證據！`
- **Metadata JSON**：`docs/publish/flagship-01-app/shorts_metadata.json`

## 三、置頂留言（Pinned Comment）
> 這六招裡，明天最快上手的三句指令直接放這邊讓你複製：
>
> 1️⃣ 防亂編：「只准用我給的資料，不准自己編。列出你用到的每一筆資料出自哪裡，找不到出處的刪掉。」
> 2️⃣ 跨廠挑錯：「別誇獎，只准挑出三個會讓主管打槍的漏洞。」
> 3️⃣ 追問證據：「拿什麼證明？列出每一項檢查結果。」
>
> 留言告訴我：你被 AI 敷衍過最誇張的一次是什麼？👇

## 四、上線前檢核
- [ ] `upload_youtube.mjs --dry-run`（長片＋Short）通過
- [ ] 抽幀視覺終審通過
- [ ] 使用者確認後再正式上傳並排程 `2027-01-02T10:00:00+08:00` / `2027-01-02T21:00:00+08:00`、建立「旗艦合集」播放清單
- [ ] 上傳後至 YouTube Studio：設定長片最後 9 秒 End Screen（左「最適合觀眾」／中「訂閱」／右「最新上傳」）、將 Short「關聯影片」指回長片、貼上置頂留言
