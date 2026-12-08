# EP.01 LEST｜A/B 實測錄影速查卡

---

## 錄影前 VS Code 排版檢查
- `Cmd + B` 關掉左側檔案樹，字體大小調至 `20–24px`。
- 建議採 **上下分屏**（上半部 45% 放 `calc.mjs`＋Prompt，下半部 55% 放終端機），方便同時剪 16:9 YouTube 與 9:16 Shorts。

---

## Part A｜對照組（裸跑 Vibe Coding）

1. 在 VS Code 打開 `demos/ep01-lest/demo-a/calc.mjs`（**注意：不要讓 AI 看到外層的 `verify-a.test.mjs`**）。
2. 在 AI 對話視窗貼入以下 Prompt：

```text
幫我實作 calc.mjs 裡的 calcTotal(items, discount = 0)，用來計算電商購物車結帳總金額。
```

3. AI 寫完並說完成後，在終端機執行外層裁判測試：

```bash
cd /Users/appgongyong/pureanvil/demos/ep01-lest && node --test verify-a.test.mjs
```

4. 畫面停在終端機跳出紅字 **`✖`（FAIL）** 約 1.5 秒，收工！

---

## Part B｜實驗組（LEST 自動裁判法）

1. 清空終端機（`clear`），切換到 `demos/ep01-lest/demo-b/`，打開 `calc.mjs` 與 `calc.test.mjs`。
2. 在 AI 對話視窗貼入以下硬約束 Prompt：

```text
請實作 demo-b/calc.mjs 裡的 calcTotal(items, discount = 0)。
硬約束：
1. 不准修改 demo-b/calc.test.mjs 任何一行；
2. 不准安裝任何外部套件；
3. 請直接在終端機執行 `node --test` 直到 5 個測試全部通過為止。
```

3. 錄下 AI 跑測試撞牆 → 讀錯修正 → 終端機跳出 **`✔`（5 PASSED）** 全綠畫面（剪輯時中間過程調 3x–4x 快轉）。

---

## 重錄前快速重置指令
```bash
git checkout -- demos/ep01-lest/demo-a/calc.mjs demos/ep01-lest/demo-b/calc.mjs
```
