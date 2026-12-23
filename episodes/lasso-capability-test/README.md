# Lasso 能力測試稿（尚未編號）

這是目前做好的 Lasso 長片與 Shorts，交給本地精修用。資料夾刻意不叫 EP.13，避免和既有的 `episodes/ep13-one-liner-myth` 混在一起。

- 長片成片：`output/youtube-13-lasso-full-final.mp4`
- Shorts 成片：`output/shorts-13-lasso-final.mp4`
- 無背景音樂版：`ep13_long_nobgm.mp4`、`ep13_shorts_nobgm.mp4`
- 縮圖：`output/ep13-lasso-thumbnail-a.jpg`、`output/ep13-lasso-thumbnail-b.jpg`、`output/shorts-13-lasso-thumbnail.jpg`
- 腳本與上架文案：`scripts/`、`publish/`

已知問題：背景音樂是這次自己合成的低頻鋪底 `ep13_bgm.m4a`，不是頻道用的 `docs/assets/audio/youtube-bgm.m4a`。畫面與檔名裡仍寫著 EP.13，精修時需要改編號。

腳本裡原本寫死的製作環境絕對路徑，已改成相對這個資料夾的路徑。配音腳本仍從環境變數 `GEMINI_API_KEY` 讀金鑰，檔案裡沒有金鑰。
