# EP.12《Annotated Listening》YouTube ＋ Threads 發布包（Publish Pack）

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

## 上傳指令
```bash
# 長片（預設 unlisted，上傳後到 Studio 切公開）
node .agents/skills/pureanvil-publisher/scripts/upload_youtube.mjs \
  --video docs/assets/videos/youtube-12-annotated-listening-full-final.mp4 \
  --metadata docs/publish/ep12-annotated-listening/metadata.json \
  --thumbnail docs/assets/thumbnails/ep12-annotated-listening-thumbnail-a.jpg \
  --dry-run

# Shorts
node .agents/skills/pureanvil-publisher/scripts/upload_youtube.mjs \
  --video docs/assets/videos/shorts-12-annotated-listening-final.mp4 \
  --metadata docs/publish/ep12-annotated-listening/shorts_metadata.json \
  --thumbnail docs/assets/thumbnails/shorts-12-annotated-listening-thumbnail.jpg \
  --dry-run
```

## 上傳後待補
1. `shorts_metadata.json` 說明文內「完整 5 分鐘拆解 👉（長片上傳後補連結）」補上真實 `https://youtu.be/xxxx`。
2. `docs/threads/threads-12-annotated-listening.md` 兩處 `（待補 YouTube 連結）` 補上長片連結。
3. `docs/backlog.md` EP.12 狀態改為「已發布」並記錄觀看／留言數據。
