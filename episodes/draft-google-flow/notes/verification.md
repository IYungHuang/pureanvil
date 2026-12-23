# 事實查證表｜draft-google-flow

查證日期：2026-12-23（台北時間）。所有「截至日期」皆為 2026-12-23。
素材事實來自使用者提供的 8 個檔案（已複製到 `source_media/`）；動畫描述來自逐段觀看紀錄，歌曲歌詞以 mp3 內嵌歌詞為準。歌曲的情緒、樂器等細節是從頻譜推論、未經人耳確認，所以腳本不使用這類描述。

## 一、四段動畫（ffprobe 於 2026-12-23 重新量測）

| # | 檔案 | 長度 | 規格 | 畫面與聲音（觀看紀錄） | 看到的瑕疵 |
|---|---|---|---|---|---|
| 1 | `source_media/anim_01_gothic_cathedral_hooded_figure.mp4` | 8.04 秒 | 1280×720、24fps、含音軌 | 哥德教堂，兜帽長袍人物，青色發光的水，伸出手，青色光線；鏡頭慢慢推近；低沉中文男聲「罪人，洗脱吧，洗脱吧，我赦免你。」 | 光線晃動、手指輪廓黏在一起、水流路徑改變 |
| 2 | `source_media/anim_02_nebula_cloaked_silhouette.mp4` | 4.01 秒 | 1280×720、24fps、含音軌 | 披風剪影往上飄向巨大的綠色／粉紅色星雲旋渦；太空低鳴與風聲 | 星雲變形、披風僵硬 |
| 3 | `source_media/anim_03_cctv_security_room.mp4` | 16.88 秒 | 1280×720、24fps、含音軌 | 黑白監視器／錄影帶風格，監控室裡一人背對鏡頭看螢幕，窗外下雨；疊字 CAM-01 02:14:08 → CAM-02 02:14:15 → CAM-01 02:14:20；雨聲、雷聲、電子嗡鳴，無台詞 | 螢幕畫面變形、時間碼抖動、桌上物品變形 |
| 4 | `source_media/anim_04_cctv_hallway_headlights.mp4` | 7.50 秒 | 1280×720、24fps、含音軌 | 監視器風格走廊，信箱、寫著「2」的紙箱、玻璃門；約 3 秒後車燈掃過；疊字 CAM-05 21:42:05 至 21:42:11；引擎與濕路面聲 | 陰影變形、「2」晃動、時間碼晃動 |

原始附件檔名對照：1＝32e9ecbd…mp4、2＝eb083164…mp4、3＝ba69c4b8…mp4、4＝93a78355…mp4。

## 二、四首歌曲（mp3 標籤＋ffprobe，2026-12-23）

| # | 檔案 | 標題（標籤） | 長度 | 語言／人聲 | 腳本引用的歌詞（內嵌歌詞） |
|---|---|---|---|---|---|
| 1 | `source_media/song_01_kimi_no_zankyo_jp.mp3` | 君の残響 (Echo of You) | 176.81 秒 | 日文，有人聲 | 「次元の壁を越えて会いたい」；段落標記 [Verse 1]、[Chorus]、[Bridge] 等 |
| 2 | `source_media/song_02_haneul_neomeo_neoege_kr.mp3` | 하늘 너머 너에게 (Beyond the Sky to You) | 180.96 秒 | 韓文，有人聲 | 開頭 [Intro]「(라라라 라라)」哼唱 |
| 3 | `source_media/song_03_abyssal_void_ambient.mp3` | Abyssal Void (Deep Ambient) | 153.12 秒 | 無人聲、無歌詞標籤 | — |
| 4 | `source_media/song_04_deepened_sub_bass_heartbeat.mp3` | Deepened Sub-Bass Heartbeat | 171.46 秒 | 無歌詞標籤 | — |

- 四首的演出者標籤都是 FluidEquator；標籤日期分別為 2026-10-19、2026-11-04、2026-10-19、2026-11-07。
- 標籤中沒有任何生成工具名稱，**無法從檔案判斷這四首歌是用哪個工具生成的**。腳本一律說「我生成的歌」，並在口播中說明「當初用哪個工具生成，我還沒確認」。
- 日文與韓文兩首主題相近（尋找對方的聲音、段落結構相同），但檔案沒有寫明兩者關係；腳本只說「我把它看成同一個方向換一種語言再做一次」，屬個人看法。
- 原始附件檔名對照：1＝7e445700…mp3、2＝5d6396c8…mp3、3＝903b1aad…mp3、4＝cb6f4e36…mp3。

## 三、Google Flow 與音樂功能（官方來源，截至 2026-12-23）

| 事實 | 來源 | 發布日期 |
|---|---|---|
| Google Flow 是為 filmmakers 打造的影片工具；Google 在同一系列中加入了 Google Flow Music，可製作、修改、分享歌曲，並製作音樂錄影帶 | https://blog.google/innovation-and-ai/models-and-research/google-labs/flow-updates/ | 2026-05-19 |
| ProducerAI 改名為 Google Flow Music | https://9to5google.com/2026/04/20/producerai-becomes-google-flow-music/ | 2026-04-20 |
| Flow 的 agent 可規劃、生成、配樂、剪輯多鏡頭影片，能「generate voiceovers」，並「mix in a continuous background soundtrack with Lyria」 | https://blog.google/innovation-and-ai/models-and-research/google-labs/google-flow-agent-preview/ | 2026-12-15 |
| Lyria 4 在 Google Flow Music、Gemini API、Google AI Studio、Gemini app 推出 | https://blog.google/innovation-and-ai/models-and-research/google-deepmind/lyria-4/ | 2026-12-15 |
| Google Flow Music 可用文字、圖片、音訊提示生成歌曲，可編輯歌名、封面、歌詞，可 Remix | https://support.google.com/flow/answer/17084348?hl=en | 截至 2026-12-23 查閱 |
| Flow 使用 Omni Flash 1.2、Veo 3.1 Lite、Nano Banana 系列圖片模型 | https://support.google.com/flow/answer/16893714?hl=en | 截至 2026-12-23 查閱 |
| Flow 加入語音：Veo 3 可在片段中生成音效與背景聲，Flow 新增台詞生成 | https://blog.google/innovation-and-ai/models-and-research/google-labs/flow-adds-speech-expands/ | 2025-07-10 |

腳本的說法：「Google Flow 本身做影片和圖片，它的代理能生成旁白，也能用 Lyria 幫影片鋪背景配樂。要做獨立的完整歌曲，是同一個 Google Flow 系列裡的另一個產品，Google Flow Music。」

## 四、鐵砧三指標的依據
- 重現度 🟡：手上只有成品檔案，沒有提示詞、種子或生成紀錄。
- 可控度 🟡：四段動畫風格差異大，但本次沒有任何局部修改的示範。
- 長久度 🟡：沒有跨模型或跨版本的比較資料，無法判斷。
三項都沒有重跑生成，評級只根據現有成品，屬保守判斷。

## 五、本集沒有的東西
- 沒有遊戲素材，腳本只把遊戲說成「這個循環可以延伸的方向」，沒有說做過遊戲。
- 沒有 A/B 實測，也沒有任何量化比較數字。
