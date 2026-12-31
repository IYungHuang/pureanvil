# Threads 串文｜EP.20《一句話叫 AI 寫地理遊戲偏了 8,082 公里！拆解《Lasso》預計算配方》

> 敘事原型：**F（拆案驗證體）**｜潤稿狀態：**已通過 pureanvil-editorial 終審**

1/ 叫 AI 一句話寫「3D 地球火山套索遊戲」，結果直接截斷沒關 `</script>` 變黑畫面，宣稱全球最佳點在爪哇（46 座）——實測偏離真正冠軍堪察加 **8,082 公里**，自己陣列裡其實只框到 **3 座**！

2/ 同樣用 Claude 寫的每日地圖遊戲《Lasso》（`lasso.earth`）卻完全不翻車：首頁 **749,568 bytes（~732 KB）** 穩塞 **194 道題、69 個公開資料集**。秘密很簡單：**它不讓 AI 靠記憶編座標，而是離線預計算出最佳解寫死進 JSON！**

3/ 我們拿史密森尼 946 筆火山資料用同一支球面距離公式覆核：堪察加 500km 內剛好 **64 座**，一顆不差。還挖到 `popcorr` 欄位（火山題相關係數 `-0.23`），專門過濾「其實只是在考人口密度」的無聊題目。

4/ 照這套架構重跑 Gemini B 組（餵真實資料集＋離線預計算＋前端覆核），一次過關 **0 錯誤**命中 64 座。

---
English technical question for `cherryeater29`:
> Loved the clean `best` + `popcorr` precomputation in `lasso.earth` (we verified Kamchatka's 64/958 volcano weight with an independent Haversine script — spot on!). Out of curiosity, what `popcorr` threshold do you use to reject "population density in disguise" datasets before adding them to the 194-puzzle archive?
