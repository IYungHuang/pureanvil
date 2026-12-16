# EP.12《Annotated Listening》YouTube ＋ Threads 發布包（Publish Pack）

- **長片 Video ID**：`7AgVYm4dVV0` → https://youtu.be/7AgVYm4dVV0 （Studio：https://studio.youtube.com/video/7AgVYm4dVV0/edit）
- **Shorts Video ID**：`sjqBKn1Cyzw` → https://youtu.be/sjqBKn1Cyzw （Studio：https://studio.youtube.com/video/sjqBKn1Cyzw/edit）
- **上傳狀態**：2026-12-16 已上傳完成，兩支皆 `unlisted`，封面（含 Shorts 9:16）已同步設定

- **頻道**：`@PureAnvilAI`（YouTube）／ `@pureanvilai`（Threads）
- **長片成片**：`docs/assets/videos/youtube-12-annotated-listening-full-final.mp4`
- **長片成片（無口播／BGM 保留）**：`docs/assets/videos/youtube-12-annotated-listening-full-no-vo.mp4`
- **Shorts 成片**：`docs/assets/videos/shorts-12-annotated-listening-final.mp4`
- **Shorts 成片（無口播）**：`docs/assets/videos/shorts-12-annotated-listening-no-vo.mp4`
- **封面 A（真實 Claude Code A/B 對比版，預設上傳）**：`docs/assets/thumbnails/ep12-annotated-listening-thumbnail-a.jpg`
- **封面 B（原站實機＋鐵砧三指標版，Studio 測試）**：`docs/assets/thumbnails/ep12-annotated-listening-thumbnail-b.jpg`
- **Shorts 封面（9:16）**：`docs/assets/thumbnails/shorts-12-annotated-listening-thumbnail.jpg`
- **Threads 串文**：`docs/threads/threads-12-annotated-listening.md`
- **長片 metadata（含說明文／標籤）**：`docs/publish/ep12-annotated-listening/metadata.json`
- **Shorts metadata**：`docs/publish/ep12-annotated-listening/shorts_metadata.json`

## 內容規格
- 長片：1920×1080 / 30fps / 約 6 分 51 秒（33.6s cold open ＋ 2.1s EP.12 CRT stinger ＋ 370.4s main ＋ 5.4s BGM 尾韻）
- Shorts：1080×1920 / 30fps / 約 56 秒
- 字幕：全程硬字幕於影片下方合規帶，未遮蓋任何畫面元件
- 語音：gemini-3.8-flash-tts（Puck, zh-TW）＋ per-segment 導演提示；ASR 對稿 0 段需修
- 音樂：`youtube-bgm.m4a` 全程 ducking 壓低口播

## 置頂留言（公開後貼上）
```text
免費導聆網站跟本集 Claude Code A/B 實測檔案都在這裡：
• 免費玩《Annotated Listening》Antar 第四樂章導聆（免登入）：https://tamersalama.github.io/annotated-listening/antar/
• 作者開源 Repo（28 commits、純靜態零框架）：https://github.com/tamersalama/annotated-listening
• 本集本機 Claude Code A/B 實測檔（Group A 7 錯 vs Group B 0 錯）：https://github.com/IYungHuang/pureanvil/tree/main/episodes/ep12-annotated-listening/ab

好奇問大家：你平常叫 AI 做時間軸或簡報，遇過最離譜的「幽靈幻覺」是什麼？留言聊聊 👇
```

## 上傳指令（已完成，供日後重跑參考）
```bash
# 長片（預設 unlisted，上傳後到 Studio 切公開）
node scripts/upload_youtube.mjs \
  --meta docs/publish/ep12-annotated-listening/metadata.json \
  --video docs/assets/videos/youtube-12-annotated-listening-full-final.mp4 \
  --thumbnail docs/assets/thumbnails/ep12-annotated-listening-thumbnail-a.jpg \
  --dry-run

# Shorts
node scripts/upload_youtube.mjs \
  --meta docs/publish/ep12-annotated-listening/shorts_metadata.json \
  --video docs/assets/videos/shorts-12-annotated-listening-final.mp4 \
  --thumbnail docs/assets/thumbnails/shorts-12-annotated-listening-thumbnail.jpg \
  --dry-run
```

## 上傳後收尾（API 未開放，需進 Studio 手動）
1. 長片若要做封面 A/B：把 `ep12-annotated-listening-thumbnail-b.jpg` 補進「測試與比較」。
2. Shorts 編輯頁把「關聯影片（Related Video）」指回長片 `7AgVYm4dVV0`。
3. 貼上上面置頂留言，確認無誤後把兩支從 `unlisted` 切公開。
4. `docs/backlog.md` EP.12 狀態改為「已發布」並記錄觀看／留言數據。
