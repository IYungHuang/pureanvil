# EP.10《ONE MORE HOUR》交接

## 目前狀態（2026-12-13 01:05）
- 長片、Shorts、封面 A/B、發布包、Threads 串文都已產出；影片已抽幀驗收，**使用者還沒看片確認**。還沒 commit、上傳或發文。
- 重建：`node build_ep10_long.mjs`、`node build_ep10_shorts.mjs`、`node thumb/render.mjs`。
- 渲染曾因外部連結開進隱形 Chrome 而卡死（分頁變 hidden，requestAnimationFrame 停住）；`render_engine.mjs` 已加看門狗自動恢復。
- 下一步：使用者確認 → commit → 上傳（不公開）→ 把長片網址填進 `shorts_metadata.json` 的 `{LONG_URL}` → 發 Threads。

---

以下為 2026-12-12 重開機前的舊紀錄（已完成，僅供參考）。

接手自 session `80f4b6ea-de7f-40da-8337-dc2a87547084`，本次 session `58b478c6-587b-406c-8a25-6554274863ad`。只在一個 session 裡做 EP.10，避免同時改檔。

## 狀態
- 使用者已同意：修好下面 3 點後，渲染整支長片。
- **整支長片還沒產生**。`docs/assets/videos/` 裡沒有 `youtube-10-*`。
- 開場段 `ep10_co_*.mp4`（23:40）是修正後的新版；主段 `ep10_main_silent.mp4` 不存在。
- `ep10_preview.mp4`（23:14）是修正**前**的試播片，不要拿來驗收。
- 本資料夾新增的腳本與分鏡檔都還沒 commit，使用者也還沒要求 commit。

## 已修的 3 點
1. 試映時通訊框沒退場：三個 `ep10_*.html` 加 `.crt-comms.powered-off{display:none}`。開場 S1 已看過畫面；S2、S3A、S3B 尚未驗證。
2. 小人擋住 165,398：`ep10_scene.js` 的 `100X+ RATIO` 印章 y 由 640 改 800。已看過畫面。
3. 字幕切壞字詞：`subs_align.js` 加 `BREAKS` 手動斷句表（5 句）。已核對字幕清單，尚未看成片畫面。

## 卡住的原因
渲染主段時，程式連不上本機的 Chrome（`connect EADDRNOTAVAIL 127.0.0.1`），共失敗 4 次。
- 已確認：TCP 有約 1.5 萬條 TIME_WAIT、約 6 千條 LAST_ACK，而臨時連接埠總共只有 16384 個（49152–65535）。
- 已確認：舊連線完全不回收。隔 75 秒比對，15377 條 TIME_WAIT 一條都沒消失（正常約 30 秒就會清掉）。所以是系統 TCP 回收停擺，不是某個程式當下開太多連線；`opencode` 佔的約 4800 條也是累積下來的。
- 推測：與連續開機 66 天有關（macOS 的 TCP 計時在開機約 49.7 天後可能溢位）。重開機應可清掉；之後最好每個月重開一次。先前 Claude 的 ECONNRESET 可能也有關。
- 與場景、字幕的修改無關。

## 重開機後的步驟
1. 確認連線數正常（TIME_WAIT 應該很少）：
   `netstat -anp tcp | awk '{print $6}' | sort | uniq -c | sort -rn | head`
2. 重新渲染整支（開場段會一起重跑，約多 2 分鐘）：
   `cd /Users/appgongyong/pureanvil/episodes/ep10-one-more-hour && node build_ep10_long.mjs`
   - 背景執行時別在後面接 `grep`／`echo`，會蓋掉失敗的 exit code。成功時最後會印出兩行 `DONE`，檔案也要真的存在。
   - 若又出現 `EADDRNOTAVAIL`，渲染期間同時看步驟 1 的數字，查是不是渲染器本身在大量開連線。
3. 產出在 `docs/assets/videos/`：`youtube-10-one-more-hour-full-final.mp4`（正片）、`youtube-10-one-more-hour-full-no-vo.mp4`（無配音）。長度應約 5 分 55 秒。
4. 驗收（正片時間 = 分鏡時間，開場 60 秒之後要 +2.07 秒片頭）：
   - 通訊框消失：S2 約 1:56–2:06、S3A 約 3:45–3:52、S3B 約 4:12–4:19
   - 字幕：0:39 Mayagine Labs、0:56 寫簡報或說故事時、1:35 Seedance 2.5 跑動態、3:08 ElevenLabs Music、5:42 我放在資訊欄
   - 黑畫面、長靜音、音量、字幕與配音同步
5. 給使用者看正片；確認後做 Shorts、封面、發布資料。
