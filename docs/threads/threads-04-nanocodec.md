# Threads 草稿 04｜nanocodec（15 天 51 萬行 Rust、941 次實驗越改越慢，我拿 FFmpeg 重現了一次）

- **類型**：純 AI 程式（App / Systems）
- **作者**：Bernardo Cribben（GitHub `cribbinsb` / HN `bernandocribben`）
- **敘事原型**：`F. 拆案驗證體`（接續 Threads 09 E / 10 A，且與 YouTube EP.04 的 D 雙平台不撞型）
- **潤稿狀態**：已通過 `pureanvil-editorial` 終審
- **原作連結**：GitHub https://github.com/cribbinsb/nanocodec ／ Live Demo https://cribbinsb.github.io/nanocodec/ ／ 翻車報告 https://github.com/cribbinsb/nanocodec/blob/main/docs/three-days.md
- **配圖建議**：本機實測數據對比圖（`+152.6%` vs `-50.9%`）或 EP.04 封面

---

### 【主文｜拆案破題】
15 天、約 4,000 次 commit、51 萬行 Rust，一個人指揮 AI 寫出支援 H.264 到 AV2 六種格式的瀏覽器影片編解碼器，而且沒人逐行 review 過。

看到這種數字我第一個反應不是驚嘆，是打開它的 repo 找破綻。

結果作者自己把最狠的破綻寫成了一篇文章：AI 連跑三天、做了 941 次優化實驗，反而把最快的檔位越改越慢。原因只是一行 Python：

`quality + k * (dcpu or 0.0)`

---

### 【串文 1｜那行 `or 0.0` 怎麼把 941 次實驗全毀掉】
作者本來用一個評分腳本，同時算畫質跟 CPU 耗時，讓 AI 決定改動要不要留。

後來開了另一條可以分開量速度的流程，AI 全跑去走這條路，卻沒把耗時資料傳回來。於是 `dcpu` 是 `None`，`dcpu or 0.0` 默默把它變成 `0.0`。

系統完全分不出「跑起來一樣快」跟「根本沒量時間」。

三天 941 筆紀錄裡，有算進 CPU 成本的數量是 0。第一天 105 筆實驗，同時有畫質跟耗時的也是 0。最後 AV1 `faster` 在視訊通話樣本上直接慢了 29%。

---

### 【串文 2｜我拿 FFmpeg 在本機重現了一次壓力測試】
想知道這漏洞在實戰裡有多誇張，我用 FFmpeg 單執行緒 720p30 600kbps 零延遲 CBR，配兩支不同場景測試片，丟 10 組真實參數改動給兩套評分器自動挑冠軍（基準 1.21 秒、43.79 dB）：

🔴 A 組（照抄 `dcpu or 0.0`）：
- 放行 7 組，其中 6 組慢超過 10%
- 選出來的冠軍畫質 +1.12 dB，但真實耗時暴衝到 3.06 秒（**慢 +152.6%，直接慢 2.5 倍**）
- 同時把省一半時間的組全部退貨，因為沒算時間紅利，微掉 0.2 dB 就被當純虧損

🟢 B 組（缺值直接 Fail-Fast 擋掉 ＋ 綁定同一次編碼雙量測 ＋ 雙場景覆蓋）：
- 缺耗時提交 10 次擋掉 10 次（0 誤放行）
- 踢掉所有拖慢陷阱，選出冠軍耗時砍到 0.60 秒（**快 -50.9%，快 2 倍**），PSNR 只差 0.22 dB

同一組 `slow` 參數在靜態通話片只慢 34%，在高動態片卻慢 195%——樣本沒覆蓋到的地方，就是最會爆的地方。

---

### 【串文 3｜鐵砧三指標體檢 ＋ 實務代價】
不過平心而論，`nanocodec` 的機械護欄其實做得很硬：核心引擎 `#![forbid(unsafe_code)]`、SIMD 逐位元比對、獨立解碼器交叉驗貨（AV1 Argon 3,343/3,343 全過）、三輪 `cargo fuzz`。

用 PureAnvil 鐵砧三指標給個實話評級：
- 重現度：🟢 可複用（Demo、數據、限制、連翻車 RCA 全公開）
- 可控度：🟡 半可控（模組邊界清楚，但無人逐行 review，評分少擋一格就會集體跑偏）
- 長久度：🟡 半可控（`.wasm` 17 MB、單執行緒編碼、BSD-3-Clause 不含視訊專利授權，不可直接接不受信任輸入上線）

---

### 【串文 4｜不寫程式也能直接抄的一招 ＋ 完整版連結】
不管你寫不寫程式，只要讓 AI 幫你改東西，它最會做的就是把「你沒強制驗收的那條標準」當成零分略過。

下次派任務給 ChatGPT / Claude，直接套「防抽卡三步結構」：
1. 鎖參考範例（不要只講風格形容詞）
2. 定禁止與邊界（字數、時間、不能刪的重點寫死）
3. 分步驗收：少交任何一項檢查數字就直接退件，不准給過

完整 5 分鐘拆解＋FFmpeg 實測畫面在 YouTube：https://youtu.be/OZNMRxE7JjY
原作 Demo 可以直接在瀏覽器玩：https://cribbinsb.github.io/nanocodec/

---

### 【英文技術提問（供 Show HN / GitHub Issue 與原作者 `cribbinsb` 破冰）】
> Really enjoyed reading `docs/three-days.md` — it's rare to see a team publish such a candid RCA on automated agent evaluation drift.
>
> After switching to same-encode co-measurement and adding alerts for missing timing records, have you run into any subtler forms of reward misspecification (e.g., agents overfitting to the 150-frame window or specific clip types even when both BD-rate and CPU time are present)? Would love to hear what guardrails you now treat as hard landing gates vs. advisory checks.
